/* 主人与宠物：末日冒险 — Three.js low-poly POC */
/* global THREE */
(function () {
'use strict';

// ---------- boot ----------
var canvas = document.getElementById('c');
var renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
} catch (e) {
  document.getElementById('webglfail').style.display = 'flex';
  return;
}
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

var scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfe3ff);
var camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 300);
window.addEventListener('resize', function () {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- state ----------
var DAY_LEN = 60, NIGHT_LEN = 40;
var state;
function freshState() {
  return {
    wood: 0, food: 0, night: 0, phase: 'day', phaseTimer: DAY_LEN,
    ownerHp: 100, gameOver: false,
    campRescued: false,
    walls: [], zombies: [], trees: [], crates: []
  };
}
state = freshState();

// ---------- lights & sky ----------
var hemi = new THREE.HemisphereLight(0xbfe3ff, 0x8a9a5b, 0.9);
scene.add(hemi);
var sun = new THREE.DirectionalLight(0xfff2cc, 1.0);
sun.position.set(20, 40, 10);
scene.add(sun);
scene.fog = new THREE.Fog(0xbfe3ff, 60, 160);

// ---------- ground & world ----------
var ground = new THREE.Mesh(
  new THREE.PlaneGeometry(240, 240, 1, 1),
  new THREE.MeshLambertMaterial({ color: 0x7aa85c })
);
ground.rotation.x = -Math.PI / 2;
scene.add(ground);

// dirt patch under the base
var base = new THREE.Mesh(new THREE.CircleGeometry(16, 24), new THREE.MeshLambertMaterial({ color: 0x9c8352 }));
base.rotation.x = -Math.PI / 2; base.position.y = 0.02;
scene.add(base);

var BASE_R = 14;               // wall ring radius
var SLOT_N = 12;
var slotGeo = new THREE.CylinderGeometry(0.9, 0.9, 0.2, 10);
var slotMat = new THREE.MeshLambertMaterial({ color: 0x555555 });
var wallGeo = new THREE.BoxGeometry(6, 3.4, 0.7);
for (var i = 0; i < SLOT_N; i++) {
  var a = (i / SLOT_N) * Math.PI * 2;
  var px = Math.cos(a) * BASE_R, pz = Math.sin(a) * BASE_R;
  var marker = new THREE.Mesh(slotGeo, slotMat.clone());
  marker.position.set(px, 0.1, pz);
  scene.add(marker);
  state.walls.push({
    built: false, hp: 0, pos: new THREE.Vector3(px, 0, pz),
    angle: a, mesh: null, marker: marker
  });
}

// helper to make a low-poly tree
function makeTree(x, z) {
  var g = new THREE.Group();
  var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, 2.4, 6), new THREE.MeshLambertMaterial({ color: 0x7a5230 }));
  trunk.position.y = 1.2;
  var crown = new THREE.Mesh(new THREE.ConeGeometry(1.9, 3.6, 7), new THREE.MeshLambertMaterial({ color: 0x3f8f3f }));
  crown.position.y = 4.0;
  g.add(trunk, crown);
  g.position.set(x, 0, z);
  scene.add(g);
  return { group: g, alive: true, respawn: 0 };
}
var treeSpots = [[24, -6], [30, 4], [20, 14], [-24, -8], [-28, 6], [-18, 16], [34, 34], [-34, 34], [0, 46], [26, 44], [-26, 44]];
treeSpots.forEach(function (s) { state.trees.push(makeTree(s[0], s[1])); });

// food crates
function makeCrate(x, z) {
  var m = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), new THREE.MeshLambertMaterial({ color: 0xb9793b }));
  m.position.set(x, 0.8, z);
  m.rotation.y = Math.random() * Math.PI;
  scene.add(m);
  return { mesh: m, alive: true, respawn: 0 };
}
[[18, -2], [-18, 2], [4, 22], [-6, 22]].forEach(function (s) { state.crates.push(makeCrate(s[0], s[1])); });

// camp beacon (far north)
var campPos = new THREE.Vector3(0, 0, 52);
var campFlag = new THREE.Group();
var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5, 6), new THREE.MeshLambertMaterial({ color: 0xdddddd }));
pole.position.y = 2.5;
var flag = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), new THREE.MeshLambertMaterial({ color: 0xe74c3c, side: THREE.DoubleSide }));
flag.position.set(1.1, 4.3, 0);
campFlag.add(pole, flag);
campFlag.position.copy(campPos);
scene.add(campFlag);
// camp pad (visible but locked until rescued)
var campPad = new THREE.Mesh(new THREE.CircleGeometry(8, 20), new THREE.MeshLambertMaterial({ color: 0x6b6f5a }));
campPad.rotation.x = -Math.PI / 2; campPad.position.set(0, 0.02, 52);
scene.add(campPad);

