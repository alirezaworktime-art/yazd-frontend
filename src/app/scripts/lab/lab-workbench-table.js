/* ===== multi-part start ===== */
/* ===== میز کار like Hani ===== */

const l6Pt=(x,s)=>{const p=((x.data||{}).parts||[]).find(q=>q.p===s.part);return p};
async function loadLabBenchStats(){if(L6.stats&&Date.now()-L6.statsAt<60000)return;L6.statsAt=Date.now();try{const j=jDay(tDay()).split('/');const mf=parseJ(j[0]+'/'+j[1]+'/01');L6.stats=await api('lab5',{op:'bstats',mfrom:mf||''});const b=$('l6stats');if(b)b.outerHTML=labBenchStatsHtml()}catch(e){}}
function labBenchStatsHtml(){const S=L6.stats;if(!S)return '<div class="l5kpi" id="l6stats"><div><small>آمار</small><b>…</b></div></div>';
  return `<div class="l5kpi l6kpi" id="l6stats"><div><small>سفارش امروز</small><b>${fa(S.today)}</b></div><div><small>سفارش ماه</small><b>${fa(S.month)}</b></div><div><small>کل سفارشات</small><b>${fa(S.all)}</b></div><div><small>سفارشات ثبت‌شده توسط پزشکان</small><b>${fa(S.docs)}</b></div><div><small>طرف حساب‌ها</small><b>${fa(S.accts)}</b></div></div>`}
/* labBenchViewToggle: base + lab7 (shorter «کارت‌ها» label) */
var __fl_l6BenchSeg_1=false;
function labBenchViewToggleBase(){return `<div class="seg l5mine l6bv" role="group" aria-label="نمایش میز کار"><button type="button" data-l6bv="tbl" aria-pressed="${L6.bv==='tbl'}">میز کار</button><button type="button" data-l6bv="cards" aria-pressed="${L6.bv==='cards'}">کارت‌ها</button><button type="button" data-l6bv="mine" aria-pressed="${L6.bv==='mine'}">نوبت من (دپارتمان‌ها)</button></div>`}
/* labBenchViewToggle layer 1 (was lab/m36-lab-cartable-referral-new.js) */
function labBenchViewToggle() {if(!__fl_l6BenchSeg_1)return labBenchViewToggleBase.apply(this,arguments); return '' }

document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#tiles [data-tile]');if(t&&ROLE==='lab'&&L5.sec==='bench'&&L6.bv==='tbl'){L6.bv='cards';L5.mine=0}},true);
function findLabOrderByNumber(no){no=Number(toEn(String(no||'')).replace(/\D/g,''));return LB.items.find(x=>Number(x.no)===no)}
async function showLabOrderProduction(lid){let j;try{j=await loadLabOrderSteps(lid)}catch(e){alertMsg(e.message);return}const o=j.order,d=o.data||{},P=d.parts||[];const T=p=>Math.max(1,((p?p.teeth:d.teeth)||[]).length);
  const dur=(a,b)=>{if(!a||!b)return '—';const m=Math.max(0,Math.round((Date.parse(b)-Date.parse(a))/6e4));return m<60?fa(m)+' دقیقه':m<1440?fa(Math.round(m/60))+' ساعت':fa(Math.round(m/1440))+' روز'};
  const s=mkSheet('l6ProdSh',`<h3>جزییات تولید — #${l2No(o.no)} ${l6Esc(o.name)}</h3><div class="l5tw"><table class="tbl l5t"><thead><tr><th>ردیف</th><th>دپارتمان</th><th>کارمند</th><th>مقدار کل / کار شده</th><th>وضعیت</th><th>پذیرش تا تکمیل</th></tr></thead><tbody>${j.steps.map((x,i)=>{const p=P.find(q=>q.p===x.part);
    return `<tr><td>${fa(i+1)}</td><td>${p?`<small class="l6pt">${l6Esc(p.label)}</small> `:''}${l6Esc(x.dname)}</td><td>${l6Esc(x.done_name||x.acc_name||x.asg_name||'—')}</td><td>${fa(T(p))} / ${fa(l2Done(x)?T(p):(x.dc||0))}</td><td><span class="pill ${L2_STC[x.st]||''}">${l6Esc(L2_STL[x.st]||x.st)}</span></td><td>${x.acc_at?l6Esc(jt(x.acc_at)):'—'}${x.done_at?' ← '+l6Esc(jt(x.done_at)):''}<div class="meta">${dur(x.acc_at,x.done_at)}</div></td></tr>`}).join('')}</tbody></table></div><div class="btns"><button class="btn ghost" type="button" id="l6ProdX">بستن</button></div>`);
  s.style.zIndex=64;s.hidden=false;$('l6ProdX').onclick=()=>s.hidden=true}
