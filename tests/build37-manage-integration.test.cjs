const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {Script}=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const app=fs.readFileSync('app.js','utf8');
const manage=fs.readFileSync('manage.js','utf8');
const stage=fs.readFileSync('scripts/stage-web.cjs','utf8');
const sw=fs.readFileSync('sw.js','utf8');
test('actual PoC has Manage tab and script',()=>{
 assert.match(html,/id="tab-manage"/);
 assert.match(html,/onclick="switchTab\('manage'\)"/);
 assert.match(html,/<script src="manage.js"><\/script>/);
 assert.match(app,/\['home','eat','labs','family','manage'\]/);
});
test('manage.js compiles and offers 4 independent modules',()=>{
 new Script(manage);
 for(const id of ['glucose','pressure','lipids','renal'])assert.match(manage,new RegExp('id:"'+id+'"'));
});
test('module toggles do not touch consent or real health API',()=>{
 assert.match(manage,/demo\.modules\.v1/);
 assert.match(manage,/function persist\(/);
 assert.doesNotMatch(manage,/fetch\(|XMLHttpRequest|SYN-PAIR-ACK|ConsentRecord/);
 assert.doesNotMatch(manage,/state\.ckd\s*=/);
 assert.doesNotMatch(manage,/removeItem\(/);
});
test('manage assets are included in offline shell and Capacitor',()=>{
 assert.match(stage,/'manage.js'/);
 assert.match(sw,/\.\/manage\.js/);
 assert.match(fs.readFileSync('android-setup.sh','utf8'),/cp index\.html app\.js manage\.js/);
});
test('UI displays no verified clinical integration',()=>{
 assert.match(html,/未连接医院/);
 assert.match(manage,/显示设置 ≠ 医疗同意授权/);
});
