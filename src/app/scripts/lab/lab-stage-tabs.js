/* ---------- lab4 (owner, 2026-10-28): lab cartable = 4 stage tabs (the prosthesis doctor picks the stage), «آماده و ارسال»,
   floating «+ کار جدید» (Hani sheet + stage, site patient or another clinic) and «جست‌وجو»; internal steps hidden ---------- */
const L4T=[['tryin','رزین پیچ‌شونده'],['rabt','رزین اباتمنت'],['deliv','کار نهایی'],['abut','اباتمنت']];
const l4F=x=>{const f=(x.data||{}).for;return f==='rabt'||f==='deliv'||f==='abut'?f:'tryin'};
const l4Act=x=>['new','recv','making','redo'].includes(x.st);
const l4Lbl=k=>(L4T.find(t=>t[0]===k)||[,''])[1];
const l4Num=v=>String(v||'').replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c));
var L4N=null;
/* renderLabStageCard: base + lab5 (badges, «ویرایش») + lab7 (no «ویرایش» for plain staff) */
function renderLabStageCard(x){const d=x.data||{};let h=renderLabOrderCard(x);
  h=h.replace('<div class="meta">دندان‌ها:',`<div class="meta l4st">مرحله: <b>${esc(l4Lbl(l4F(x)))}</b>${d.clinic?' · کلینیک <b>'+esc(d.clinic)+'</b>':''}</div><div class="meta">دندان‌ها:`);
  h=h.replace('class="item labcard l2c','class="item labcard l4c l2c');const b=labOrderChangeBadges(x);if(b)h=h.replace('<div class="meta l4st">',`<div class="l5bds">${b}</div><div class="meta l4st">`);
  h=h.replace('<button class="btn sm ghost" type="button" data-l2prt=',`<button class="btn sm ghost" type="button" data-l5edit="${esc(x.id)}">ویرایش</button><button class="btn sm ghost" type="button" data-l2prt=`);
  return l7Rec()?h:h.replace(/<button class="btn sm ghost" type="button" data-l5edit="[^"]*">ویرایش<\/button>/,'')}
function l4Fab(){let f=$('l4Fab');if(!f){f=document.createElement('div');f.id='l4Fab';f.innerHTML='<button type="button" class="btn main" data-l4new>＋ کار جدید</button><button type="button" class="btn" data-l4find>جست‌وجو</button>';document.body.appendChild(f)}
  f.hidden=ROLE!=='lab'||$('viewLab').hidden}
/* the orders of the chosen stage as plain cards (or «نوبت من»), with the badge, the page title and the tiles */
function renderLabStageCards(){if(!/^s_/.test(LB.seg)||!l4Lbl(LB.seg.slice(2)))LB.seg='s_tryin';const k=LB.seg.slice(2);
  const nw=LB.items.filter(x=>x.st==='new'||x.st==='redo').length,b=$('labBadge');if(b){b.hidden=!nw;b.textContent=fa(nw)}document.title=(nw?`(${fa(nw)}) `:'')+'سفارش‌های لابراتوار';
  try{renderTiles()}catch(e){}l4Fab();
  const rows=LB.items.filter(x=>l4Act(x)&&l4F(x)===k).sort((a,b)=>((b.st==='redo')-(a.st==='redo'))||(((b.data||{}).prio==='urgent')-((a.data||{}).prio==='urgent'))||String(a.due).localeCompare(String(b.due)));
  const L=$('lbList');L.innerHTML=`<h3 class="pf-h l4h">${esc(l4Lbl(k))} <small class="meta">${rows.length?fa(rows.length)+' کار':''}</small></h3>`+(rows.length?rows.map(renderLabStageCard).join(''):'<div class="empty">کاری در این مرحله نیست.</div>');
  L.insertAdjacentHTML('afterbegin',`<div class="seg l5mine" role="group" aria-label="نمایش میز کار"><button type="button" data-l5mine="0" aria-pressed="${!L5.mine}">کارهای این مرحله</button><button type="button" data-l5mine="1" aria-pressed="${!!L5.mine}">نوبت من (دپارتمان‌ها)</button></div>`);
  if(L5.mine){const t=L.querySelector('.l5mine').outerHTML;L.innerHTML=t+renderLabBench()}}

/* «دریافت و شروع کار» in the «رزین پیچ‌شونده» tab: the short resin process is preselected */
const L4RS=990001;
async function markLabOrderReady(lid,t){if(!t.dataset.armed){t.dataset.armed='1';const o=t.textContent;t.textContent='دوباره بزنید تا ارسال شود';setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent=o}},4000);return}
  t.disabled=true;try{await api('labSet',{lid,st:'ready',by:USERNAME||'لابراتوار'});toast('کار آماده شد و به کلینیک ارسال شد.');const s=$('l2Sheet');if(s&&!s.hidden&&L2.ord&&L2.ord.id===lid){s.hidden=true;L2.ord=null}const q=$('l4sSheet');if(q&&!q.hidden)runLabOrderSearch(true);pollLab(true)}
  catch(e){alertMsg(e.message);t.disabled=false}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-l4new],[data-l4find],[data-l4ready],[data-l4open],[data-l4m],[data-l4pick],[data-l4unpick]');if(!t)return;
  if(t.hasAttribute('data-l4new')){openNewLabOrder();return}
  if(t.hasAttribute('data-l4find')){openLabSearchSheet();return}
  if(t.dataset.l4ready){e.stopPropagation();markLabOrderReady(t.dataset.l4ready,t);return}
  if(t.dataset.l4open){const q=$('l4sSheet');if(q)q.hidden=true;openLabOrderSheet(t.dataset.l4open);return}
  if(!L4N)return;
  if(t.dataset.l4m){readNewLabOrderInputs();L4N.mode=t.dataset.l4m;renderNewLabOrderForm();return}
  if(t.dataset.l4pick!==undefined){const p=L4N.res[Number(t.dataset.l4pick)];if(p)pickNewLabOrderPatient(p);return}
  if(t.hasAttribute('data-l4unpick')){L4N.pid='';L4N.res=[];L4N.pq='';LO.h9.name='';LO.h9.age='';LO.h9.base=[];LO.h9.pon=[];renderNewLabOrderForm(true);return}});
