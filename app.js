/* 四高一肾 POC — app logic. All AI results are simulated demo data. */
/* eslint-disable */

/* ===================== state ===================== */
const state = {
  lang: 'zh', ckd: true, medsTaken: false, waterMl: 0, edema: -1, weight3d: 0.3,
  glucose: {value: 6.4, slot: '空腹'}, bp: {sys: 126, dia: 78, hr: 72},
  sos: {mode: 'pick', round: 0, timer: null}, walkTimer: null,
};

/* ===================== offline persistence + sync outbox =====================
   Simulates the WBS week-1 deliverables: local SQLite-equivalent state store
   and a sync_outbox queue that flushes when connectivity returns. */
const STORE_KEY = 'sgk-poc-v1';
const OUTBOX_KEY = 'sgk-outbox-v1';
let offlineMode = false;

function saveLocal(){
  try{
    const snap = {
      lang: state.lang, ckd: state.ckd, medsTaken: state.medsTaken, waterMl: state.waterMl,
      edema: state.edema, weight3d: state.weight3d,
      glucose: state.glucose, bp: state.bp, savedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORE_KEY, JSON.stringify(snap));
  }catch(e){ /* private mode / no localStorage: demo continues in-memory */ }
}
function loadLocal(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(!raw) return false;
    const snap = JSON.parse(raw);
    ['lang','ckd','medsTaken','waterMl','edema','weight3d','glucose','bp'].forEach(k=>{
      if(snap[k] !== undefined) state[k] = snap[k];
    });
    return true;
  }catch(e){ return false; }
}
function enqueueSync(eventType, payload){
  try{
    const box = JSON.parse(localStorage.getItem(OUTBOX_KEY) || '[]');
    box.push({id: 'evt-'+Date.now() + '-' + Math.random().toString(36).slice(2,6),
              type: eventType, payload, queuedAt: new Date().toISOString(), synced: false});
    localStorage.setItem(OUTBOX_KEY, JSON.stringify(box));
    updateSyncBadge();
  }catch(e){}
}
function outboxCount(){ try{ return JSON.parse(localStorage.getItem(OUTBOX_KEY) || '[]').filter(e=>!e.synced).length; }catch(e){ return 0; } }
function flushOutbox(){
  try{
    const box = JSON.parse(localStorage.getItem(OUTBOX_KEY) || '[]');
    box.forEach(e=>e.synced = true);
    localStorage.setItem(OUTBOX_KEY, JSON.stringify(box));
  }catch(e){}
  updateSyncBadge();
}
function updateSyncBadge(){
  const el = document.getElementById('sync-badge'); if(!el) return;
  const n = outboxCount();
  if(offlineMode){ el.textContent = '📴 离线 · ' + n + ' 条待同步'; el.className = 'text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded'; }
  else if(n>0){ el.textContent = '✅ 已同步 ' + n + ' 条'; el.className = 'text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded'; }
  else { el.textContent = ''; }
}
function toggleOffline(){
  offlineMode = !offlineMode;
  if(!offlineMode) flushOutbox();
  updateSyncBadge();
  renderHome();
  alert(offlineMode
    ? '📴 已切换为离线模式：所有录入写入本地同步队列 (sync_outbox)，恢复联网后自动上传 — 演示急救倒计时在离线下照常运行。'
    : '📶 已恢复联网：同步队列已自动上传。');
}

/* record events into the outbox alongside state changes */
function recordEvent(type, payload){
  if(offlineMode) enqueueSync(type, payload);
  else { enqueueSync(type, payload); flushOutbox(); } // online: queue + immediate flush demo
  saveLocal();
}
const T = { // traffic light tokens (colorblind-safe: color + shape + label)
  green: {fg:'#047857', bg:'#ECFDF5', dot:'●', zh:'达标', en:'OK', ms:'Selamat'},
  amber: {fg:'#B45309', bg:'#FFFBEB', dot:'▲', zh:'注意', en:'Caution', ms:'Berhati-hati'},
  red:   {fg:'#B91C1C', bg:'#FEF2F2', dot:'◆', zh:'超标', en:'Crisis', ms:'Bahaya'},
};

