/* Build37: UI-only module preferences. No permissions, no clinical writes. */
(function () {
  "use strict";
  const MODULE_KEY="sgk-demo-modules-v1";
  const CATALOG=[
    {id:"glucose",icon:"🩸",zh:"血糖管理",en:"Glucose",ms:"Gula darah"},
    {id:"pressure",icon:"💗",zh:"血压管理",en:"Blood pressure",ms:"Tekanan darah"},
    {id:"lipids",icon:"🧬",zh:"血脂管理",en:"Lipids",ms:"Lipid"},
    {id:"renal",icon:"💧",zh:"肾脏照护",en:"Kidney care",ms:"Penjagaan buah pinggang"}
  ];
  const defaultIds=["glucose","pressure","renal"];
  function load() {
    try {
      const raw=localStorage.getItem(MODULE_KEY);
      if (!raw) return new Set(defaultIds);
      const obj=JSON.parse(raw);
      if (!obj || obj.schema!=="demo.modules.v1" || !Array.isArray(obj.enabled)) return new Set(defaultIds);
      if (obj.enabled.length>CATALOG.length || obj.enabled.some(x=>!CATALOG.some(m=>m.id===x))) return new Set(defaultIds);
      return new Set(obj.enabled);
    } catch (_) {return new Set(defaultIds);}
  }
  let enabled=load();
  const labels={
    zh:{heading:"管理我的健康功能",intro:"选择首页显示的健康领域。此操作只改变演示界面，不会删除记录、联系医院或授予数据权限。",home:"当前显示的健康领域",manage:"管理功能",off:"目前没有选择健康领域",safety:"显示设置 ≠ 医疗同意授权；所有记录仅限本机演示。"},
    en:{heading:"Manage your care functions",intro:"Choose which care areas appear on Today. This does not delete records, contact a clinic, or grant access.",home:"Your selected care areas",manage:"Manage functions",off:"No care area selected",safety:"Display preferences are not medical consent. Demo records stay on this device."},
    ms:{heading:"Urus fungsi penjagaan",intro:"Pilih bidang penjagaan yang dipaparkan pada Hari Ini. Ini tidak memadam rekod atau memberi kebenaran akses.",home:"Bidang penjagaan dipilih",manage:"Urus fungsi",off:"Tiada bidang dipilih",safety:"Pilihan paparan bukan persetujuan perubatan. Rekod demo kekal pada peranti ini."}
  };
  function lang(){return typeof state!=="undefined" && labels[state.lang]?state.lang:"zh";}
  function persist(){
    try {localStorage.setItem(MODULE_KEY,JSON.stringify({schema:"demo.modules.v1",enabled:CATALOG.filter(m=>enabled.has(m.id)).map(m=>m.id)}));}catch(_){}
  }
  function label(m){return m[lang()];}
  function renderManage(){
    const box=document.getElementById("tab-manage");
    if (!box) return;
    const t=labels[lang()];
    const nodes=CATALOG.map(m=>`
      <label class="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 bg-white min-h-[68px]">
        <span class="flex items-center gap-3"><span class="text-xl" aria-hidden="true">${m.icon}</span><span class="font-bold text-slate-800">${label(m)}</span></span>
        <input data-care-module="${m.id}" type="checkbox" class="w-6 h-6 accent-teal-700" ${enabled.has(m.id)?"checked":""} aria-label="${label(m)}">
      </label>`).join("");
    box.innerHTML=`
      <div class="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
        <h2 class="text-xl font-extrabold text-slate-900">${t.heading}</h2>
        <p class="text-sm text-slate-600 leading-relaxed">${t.intro}</p>
        <div class="space-y-2" id="care-modules">${nodes}</div>
        <div class="text-sm bg-amber-50 text-amber-950 border border-amber-200 rounded-xl p-3">${t.safety}</div>
      </div>`;
    box.querySelectorAll("[data-care-module]").forEach(input=>input.addEventListener("change",()=>{
      const id=input.getAttribute("data-care-module");
      if(input.checked) enabled.add(id); else enabled.delete(id);
      persist();renderManage();renderSelectedHome();
      const fresh=box.querySelector('[data-care-module="'+id+'"]');
      if(fresh) fresh.focus();
    }));
  }
  function renderSelectedHome(){
    const home=document.getElementById("tab-home");
    if(!home) return;
    const old=home.querySelector("#selected-care-modules");
    if(old)old.remove();
    const t=labels[lang()];
    const section=document.createElement("section");
    section.id="selected-care-modules";
    section.className="bg-white border border-slate-200 rounded-2xl p-4";
    const heading=document.createElement("h2");
    heading.className="text-base font-bold text-slate-900 mb-2";
    heading.textContent=t.home;
    section.appendChild(heading);
    const line=document.createElement("p");
    line.className="text-sm text-slate-600 leading-relaxed";
    line.textContent=CATALOG.filter(m=>enabled.has(m.id)).map(m=>m.icon+" "+label(m)).join(" · ")||t.off;
    section.appendChild(line);
    const button=document.createElement("button");
    button.type="button";button.className="mt-3 py-3 px-4 rounded-xl bg-teal-50 text-teal-900 font-bold min-h-[48px]";
    button.textContent=t.manage;
    button.addEventListener("click",()=>switchTab("manage"));
    section.appendChild(button);
    home.prepend(section);
  }
  // Existing renderHome rerenders the entire homepage; refresh the module row.
  const originalRenderHome=renderHome;
  renderHome=function(){originalRenderHome();renderSelectedHome();};
  const originalSwitchTab=switchTab;
  switchTab=function(tab){originalSwitchTab(tab);if(tab==="manage")renderManage();};
  const originalToggleLang=toggleLang;
  toggleLang=function(){originalToggleLang();renderManage();renderSelectedHome();};
  renderManage();
  // Do not mutate state.ckd or hide safety notices when a display module is off.
  if(!document.getElementById("view-app").classList.contains("hidden"))renderSelectedHome();
})();
