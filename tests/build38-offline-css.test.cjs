const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const html=fs.readFileSync("index.html","utf8");
const sw=fs.readFileSync("sw.js","utf8");
const stage=fs.readFileSync("scripts/stage-web.cjs","utf8");
const packageFile=JSON.parse(fs.readFileSync("package.json","utf8"));
test("Tailwind CDN removed and local stylesheet referenced",()=>{
 assert.doesNotMatch(html,/cdn\.tailwindcss\.com|<link[^>]*https?:\/\//i);
 assert.match(html,/<link rel="stylesheet" href="styles\/app\.css"\s*\/>/);
});
test("local CSS compiled with version-pinned builder and repository source scan",()=>{
 assert.match(packageFile.scripts["build:css"],/tailwindcss@3\.4\.17/);
 const config=fs.readFileSync("tailwind.config.cjs","utf8");
 for(const name of ["index.html","app.js","manage.js","knowledge.js"])assert.ok(config.includes(name),name);
 assert.match(stage,/execFileSync\('npm',\['run','build:css'\]/);
 assert.match(stage,/styles','app\.css/);
});
test("SW caches offline stylesheet and updates app-shell version",()=>{
 assert.match(sw,/sgk-poc-v3/);
 assert.match(sw,/\.\/styles\/app\.css/);
 assert.match(sw,/endsWith\('app\.css'\)/);
});
test("Android setup copies compiled local stylesheet",()=>{
 const shell=fs.readFileSync("android-setup.sh","utf8");
 assert.match(shell,/cp styles\/app\.css www\/styles\//);
});
test("offline demo has no remote API or clinical handoff",()=>{
 const manage=fs.readFileSync("manage.js","utf8");
 assert.doesNotMatch(manage,/fetch\(|XMLHttpRequest|SYN-PAIR-ACK/);
 assert.match(html,/DEMO \/ 演示 \/ DEMO/);
});
