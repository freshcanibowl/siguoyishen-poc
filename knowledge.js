/* 知识库模块 — 肾病/血糖/血压/血脂健康教育
   Sources: MOH Malaysia CPG Management of T2DM (6th Ed, 2020); KDIGO 2024 CKD Guideline;
   WHO SEARO Diabetes Fact Sheet; ADA/AHA patient handouts; Metabolic Syndrome criteria (3-of-5).
   Education-only: every card routes to "confirm with your care team". */
const KNOWLEDGE = {
  kidney: {
    icon:'🛡️', title:{zh:'慢性肾病 (CKD) 知识',en:'Chronic Kidney Disease',ms:'Penyakit Buah Pinggang'},
    cards:[
      {t:{zh:'为什么要做 uACR 和 eGFR？',en:'Why uACR & eGFR?',ms:'Kenapa uACR & eGFR?'},
       b:{zh:'eGFR 衡量肾脏过滤能力，uACR 检测尿中微量白蛋白 — 两者结合是 KDIGO 分期 (CGA) 的基础。单次 eGFR 不能确诊 CKD，需结合病因、持续时间与复查。',en:'eGFR measures filtering; uACR detects tiny amounts of albumin in urine. KDIGO staging (CGA) needs cause + GFR category + albuminuria together. A single eGFR never confirms CKD — persistence over time matters.',ms:'eGFR ukur penapisan buah pinggang; uACR kesan albumin kecil dalam air kencing. Satu bacaan eGFR tidak mengesahkan CKD — perlu ulangan dan penilaian doktor.'},
       src:'KDIGO 2024 CKD Guideline'},
      {t:{zh:'护肾三件事',en:'Three kidney protectors',ms:'Tiga pelindung buah pinggang'},
       b:{zh:'① 控血压 (目标通常 <130/80，由医生定)；② 控血糖；③ 减盐 + 按医嘱使用 RASi/SGLT2i 类护肾药物。外食时沥干酱汁、不喝汤是零成本的护肾动作。',en:'1) Control BP (target usually <130/80 — your doctor sets yours); 2) control glucose; 3) less salt + kidney-protective medicines (RASi/SGLT2i) as prescribed. Draining sauces and skipping soup when eating out costs nothing and protects kidneys.',ms:'1) Kawal tekanan darah; 2) kawal gula; 3) kurang garam + ubat pelindung buah pinggang mengikut preskripsi. Toskan sos bila makan luar.'},
       src:'KDIGO 2024; MOH CPG T2DM 6th Ed 2020'},
      {t:{zh:'水肿与体重警报',en:'Edema & weight alerts',ms:'Bengkak & berat badan'},
       b:{zh:'3 天内体重上升 >2kg 常提示水潴留 (心/肾负荷加重)。伴随气促、平躺呼吸困难时应尽快联系护理团队。本 App 的体重/水肿自检卡就是为此设计。',en:'Gaining >2kg in 3 days often means fluid retention. With breathlessness or sleeping flat becoming hard, contact your care team promptly. The in-app weight/edema check exists for exactly this.',ms:'Berat naik >2kg dalam 3 hari menunjukkan tahanan cecair. Jika sesak napas, hubungi pasukan rawatan.'},
       src:'MOH Malaysia CKM CPG 2025 (conservative kidney management)'},
    ]},
  glucose: {
    icon:'🩸', title:{zh:'血糖知识',en:'Blood Glucose',ms:'Gula Darah'},
    cards:[
      {t:{zh:'常见目标区间',en:'Common target ranges',ms:'Sasaran biasa'},
       b:{zh:'一般 T2DM 成人：空腹 4.4–7.0 mmol/L，餐后 2 小时 <10.0 mmol/L；HbA1c 通常 <7.0%。你的个人目标由医生根据年龄、低血糖风险与并发症决定 — App 的红绿灯仅为通用参考。',en:'Typical T2DM adults: fasting 4.4–7.0 mmol/L, 2h post-meal <10.0; HbA1c usually <7.0%. Your personal targets are set by your doctor — the app\'s traffic lights are generic references only.',ms:'Orang dewasa T2DM: puasa 4.4–7.0, 2 jam selepas makan <10.0; HbA1c biasanya <7.0%. Sasaran peribadi ditetapkan doktor anda.'},
       src:'MOH CPG T2DM 6th Ed 2020 (Malaysia); ADA'},
      {t:{zh:'低血糖 15-15 法则',en:'The 15-15 rule',ms:'Peraturan 15-15'},
       b:{zh:'血糖 <3.9 或手抖/冷汗/心慌：立刻吃 15g 快糖 (3-4 葡萄糖片/半杯果汁/1 勺蜂蜜)，15 分钟后复测；未回升再重复。切勿用巧克力/饼干 (油脂减慢吸收)。连续 2 轮无效 → 呼救。',en:'Below 3.9 or shaky/sweaty: take 15g fast carbs (3-4 glucose tabs / half cup juice / 1 tbsp honey), re-test after 15 min; repeat if still low. No chocolate/biscuits — fat slows absorption. 2 failed rounds → call for help.',ms:'Bawah 3.9: ambil 15g gula pantas, uji semula selepas 15 minit. Jangan coklat/biskut. 2 pusingan gagal → panggil bantuan.'},
       src:'ADA; standard patient education'},
      {t:{zh:'餐后削峰三招',en:'Three post-meal flatteners',ms:'Tiga cara selepas makan'},
       b:{zh:'① 先菜后肉再主食 (进食顺序)；② 主食拨出 1/3；③ 餐后 15 分钟微运动。本 App 的餐盘分析和倒计时就是这三个动作的执行器。',en:'1) Veggies → protein → staple order; 2) set aside 1/3 of the rice; 3) 15-min post-meal walk. The meal-scan flow and countdown exist to execute exactly these three moves.',ms:'1) Sayur → protein → karbo; 2) sisih 1/3 nasi; 3) jalan 15 minit selepas makan.'},
       src:'MOH CPG nutrition chapter; plate-method handouts'},
    ]},
  bp: {
    icon:'💓', title:{zh:'血压知识',en:'Blood Pressure',ms:'Tekanan Darah'},
    cards:[
      {t:{zh:'读数怎么分',en:'Reading the numbers',ms:'Membaca bacaan'},
       b:{zh:'家中自测通常目标 <130/80 (医生可个体化调整)。≥135/85 (家庭) 或 ≥140/90 (诊室) 需要关注；≥180/110 属急迫情况，应尽快就医。测量前静坐 5 分钟、袖带与心脏同高。',en:'Home target usually <130/80 (individualised). ≥135/85 (home) or ≥140/90 (clinic) warrants attention; ≥180/110 is urgent — seek care promptly. Rest 5 min before measuring, cuff at heart height.',ms:'Sasaran rumah biasanya <130/80. ≥180/110 adalah kecemasan — dapatkan rawatan segera. Rehat 5 minit sebelum ukur.'},
       src:'ACC/AHA; MOH CPG'},
      {t:{zh:'肾病患者为何更严',en:'Why stricter with CKD',ms:'Lebih ketat dengan CKD'},
       b:{zh:'高血压是 CKD 进展的最强推手之一。KDIGO 推荐 CKD 患者使用标准化诊室血压测量，并常以 RASi (ACEI/ARB) 类药物兼顾降压与护肾 — 剂量与选择完全由医生决定。',en:'Hypertension is one of the strongest drivers of CKD progression. KDIGO recommends standardized office BP for CKD, often with RASi (ACEI/ARB) for BP+kidney protection together — dose and choice are entirely your doctor\'s.',ms:'Hipertensi mempercepat kerosakan buah pinggang. RASi melindungi buah pinggang — dos ditentukan doktor.'},
       src:'KDIGO 2024 CKD'},
    ]},
  lipid: {
    icon:'🧪', title:{zh:'血脂知识',en:'Blood Lipids',ms:'Lemak Darah'},
    cards:[
      {t:{zh:'为什么 LDL-C 最核心',en:'Why LDL-C matters most',ms:'Kenapa LDL-C paling penting'},
       b:{zh:'LDL-C 是动脉粥样硬化的直接推手，是"四高"里心梗/卒中风险的 主要可干预项。甘油三酯 (TG) 受近期饮食影响大，抽血前通常需空腹 9–12 小时。',en:'LDL-C directly drives atherosclerosis — the main modifiable heart-attack/stroke risk among the "four highs". Triglycerides swing with recent meals; fasting 9–12h is usually required before the blood draw.',ms:'LDL-C punca utama risiko serangan jantung/strok. TG dipengaruhi makanan — puasa 9-12 jam sebelum ujian darah.'},
       src:'MOH CPG; AHA handouts'},
      {t:{zh:'代谢综合征 3/5 自查',en:'Metabolic syndrome 3-of-5 check',ms:'Sindrom metabolik 3-daripada-5'},
       b:{zh:'以下 5 项中占 3 项即符合代谢综合征：腰围 (男>102cm/女>88cm)；TG ≥150 mg/dL；HDL-C (男<40/女<50)；血压 ≥130/85；空腹血糖 ≥100 mg/dL。正在服药治疗任一项也算 1 项。改变 (减重 7%、每周 5 天活动 30 分钟) 可显著降低风险。',en:'3 of these 5 = metabolic syndrome: waist (M>102cm/F>88cm); TG ≥150 mg/dL; HDL-C (M<40/F<50); BP ≥130/85; fasting glucose ≥100 mg/dL. Being treated for any counts too. 7% weight loss + 30min activity 5 days/week sharply lowers risk.',ms:'3 daripada 5 = sindrom metabolik: lilit pinggang, TG, HDL-C, tekanan darah, gula puasa. Turun 7% berat + aktiviti 30 minit 5 hari/minggu.'},
       src:'Metabolic syndrome handout criteria (NCEP ATP III-based)'},
    ]},
};
function openKnowledge(domain){
  const K=KNOWLEDGE[domain];
  const ov=document.getElementById('overlays');
  ov.innerHTML=`
  <div class="absolute inset-0 bg-slate-900/70 z-40 flex flex-col justify-end">
    <div class="bg-[#F4F6F9] rounded-t-3xl p-5 max-h-[92%] overflow-y-auto no-scrollbar space-y-3">
      <div class="flex items-center justify-between">
        <span class="text-lg font-extrabold text-slate-900">${K.icon} ${K.title[state.lang]}</span>
        <button onclick="closeOverlay()" class="text-slate-400 text-2xl px-2">✕</button>
      </div>
      <div class="text-xs font-bold text-slate-500">${state.lang==='en'?'Education only — always confirm with your care team.':state.lang==='ms'?'Pendidikan sahaja — sentiasa sahkan dengan pasukan rawatan.':'仅为健康教育 — 请始终与护理团队确认。'}</div>
      ${K.cards.map(c=>`
      <div class="bg-white p-4 rounded-2xl border border-slate-200">
        <div class="text-sm font-extrabold text-slate-900 mb-1.5">${c.t[state.lang]}</div>
        <p class="text-sm text-slate-700 leading-relaxed">${c.b[state.lang]}</p>
        <div class="text-[10px] text-slate-400 mt-2">📄 ${c.src}</div>
      </div>`).join('')}
    </div>
  </div>`;
}
function openKnowledgeHub(){
  const ov=document.getElementById('overlays');
  ov.innerHTML=`
  <div class="absolute inset-0 bg-slate-900/70 z-40 flex flex-col justify-end">
    <div class="bg-[#F4F6F9] rounded-t-3xl p-5 space-y-3">
      <div class="flex items-center justify-between"><span class="text-lg font-extrabold text-slate-900">📚 ${state.lang==='en'?'Health knowledge':state.lang==='ms'?'Pengetahuan kesihatan':'健康知识库'}</span>
        <button onclick="closeOverlay()" class="text-slate-400 text-2xl px-2">✕</button></div>
      ${Object.entries(KNOWLEDGE).map(([k,v])=>`
      <button onclick="openKnowledge('${k}')" class="w-full py-4 min-h-[56px] bg-white border-2 border-slate-200 hover:border-teal-600 text-left px-4 rounded-2xl text-base font-bold text-slate-800 active:scale-95">${v.icon} ${v.title[state.lang]}</button>`).join('')}
    </div>
  </div>`;
}
