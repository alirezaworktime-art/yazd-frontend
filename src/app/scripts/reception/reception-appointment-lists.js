let RTAB=(()=>{try{return localStorage.getItem('implantRTab')||'ex'}catch(e){return 'ex'}})(),RAD='t',RAF={sg:'all',pr:'all'},CKM='',CKD='t',CKF='all';
const raDayISO=x=>x==='f'?dAdd(tDay(),1):tDay();
const apSort=(a,b)=>(a.time||'99').localeCompare(b.time||'99');
function apFilterSec(A,keys,fsel,fEl,lEl,emp){const cnt={};A.forEach(a=>cnt[a.kind]=(cnt[a.kind]||0)+1);
  $(fEl).innerHTML=[['all','همه',A.length],...keys.filter(k=>k!=='tryin'&&k!=='postop'&&k!=='check'||cnt[k]).map(k=>[k,AFL[k]||AKL[k],cnt[k]||0])].map(([k,l,n])=>`<button type="button" class="chip" data-raf="${fEl}:${k}" aria-pressed="${fsel===k}">${esc(l)} <b>${fa(n)}</b></button>`).join('');
  const V=fsel==='all'?A:A.filter(a=>a.kind===fsel);$(lEl).dataset.n=A.length;$(lEl).innerHTML=V.length?V.map(a=>apptCard(Object.assign({},a))).join(''):`<div class="empty">${emp}</div>`}
let SECC=(()=>{try{return JSON.parse(localStorage.getItem('implantSecC')||'{}')}catch(e){return {}}})();
/* tidySecs: base + archive/ui (tileEmpty also runs for non-staff roles; its errors are swallowed) */
function tidySecs(){if(ROLE==='staff')document.querySelectorAll('#viewRecep .rpane, #rAll').forEach(pn=>{let vis=0;pn.querySelectorAll('.rsec').forEach(sec=>{const L=sec.querySelector('.list');if(!L||sec.dataset.tile==='plan'||!sec.dataset.tile)return;const k=L.id,n=L.dataset.n!==undefined?+L.dataset.n:L.querySelectorAll(':scope>.item').length;
    const has=n||!!L.querySelector('[data-tall]');sec.hidden=!has;if(has)vis++;sec.classList.toggle('col',!!SECC[k]);const h=sec.querySelector('.rsh');if(h){h.dataset.sec=k;let b=h.querySelector('.rsc');if(!b){b=document.createElement('b');b.className='rsc';h.appendChild(b)}b.textContent=fa(n)}});
    let em=pn.querySelector('.rpEmpty');if(!em){em=document.createElement('div');em.className='empty rpEmpty';em.textContent='در این بخش فعلاً کاری نیست.';pn.appendChild(em)}em.hidden=!!vis||pn.dataset.rpane==='ex'||pn.id==='rAll'});
  try{tileEmpty()}catch(e){}}
