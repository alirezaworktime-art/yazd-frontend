/* ---------- pros2: prosthesis day (doctor) + abutment / pontic map ---------- */
const PD={day:'t',appts:[],pros:[],loaded:false};
/* loadPday: base + appt1 (appointments/appt1-reception-one-big-button.js: the prosthesis doctor's day view shows today only the referred appointments) */
async function loadPday(){const day=PD.day==='f'?dAdd(tDay(),1):tDay();try{const [a,p]=await Promise.all([api('apptList',{from:day,to:day}),api('prosList')]);PD.appts=(a.items||[]).filter(x=>x.st!=='cancel'&&apG(x.kind)==='pr').sort(apSort);PD.pros=p.items||[];PD.loaded=true;renderPday()}catch(e){if(!PD.loaded)$('pdList').innerHTML=`<div class="empty">${esc(e.message)}</div>`}
  try{if(ROLE==='surgery'&&PD&&PD.appts){const td=tDay();PD.appts=PD.appts.filter(a=>a.day!==td||a.ref||l3Of(a.plan)||a.st==='done');renderPday()}}catch(e){}}
function pdMap(M){if(!M||!Object.keys(M).length)return '<span class="late">پایه و پونتیک هنوز ثبت نشده</span>';const A=Object.keys(M).filter(k=>M[k]==='a'),P=Object.keys(M).filter(k=>M[k]==='p');return 'پایه‌ها: '+esc(toothTxt(A)||'—')+(P.length?' · پونتیک: '+esc(toothTxt(P)):'')}
/* one patient card: the name and «کار امروز» open the session, «سفارش لابراتوار» the lab order */
function pdCard(id,name,top,pr){return `<div class="item"><div class="row1"><div><span class="nm l5nm" data-l5nm="${esc(id)}" data-l5n="${esc(name)}" title="باز کردن جلسه‌ی پروتز">${esc(name)}</span><div class="meta">${top}</div><div class="meta">${pdMap(pr&&pr.map)}</div></div>${pr?`<span class="pill rev">${esc(PSTN[pr.stage]||pr.stage||'')}</span>`:''}</div>
  <div class="acts">${id?`<button class="btn sm main" type="button" data-l5="${esc(id)}" data-l5n="${esc(name)}">کار امروز</button><button class="btn sm" type="button" data-m58lab="${esc(id)}" data-m58n="${esc(name)}">سفارش لابراتوار</button>`:''}<button class="btn sm" type="button" data-pmap="${esc(id)}" data-pmn="${esc(name)}">🦷 پایه و پونتیک</button><button class="btn sm ghost" type="button" data-file="${esc(id)}" data-fname="${esc(name)}" data-ftab="pros">پرونده و مراحل</button></div></div>`}

/* each part after the two lists runs in its own try */
function renderPday(){const P={};PD.pros.forEach(x=>P[x.id]=x);document.querySelectorAll('[data-pdd]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pdd===PD.day));
  $('pdList').innerHTML=PD.appts.length?PD.appts.map(a=>pdCard(a.plan||'',a.name,`<b>${a.time?esc(faD(a.time)):'بدون ساعت'}</b> · ${esc(AKL[a.kind]||a.kind)}${a.doc?' · '+esc(a.doc):''}`,P[a.plan])).join(''):`<div class="empty">${PD.day==='f'?'فردا':'امروز'} نوبت پروتزی ثبت نشده.</div>`;
  const q=toEn(($('pdQ')||{}).value||'').trim().toLowerCase(),inA=new Set(PD.appts.map(a=>a.plan)),R=PD.pros.filter(x=>x.stage!=='done'&&!inA.has(x.id)&&(!q||String(x.name||'').toLowerCase().includes(q)));
  $('pdAll').innerHTML=R.length?R.slice(0,60).map(x=>pdCard(x.id,x.name,x.doc?esc(x.doc):'',x)).join(''):'<div class="empty">بیماری نیست.</div>';
  try{renderProsthesisReferralQueue()}catch(e){}
  try{f6RenderSurg()}catch(e){}
  try{renderProsthesisHoldList();addProsthesisCardActions($('viewPday'))}catch(e){console.error('m61 cards',e)}}

document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-pdd]');if(!t)return;PD.day=t.dataset.pdd;loadPday()});
document.addEventListener('input',e=>{if(e.target&&e.target.id==='pdQ')renderPday()});
