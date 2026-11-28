const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const out=path.join(root,'www');
// Always rebuild from pinned Tailwind CLI; Android must never package stale CSS.
execFileSync('npm',['run','build:css'],{cwd:root,stdio:'inherit'});
fs.mkdirSync(out,{recursive:true});
fs.mkdirSync(path.join(out,'styles'),{recursive:true});
fs.copyFileSync(path.join(root,'styles','app.css'),path.join(out,'styles','app.css'));
for(const name of ['index.html','app.js','manage.js','knowledge.js','manifest.json','sw.js']){
  fs.copyFileSync(path.join(root,name),path.join(out,name));
}
fs.cpSync(path.join(root,'icons'),path.join(out,'icons'),{recursive:true,force:true});
console.log('STAGED_SYNTHETIC_WEB_ASSETS=PASS; output=www; deployment=NOT_RUN');
