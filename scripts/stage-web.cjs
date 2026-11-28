const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const out=path.join(root,'www');
fs.mkdirSync(out,{recursive:true});
for(const name of ['index.html','app.js','manage.js','knowledge.js','manifest.json','sw.js']){
  fs.copyFileSync(path.join(root,name),path.join(out,name));
}
fs.cpSync(path.join(root,'icons'),path.join(out,'icons'),{recursive:true,force:true});
console.log('STAGED_SYNTHETIC_WEB_ASSETS=PASS; output=www; deployment=NOT_RUN');
