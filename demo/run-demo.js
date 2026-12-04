/* 四高一肾 demo recording — drives the live page over CDP while ffmpeg captures the screen.
   7 steps: login → meds → scan → walk → SOS → report → language cycle. */
const puppeteer = require('puppeteer-core');
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null });
  const pages = await browser.pages();
  const page = pages.find(p => p.url().includes('8642')) || await browser.newPage();
  await page.bringToFront();

  // hard reload for a clean opening shot
  await page.reload({ waitUntil: 'domcontentloaded' });
  await sleep(6000); // opening shot: login screen + let page boot settle
  await page.evaluate(() => applyLayout());

  const shot = async n => { await page.screenshot({ path: `demo/step${n}.png` }); };
  page.on('pageerror', e => console.error('PAGEERR:', e.message.slice(0,100)));

  console.log('STEP1');
  // STEP 1: login
  await page.evaluate(() => doLogin('patient'));
  await sleep(2500); await shot('1-login-done');

  console.log('STEP2');
  // STEP 2: 一键全服 + water
  await page.evaluate(() => takeAllMeds());
  await sleep(1200);
  await page.evaluate(() => addWater(250));
  await sleep(700);
  await page.evaluate(() => addWater(250));
  await sleep(1500); await shot('2-meds-water');
  console.log('STEP2b');
  // weight + edema demo
  await page.evaluate(() => saveWeight('62.5'));
  await sleep(700);
  await page.evaluate(() => saveEdema(1));
  await sleep(1000);

  console.log('STEP3');
  // STEP 3: camera → meal scan
  await page.evaluate(() => openCamera());
  await sleep(1500);
  await page.evaluate(() => simulateScan({ disabled: false, innerText: '' }));
  await sleep(2500); await shot('3-meal-result');

  console.log('STEP4');
  // STEP 4: walk banner
  await page.evaluate(() => { startWalk(); closeOverlay(); });
  await sleep(2500); await shot('4-walk-banner');
  // stop the walk timer for demo pacing
  await page.evaluate(() => { if (state.walkTimer) { clearInterval(state.walkTimer); state.walkTimer = null; } });

  console.log('STEP5');
  // STEP 5: SOS hypoglycemia 15-15 (sped-up: click through rounds)
  await page.evaluate(() => openSOS());
  await sleep(1500); await shot('5a-sos-pick');
  await page.evaluate(() => { state.sos.mode = 'hypo'; renderSOS(); });
  await sleep(1200); await shot('5b-hypo-step');
  await page.evaluate(() => { startHypoTimer(); });
  await sleep(2000);
  await page.evaluate(() => { if (state.sos.timer) { clearInterval(state.sos.timer); state.sos.timer = null; } hypoNext(true); });
  await sleep(1200);
  await page.evaluate(() => hypoNext(true)); // round 2 → crisis screen
  await sleep(2000); await shot('5c-crisis');
  await page.evaluate(() => closeOverlay());
  await sleep(1200);

  console.log('STEP6');
  // STEP 6: doctor report
  await page.evaluate(() => switchTab('labs'));
  await sleep(1500); await shot('6a-labs');
  await page.evaluate(() => openSheet('sheet-report'));
  await sleep(2000); await shot('6b-report');
  await page.evaluate(() => closeSheet('sheet-report'));
  await sleep(1000);

  console.log('STEP7');
  // STEP 7: language cycle 华 → EN → BM
  await page.evaluate(() => switchTab('home'));
  await page.evaluate(() => toggleLang()); await sleep(2000); await shot('7a-en');
  await page.evaluate(() => toggleLang()); await sleep(2000); await shot('7b-ms');
  await page.evaluate(() => toggleLang()); await sleep(2000); await shot('7c-zh');
  await sleep(1000);

  await browser.disconnect();
})().catch(e => { console.error('DEMO FAIL:', e.message); process.exit(1); });