/* runLabBenchOperation: base + lab7 (hideLabEditButtons) + lab8 (change a step's department) + m27 (outsourcing) + m37 (own wording, no duplicate entries) */
async function runLabBenchOperation(b){let r;bench:{const lid=b.dataset.lid,sid=b.dataset.sid,x=LB.items.find(i=>i.id===lid),s=x&&(x.steps||[]).find(v=>v.id===sid),op=b.dataset.l6b;
  try{if(op==='prod'){r=showLabOrderProduction(lid);break bench}
    if(op==='acc'){if(!s)break bench;let D;try{D=await l2Defs()}catch(e){D={staff:[]}}const S=D.staff.filter(u=>u.active),dep=Number(s.dept),A=S.filter(u=>(u.depts||[]).map(Number).includes(dep)),O=S.filter(u=>!(u.depts||[]).map(Number).includes(dep));
      const r=await labAskDialog(`پذیرش «${s.dname}» — #${l2No(x.no)} ${x.name}`,[{k:'uid',l:'کارمند',type:'select',v:(A[0]||{}).id||'',opts:A.map(u=>[u.id,u.name+' · این دپارتمان']).concat(O.map(u=>[u.id,u.name]))}],'پذیرش');if(!r)break bench;
      await api('lab5',{op:'acceptFor',lid,sid,uid:r.uid});l6Done('پذیرش شد.');break bench}
    if(op==='perf'){if(!s)break bench;const p=l6Pt(x,s),tot=Math.max(1,((p?p.teeth:(x.data||{}).teeth)||[]).length),dc=Number(s.dc)||0;
      const r=await labAskDialog(`ثبت عملکرد «${s.dname}» — #${l2No(x.no)} ${x.name}`,[{type:'html',html:`<p class="note">کل : ${fa(tot)} - کار شده : ${fa(dc)} · تعداد پایه محاسبه میشود</p>`},{k:'n',l:'تعداد کارشده (این بار)',v:fa(tot-dc)},{k:'day',l:'تاریخ اتمام کار',v:jDay(tDay())},{k:'note',l:'توضیح',v:'',full:1}],'ثبت عملکرد');if(!r)break bench;
      const j=await api('lab5',{op:'perf',lid,sid,n:l5N(r.n),day:parseJ(r.day)||'',note:r.note});l6Done(j.dc<j.tot?`ثبت شد: ${fa(j.dc)} از ${fa(j.tot)}`:'مرحله تکمیل شد.'+(j.all?' همه‌ی مراحل انجام شد.':''));break bench}
    if(op==='more'){const sup=l5Sup(),B=[`<button type="button" class="btn ghost" data-l4open="${l6Esc(lid)}">نمایش جزییات سفارش</button>`,`<button type="button" class="btn ghost" data-l6a="test" data-lid="${l6Esc(lid)}">موارد کنترل مشتری (ارسال جهت تست)</button>`,`<button type="button" class="btn ghost" data-l6a="note" data-lid="${l6Esc(lid)}">یادداشت</button>`,`<button type="button" class="btn ghost" data-l4open="${l6Esc(lid)}">فایل‌های سفارش / آپلود فایل</button>`,`<button type="button" class="btn ghost" data-l4open="${l6Esc(lid)}">مکالمه با پزشک</button>`];
      if(s&&s.st==='acc'&&(s.acc_by===(L2.me||{}).id||sup))B.push(`<button type="button" class="btn ghost" data-l2step="done" data-lid="${l6Esc(lid)}" data-sid="${l6Esc(sid)}">تکمیل این مرحله</button>`);
      if(sup)B.push(`<button type="button" class="btn ghost" data-l6a="finish" data-lid="${l6Esc(lid)}">تکمیل همه مراحل</button>`);if(sup||(L2.me||{}).recep)B.push(`<button type="button" class="btn ghost" data-l6a="reproc" data-lid="${l6Esc(lid)}" data-part="${l6Esc((s&&s.part)||'')}">تغییر پروسه از این مرحله</button>`);
      const sh=mkSheet('l6MenuSh',`<h3>#${l2No(x.no)} — ${l6Esc(x.name)}${s?' · '+l6Esc(s.dname):''}</h3><div class="l6mbtn">${B.join('')}</div><div class="btns"><button class="btn ghost" type="button" id="l6MenuX">بستن</button></div>`);sh.style.zIndex=62;sh.hidden=false;$('l6MenuX').onclick=()=>sh.hidden=true;sh.onclick=e=>{if(e.target.closest('.l6mbtn button'))sh.hidden=true};break bench}}
  catch(e){alertMsg(e.message)}}
  r=await r;hideLabEditButtons($('l6MenuSh'));
  try{if(b.dataset.l6b==='more'&&l8Rec()){const x=LB.items.find(i=>i.id===b.dataset.lid),s=x&&(x.steps||[]).find(v=>v.id===b.dataset.sid),m=document.querySelector('#l6MenuSh .l6mbtn');
  if(m&&s&&x.st==='making'&&(s.st==='acc'||(s.st==='pend'&&isLabStepAvailable(x.steps,s)))&&!m.querySelector('[data-l8dc]'))m.insertAdjacentHTML('beforeend',`<button type="button" class="btn ghost" data-l8dc="${esc(s.id)}" data-lid="${esc(x.id)}">تغییر دپارتمان این مرحله</button>`)}}catch(e){}
  try{if(b&&b.dataset.l6b==='more'&&m27Can()){const lid=b.dataset.lid,sid=b.dataset.sid,x=LB.items.find(i=>i.id===lid),s=x&&(x.steps||[]).find(v=>v.id===sid),sh=$('l6MenuSh'),box=sh&&!sh.hidden&&sh.querySelector('.l6mbtn');
  if(box&&s&&(s.st==='pend'||s.st==='acc')&&!box.querySelector('[data-m27]')){const o=m27O(x,sid);box.insertAdjacentHTML('beforeend',`<button type="button" class="btn ghost" data-m27="${o?'back':'out'}" data-lid="${l6Esc(lid)}" data-sid="${l6Esc(sid)}">${o?'برگشت از برون‌سپاری ('+l6Esc(o.co)+')':'برون‌سپاری دپارتمان'}</button>`)}}}catch(e){}
  try { if (b && b.dataset.l6b === 'more') { const m = document.querySelector('#l6MenuSh .l6mbtn'); if (m) { const N = { 'نمایش جزییات سفارش': 'برگه، فایل‌ها و گفت‌وگو با پزشک', 'موارد کنترل مشتری (ارسال جهت تست)': 'فرستادن برای تست نزد پزشک', 'تغییر پروسه از این مرحله': 'تغییر مسیر ساخت از این مرحله', 'تکمیل همه مراحل': 'بستن همه‌ی مرحله‌های ارجاع‌شده' }; let seen = 0;
      [...m.querySelectorAll('button')].forEach(x => { const t = x.textContent.trim(); if (x.hasAttribute('data-l4open')) { if (seen++) { x.remove(); return } } if (t === 'تکمیل این مرحله') { x.remove(); return } if (N[t]) x.textContent = N[t] }) } } } catch (e) { }
  return r}
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset||t.dataset.l6bf===undefined)return;L6.bf[t.dataset.l6bf]=t.value;L6.bpage=0;clearTimeout(L6.bt0);L6.bt0=setTimeout(()=>{if(L5.sec==='bench'&&L6.bv==='tbl')renderLab()},t.tagName==='SELECT'?0:350)});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='l6bp'){L6.bp=Number(t.value)||20;L6.bpage=0;renderLab()}});
document.addEventListener('keydown',e=>{const t=e.target;if(e.key!=='Enter'||!t||!/^l6bc[123]$/.test(t.id))return;e.preventDefault();const x=findLabOrderByNumber(t.value);if(!x){toast('سفارشی با این شماره در کارهای جاری نیست.');return}t.value='';
  if(t.id==='l6bc1'){openLabOrderSheet(x.id);return}
  if(t.id==='l6bc2'){const me=L2.me||{},s=(x.steps||[]).find(v=>v.st==='pend'&&isLabStepAvailable(x.steps,v)&&(l2Mine(v)||me.sup));if(!s){toast('مرحله‌ای برای پذیرش شما در این سفارش نیست.');return}
    if(me.sup||!me.id){const b=document.createElement('button');b.dataset.l6b='acc';b.dataset.lid=x.id;b.dataset.sid=s.id;runLabBenchOperation(b);return}
    const b=document.createElement('button');b.dataset.l2step='accept';b.dataset.lid=x.id;b.dataset.sid=s.id;runLabStepAction(b);return}
  if(t.id==='l6bc3'){const d=x.data||{},c=(d.cur||{});alertMsg(`#${l2No(x.no)} ${x.name} — ${LST[x.st]||x.st}${x.st==='making'?' · مرحله: '+(c.d||'—')+(c.by?' ('+c.by+')':'')+' · '+fa(c.n||0)+' از '+fa(c.t||0):''}${x.due?' · تحویل '+jDay(x.due):''}`)}});