document.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('.rsec>.rsh[data-sec]');if(!h||e.target.closest('button,a'))return;const k=h.dataset.sec;SECC[k]=!SECC[k];if(!SECC[k])delete SECC[k];try{localStorage.setItem('implantSecC',JSON.stringify(SECC))}catch(x){}h.parentNode.classList.toggle('col',!!SECC[k])});
/* renderRecepAppts: base + appt1 (refresh the booked-appointments tile) */
function renderRecepAppts(){if(ROLE==='staff'&&$('raSg')){const day=raDayISO(RAD),dl=RAD==='t'?'امروز':'فردا',A=QAPPT.filter(a=>a.st==='set'&&a.day===day).sort(apSort);
  document.querySelectorAll('[data-rad]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rad===RAD));
  apFilterSec(A.filter(a=>SG_K.includes(a.kind)),SG_K,RAF.sg,'raSgF','raSg',dl+' نوبت جراحی ثبت نشده.');
  if($('raCk'))apFilterSec(A.filter(a=>CK_K.includes(a.kind)),CK_K,RAF.ck||'all','raCkF','raCk',dl+' نوبت چکاپ یا بخیه ثبت نشده.');
  if($('raUnc')){const U=A.filter(a=>a.kind==='uncover');$('raUnc').dataset.n=U.length;$('raUnc').innerHTML=U.length?U.map(a=>apptCard(Object.assign({},a))).join(''):`<div class="empty">${dl} نوبت انکاوری ثبت نشده.</div>`}
  apFilterSec(A.filter(a=>AGRP.pr.includes(a.kind)),AGRP.pr,RAF.pr,'raPrF','raPr',dl+' نوبت پروتز ثبت نشده.');
  const O=A.filter(a=>!AGRP.sg.includes(a.kind)&&!AGRP.pr.includes(a.kind)&&!AGRP.cs.includes(a.kind)&&!AGRP.cp.includes(a.kind));$('raOt').innerHTML=O.map(a=>apptCard(Object.assign({},a))).join('');
  $('raOt').dataset.n=O.length;renderRecepBar();tidySecs();if(!$('ckSheet').hidden)renderCk()}
  try{if(ROLE==='staff'&&TILE==='bkd'){bkdLoad();bkdRender()}}catch(e){console.error(e)}}
function renderRecepBar(){if(ROLE!=='staff'||!$('rTabs'))return;const td=tDay(),T=QAPPT.filter(a=>a.st==='set'&&a.day===td),open=(ks,h)=>TASKS.filter(t=>!t.done&&ks.includes(t.kind)&&dDiff(t.due,td)<=h).length;
  const N={ex:QITEMS.filter(staffOwn).length,ap:T.filter(a=>!AGRP.cs.includes(a.kind)&&!AGRP.cp.includes(a.kind)).length,bk:open(['book'],3650)+open(['suture','labready'],1)+open(['uncover','recall'],0),fl:open(['fol1','fol4'],0)+open(['numb','week','pweek'],0)+QSET.length+TASKS.filter(t=>!t.done&&t.kind==='book'&&t.info!=='cont'&&dDiff(td,t.due)>30).length};
  Object.keys(N).forEach(k=>{const b=$('rtN_'+k);if(b){b.textContent=N[k]?fa(N[k]):'';b.hidden=!N[k]}});
  ['cs','cp'].forEach(g=>{const n=T.filter(a=>AGRP[g].includes(a.kind)).length,b=$('rfN_'+g);b.textContent=n?fa(n):'';b.hidden=!n});
  if(!document.querySelector('[data-rpane="'+RTAB+'"]'))RTAB='ex';
  document.querySelectorAll('[data-rtab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rtab===RTAB));document.querySelectorAll('[data-rpane]').forEach(p=>p.hidden=p.dataset.rpane!==RTAB);
  renderNow()}
function renderSurgAppts(){const el=$('qAppt');if(!el)return;if(ROLE!=='surgery'||!QAPPT.length){el.innerHTML='';return}
  el.innerHTML=`<div class="qhead"><h2>نوبت‌های جراحی امروز</h2></div><div class="list">${QAPPT.slice().sort((a,b)=>a.time<b.time?-1:1).map(a=>{const x=QITEMS.find(v=>v.id===a.plan);
    return `<div class="item appt st-${a.st}"><div class="row1"><div><span class="tm">${faD(a.time)}</span> <span class="nm">${esc(a.name)}</span><div class="meta">${a.doc?esc(a.doc):''}${a.note?' · '+esc(a.note):''}</div></div>${a.st==='done'?'<span class="pill done">انجام شد</span>':''}</div>
      <div class="acts">${x?`<button class="btn sm" type="button" data-qopen="${esc(x.id)}">${x.queue==='surgery'?'ادامه‌ی ثبت جراحی':'شروع ثبت جراحی'}</button>`:''}${a.plan?`<button class="btn sm ghost" type="button" data-file="${esc(a.plan)}" data-fname="${esc(a.name)}">پرونده</button>`:''}</div></div>`}).join('')}</div>`}
