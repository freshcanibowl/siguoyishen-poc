/* Build38: full offline Chromium smoke test after first successful app-shell install. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"..");
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".svg":"image/svg+xml"};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,"http://127.0.0.1");
 const p=path.resolve(root,"."+decodeURIComponent(u.pathname));
 if(!(p===root||p.startsWith(root+path.sep))){res.writeHead(403).end();return;}
 const target=p===root?path.join(root,"index.html"):p;
 fs.readFile(target,(err,bytes)=>{if(err){res.writeHead(404).end();return;}
  res.writeHead(200,{"content-type":mime[path.extname(target)]||"application/octet-stream","cache-control":"no-store"});res.end(bytes);});
});
(async()=>{
 await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
 const base="http://127.0.0.1:"+server.address().port+"/";
 let browser;
 try{
  browser=await chromium.launch({headless:true});
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"allow"});
  const page=await context.newPage();
  const errors=[];
  const requests=[];
  page.on("pageerror",e=>errors.push(e.message));
  page.on("request",r=>requests.push(r.url()));
  await page.goto(base,{waitUntil:"load"});
  await page.evaluate("navigator.serviceWorker.ready");
  await page.waitForFunction("navigator.serviceWorker.controller !== null",{timeout:15000});
  const first=await page.evaluate(async()=>{
   const css=await fetch("styles/app.css");
   const text=await css.text();
   return {status:css.status,bytes:text.length,
     cached:!!(await caches.match(new URL("styles/app.css",location.href).href)),
     color:getComputedStyle(document.querySelector(".bg-white")).backgroundColor};
  });
  assert.equal(first.status,200);
  assert.ok(first.bytes>10000,"compiled Tailwind CSS must not be a placeholder");
  assert.ok(first.cached,"stylesheet must be in service worker app shell");
  assert.equal(first.color,"rgb(255, 255, 255)","local utility CSS must be applied");
  assert.ok(!requests.some(u=>new URL(u).host!==new URL(base).host),"no third-party runtime HTTP");
  await context.setOffline(true);
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator("#view-login button").first().click();
  await page.getByRole("button",{name:"Manage health functions"}).click();
  assert.equal(await page.locator("[data-care-module]").count(),4);
  await page.locator('[data-care-module="lipids"]').check();
  assert.equal(await page.locator('[data-care-module="lipids"]').isChecked(),true);
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator("#view-login button").first().click();
  await page.getByRole("button",{name:"Manage health functions"}).click();
  assert.equal(await page.locator('[data-care-module="lipids"]').isChecked(),true);
  const offline=await page.evaluate(()=>{
   return {css:getComputedStyle(document.querySelector(".bg-white")).backgroundColor,
     styles:document.styleSheets.length, online:navigator.onLine};
  });
  assert.equal(offline.online,false);
  assert.equal(offline.css,first.color);
  assert.ok(offline.styles>=1);
  assert.equal(errors.length,0,errors.join("; "));
  console.log("BUILD38_OFFLINE_CHROMIUM=PASS; css_bytes="+first.bytes+"; cached=true; reload=true; manage=true; no_third_party_network=true");
  await context.close();
 } finally {
  if(browser) await browser.close();
  await new Promise(ok=>server.close(ok));
 }
})().catch(err=>{console.error(err);process.exitCode=1});
