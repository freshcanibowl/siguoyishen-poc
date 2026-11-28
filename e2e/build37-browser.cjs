/* Build37: real Chromium interaction tests; synthetic-only app. */
const assert=require("node:assert/strict");
const fs=require("node:fs");
const http=require("node:http");
const path=require("node:path");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"..");
const mime={".html":"text/html;charset=utf-8",".js":"text/javascript;charset=utf-8",".css":"text/css;charset=utf-8",".json":"application/json",".svg":"image/svg+xml"};
const server=http.createServer((req,res)=>{
  const file=path.resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));
  if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(403).end();return;}
  const target=fs.existsSync(file)&&fs.statSync(file).isFile()?file:path.join(root,"index.html");
  fs.readFile(target,(err,data)=>{if(err){res.writeHead(404).end();return;}
    res.writeHead(200,{"content-type":mime[path.extname(target)]||"application/octet-stream"});res.end(data);
  });
});
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const base="http://127.0.0.1:"+server.address().port;
  let browser;
  try {
    browser=await chromium.launch({headless:true});
    const context=await browser.newContext({viewport:{width:390,height:844}});
    const page=await context.newPage();
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.goto(base,{waitUntil:"domcontentloaded"});
    await page.locator("#view-login button").first().click();
    assert.equal(await page.locator("#tab-home").isVisible(),true,"home shows after demo login");
    await page.getByRole("button",{name:"Manage health functions"}).click();
    assert.equal(await page.locator("#tab-manage").isVisible(),true,"Manage opens");
    assert.equal(await page.locator("[data-care-module]").count(),4);
    let lipid=page.locator('[data-care-module="lipids"]');
    assert.equal(await lipid.isChecked(),false);
    await lipid.check();
    assert.equal(await lipid.isChecked(),true);
    await page.getByRole("button",{name:"Manage health functions"}).click();
    await page.locator('[data-care-module="renal"]').uncheck();
    await page.getByRole("button",{name:"Manage health functions"}).click();
    assert.equal(await page.locator('[data-care-module="renal"]').isChecked(),false);
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator("#view-login button").first().click();
    await page.getByRole("button",{name:"Manage health functions"}).click();
    assert.equal(await page.locator('[data-care-module="lipids"]').isChecked(),true,"preference persists");
    assert.equal(await page.locator('[data-care-module="renal"]').isChecked(),false,"renal preference persists");
    await page.locator("#lang-label").locator("..").click();
    assert.match(await page.locator("#tab-manage").innerText(),/Manage your care functions/);
    await page.locator("#lang-label").locator("..").click();
    assert.match(await page.locator("#tab-manage").innerText(),/Urus fungsi penjagaan/);
    await page.locator('#bottom-nav [data-nav="home"]').click();
    assert.equal(await page.locator("#tab-home").isVisible(),true);
    assert.match(await page.locator("#selected-care-modules").innerText(),/Lipid/);
    assert.doesNotMatch(await page.locator("#selected-care-modules").innerText(),/Penjagaan buah pinggang/);
    // The display preference must not silently change kidney clinical demo state.
    assert.equal(await page.evaluate(()=>state.ckd),true);
    const queue=await page.evaluate(()=>{
      enqueueSync("glucose",{value:6.4});
      flushOutbox();
      return JSON.parse(localStorage.getItem("sgk-outbox-v1"));
    });
    assert.equal(queue.at(-1).synced,false,"no fabricated ACK");
    assert.equal(errors.length,0,"no browser JS runtime errors: "+errors.join("; "));
    console.log("BUILD37_CHROMIUM_REAL_UI=PASS; cases=login,manage,4_modules,toggle,reload,i18n,home,no_fabricated_ack,no_js_error");
    await context.close();
  } finally {
    if(browser)await browser.close();
    await new Promise(resolve=>server.close(resolve));
  }
})().catch(e=>{console.error(e);process.exitCode=1});