// expansion zone: lighter grass strip beyond the camp
var expGround = new THREE.Mesh(new THREE.PlaneGeometry(120, 40), new THREE.MeshLambertMaterial({ color: 0x8fbc6a }));
expGround.rotation.x = -Math.PI / 2; expGround.position.set(0, 0.01, 92);
scene.add(expGround);

// ---------- owner ----------
function makeOwner() {
  var g = new THREE.Group();
  var body = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 1.6, 8), new THREE.MeshLambertMaterial({ color: 0x3b7dd8 }));
  body.position.y = 1.2;
  var head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), new THREE.MeshLambertMaterial({ color: 0xf1c27d }));
  head.position.y = 2.35;
  var bat = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.6, 6), new THREE.MeshLambertMaterial({ color: 0x8a5a2b }));
  bat.position.set(0.7, 1.4, 0.2);
  bat.rotation.z = 0.5;
  g.add(body, head, bat);
  g.userData.bat = bat;
  scene.add(g);
  return g;
}
var owner = makeOwner();
owner.position.set(0, 0, 4);
var ownerAngle = 0;

// ---------- dog (placeholder body; behavior lands slice 2) ----------
function makeDog() {
  var g = new THREE.Group();
  var body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.6, 0.6), new THREE.MeshLambertMaterial({ color: 0xc8a165 }));
  body.position.y = 0.65;
  var head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.45), new THREE.MeshLambertMaterial({ color: 0xc8a165 }));
  head.position.set(0.8, 0.95, 0);
  var tail = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.14), new THREE.MeshLambertMaterial({ color: 0xb08d55 }));
  tail.position.set(-0.8, 0.9, 0);
  g.add(body, head, tail);
  g.userData.tail = tail;
  scene.add(g);
  return g;
}
var dog = makeDog();
var dogAngle = 0;

// ---------- input ----------
var keys = {};
window.addEventListener('keydown', function (e) { keys[e.key.toLowerCase()] = true; });
window.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });

// camera follow
function updateCamera() {
  var t = new THREE.Vector3(owner.position.x, 0, owner.position.z);
  var off = new THREE.Vector3(0, 14, -16);
  camera.position.lerp(t.clone().add(off), 0.08);
  camera.lookAt(t.x, 1.5, t.z);
}

// ---------- HUD ----------
var woodChip = document.getElementById('woodChip');
var foodChip = document.getElementById('foodChip');
var nightChip = document.getElementById('nightChip');
var banner = document.getElementById('banner');
var hpfill = document.getElementById('hpfill');
var hplabel = document.getElementById('hplabel');
var gameoverEl = document.getElementById('gameover');
var survivedEl = document.getElementById('survived');

function updateHUD() {
  woodChip.textContent = '🪵 木头 ' + state.wood;
  foodChip.textContent = '🍖 食物 ' + state.food;
  nightChip.textContent = state.phase === 'day' ? '🌞 第 ' + (state.night + 1) + ' 天' : '🌙 第 ' + state.night + ' 夜';
  hpfill.style.width = Math.max(0, state.ownerHp) + '%';
  hpfill.style.background = state.ownerHp > 50 ? '#4cd964' : state.ownerHp > 25 ? '#f5a623' : '#e74c3c';
  hplabel.textContent = '主人 HP ' + Math.max(0, Math.round(state.ownerHp));
}
function showBanner(text, color) {
  banner.textContent = text;
  banner.style.color = color || '#fff';
  banner.style.opacity = 1;
  setTimeout(function () { banner.style.opacity = 0; }, 1600);
}

// ---------- main loop ----------
var clock = new THREE.Clock();
var elapsed = 0;

function animate() {
  requestAnimationFrame(animate);
  var dt = Math.min(clock.getDelta(), 0.1);
  elapsed += dt;
  step(dt);
  renderer.render(scene, camera);
}

function step(dt) {
  // owner movement
  var mv = new THREE.Vector3();
  if (keys['w']) mv.z += 1;
  if (keys['s']) mv.z -= 1;
  if (keys['a']) mv.x -= 1;
  if (keys['d']) mv.x += 1;
  if (mv.lengthSq() > 0) {
    mv.normalize().multiplyScalar(9 * dt);
    owner.position.add(mv);
    ownerAngle = Math.atan2(mv.x, mv.z);
  }
  owner.rotation.y = ownerAngle;
  owner.position.y = Math.abs(Math.sin(elapsed * 10)) * 0.12 * (mv.lengthSq() > 0 ? 1 : 0);
  updateCamera();
  updateHUD();
}

animate();
})();
