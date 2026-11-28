const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const js = fs.readFileSync('app.js','utf8');
const html = fs.readFileSync('index.html','utf8');
const config = JSON.parse(fs.readFileSync('capacitor.config.json','utf8'));

test('outbox cannot self-acknowledge without a backend', () => {
  const body = js.slice(js.indexOf('function enqueueSync('), js.indexOf('const T = {'));
  assert.ok(body.includes('return false;'));
  const backing = new Map();
  const badge={textContent:'',className:''};
  const ctx={
    OUTBOX_KEY:'sgk-outbox-v1',offlineMode:false,saveLocal:()=>{},
    state:{},alert:()=>{},
    document:{getElementById:()=>badge},
    localStorage:{getItem:k=>backing.get(k)||null,setItem:(k,v)=>backing.set(k,v)},
    Date, Math, JSON
  };
  vm.createContext(ctx);
  vm.runInContext(body,ctx);
  vm.runInContext("enqueueSync('glucose',{value:6.4})",ctx);
  vm.runInContext('flushOutbox()',ctx);
  const box=JSON.parse(backing.get('sgk-outbox-v1'));
  assert.equal(box.length,1);
  assert.equal(box[0].synced,false);
  assert.match(badge.textContent,/仅存本机/);
});
test('each new online event stays local and unacknowledged',()=>{
  assert.match(js,/enqueueSync\(type, payload\); \/\/ always local/);
  assert.doesNotMatch(js,/box\.forEach\(e=>e\.synced = true\)/);
});
test('clinic claims clearly say demo in 3 languages',()=>{
  assert.match(js,/clinic: '演示资料 · 未连接诊所'/);
  assert.match(js,/clinic: 'Demo only · No clinic connected'/);
  assert.match(js,/clinic: 'Demo sahaja · Tiada klinik disambung'/);
});
test('demonstration is prominent and UI navigable',()=>{
  assert.match(html,/DEMO \/ 演示 \/ DEMO/);
  assert.match(html,/role="navigation"/);
  assert.match(html,/role="main"/);
  assert.match(html,/prefers-reduced-motion/);
});
test('Capacitor remains local and not connected to a remote server',()=>{
  assert.equal(config.webDir,'www');
  assert.ok(!config.server?.url);
  assert.equal(config.android?.allowMixedContent,false);
});
test('Build34/35 integration remains disabled',()=>{
  assert.ok(!js.includes('fetch('));
  assert.ok(!js.includes('SYN-PAIR-ACK'));
});
