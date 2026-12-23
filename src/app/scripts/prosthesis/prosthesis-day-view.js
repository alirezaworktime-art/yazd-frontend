/* ---------- pros2: prosthesis day (doctor) + abutment / pontic map ---------- */
const prosthesisDayState={day:'t',appts:[],pros:[],loaded:false};
/* loadPday: base + appt1 (appointments/appt1-reception-one-big-button.js: the prosthesis doctor's day view shows today only the referred appointments) */
async function loadPday(){const day=prosthesisDayState.day==='f'?addDays(getTehranDayIso(),1):getTehranDayIso();try{const [a,p]=await Promise.all([api('apptList',{from:day,to:day}),api('prosList')]);prosthesisDayState.appts=(a.items||[]).filter(x=>x.st!=='cancel'&&getAppointmentDepartment(x.kind)==='pr').sort(compareAppointmentTimes);prosthesisDayState.pros=p.items||[];prosthesisDayState.loaded=true;renderPday()}catch(e){if(!prosthesisDayState.loaded)$('pdList').innerHTML=`<div class="empty">${esc(e.message)}</div>`}
  try{if(currentRole==='surgery'&&prosthesisDayState&&prosthesisDayState.appts){const td=getTehranDayIso();prosthesisDayState.appts=prosthesisDayState.appts.filter(a=>a.day!==td||a.ref||findProsthesisReferral(a.plan)||a.st==='done');renderPday()}}catch(e){}}
function buildAbutmentPonticSummaryHtml(M){if(!M||!Object.keys(M).length)return '<span class="late">پایه و پونتیک هنوز ثبت نشده</span>';const A=Object.keys(M).filter(k=>M[k]==='a'),P=Object.keys(M).filter(k=>M[k]==='p');return 'پایه‌ها: '+esc(toothTxt(A)||'—')+(P.length?' · پونتیک: '+esc(toothTxt(P)):'')}
/* one patient card: the name and «کار امروز» open the session, «سفارش لابراتوار» the lab order */
function buildProsthesisDayCardHtml(id,name,top,pr){return `<div class="item"><div class="row1"><div><span class="nm l5nm" data-l5nm="${esc(id)}" data-l5n="${esc(name)}" title="باز کردن جلسه‌ی پروتز">${esc(name)}</span><div class="meta">${top}</div><div class="meta">${buildAbutmentPonticSummaryHtml(pr&&pr.map)}</div></div>${pr?`<span class="pill rev">${esc(PROSTHESIS_STAGE_NAMES[pr.stage]||pr.stage||'')}</span>`:''}</div>
  <div class="acts">${id?`<button class="btn sm main" type="button" data-l5="${esc(id)}" data-l5n="${esc(name)}">کار امروز</button><button class="btn sm" type="button" data-m58lab="${esc(id)}" data-m58n="${esc(name)}">سفارش لابراتوار</button>`:''}<button class="btn sm" type="button" data-pmap="${esc(id)}" data-pmn="${esc(name)}">🦷 پایه و پونتیک</button><button class="btn sm ghost" type="button" data-file="${esc(id)}" data-fname="${esc(name)}" data-ftab="pros">پرونده و مراحل</button></div></div>`}

/* each part after the two lists runs in its own try */
function renderPday(){const P={};prosthesisDayState.pros.forEach(x=>P[x.id]=x);document.querySelectorAll('[data-pdd]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pdd===prosthesisDayState.day));
  $('pdList').innerHTML=prosthesisDayState.appts.length?prosthesisDayState.appts.map(a=>buildProsthesisDayCardHtml(a.plan||'',a.name,`<b>${a.time?esc(toPersianDigits(a.time)):'بدون ساعت'}</b> · ${esc(APPOINTMENT_KIND_LABELS[a.kind]||a.kind)}${a.doc?' · '+esc(a.doc):''}`,P[a.plan])).join(''):`<div class="empty">${prosthesisDayState.day==='f'?'فردا':'امروز'} نوبت پروتزی ثبت نشده.</div>`;
  const q=toEnglishDigits(($('pdQ')||{}).value||'').trim().toLowerCase(),inA=new Set(prosthesisDayState.appts.map(a=>a.plan)),R=prosthesisDayState.pros.filter(x=>x.stage!=='done'&&!inA.has(x.id)&&(!q||String(x.name||'').toLowerCase().includes(q)));
  $('pdAll').innerHTML=R.length?R.slice(0,60).map(x=>buildProsthesisDayCardHtml(x.id,x.name,x.doc?esc(x.doc):'',x)).join(''):'<div class="empty">بیماری نیست.</div>';
  try{renderProsthesisReferralQueue()}catch(e){}
  try{renderDoctorMissingLabOrders()}catch(e){}
  try{renderProsthesisHoldList();addProsthesisCardActions($('viewPday'))}catch(e){console.error('m61 cards',e)}}

document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-pdd]');if(!t)return;prosthesisDayState.day=t.dataset.pdd;loadPday()});
document.addEventListener('input',e=>{if(e.target&&e.target.id==='pdQ')renderPday()});