function light(kind){ const tObj=T[kind]; const label = tObj[state.lang] || tObj.zh;
  return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold" style="color:${tObj.fg};background:${tObj.bg}">${tObj.dot} ${label}</span>`; }

/* ===================== i18n ===================== */
const I18N = {
  zh: {
    greet: '早安，陈先生', clinic: '绑定 Sunway 合作诊所', sos: '生病/急救',
    nav: {home:'今日护航', eat:'饮食营养', labs:'指标化验', family:'我的家人'},
    ringTitle: '本周控糖护肾能量环', ringSub: '本周达标 18/22 次', familyFeed: '👧 女儿佳敏 10分钟前 查看了你的晨起血压',
    liked: '❤️ 已点赞', aiLunch: '准备吃午饭了吗？外食杂菜饭记得先吃青菜豆腐，拨出三分之一白米饭！',
    medTitle: '今日药盒 (2种药)', takeAll: '一键全服', taken: '✅ 已全服打卡',
    waterTitle: '今日饮水刻度杯', waterGoal: '医生建议上限 1500ml',
    glucose: '最近血糖 (空腹)', bp: '晨起血压', recGlucose: '+ 记血糖', recBP: '+ 记血压',
    camTitle: 'AI 餐盘 / 化验单识别', camHint: '演示模式：点击按钮模拟拍摄并分析', simShoot: '📸 模拟拍摄杂菜饭',
    camModeFood: '🍱 拍餐盘', camModeLab: '📄 扫化验单', camSwipeHint: '左右滑动切换模式',
    camModeDevice: '📟 扫设备', camModePill: '💊 扫药盒',
    ocrDeviceTitle: '设备屏幕识别结果 (请确认)', ocrConfirm: '✅ 确认回填并保存', ocrDeviceHint: '血压计 / 血糖仪屏幕已读取，请核对数值',
    ocrPillTitle: '药盒/药袋识别 · 用药时间表已生成', ocrPillHint: '已自动创建以下服药提醒 (可在我的药箱调整)', ocrPillSaved: '✅ 用药时间表已生效，将按时提醒',
    archiveTitle: '📄 化验单存档墙', archiveView: '查看',
    ocrTitle: '化验单 OCR 自动提取', ocrSaved: '✅ 已存入化验单档案墙', ocrLipid: '血脂四项', ocrRenal: '护肾三项',
    cardFasting: '早上好！该测空腹血糖 + 晨起血压了。', cardDinner: '晚餐前记得按医嘱服药，饭后动一动 15 分钟。', cardBedtime: '睡前护足检查 + 喝水结算，然后安心休息。',
    seeTrend: '📊 看趋势', shootPlate: '📸 拍餐盘', board4: '四维核心看板', histTitle: '📋 历史流水 (关联归因)', docCol: '患者',
    voiceHint: '🎤 按住说话，松开结束（演示）', voiceListening: '🎤 正在聆听…（演示：松开自动识别）',
    voiceResult: '语音识别结果', voiceParsed: '“早上空腹血糖 6.5，血压 130/85”', voiceApplied: '✅ 已自动填入血糖 6.5 与血压 130/85',
    weightTitle: '体重与水肿自检', weightAlert: '⚠️ 3 天内体重上升 > 2kg — 提示水潴留风险，请联系护理团队确认', weightOk: '✅ 已记录，交由护理团队核查',
    edemaNone: '无水肿', edemaMild: '脚踝轻微按压有坑', edemaSevere: '明显水肿',
    attrTitle: '💬 AI 因果归因（说人话）',
    attr1: '今晚餐后血糖比平时高了 2.3 — 主要因为晚餐喝了勾芡浓汤且饭后没有散步。明天注意沥干汤汁即可，不用过度焦虑。',
    docBoard: '👨‍👩‍👧 医生/家属端风险评估看板', docTir: '达标率 (14天)', docRisk: '核心风险指标', docEvents: '异常事件 (7天)', docSLA: 'SLA 预警状态',
    searching: 'AI 分析中…', yellow: '黄灯 · 微调后吃', carbs: '估算总碳水', kidney: '护肾提示：含隐形高钠咖喱汁，请沥干酱汁勿喝汤',
    order: '黄金进食顺序 (点击打勾)', walkBtn: '⏱️ 吃完啦，开启餐后 15 分钟微运动倒计时',
    walkOn: '餐后削峰微运动进行中', walkHint: '室内原地慢走 / 散步消化碳水',
    save: '保存并同步至家人', gsTitle: '极速记血糖', slot: '测量时段', chips: ['外食聚餐','吃多了','漏吃药','刚运动','感冒发烧','头晕手抖'],
    bpTitle: '极速记血压', sys: '收缩压 (高压)', dia: '舒张压 (低压)', hr: '心率 (bpm)',
    sosTitle: '紧急护航与生病日中心', sosExit: '✕ 退出', hypoBtn: '🍬 我低血糖了 (＜3.9 或手抖心慌)', sickBtn: '🤒 我今天生病了 (发烧/呕吐/腹泻)',
    hypoStep: '立刻吃 15 克快升糖食物，然后开始复测倒计时：', hypoConfirm: '✅ 我已吃糖，开启 15 分钟倒计时',
    retest: '倒计时结束：请复测血糖。仍 < 3.9？', stillLow: '仍然低血糖 (进入下一轮)', recovered: '已回升 ≥ 3.9 (完成)',
    crisis: '🚨 已连续 2 轮未回升：请立即呼叫急救或联系医生！',
    guardTitle: '⚠️ 用药安全提醒（请先联系你的医护团队确认）', guard: '生病并伴随呕吐/腹泻时，SGLT2 抑制剂 (达格列净)、二甲双胍或 ACEI/ARB 类降压药可能需要临时调整。这是安全提醒，不是停药指令 — 请联系医生确认你的个人方案。',
    reportBtn: '👨‍⚕️ 生成门诊 3 分钟报告', r1: '核心指标达标率 (近90天)', r2: '时段波动热力', r3: '危机与依从性', askDoc: '本次建议问医生的 3 个问题',
    foodSearch: '搜索本地外食 (椰浆饭 / 杂菜饭 / 拉茶…)', safeMeals: '⭐ 我的“闭眼吃”安全餐单', kthree: '肾病三控看板 (今日估算)', sodium:'钠', potassium:'钾', protein:'优质蛋白',
    famBind: '家庭邀请码', famShields: 'ABCDE 年度并发症能量盾牌', famRestock: '智能药箱与耗材余量', restockBtn: '🏥 一键联系合作药房续方',
  },
  en: {
    greet: 'Good morning, Mr. Tan', clinic: 'Linked: Sunway partner clinic', sos: 'SOS / Sick',
    nav: {home:'Today', eat:'Nutrition', labs:'Metrics', family:'Family'},
    ringTitle: '80/20 Weekly Energy Ring', ringSub: '18/22 on-target this week', familyFeed: '👧 Daughter Jiamin viewed your BP 10 min ago',
    liked: '❤️ Liked', aiLunch: 'Lunchtime! With mixed rice, veggies & tofu first, set aside 1/3 of the rice.',
    medTitle: 'Today’s med box (2 meds)', takeAll: 'Take All', taken: '✅ All taken',
    waterTitle: 'Water intake cup', waterGoal: 'Doctor limit: 1500ml',
    glucose: 'Latest glucose (fasting)', bp: 'Morning BP', recGlucose: '+ Log glucose', recBP: '+ Log BP',
    camTitle: 'AI meal / lab report scan', camHint: 'Demo: tap to simulate capture & analysis', simShoot: '📸 Simulate Nasi Campur scan',
    camModeFood: '🍱 Meal plate', camModeLab: '📄 Lab report', camSwipeHint: 'Swipe to switch modes',
    camModeDevice: '📟 Scan device', camModePill: '💊 Scan med box',
    ocrDeviceTitle: 'Device screen reading (please confirm)', ocrConfirm: '✅ Confirm & save', ocrDeviceHint: 'BP meter / glucose meter screen read — verify values',
    ocrPillTitle: 'Med box OCR · schedule generated', ocrPillHint: 'The following med reminders were created (editable in medbox)', ocrPillSaved: '✅ Schedule active — reminders will fire on time',
    archiveTitle: '📄 Lab report archive wall', archiveView: 'View',
    ocrTitle: 'Lab report OCR auto-extract', ocrSaved: '✅ Saved to lab archive wall', ocrLipid: 'Lipid panel (4)', ocrRenal: 'Renal panel (3)',
    cardFasting: 'Good morning! Time for fasting glucose + morning BP.', cardDinner: 'Before dinner: meds as prescribed, then a 15-min walk after eating.', cardBedtime: 'Bedtime foot check + water tally, then rest well.',
    seeTrend: '📊 Trends', shootPlate: '📸 Scan meal', board4: 'Four-metric board', histTitle: '📋 History (with attribution)', docCol: 'Patient',
    voiceHint: '🎤 Hold to speak, release to finish (demo)', voiceListening: '🎤 Listening… (demo: release to recognize)',
    voiceResult: 'Speech result', voiceParsed: '“Fasting glucose 6.5, BP 130/85 this morning”', voiceApplied: '✅ Auto-filled glucose 6.5 and BP 130/85',
    weightTitle: 'Weight & edema self-check', weightAlert: '⚠️ Weight up > 2kg in 3 days — fluid retention risk. Please confirm with your care team', weightOk: '✅ Logged, for care-team review',
    edemaNone: 'No edema', edemaMild: 'Slight pitting at ankle', edemaSevere: 'Obvious edema',
    attrTitle: '💬 AI causal attribution (plain language)',
    attr1: 'Tonight’s after-meal glucose is 2.3 above your usual — mainly the thickened soup at dinner and no walk after. Just drain the sauce tomorrow; no need to worry.',
    docBoard: '👨‍👩‍👧 Doctor/Family risk dashboard', docTir: 'On-target rate (14d)', docRisk: 'Key risk metrics', docEvents: 'Events (7d)', docSLA: 'SLA status',
    searching: 'AI analysing…', yellow: '▲ Caution · adjust before eating', carbs: 'Est. carbs', kidney: 'Kidney note: hidden sodium in curry — drain the sauce, no soup',
    order: 'Golden eating order (tap to check)', walkBtn: '⏱️ Done! Start 15-min post-meal walk',
    walkOn: 'Post-meal walk in progress', walkHint: 'March in place / easy stroll',
    save: 'Save & share with family', gsTitle: 'Quick glucose log', slot: 'Time slot', chips: ['Eating out','Overate','Missed med','Just exercised','Feverish','Dizzy'],
    bpTitle: 'Quick BP log', sys: 'Systolic', dia: 'Diastolic', hr: 'Heart rate (bpm)',
    sosTitle: 'Emergency & Sick-Day Center', sosExit: '✕ Exit', hypoBtn: '🍬 Low blood sugar (<3.9, shaky/sweaty)', sickBtn: '🤒 I’m sick today (fever/vomiting/diarrhea)',
    hypoStep: 'Eat 15g fast carbs now, then start the re-test timer:', hypoConfirm: '✅ Ate sugar — start 15-min timer',
    retest: 'Time’s up: re-test glucose. Still < 3.9?', stillLow: 'Still low (next round)', recovered: 'Recovered ≥ 3.9 (done)',
    crisis: '🚨 2 rounds without recovery: call emergency services or your doctor NOW!',
    guardTitle: '⚠️ Medication safety notice — confirm with your care team first', guard: 'If sick with vomiting/diarrhea, SGLT2 inhibitors (dapagliflozin), metformin or ACEI/ARB may need temporary adjustment. This is a safety notice, not an order to stop — please contact your doctor.',
    reportBtn: '👨‍⚕️ Generate 3-min clinic report', r1: 'Target achievement (90d)', r2: 'Time-slot spikes', r3: 'Events & adherence', askDoc: '3 questions to ask your doctor',
    foodSearch: 'Search local food (Nasi Lemak / Mixed rice / Teh C…)', safeMeals: '⭐ My “eat-with-eyes-closed” safe meals', kthree: 'Kidney triple panel (today)', sodium:'Sodium', potassium:'Potassium', protein:'Good protein',
    famBind: 'Family invite code', famShields: 'ABCDE annual complication shields', famRestock: 'Smart medbox & supplies', restockBtn: '🏥 Contact partner pharmacy',
  }
};
I18N.ms = { // Bahasa Melayu (ms-MY)
  greet: 'Selamat pagi, Encik Tan', clinic: 'Bersekutu: Klinik Sunway', sos: 'SOS / Sakit',
  nav: {home:'Penjagaan', eat:'Pemakanan', labs:'Ujian', family:'Keluarga'},
  ringTitle: 'Gelang Kawalan Mingguan 80/20', ringSub: '18/22 kali mencapai sasaran', familyFeed: '👧 Anak Jiamin lihat tekanan darah anda 10 min lalu',
  liked: '❤️ Disukai', aiLunch: 'Mahu makan tengah hari? Nasi campur: sayur & tauhu dahulu, sisihkan 1/3 nasi!',
    cardFasting: 'Selamat pagi! Masa untuk gula puasa + tekanan darah pagi.', cardDinner: 'Sebelum makan malam: ubat mengikut preskripsi, jalan 15 minit selepas makan.', cardBedtime: 'Semak kaki waktu tidur + kiraan air, kemudian rehat dengan tenang.',
    seeTrend: '📊 Trend', shootPlate: '📸 Imbas pinggan', board4: 'Papan empat metrik', histTitle: '📋 Sejarah (dengan atribusi)', docCol: 'Pesakit',
  medTitle: 'Peti ubat hari ini (2 ubat)', takeAll: 'Ambil Semua', taken: '✅ Semua diambil',
  waterTitle: 'Cawan air hari ini', waterGoal: 'Had doktor: 1500ml',
  glucose: 'Gula darah (puasa)', bp: 'Tekanan darah pagi', recGlucose: '+ Rekod gula', recBP: '+ Rekod BP',
  camTitle: 'Imbas makanan / laporan', camHint: 'Demo: tekan untuk simulasi imbasan', simShoot: '📸 Simulasi imbas nasi campur',
  camModeFood: '🍱 Pinggan', camModeLab: '📄 Laporan', camSwipeHint: 'Leret untuk tukar mod',
  camModeDevice: '📟 Imbas alat', camModePill: '💊 Imbas ubat',
  ocrDeviceTitle: 'Bacaan skrin alat (sila sahkan)', ocrConfirm: '✅ Sahkan & simpan', ocrDeviceHint: 'Skrin alat BP / gula telah dibaca — sila semak nilai',
  ocrPillTitle: 'OCR peti ubat · jadual dijana', ocrPillHint: 'Peringkat ubat berikut telah dibuat (boleh ubah dalam peti ubat)', ocrPillSaved: '✅ Jadual aktif — peringkat akan dihantar tepat masa',
  archiveTitle: '📄 Arkib laporan makmal', archiveView: 'Lihat',
  searching: 'AI menganalisis…', yellow: '▲ Berhati-hati · laraskan dahulu', carbs: 'Karbohidrat anggaran', kidney: 'Nota buah pinggang: natrium tersembunyi dalam kuah — toskan sos, jangan minum sup',
  order: 'Turutan makan terbaik (ketuk untuk tanda)', walkBtn: '⏱️ Selesai! Mula jalan 15 minit selepas makan',
  walkOn: 'Jalan selepas makan sedang berjalan', walkHint: 'Berjalan di tempat / senang santai',
  save: 'Simpan & kongsi dengan keluarga', gsTitle: 'Rekod gula pantas', slot: 'Slot masa', chips: ['Makan luar','Makan lebih','Lupa ubat','Baru senam','Demam','Pening'],
  bpTitle: 'Rekod BP pantas', sys: 'Sistolik', dia: 'Diastolik', hr: 'Nadi (bpm)',
  sosTitle: 'Pusat Kecemasan & Hari Sakit', sosExit: '✕ Keluar', hypoBtn: '🍬 Gula darah rendah (<3.9, gemar/peluh)', sickBtn: '🤒 Saya sakit hari ini (demam/muntah/cirit)',
  hypoStep: 'Makan 15g karbo pantas sekarang, kemudian mula pemasa ujian semula:', hypoConfirm: '✅ Sudah makan gula — mula pemasa 15 minit',
  retest: 'Masa tamat: uji gula semula. Masih < 3.9?', stillLow: 'Masih rendah (pusingan seterusnya)', recovered: 'Pulih ≥ 3.9 (selesai)',
  crisis: '🚨 2 pusingan tanpa pulih: HUBUNGI KHIDMAT KECEMASAN ATAU DOKTOR SEKARANG!',
  guardTitle: '⚠️ Notis keselamatan ubat — sahkan dengan pasukan rawatan dahulu', guard: 'Jika sakit dengan muntah/cirit-birit, perencat SGLT2 (dapagliflozin), metformin atau ACEI/ARB mungkin perlu disesuaikan sementara. Ini notis keselamatan, bukan arahan berhenti — sila hubungi doktor anda.',
  reportBtn: '👨‍⚕️ Jana laporan klinik 3 minit', r1: 'Pencapaian sasaran (90h)', r2: 'Lonjakan slot masa', r3: 'Peristiwa & kepatuhan', askDoc: '3 soalan untuk doktor anda',
  foodSearch: 'Cari makanan tempatan (Nasi Lemak / Nasi campur / Teh C…)', safeMeals: '⭐ Senarai makanan selamat “mata terpejam”', kthree: 'Panel tiga ginjal (hari ini)', sodium:'Natrium', potassium:'Kalium', protein:'Protein baik',
  famBind: 'Kod jemputan keluarga', famShields: 'Perisai komplikasi tahunan ABCDE', famRestock: 'Peti ubat & stok bahan', restockBtn: '🏥 Hubungi farmasi rakan kongsi',
  weightTitle: 'Pemeriksaan berat & bengkak', weightAlert: '⚠️ Berat naik > 2kg dalam 3 hari — risiko tahanan cecair. Sila sahkan dengan pasukan rawatan', weightOk: '✅ Direkodkan, untuk semakan pasukan rawatan',
  edemaNone: 'Tiada bengkak', edemaMild: 'Bengkak sedikit di buku lali', edemaSevere: 'Bengkak jelas',
  attrTitle: '💬 Atribusi punca AI (bahasa mudah)',
  attr1: 'Gula darah selepas makan malam 2.3 lebih tinggi daripada biasa — sebabnya sup berkentak dan tiada jalan selepas makan. Esok toskan sos sahaja; tidak perlu bimbang.',
  docBoard: '👨‍👩‍👧 Papan risiko doktor/keluarga', docTir: 'Kadar sasaran (14h)', docRisk: 'Metrik risiko utama', docEvents: 'Peristiwa (7h)', docSLA: 'Status SLA',
  ocrLipid: 'Panel lipid (4)', ocrRenal: 'Panel ginjal (3)', ocrSaved: '✅ Disimpan ke arkib laporan',
};
const LANGS = ['zh','en','ms'];
const LANG_LABEL = {zh:'华', en:'EN', ms:'BM'};
const t = (k) => (I18N[state.lang] && I18N[state.lang][k]) || I18N.zh[k];

/* ===================== router ===================== */
function doLogin(role){
  document.getElementById('view-login').classList.add('hidden');
  document.getElementById('view-app').classList.remove('hidden');
  renderHome(); renderEat(); renderLabs(); renderFamily();
  switchTab('home');
}
function switchTab(tab){
  ['home','eat','labs','family'].forEach(k=>{
    document.getElementById('tab-'+k).classList.toggle('hidden', k!==tab);
    const b=document.querySelector(`[data-nav="${k}"]`);
    b.classList.toggle('text-teal-700', k===tab); b.classList.toggle('text-slate-400', k!==tab);
  });
  if(tab==='home') renderHome();
}
function toggleLang(){
  state.lang = LANGS[(LANGS.indexOf(state.lang)+1) % LANGS.length];
  document.getElementById('lang-label').innerText = LANG_LABEL[state.lang];
  document.getElementById('txt-greeting').innerText = t('greet');
  document.getElementById('txt-clinic').innerText = t('clinic');
  document.getElementById('btn-sos-text').innerText = t('sos');
  ['home','eat','labs','family'].forEach(k=>document.getElementById('nav-'+k).innerText=t('nav')[k]);
  renderHome(); renderEat(); renderLabs(); renderFamily();
  // SOS overlay only re-renders when it is the active overlay (sheets at boot must survive)
  const ovHtml=document.getElementById('overlays').innerHTML;
  if(ovHtml.includes('sosTitle')||ovHtml.includes('15-15')) renderSOS();
}

/* ===================== tab 1: home ===================== */
/* presenter override: fixed demo time-slot (null = use real clock) */
let presenterSlot = null;
const SLOT_LABEL = {fasting:{zh:'早上 (空腹场景)',en:'Morning (fasting)',ms:'Pagi (puasa)'},
                    lunch:{zh:'中午 (午餐场景)',en:'Lunchtime',ms:'Tengah hari'},
                    dinner:{zh:'傍晚 (晚餐场景)',en:'Dinner',ms:'Makan malam'},
                    bedtime:{zh:'夜间 (睡前场景)',en:'Bedtime',ms:'Waktu tidur'}};
function timeSlot(){ return presenterSlot || (()=>{ const h=new Date().getHours(); if(h<11)return'fasting'; if(h<15)return'lunch'; if(h<21)return'dinner'; return'bedtime'; })(); }
function setPresenterSlot(slot){
  presenterSlot = slot;
  renderHome();
  const bar=document.getElementById('presenter-bar'); if(bar) renderPresenterBar();
}
function togglePresenterBar(){
  const bar=document.getElementById('presenter-bar');
  bar.classList.toggle('hidden');
  if(!bar.classList.contains('hidden')) renderPresenterBar();
}
function renderPresenterBar(){
  document.getElementById('presenter-bar').innerHTML = `
    <span class="text-xs font-bold text-slate-500 mr-1">🎬 演示时段:</span>
    ${Object.keys(SLOT_LABEL).map(s=>`<button onclick="setPresenterSlot('${s}')" class="px-2 py-1 rounded-lg text-xs font-bold ${presenterSlot===s?'bg-slate-900 text-white':'bg-slate-100 text-slate-600'}">${SLOT_LABEL[s][state.lang]||s}</button>`).join('')}
    <button onclick="setPresenterSlot(null)" class="px-2 py-1 rounded-lg text-xs font-bold ${presenterSlot===null?'bg-teal-700 text-white':'bg-slate-100 text-slate-600'}">${state.lang==='en'?'Real clock':state.lang==='ms'?'Jam sebenar':'真实时钟'}</button>`;
}
function aiCardText(){
  const s=timeSlot();
  if(s==='fasting') return t('cardFasting');
  if(s==='lunch') return t('aiLunch');
  if(s==='dinner') return t('cardDinner');
  return t('cardBedtime');
}
function glucoseLight(v){ return v<3.9?T.red : v>10?T.amber : T.green; }
function bpLight(s,d){ return (s>=180||d>=110)?T.red : (s>=140||d>=90)?T.amber : T.green; }

function renderHome(){
  const el=document.getElementById('tab-home');
  const g=state.glucose, gl=glucoseLight(g.value), bl=bpLight(state.bp.sys,state.bp.dia);
  const waterPct=Math.min(100,Math.round(state.waterMl/1500*100));
  el.innerHTML = `
  <div class="bg-white p-4 rounded-2xl border border-slate-200">
    <div class="flex items-center justify-between">
      <div><span class="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">● ${t('ringTitle')}</span>
      <div class="text-4xl font-extrabold text-slate-900 mt-1 tabular-nums">82% <span class="text-xs font-normal text-slate-500">${t('ringSub')}</span></div></div>
      <div class="w-14 h-14 rounded-full border-4 border-emerald-600 flex items-center justify-center font-extrabold text-emerald-700">棒!</div>
    </div>
    <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
      <span>${t('familyFeed')}</span><span class="text-rose-600 font-bold">${t('liked')}</span></div>
  </div>

  <div id="walk-banner" class="${state.walkTimer?'':'hidden'} bg-emerald-700 text-white p-4 rounded-2xl shadow-md">
    <div class="flex items-center justify-between">
      <div><div class="text-xs font-bold text-emerald-200">⏱️ ${t('walkOn')}</div>
      <div class="text-sm font-bold mt-0.5">${t('walkHint')}</div></div>
      <div class="text-3xl font-extrabold tabular-nums" id="walk-countdown">15:00</div>
    </div>
  </div>

  <div class="bg-teal-50/80 border border-teal-200 p-4 rounded-2xl">
    <div class="text-xs font-bold text-teal-800">💡 AI 今日行动卡 (${(SLOT_LABEL[timeSlot()]||{})[state.lang]||''} · ${timeSlot()})</div>
    <p class="text-base text-slate-800 font-medium mt-1.5 leading-relaxed" id="ai-card-text">${aiCardText()}</p>
    <div class="mt-3 flex gap-2">
      <button onclick="openCamera()" class="flex-1 py-3 min-h-[48px] bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold rounded-xl">${t('shootPlate')}</button>
      <button onclick="switchTab('labs')" class="flex-1 py-3 min-h-[48px] bg-white border-2 border-teal-700 text-teal-800 text-sm font-bold rounded-xl">${t('seeTrend')}</button>
    </div>
    <button onclick="openKnowledgeHub()" class="mt-2 w-full py-2.5 min-h-[44px] bg-white/70 border border-teal-200 text-teal-800 text-xs font-bold rounded-xl">📚 ${state.lang==='en'?'Learn: kidney · glucose · BP · lipids':state.lang==='ms'?'Belajar: buah pinggang · gula · BP · lemak':'📚 学一点：肾病 · 血糖 · 血压 · 血脂'}</button>
  </div>

  <div class="bg-white p-4 rounded-2xl border border-slate-200">
    <div class="flex items-center justify-between mb-2">
      <span class="text-base font-bold text-slate-900">💊 ${t('medTitle')}</span>
      <button id="btn-meds" onclick="takeAllMeds()" class="px-4 py-2.5 min-h-[48px] ${state.medsTaken?'bg-emerald-700':'bg-slate-900 hover:bg-slate-800'} text-white text-sm font-bold rounded-xl transition">${state.medsTaken?t('taken'):t('takeAll')}</button>
    </div>
    <div class="text-sm text-slate-600 space-y-1">
      <div>• 二甲双胍 <span class="text-slate-400">(Metformin 500mg · 随餐)</span></div>
      <div>• 达格列净 <span class="text-slate-400">(Dapagliflozin 10mg · 护肾降糖)</span></div>
    </div>
  </div>

  ${state.ckd?`
  <div class="bg-white p-4 rounded-2xl border border-slate-200">
    <div class="flex items-center justify-between mb-1"><span class="text-base font-bold text-slate-900">💧 ${t('waterTitle')}</span>
      <span class="text-xs text-slate-500">${t('waterGoal')}</span></div>
    <div class="h-4 rounded-full bg-slate-100 overflow-hidden mb-3"><div class="h-full ${waterPct>=90?'bg-amber-500':'bg-sky-500'} rounded-full" style="width:${waterPct}%"></div></div>
    <div class="flex gap-2">
      <button onclick="addWater(150)" class="flex-1 py-3 min-h-[48px] bg-sky-50 border-2 border-sky-200 text-sky-800 font-bold rounded-xl active:scale-95">+150ml</button>
      <button onclick="addWater(250)" class="flex-1 py-3 min-h-[48px] bg-sky-50 border-2 border-sky-200 text-sky-800 font-bold rounded-xl active:scale-95">+250ml</button>
    </div>
    <div class="mt-2 text-sm font-bold text-sky-800 tabular-nums" id="water-val">${state.waterMl} ml (${waterPct}%)</div>
  </div>`:''}

  ${state.ckd?`
  <div class="bg-white p-4 rounded-2xl border border-slate-200">
    <div class="text-base font-bold text-slate-900 mb-2">⚖️ ${t('weightTitle')}</div>
    <div class="flex items-center gap-2 mb-3">
      <input id="w-val" type="number" step="0.1" inputmode="decimal" autocomplete="off" placeholder="62.0…" class="w-28 px-3 py-3 text-2xl font-extrabold tabular-nums border-2 border-slate-300 focus:border-[#0F766E] rounded-xl outline-none" onchange="saveWeight(this.value)"/>
      <span class="text-sm text-slate-500 font-bold">kg</span>
      <span class="text-xs text-slate-400">3 日前 60.1 kg</span>
    </div>
    <div class="grid grid-cols-3 gap-2 text-xs font-bold">
      ${[[0,t('edemaNone'),state.edema===0],[1,t('edemaMild'),state.edema===1],[2,t('edemaSevere'),state.edema===2]].map(([v,n,on])=>`
      <button onclick="saveEdema(${v})" class="py-3 min-h-[48px] rounded-xl border-2 ${on?'border-teal-700 bg-teal-50 text-teal-800':'border-slate-200 bg-slate-50 text-slate-500'}">${n}</button>`).join('')}
    </div>
    <div id="weight-note" class="mt-2 text-xs font-bold ${state.weight3d>2?'text-amber-700':'text-emerald-700'}">${state.weight3d>2?t('weightAlert'):''}</div>
  </div>`:''}

  <div class="bg-white p-4 rounded-2xl border-2 border-teal-200">
    <div class="text-sm font-bold text-teal-800 mb-1">${t('attrTitle')}</div>
    <p class="text-sm text-slate-700 leading-relaxed">${t('attr1')}</p>
  </div>

  <div class="grid grid-cols-2 gap-3">
    <div class="bg-white p-4 rounded-2xl border border-slate-200">
      <div class="text-xs text-slate-500 font-medium">🩸 ${t('glucose')}</div>
      <div class="text-4xl font-extrabold mt-1 tabular-nums" style="color:${gl.fg}" id="home-glucose">${g.value} <span class="text-xs font-normal text-slate-500">mmol/L</span></div>
      <div class="mt-1">${light(g.value<3.9?'red':g.value>10?'amber':'green')}</div>
      <button onclick="openSheet('sheet-glucose')" class="mt-2.5 w-full py-2.5 min-h-[48px] bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold rounded-xl">${t('recGlucose')}</button>
    </div>
    <div class="bg-white p-4 rounded-2xl border border-slate-200">
      <div class="text-xs text-slate-500 font-medium">💓 ${t('bp')}</div>
      <div class="text-4xl font-extrabold mt-1 tabular-nums" style="color:${bl.fg}" id="home-bp">${state.bp.sys}/${state.bp.dia} <span class="text-xs font-normal text-slate-500">mmHg</span></div>
      <div class="mt-1">${light(bpLight(state.bp.sys,state.bp.dia)===T.red?'red':(state.bp.sys>=140||state.bp.dia>=90)?'amber':'green')}</div>
      <button onclick="openSheet('sheet-bp')" class="mt-2.5 w-full py-2.5 min-h-[48px] bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold rounded-xl">${t('recBP')}</button>
    </div>
  </div>`;
}
function takeAllMeds(){
  state.medsTaken=true; renderHome();
  recordEvent('med_taken', {slot: timeSlot(), at: new Date().toISOString()});
  if(navigator.vibrate) navigator.vibrate(60);
}
function addWater(ml){
  state.waterMl=Math.min(1500,state.waterMl+ml); renderHome();
  recordEvent('water_intake', {ml});
}
function saveWeight(v){
  const w=parseFloat(v);
  if(!w){ renderHome(); return; }
  state.weight3d=Math.round((w-60.1)*10)/10; renderHome();
  recordEvent('weight', {kg: w, delta3d: state.weight3d});
}
function saveEdema(v){ state.edema=v; renderHome(); recordEvent('edema_selfcheck', {level: v}); }

/* ===================== tab 2: eat ===================== */
const SAFE_MEALS=[['Nasi Campur (少饭去皮)','amber'],['蒸鱼套餐 · Steamed fish set','green'],['清汤面 (少油)','green']];
function renderEat(){
  const el=document.getElementById('tab-eat');
  el.innerHTML=`
  <div class="bg-white p-4 rounded-2xl border border-slate-200">
    <div class="text-base font-bold text-slate-900 mb-2">🍱 AI 餐盘识别 + 本地外食红绿灯</div>
    <button onclick="openCamera()" class="w-full py-4 min-h-[56px] bg-[#0F766E] hover:bg-teal-800 active:scale-95 text-white text-lg font-bold rounded-2xl shadow-md">📸 ${t('camTitle')}</button>
    <input type="search" placeholder="${t('foodSearch')}" class="mt-3 w-full px-4 py-3 text-base border-2 border-slate-300 focus:border-[#0F766E] rounded-xl outline-none" />
    <div class="mt-3 space-y-2 text-sm">
      ${[['Nasi Lemak 椰浆饭','amber'],['Mixed Rice 杂菜饭','amber'],['Teh C Kosong 无糖拉茶','green'],['Char Kuey Teow 炒粿条','red']].map(([n,k])=>`
      <div class="flex items-center justify-between px-3 py-2.5 rounded-xl border border-slate-200">${n} ${light(k)}</div>`).join('')}
    </div>
  </div>
  <div class="bg-white p-4 rounded-2xl border border-slate-200">
    <div class="text-base font-bold text-slate-900 mb-2">${t('safeMeals')}</div>
    ${SAFE_MEALS.map(([n,k])=>`<div class="flex items-center justify-between px-3 py-2.5 mb-2 rounded-xl bg-slate-50 border border-slate-200 text-sm">${n} ${light(k)}</div>`).join('')}
  </div>
  ${state.ckd?`
  <div class="bg-white p-4 rounded-2xl border border-slate-200">
    <div class="text-base font-bold text-purple-900 mb-3">🛡️ ${t('kthree')}</div>
    ${[['🧂 '+t('sodium'),'62%','bg-purple-600'],['🍌 '+t('potassium'),'48%','bg-purple-500'],['🥚 '+t('protein'),'71%','bg-purple-400']].map(([n,w,c])=>`
    <div class="mb-3"><div class="flex justify-between text-sm text-slate-600 mb-1"><span>${n}</span><span class="font-bold">${w}</span></div>
    <div class="h-3 rounded-full bg-slate-100 overflow-hidden"><div class="h-full ${c}" style="width:${w}"></div></div></div>`).join('')}
  </div>`:''}`;
}

/* ===================== tab 3: labs ===================== */
function renderLabs(){
  const el=document.getElementById('tab-labs');
  const hist=[
    ['今天 14:15 · 午餐后2h','10.8 mmol/L',T.amber,'🍱 关联午餐：杂菜饭 (碳水 68g)','⏱️ 已完成餐后散步 15m'],
    ['今天 07:30 · 晨起空腹','6.4 mmol/L',T.green,'💊 已服晨起降压/降糖药','✅ 达标，已同步给女儿'],
    ['昨天 22:30 · 睡前急测','3.6 mmol/L',T.red,'🏃 傍晚快走 45 分钟未加餐','🚨 已执行 15-15 急救回升至 5.2'],
  ];
  el.innerHTML=`
  <div class="bg-white p-4 rounded-2xl border border-slate-200">
    <div class="flex items-center justify-between mb-3">
      <span class="text-base font-bold text-slate-900">${t('board4')}</span>
      <button onclick="openSheet('sheet-report')" class="px-3 py-2.5 min-h-[48px] bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl">${t('reportBtn')}</button>
    </div>
    <div class="grid grid-cols-4 gap-1.5 mb-3" id="metric-switcher">
      ${['🩸 血糖','💓 血压','🧪 血脂','🛡️ 肾功能'].map((n,i)=>`
      <button onclick="switchMetric(${i})" data-metric="${i}" class="py-2.5 min-h-[48px] text-xs font-bold rounded-xl ${i===0?'bg-teal-700 text-white':'bg-slate-100 text-slate-600'}">${n}</button>`).join('')}
    </div>
    <div id="metric-panel"></div>
  </div>
  <div class="bg-white p-4 rounded-2xl border border-slate-200">
    <div class="text-base font-bold text-slate-900 mb-3">${t('histTitle')}</div>
    ${hist.map(([time,val,lk,ctx,act])=>`
    <div class="mb-2.5 p-3 rounded-xl border border-slate-200">
      <div class="flex items-center justify-between"><span class="text-xs text-slate-500 font-bold">${time}</span>${light(lk==='red'?'red':lk==='amber'?'amber':'green')}</div>
      <div class="text-xl font-extrabold tabular-nums mt-0.5" style="color:${lk.fg}">${val}</div>
      <div class="text-xs text-slate-600 mt-1">${ctx}</div>
      <div class="text-xs text-slate-500 mt-0.5">${act}</div>
    </div>`).join('')}
  </div>
  <div class="bg-white p-4 rounded-2xl border-2 border-teal-200">
    <div class="text-sm font-bold text-teal-800 mb-1">${t('attrTitle')}</div>
    <p class="text-sm text-slate-700 leading-relaxed">${t('attr1')}</p>
  </div>
  ${doctorDashboard()}
  ${labArchiveWall()}
  <button onclick="openKnowledgeHub()" class="w-full py-4 min-h-[56px] bg-white border-2 border-teal-300 hover:border-teal-600 text-teal-800 text-base font-bold rounded-2xl active:scale-95">📚 ${state.lang==='en'?'Health knowledge':state.lang==='ms'?'Pengetahuan kesihatan':'健康知识库'} (肾病 · 血糖 · 血压 · 血脂)</button>`;
  switchMetric(0);
}
function doctorDashboard(){
  return `
  <div class="bg-white p-4 rounded-2xl border border-slate-200">
    <div class="text-base font-bold text-slate-900 mb-3">${t('docBoard')}</div>
    <div class="overflow-x-auto -mx-1 px-1">
      <table class="w-full text-xs">
        <thead><tr class="text-left text-slate-500 border-b border-slate-200">
          <th class="py-2 pr-2 font-bold">${t('docCol')}</th><th class="py-2 pr-2 font-bold">${t('docTir')}</th>
          <th class="py-2 pr-2 font-bold">${t('docRisk')}</th><th class="py-2 pr-2 font-bold">${t('docEvents')}</th>
          <th class="py-2 font-bold">${t('docSLA')}</th></tr></thead>
        <tbody class="divide-y divide-slate-100">
          <tr>
            <td class="py-2.5 pr-2"><div class="font-bold text-slate-800">陈先生 · 58</div><div class="text-[10px] text-slate-400">T2DM+CKD2+HTN</div></td>
            <td class="py-2.5 pr-2 tabular-nums font-bold">82%</td>
            <td class="py-2.5 pr-2"><span class="text-amber-700 font-bold">▲</span> HbA1c 6.8 · uACR 4.2 · LDL 2.1</td>
            <td class="py-2.5 pr-2 tabular-nums">低血糖 1 · 生病日 1 · 漏药 0</td>
            <td class="py-2.5">${light('amber')}</td>
          </tr>
          <tr>
            <td class="py-2.5 pr-2"><div class="font-bold text-slate-800">Siti Aminah · 46</div><div class="text-[10px] text-slate-400">T2DM+HTN</div></td>
            <td class="py-2.5 pr-2 tabular-nums font-bold">71%</td>
            <td class="py-2.5 pr-2"><span class="text-amber-700 font-bold">▲</span> 达格列净余 3 天</td>
            <td class="py-2.5 pr-2 tabular-nums">低血糖 0 · 生病日 0 · 漏药 2</td>
            <td class="py-2.5">${light('amber')}</td>
          </tr>
          <tr>
            <td class="py-2.5 pr-2"><div class="font-bold text-slate-800">Lim Ah Kow · 63</div><div class="text-[10px] text-slate-400">T2DM+CKD3a</div></td>
            <td class="py-2.5 pr-2 tabular-nums font-bold">88%</td>
            <td class="py-2.5 pr-2"><span class="text-emerald-700 font-bold">●</span> eGFR 52 · uACR 8.9</td>
            <td class="py-2.5 pr-2 tabular-nums">低血糖 0 · 生病日 0 · 漏药 0</td>
            <td class="py-2.5">${light('green')}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="text-[10px] text-slate-400 mt-2">演示数据 · 真实使用需机构授权与 Consent 校验 (FHIR R4)</p>
  </div>`;
}
function switchMetric(i){
  document.querySelectorAll('[data-metric]').forEach((b,j)=>{
    b.className = `py-2.5 min-h-[48px] text-xs font-bold rounded-xl ${j===i?'bg-teal-700 text-white':'bg-slate-100 text-slate-600'}`;
  });
  const panels=[
    `<div class="text-sm text-slate-700 leading-relaxed">最近 14 天血糖趋势 (目标 4.4–10.0 mmol/L)<div class="mt-2 flex items-end gap-1 h-24">${Array.from({length:14},(_,d)=>`<div class="flex-1 rounded-t ${[11.4,6.2,7.8,5.9,8.6,6.4,4.9,7.2,6.1,10.8,6.6,5.4,7.9,6.4][d]>10?'bg-amber-400':[11.4,6.2,7.8,5.9,8.6,6.4,4.9,7.2,6.1,10.8,6.6,5.4,7.9,6.4][d]<4.4?'bg-red-500':'bg-emerald-500'}" style="height:${[11.4,6.2,7.8,5.9,8.6,6.4,4.9,7.2,6.1,10.8,6.6,5.4,7.9,6.4][d]*7}%"></div>`).join('')}</div></div>`,
    `<div class="text-sm text-slate-700">近 14 天血压：平均 128/79 mmHg，晨起高峰已达标 ✅</div>`,
    `<div class="text-sm text-slate-700">LDL-C 2.1 ● 达标 · TG 1.4 ● 达标 · HDL-C 1.0 ▲ 偏低 · TC 4.3 ● 达标</div>`,
    `<div class="text-sm text-slate-700 leading-relaxed">eGFR 68 mL/min ▲ · uACR 4.2 mg/mmol ▲ (微量白蛋白轻度升高)<br/><span class="text-purple-700 font-bold">🛡️ 护肾提示：建议切换为 控糖 + 低盐优质低蛋白护肾模式（请与护理团队确认）</span></div>`,
  ];
  document.getElementById('metric-panel').innerHTML=panels[i];
}

/* ===================== tab 4: family ===================== */
function renderFamily(){
  const el=document.getElementById('tab-family');
  const shields=[['血糖 HbA1c','●','emerald',true],['血压 BP','●','emerald',true],['血脂 LDL','●','emerald',true],['护肾 uACR','▲','amber',true],['眼底 Eye','◆','red',true]];
  el.innerHTML=`
  <div class="bg-white p-4 rounded-2xl border border-slate-200">
    <div class="text-base font-bold text-slate-900 mb-2">🔗 ${t('famBind')}</div>
    <div class="text-4xl font-extrabold tracking-[0.3em] text-teal-700 tabular-nums text-center py-3 bg-teal-50 rounded-xl">4 8 2 9 1 7</div>
    <p class="text-xs text-slate-500 mt-2 text-center">女儿佳敏已绑定 · WhatsApp 分享卡片可复用此码</p>
  </div>
  <div class="bg-white p-4 rounded-2xl border border-slate-200">
    <div class="text-base font-bold text-slate-900 mb-3">🛡️ ${t('famShields')}</div>
    <div class="grid grid-cols-5 gap-2 text-center">
      ${shields.map(([n,s,c])=>`<div class="p-2 rounded-xl ${c==='amber'?'bg-amber-50 animate-pulse':c==='red'?'bg-red-50':'bg-emerald-50'}">
        <div class="text-2xl">${s}</div><div class="text-[10px] font-bold text-slate-600 mt-1 leading-tight">${n}</div></div>`).join('')}
    </div>
    <p class="text-xs text-slate-500 mt-2">眼底检查已超期 → 建议预约附近合作诊所眼底筛查</p>
  </div>
  <div class="bg-white p-4 rounded-2xl border border-slate-200">
    <div class="text-base font-bold text-slate-900 mb-2">💊 ${t('famRestock')}</div>
    <div class="text-sm text-slate-600 mb-3">• 达格列净 10mg — 剩余 <span class="text-red-700 font-bold">4 天</span> · 血糖试纸 — 剩余 12 天</div>
    <button class="w-full py-3 min-h-[48px] bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold rounded-xl active:scale-95">${t('restockBtn')}</button>
  </div>`;
}

/* ===================== sheets & overlays ===================== */
function openSheet(id){ const el=document.getElementById(id); if(el) el.classList.remove('hidden'); }
function closeSheet(id){ const el=document.getElementById(id); if(el) el.classList.add('hidden'); }

/* ---- camera / AI meal + lab OCR + device OCR + med box (simulated) ---- */
const CAM_MODES = ['food','lab','device','pill'];
let camMode = 'food';
function swipeCam(dir){
  let i = CAM_MODES.indexOf(camMode);
  i = dir==='left' ? Math.min(CAM_MODES.length-1, i+1) : Math.max(0, i-1);
  camMode = CAM_MODES[i];
  renderCamTabs();
}
function renderCamTabs(){
  CAM_MODES.forEach(m=>{
    const b=document.getElementById('cam-tab-'+m); if(!b) return;
    b.className = `px-3 py-2.5 min-h-[44px] text-sm font-bold rounded-xl ${camMode===m?'bg-teal-600 text-white':'bg-slate-800 text-slate-300'}`;
  });
  const frame=document.getElementById('cam-frame');
  if(frame) frame.textContent = {food:'🍛',lab:'📋',device:'📟',pill:'💊'}[camMode];
  const shoot=document.getElementById('btn-shoot');
  if(shoot) shoot.innerText = {food:t('simShoot'),
    lab:'📄 '+(state.lang==='en'?'Simulate lab report scan':'模拟拍摄化验单'),
    device:'📟 '+(state.lang==='en'?'Simulate device scan':'模拟拍摄血压计屏幕'),
    pill:'💊 '+(state.lang==='en'?'Simulate med box scan':'模拟拍摄药盒/药袋')}[camMode];
}
function openCamera(){
  camMode = 'food';
  const ov=document.getElementById('transient-overlay');
  ov.innerHTML=`
  <div id="cam-view" class="absolute inset-0 bg-slate-900/95 z-40 flex flex-col items-center justify-center px-6"
       ontouchstart="camTouchStart(event)" ontouchend="camTouchEnd(event)" onmousedown="camTouchStart(event)" onmouseup="camTouchEnd(event)">
    <div class="text-white text-lg font-bold mb-2">${t('camTitle')}</div>
    <div class="text-slate-300 text-sm mb-1">${t('camSwipeHint')}</div>
    <div class="flex gap-2 mb-4">
      <button id="cam-tab-food" onclick="camMode='food';renderCamTabs()" class="px-3 py-2.5 min-h-[44px] text-sm font-bold rounded-xl bg-teal-600 text-white">${t('camModeFood')}</button>
      <button id="cam-tab-lab" onclick="camMode='lab';renderCamTabs()" class="px-3 py-2.5 min-h-[44px] text-sm font-bold rounded-xl bg-slate-800 text-slate-300">${t('camModeLab')}</button>
      <button id="cam-tab-device" onclick="camMode='device';renderCamTabs()" class="px-3 py-2.5 min-h-[44px] text-sm font-bold rounded-xl bg-slate-800 text-slate-300">${t('camModeDevice')}</button>
      <button id="cam-tab-pill" onclick="camMode='pill';renderCamTabs()" class="px-3 py-2.5 min-h-[44px] text-sm font-bold rounded-xl bg-slate-800 text-slate-300">${t('camModePill')}</button>
    </div>
    <div class="w-56 h-56 rounded-3xl border-4 border-dashed border-teal-400 flex items-center justify-center text-7xl mb-6" id="cam-frame">🍛</div>
    <button id="btn-shoot" onclick="simulateScan(this)" class="px-6 py-4 min-h-[56px] bg-[#0F766E] hover:bg-teal-700 text-white text-lg font-bold rounded-2xl">${t('simShoot')}</button>
    <button onclick="closeOverlay()" aria-label="Close overlay" class="mt-4 text-slate-400 text-sm underline min-h-[44px] min-w-[44px]">${t('sosExit')}</button>
  </div>`;
}
let scanTimer=null;
let camSwipeX=null;
function camTouchStart(e){ camSwipeX = (e.touches?e.touches[0].clientX:e.clientX); }
function camTouchEnd(e){
  if(camSwipeX===null) return;
  const x=(e.changedTouches?e.changedTouches[0].clientX:e.clientX);
  if(camSwipeX-x>40) swipeCam('left'); else if(x-camSwipeX>40) swipeCam('right');
  camSwipeX=null;
}
function closeOverlay(){ document.getElementById('transient-overlay').innerHTML=''; }
function simulateScan(btn){
  btn.disabled=true;
  const targetEl=()=>document.getElementById('transient-overlay');
  const mode = camMode;
  const glyphs={food:'🍛',lab:'📋',device:'📟',pill:'💊'};
  if(document.getElementById('cam-frame')) document.getElementById('cam-frame').textContent = glyphs[mode];
  btn.innerText=t('searching');
  if(scanTimer) clearTimeout(scanTimer);
  scanTimer=setTimeout(()=>{
    const ov=document.getElementById('transient-overlay');
    if(mode==='device'){
      // simulated BP/glucose meter screen OCR → value confirmation dialog
      ov.innerHTML=`
      <div class="absolute inset-0 bg-slate-900/80 z-40 flex flex-col justify-end">
        <div class="bg-[#F4F6F9] rounded-t-3xl p-5 space-y-3">
          <div class="flex items-center justify-between"><span class="text-lg font-extrabold text-slate-900">📟 ${t('ocrDeviceTitle')}</span>
            <button onclick="closeOverlay()" aria-label="Close" class="text-slate-400 text-2xl px-2 min-h-[48px] min-w-[48px]">✕</button></div>
          <div class="text-xs text-slate-500">${t('ocrDeviceHint')}</div>
          <div class="grid grid-cols-2 gap-3">
            <div class="p-4 bg-white rounded-2xl border border-slate-200">
              <div class="text-xs font-bold text-slate-500 mb-1">💓 血压计</div>
              <div class="text-3xl font-extrabold tabular-nums text-emerald-700">132 / 84</div>
              <div class="text-xs text-slate-500 mt-0.5">心率 <span class="font-bold tabular-nums">74</span> bpm</div>
            </div>
            <div class="p-4 bg-white rounded-2xl border border-slate-200">
              <div class="text-xs font-bold text-slate-500 mb-1">🩸 血糖仪</div>
              <div class="text-3xl font-extrabold tabular-nums text-emerald-700">6.7</div>
              <div class="text-xs text-slate-500 mt-0.5">mmol/L · 空腹</div>
            </div>
          </div>
          <button id="dev-confirm" onclick="confirmDeviceOCR()" class="w-full py-4 min-h-[56px] bg-[#0F766E] hover:bg-teal-800 text-white text-lg font-bold rounded-xl">${t('ocrConfirm')}</button>
        </div>
      </div>`;
      return;
    }
    if(mode==='pill'){
      const pills=[['二甲双胍 500mg','早餐后 · 午餐后 · 晚餐后','bg-sky-50 border-sky-200 text-sky-800'],
                   ['达格列净 10mg','早餐后 每日1次','bg-purple-50 border-purple-200 text-purple-800'],
                   ['洛汀新 5mg','睡前 每日1次','bg-emerald-50 border-emerald-200 text-emerald-800']];
      ov.innerHTML=`
      <div class="absolute inset-0 bg-slate-900/80 z-40 flex flex-col justify-end">
        <div class="bg-[#F4F6F9] rounded-t-3xl p-5 max-h-[90%] overflow-y-auto no-scrollbar space-y-3">
          <div class="flex items-center justify-between"><span class="text-lg font-extrabold text-slate-900">💊 ${t('ocrPillTitle')}</span>
            <button onclick="closeOverlay()" aria-label="Close" class="text-slate-400 text-2xl px-2 min-h-[48px] min-w-[48px]">✕</button></div>
          <div class="text-xs text-slate-500">${t('ocrPillHint')}</div>
          ${pills.map(([n,s,c])=>`<div class="p-3 bg-white rounded-xl border border-slate-200">
            <div class="text-sm font-extrabold text-slate-900">${n}</div>
            <div class="text-xs font-bold mt-1 px-2 py-1 rounded-lg inline-block border ${c}">⏰ ${s}</div></div>`).join('')}
          <button onclick="confirmPillOCR()" class="w-full py-4 min-h-[56px] bg-[#0F766E] hover:bg-teal-800 text-white text-lg font-bold rounded-xl">${t('ocrConfirm')}</button>
        </div>
      </div>`;
      return;
    }
    if(mode==='lab'){
      const rows=[['LDL-C','2.1','green','●'],['甘油三酯 TG','1.4','green','●'],['HDL-C','1.0','amber','▲'],['总胆固醇 TC','4.3','green','●'],
                  ['血肌酐 Creatinine','102','amber','▲'],['eGFR','68','amber','▲'],['uACR','4.2','amber','▲']];
      ov.innerHTML=`
      <div class="absolute inset-0 bg-slate-900/80 z-40 flex flex-col justify-end">
        <div class="bg-[#F4F6F9] rounded-t-3xl p-5 max-h-[90%] overflow-y-auto no-scrollbar space-y-3">
          <div class="flex items-center justify-between"><span class="text-lg font-extrabold text-slate-900">📄 ${t('ocrTitle')}</span>
            <button onclick="closeOverlay()" aria-label="Close" class="text-slate-400 text-2xl px-2 min-h-[48px] min-w-[48px]">✕</button></div>
          <div class="grid grid-cols-2 gap-2">
            ${rows.map(([n,v,k,s])=>`<div class="p-3 rounded-xl border border-slate-200 bg-white">
              <div class="text-xs text-slate-500 font-bold">${n}</div>
              <div class="text-xl font-extrabold tabular-nums" style="color:${T[k].fg}">${v}</div>
              <div class="text-xs font-bold" style="color:${T[k].fg}">${s} ${state.lang==='en'?T[k].en:T[k].zh}</div></div>`).join('')}
          </div>
          <div class="p-3 bg-purple-100 text-purple-900 text-sm font-bold rounded-lg">🛡️ ${t('kthree')}: eGFR/uACR 升高 — 建议切换 控糖 + 低盐优质低蛋白护肾模式（请与医护确认）</div>
          <div class="text-xs text-slate-500">${t('ocrSaved')} · 2026-11-10 综合复查报告 (Sunway Medical)</div>
          <button onclick="closeOverlay();switchTab('labs')" class="w-full py-4 min-h-[56px] bg-[#0F766E] hover:bg-teal-800 text-white text-base font-bold rounded-xl">📊 ${t('nav').labs}</button>
        </div>
      </div>`;
      return;
    }
    ov.innerHTML=`
    <div class="absolute inset-0 bg-slate-900/80 z-40 flex flex-col justify-end">
      <div class="bg-[#F4F6F9] rounded-t-3xl p-5 max-h-[88%] overflow-y-auto no-scrollbar space-y-3">
        <div class="flex items-center justify-between">
          <span class="px-3 py-1 bg-amber-600 text-white text-sm font-bold rounded-full">▲ ${t('yellow')}</span>
          <span class="text-sm font-bold text-slate-700">${t('carbs')}: <span class="tabular-nums">68.5g</span></span>
        </div>
        <h2 class="text-lg font-extrabold text-slate-900">Nasi Campur (杂菜饭：白米饭 + 咖喱鸡 + 清炒包菜 + 卤豆腐)</h2>
        <div class="px-3 py-2 bg-purple-100 text-purple-900 text-sm font-bold rounded-lg">🛡️ ${t('kidney')}</div>
        <div class="bg-white p-4 rounded-2xl border border-slate-200 space-y-2.5">
          <div class="text-xs font-bold text-slate-500 uppercase">${t('order')}</div>
          <label class="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-emerald-50"><input type="checkbox" class="w-5 h-5 accent-emerald-700"/><span class="text-base text-slate-800">1. 先吃清炒包菜 <span class="text-emerald-700 font-bold">(● 绿灯)</span></span></label>
          <label class="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-emerald-50"><input type="checkbox" class="w-5 h-5 accent-emerald-700"/><span class="text-base text-slate-800">2. 再吃卤豆腐与去皮鸡肉 <span class="text-amber-700 font-bold">(▲ 黄灯)</span></span></label>
          <label class="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-emerald-50"><input type="checkbox" class="w-5 h-5 accent-emerald-700"/><span class="text-base text-slate-800">3. 最后吃剩余 2/3 米饭 (拨出 1/3) <span class="text-red-700 font-bold">(◆ 红灯)</span></span></label>
          <button onclick="startWalk();closeOverlay()" class="w-full py-4 min-h-[56px] bg-emerald-700 hover:bg-emerald-800 text-white text-base font-extrabold rounded-xl shadow-sm">${t('walkBtn')}</button>
        </div>
        <button onclick="closeOverlay()" class="w-full py-3 text-slate-500 text-sm underline">${t('sosExit')}</button>
      </div>
    </div>`;
  }, 900);
}

/* ---- voice long-press entry (simulated) ---- */
let voicePressTimer=null, voicePressed=false;
function openVoiceSheet(){
  const ov=document.getElementById('transient-overlay');
  ov.innerHTML=`
  <div class="absolute inset-0 bg-slate-900/80 z-40 flex flex-col items-center justify-center px-6">
    <div id="voice-box" class="w-40 h-40 rounded-full bg-[#0F766E] flex items-center justify-center text-6xl text-white select-none cursor-pointer"
         ontouchstart="voiceStart(event)" ontouchend="voiceEnd(event)" onmousedown="voiceStart(event)" onmouseup="voiceEnd(event)">${t('voiceHint').split(' ')[0]}</div>
    <div id="voice-status" class="text-white text-base font-bold mt-6">${t('voiceHint')}</div>
    <div id="voice-result" class="hidden mt-4 bg-white rounded-2xl p-4 w-full max-w-[320px]">
      <div class="text-xs font-bold text-slate-500 uppercase mb-1">${t('voiceResult')}</div>
      <div class="text-base font-bold text-slate-900">${t('voiceParsed')}</div>
      <div class="text-sm text-emerald-700 font-bold mt-2">${t('voiceApplied')}</div>
      <button onclick="closeOverlay();renderHome()" class="mt-3 w-full py-3.5 min-h-[48px] bg-[#0F766E] text-white font-bold rounded-xl">${t('save')}</button>
    </div>
    <button onclick="closeOverlay()" aria-label="Close overlay" class="mt-4 text-slate-400 text-sm underline min-h-[44px] min-w-[44px]">${t('sosExit')}</button>
  </div>`;
}
function voiceStart(e){ e.preventDefault&&e.preventDefault();
  voicePressed=false;
  voicePressTimer=setTimeout(()=>{
    voicePressed=true;
    const b=document.getElementById('voice-box'); if(b) b.classList.add('animate-pulse','scale-110');
    const s=document.getElementById('voice-status'); if(s) s.innerText=t('voiceListening');
  },400);
}
function voiceEnd(){
  clearTimeout(voicePressTimer);
  if(!voicePressed) return;
  const b=document.getElementById('voice-box'); if(b) b.classList.remove('animate-pulse','scale-110');
  const s=document.getElementById('voice-status'); if(s) s.innerText='';
  setTimeout(()=>{ const r=document.getElementById('voice-result'); if(r) r.classList.remove('hidden');
    state.glucose={value:6.5,slot:'空腹'}; state.bp={sys:130,dia:85,hr:76}; },400);
}

/* ---- central button: click = camera, long-press ≥600ms = voice entry ---- */
let camLongPressTimer=null, camLongPressed=false;
function voiceLongPressStart(e){
  camLongPressed=false;
  camLongPressTimer=setTimeout(()=>{
    camLongPressed=true;
    if(typeof e!=='undefined' && e.preventDefault) e.preventDefault();
    openVoiceSheet();
  },600);
}
function voiceLongPressEnd(){
  clearTimeout(camLongPressTimer);
}
function startWalk(){
  switchTab('home');
  if(state.walkTimer) clearInterval(state.walkTimer);
  let s=15*60;
  const tick=()=>{ s--;
    const el=document.getElementById('walk-countdown');
    if(!el){ clearInterval(state.walkTimer); state.walkTimer=null; return; }
    el.innerText = `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
    if(s<=0){ clearInterval(state.walkTimer); state.walkTimer=null;
      const b=document.getElementById('walk-banner'); if(b) b.classList.add('hidden');
      alert('15 分钟微运动完成！记得餐后 2 小时测一次血糖 🩸'); }
  };
  state.walkTimer=setInterval(tick,1000);
  const b=document.getElementById('walk-banner'); if(b) b.classList.remove('hidden');
}

/* ---- clinic report export (print/PDF + clipboard) ---- */
function printReport(){
  window.print();
}
function copyReport(){
  const txt = '本次看诊建议问医生的 3 个问题:\n1. uACR 偏高，是否需要加用护肾药物？\n2. 晚餐后血糖常超标，晚餐前方案是否需要调整？\n3. 运动后偶发低血糖，如何调整加餐？';
  if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(txt).then(()=>alert('📋 已复制提问清单')); }
  else alert(txt); // clipboard unavailable: show text to copy manually
}

/* ---- lab report archive (timeline wall) ---- */const LAB_ARCHIVE = [
  {date:'2026-11-10', place:'Sunway Medical 综合复查', items:[['HbA1c','6.8%','green'],['eGFR','68','amber'],['uACR','4.2','amber']]},
  {date:'2026-08-14', place:'Klinik Kesihatan 常规复诊', items:[['HbA1c','7.2%','amber'],['eGFR','71','green'],['uACR','3.8','green']]},
  {date:'2026-05-20', place:'Gleneagles 专科门诊', items:[['LDL-C','2.4','green'],['eGFR','74','green'],['uACR','3.5','green']]},
];
function labArchiveWall(){
  return `
  <div class="bg-white p-4 rounded-2xl border border-slate-200">
    <div class="text-base font-bold text-slate-900 mb-3">${t('archiveTitle')}</div>
    <div class="relative pl-5 border-l-2 border-slate-200 space-y-3">
      ${LAB_ARCHIVE.map(r=>`
      <div class="relative">
        <div class="absolute -left-[27px] top-3 w-3.5 h-3.5 rounded-full bg-teal-600 border-2 border-white"></div>
        <div class="p-3 rounded-xl border border-slate-200 bg-slate-50">
          <div class="flex items-center justify-between mb-1.5">
            <span class="text-sm font-extrabold text-slate-900">${r.date} · ${r.place}</span>
            <button onclick="alert('演示：打开 ${r.date} 原始化验单图片与 OCR 结果')" class="text-xs font-bold text-teal-700 underline">${t('archiveView')}</button>
          </div>
          <div class="flex flex-wrap gap-2">
            ${r.items.map(([n,v,k])=>`<span class="px-2 py-1 rounded-lg text-xs font-bold tabular-nums" style="color:${T[k].fg};background:${T[k].bg}">${T[k].dot} ${n} ${v} ${state.lang==='en'?T[k].en:state.lang==='ms'?T[k].ms:T[k].zh}</span>`).join('')}
          </div>
        </div>
      </div>`).join('')}
    </div>
  </div>`;
}
function confirmDeviceOCR(){
  state.bp={sys:132,dia:84,hr:74}; state.glucose={value:6.7,slot:'空腹'};
  recordEvent('device_ocr', {bp: state.bp, glucose: state.glucose});
  closeOverlay(); renderHome();
}
function confirmPillOCR(){
  closeOverlay(); renderHome();
  alert('💊 ' + t('ocrPillSaved'));
}

function chipRow(){ return t('chips').map(c=>`<button type="button" onclick="this.classList.toggle('bg-teal-100');this.classList.toggle('border-teal-600')" class="px-3 py-2.5 min-h-[44px] bg-slate-100 border-2 border-slate-200 text-slate-700 text-sm font-bold rounded-full active:scale-95">${c}</button>`).join(''); }
function buildSheets(){
  const ov=document.createElement('div');
  ov.innerHTML=`
  <div id="sheet-glucose" class="hidden absolute inset-0 bg-slate-900/50 z-40 flex flex-col justify-end">
    <div class="bg-white rounded-t-3xl p-5">
      <div class="flex justify-between items-center mb-3"><span class="text-lg font-extrabold text-slate-900">🩸 ${t('gsTitle')}</span>
        <button onclick="closeSheet('sheet-glucose')" aria-label="Close" class="text-slate-400 text-2xl px-2 min-h-[48px] min-w-[48px]">✕</button></div>
      <input id="g-val" type="number" step="0.1" inputmode="decimal" autocomplete="off" placeholder="6.4 mmol/L…" class="w-full px-4 py-4 text-3xl font-extrabold tabular-nums border-2 border-slate-300 focus:border-[#0F766E] rounded-xl outline-none"/>
      <div class="mt-3"><div class="text-sm font-bold text-slate-600 mb-1.5">${t('slot')} (已按时间自动选择)</div>
        <div class="grid grid-cols-5 gap-1.5 text-xs font-bold">${['空腹','早餐后','午餐后','晚餐后','睡前'].map(s=>`<button type="button" onclick="[...this.parentNode.children].forEach(b=>{b.className='py-2.5 min-h-[44px] rounded-lg bg-slate-100 text-slate-500';b.removeAttribute('data-slot-selected')});this.className='py-2.5 min-h-[44px] rounded-lg bg-teal-700 text-white';this.setAttribute('data-slot-selected','1')" class="py-2.5 min-h-[44px] rounded-lg bg-teal-700 text-white">${s}</button>`).join('')}</div></div>
      <div class="mt-3 flex flex-wrap gap-2">${chipRow()}</div>
      <button id="g-save" onclick="saveGlucose()" class="mt-4 w-full py-4 min-h-[56px] bg-[#0F766E] hover:bg-teal-800 text-white text-lg font-bold rounded-xl disabled:opacity-40" disabled>${t('save')}</button>
    </div>
  </div>
  <div id="sheet-bp" class="hidden absolute inset-0 bg-slate-900/50 z-40 flex flex-col justify-end">
    <div class="bg-white rounded-t-3xl p-5">
      <div class="flex justify-between items-center mb-3"><span class="text-lg font-extrabold text-slate-900">💓 ${t('bpTitle')}</span>
        <button onclick="closeSheet('sheet-bp')" aria-label="Close" class="text-slate-400 text-2xl px-2 min-h-[48px] min-w-[48px]">✕</button></div>
      <div class="grid grid-cols-3 gap-2">
        <input id="b-sys" type="number" inputmode="numeric" autocomplete="off" placeholder="126…" class="px-3 py-4 text-2xl font-extrabold tabular-nums border-2 border-slate-300 focus:border-[#0F766E] rounded-xl outline-none"/>
        <input id="b-dia" type="number" inputmode="numeric" autocomplete="off" placeholder="78…" class="px-3 py-4 text-2xl font-extrabold tabular-nums border-2 border-slate-300 focus:border-[#0F766E] rounded-xl outline-none"/>
        <input id="b-hr" type="number" inputmode="numeric" autocomplete="off" placeholder="72…" class="px-3 py-4 text-2xl font-extrabold tabular-nums border-2 border-slate-300 focus:border-[#0F766E] rounded-xl outline-none"/>
      </div>
      <div class="mt-3 flex flex-wrap gap-2">${['晨起静息','头晕不适','吃药前','吃药后'].map(c=>`<button type="button" onclick="this.classList.toggle('bg-teal-100');this.classList.toggle('border-teal-600')" class="px-3 py-2.5 min-h-[44px] bg-slate-100 border-2 border-slate-200 text-slate-700 text-sm font-bold rounded-full active:scale-95">${c}</button>`).join('')}</div>
      <button onclick="saveBP()" class="mt-4 w-full py-4 min-h-[56px] bg-[#0F766E] hover:bg-teal-800 text-white text-lg font-bold rounded-xl">${t('save')}</button>
    </div>
  </div>
  <div id="sheet-report" class="hidden absolute inset-0 bg-slate-900/60 z-40 flex flex-col justify-end">
    <div class="bg-white rounded-t-3xl p-5 max-h-[92%] overflow-y-auto no-scrollbar space-y-3">
      <div class="flex justify-between items-center"><span class="text-lg font-extrabold text-slate-900">👨‍⚕️ ${t('reportBtn')}</span>
        <button onclick="closeSheet('sheet-report')" aria-label="Close" class="text-slate-400 text-2xl px-2 min-h-[48px] min-w-[48px]">✕</button></div>
      <div class="p-3 bg-teal-50 border border-teal-200 rounded-xl text-sm font-bold text-teal-900">📷 二维码：限时 30 分钟有效，医生扫码即可查看 (FHIR R4 演示)</div>
      <div class="p-3 rounded-xl border border-slate-200">
        <div class="text-sm font-bold text-slate-800 mb-1">1️⃣ ${t('r1')}</div>
        <div class="text-sm text-slate-600">空腹达标率 85% · 餐后 72% · 平均血压 128/79 · eGFR 68 ▲ · uACR 4.2 ▲</div>
      </div>
      <div class="p-3 rounded-xl border border-slate-200">
        <div class="text-sm font-bold text-slate-800 mb-1">2️⃣ ${t('r2')}</div>
        <div class="text-sm text-slate-600">最高频超标时段：晚餐后 2 小时 (平均 11.4 mmol/L) — 提示医生关注晚餐前用药</div>
      </div>
      <div class="p-3 rounded-xl border border-slate-200">
        <div class="text-sm font-bold text-slate-800 mb-1">3️⃣ ${t('r3')}</div>
        <div class="text-sm text-slate-600">近 90 天：轻度低血糖 2 次 (傍晚运动后) · 生病日模式 1 次 · 按时服药率 91%</div>
      </div>
      <div class="p-3 bg-amber-50 border border-amber-200 rounded-xl">
        <div class="text-sm font-bold text-amber-900 mb-1">💬 ${t('askDoc')}</div>
        <ol class="text-sm text-slate-700 list-decimal ml-5 space-y-1"><li>uACR 偏高，是否需要加用护肾药物？</li><li>晚餐后血糖常超标，晚餐前方案是否需要调整？</li><li>运动后偶发低血糖，如何调整加餐？</li></ol>
      </div>
      <div class="flex gap-2">
        <button onclick="printReport()" class="flex-1 py-3.5 min-h-[48px] bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold rounded-xl">📤 ${state.lang==='en'?'Export PDF / Print':state.lang==='ms'?'Eksport PDF / Cetak':'导出 PDF / 打印'}</button>
        <button onclick="copyReport()" class="flex-1 py-3.5 min-h-[48px] bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold rounded-xl">📋 ${state.lang==='en'?'Copy question list':state.lang==='ms'?'Salin senarai soalan':'复制提问清单'}</button>
      </div>
    </div>
  </div>`;
  document.getElementById('overlays').appendChild(ov);
  const g=document.getElementById('g-val');
  g.addEventListener('input',()=>{ document.getElementById('g-save').disabled = !g.value; });
}
/* ---- quick entry sheets ---- */
function saveGlucose(){
  const v=parseFloat(document.getElementById('g-val').value);
  if(!v) return;
  const slotBtn=document.querySelector('#sheet-glucose [data-slot-selected]') || null;
  const slotText=(slotBtn&&slotBtn.innerText)||(I18N[state.lang].slots||['空腹','早餐后','午餐后','晚餐后','睡前'])[0];
  state.glucose={value:v,slot:slotText};
  recordEvent('glucose', state.glucose);
  closeSheet('sheet-glucose'); renderHome();
}

function saveBP(){
  const s=parseInt(document.getElementById('b-sys').value), d=parseInt(document.getElementById('b-dia').value), h=parseInt(document.getElementById('b-hr').value)||0;
  if(!s||!d) return;
  state.bp={sys:s,dia:d,hr:h};
  recordEvent('bp', state.bp);
  closeSheet('sheet-bp'); renderHome();
}

/* ---- SOS overlay ---- */
function openSOS(){ state.sos={mode:'pick',round:0,timer:null,seconds:0}; renderSOS(); }
function renderSOS(){
  const ov=document.getElementById('transient-overlay');
  const s=state.sos;
  let body='';
  if(s.mode==='pick'){
    body=`<div class="text-white text-lg font-bold mb-6">${t('sosTitle')}</div>
    <button onclick="state.sos.mode='hypo';renderSOS()" class="w-full mb-4 px-5 py-6 min-h-[64px] bg-white text-slate-900 text-lg font-extrabold rounded-2xl text-left active:scale-95">${t('hypoBtn')}</button>
    <button onclick="state.sos.mode='sick';renderSOS()" class="w-full px-5 py-6 min-h-[64px] bg-white text-slate-900 text-lg font-extrabold rounded-2xl text-left active:scale-95">${t('sickBtn')}</button>
    <button onclick="closeOverlay()" class="mt-6 text-slate-400 text-base underline">${t('sosExit')}</button>`;
  } else if(s.mode==='hypo'){
    body=`<div class="text-white text-lg font-extrabold mb-4">🚨 15-15 急救 · 第 ${s.round+1} 轮</div>
    <div class="bg-white rounded-2xl p-5 w-full space-y-3">
      <div class="text-base font-bold text-slate-800">${t('hypoStep')}</div>
      <div class="flex gap-2 text-sm font-bold">${['🍬 葡萄糖片','🧃 半杯果汁','🍯 1勺蜂蜜'].map(x=>`<span class="px-3 py-2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg">${x}</span>`).join('')}</div>
      <p class="text-xs text-slate-500">切勿吃巧克力/饼干 — 油脂会减慢糖分吸收</p>
      <div class="text-6xl font-extrabold text-slate-900 tabular-nums text-center py-2" id="hypo-clock">15:00</div>
      <button id="hypo-start" onclick="startHypoTimer()" class="w-full py-4 min-h-[56px] bg-red-700 hover:bg-red-800 text-white text-lg font-extrabold rounded-xl">${t('hypoConfirm')}</button>
      <div id="hypo-retest" class="hidden space-y-2">
        <div class="text-base font-bold text-slate-800">${t('retest')}</div>
        <button onclick="hypoNext(true)" class="w-full py-3.5 min-h-[48px] bg-amber-600 text-white font-bold rounded-xl">${t('stillLow')}</button>
        <button onclick="closeOverlay()" class="w-full py-3.5 min-h-[48px] bg-emerald-700 text-white font-bold rounded-xl">${t('recovered')}</button>
      </div>
      <div id="hypo-crisis" class="hidden text-center">
        <div class="text-lg font-extrabold text-red-700 bg-red-50 border-2 border-red-300 rounded-xl p-4">${t('crisis')}</div>
        <button onclick="closeOverlay()" class="mt-3 text-slate-500 text-sm underline">${t('sosExit')}</button>
      </div>
    </div>`;
  } else {
    body=`<div class="text-white text-lg font-extrabold mb-4">🤒 生病日陪护模式</div>
    <div class="bg-white rounded-2xl p-5 w-full space-y-3">
      <div class="p-3 bg-amber-50 border-2 border-amber-300 rounded-xl">
        <div class="text-sm font-extrabold text-amber-900 mb-1">${t('guardTitle')}</div>
        <div class="text-sm text-slate-700 leading-relaxed">${t('guard')}</div>
        <div class="text-xs text-slate-500 mt-2">💊 检索药箱：达格列净 (SGLT2i) · 二甲双胍 · 洛汀新 (ACEI)</div>
      </div>
      <div class="text-sm font-bold text-slate-700">⏱️ 陪护计时 · 喝水提醒 25 分钟后 · 测血糖提醒 1h45m 后</div>
      <div class="flex gap-2">
        <button onclick="addWater(150)" class="flex-1 py-3.5 min-h-[48px] bg-sky-50 border-2 border-sky-200 text-sky-800 font-bold rounded-xl">💧 +150ml</button>
        <button onclick="state.sos.mode='pick';renderSOS()" class="flex-1 py-3.5 min-h-[48px] bg-slate-100 border-2 border-slate-200 text-slate-700 font-bold rounded-xl">🩸 已测血糖</button>
      </div>
      <button onclick="closeOverlay();alert('演示：危机上报会通过紧急渠道通知授权的护理团队与紧急联系人。')" class="w-full py-4 min-h-[56px] bg-red-700 hover:bg-red-800 text-white text-base font-extrabold rounded-xl">🆘 出现呕吐不止 / 呼吸急促 / 血糖 > 16.7 — 点这里上报危机</button>
      <button onclick="closeOverlay()" class="w-full text-slate-400 text-sm underline">${t('sosExit')}</button>
    </div>`;
  }
  ov.innerHTML=`<div class="absolute inset-0 bg-red-950/95 z-50 flex flex-col items-center justify-center px-5">${body}</div>`;
}
function startHypoTimer(){
  document.getElementById('hypo-start').classList.add('hidden');
  let s=15*60;
  state.sos.timer=setInterval(()=>{
    s--;
    const el=document.getElementById('hypo-clock');
    if(!el){ clearInterval(state.sos.timer); state.sos.timer=null; return; }
    el.innerText=`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
    if(s<=0){ clearInterval(state.sos.timer); state.sos.timer=null;
      if(navigator.vibrate) navigator.vibrate(200);
      document.getElementById('hypo-retest').classList.remove('hidden'); }
  },1000);
}
function hypoNext(stillLow){
  if(!stillLow){ closeOverlay(); return; }
  state.sos.round++;
  if(state.sos.round>=2){
    document.getElementById('hypo-retest').classList.add('hidden');
    document.getElementById('hypo-crisis').classList.remove('hidden');
  } else {
    const clock=document.getElementById('hypo-clock'); if(clock) clock.innerText='15:00';
    document.getElementById('hypo-retest').classList.add('hidden');
    const btn=document.getElementById('hypo-start'); if(btn) btn.classList.remove('hidden');
  }
}
/* clear timers when overlays close */
const _closeOverlay=closeOverlay;
closeOverlay=function(){ if(state.sos.timer){clearInterval(state.sos.timer); state.sos.timer=null;}
  // walk timer intentionally survives overlay close: the 15-min countdown lives on the home banner
  _closeOverlay(); };

/* boot: restore persisted daily state, flush stale outbox, build sheets */
if(loadLocal()) flushOutbox();   // reconnect behavior: anything queued uploads on next open
buildSheets();
/* PWA: register service worker (ignored on file:// — double-click still works) */
if('serviceWorker' in navigator && location.protocol.startsWith('http')){
  navigator.serviceWorker.register('sw.js').catch(()=>{});
}
/* mobile/webapp layout: stretch phone frame to full viewport on small screens */
function applyLayout(){
  const frame=document.querySelector('body > div');
  if(!frame) return;
  if(window.innerWidth < 480){
    frame.className='w-full h-full bg-[#F4F6F9] flex flex-col relative';       // true fullscreen on phones
  } else {
    frame.className='w-full max-w-[400px] h-[820px] bg-[#F4F6F9] rounded-[40px] border-[10px] border-slate-900 shadow-2xl overflow-hidden flex flex-col relative';
  }
}
applyLayout();
window.addEventListener('resize', applyLayout);
