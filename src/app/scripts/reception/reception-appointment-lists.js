let receptionTab=(()=>{try{return localStorage.getItem('implantRTab')||'ex'}catch(e){return 'ex'}})(),receptionDayChoice='t',receptionKindFilters={sg:'all',pr:'all'},checkupGroup='',checkupDayChoice='t',checkupKindFilter='all';
const convertDayChoiceToDate=x=>x==='f'?addDays(getTehranDayIso(),1):getTehranDayIso();
const compareAppointmentTimes=(a,b)=>(a.time||'99').localeCompare(b.time||'99');
function renderFilteredAppointments(A,keys,fsel,fEl,lEl,emp){const cnt={};A.forEach(a=>cnt[a.kind]=(cnt[a.kind]||0)+1);
  $(fEl).innerHTML=[['all','همه',A.length],...keys.filter(k=>k!=='tryin'&&k!=='postop'&&k!=='check'||cnt[k]).map(k=>[k,APPOINTMENT_FILTER_LABELS[k]||APPOINTMENT_KIND_LABELS[k],cnt[k]||0])].map(([k,l,n])=>`<button type="button" class="chip" data-raf="${fEl}:${k}" aria-pressed="${fsel===k}">${esc(l)} <b>${formatNumber(n)}</b></button>`).join('');
  const V=fsel==='all'?A:A.filter(a=>a.kind===fsel);$(lEl).dataset.n=A.length;$(lEl).innerHTML=V.length?V.map(a=>apptCard(Object.assign({},a))).join(''):`<div class="empty">${emp}</div>`}
let collapsedSections=(()=>{try{return JSON.parse(localStorage.getItem('implantSecC')||'{}')}catch(e){return {}}})();
/* tidies the sections of the page; empty tiles are marked for the other roles too (errors are ignored) */
function tidySecs(){if(currentRole==='staff')document.querySelectorAll('#viewRecep .rpane, #rAll').forEach(pn=>{let vis=0;pn.querySelectorAll('.rsec').forEach(sec=>{const L=sec.querySelector('.list');if(!L||sec.dataset.tile==='plan'||!sec.dataset.tile)return;const k=L.id,n=L.dataset.n!==undefined?+L.dataset.n:L.querySelectorAll(':scope>.item').length;
    const has=n||!!L.querySelector('[data-tall]');sec.hidden=!has;if(has)vis++;sec.classList.toggle('col',!!collapsedSections[k]);const h=sec.querySelector('.rsh');if(h){h.dataset.sec=k;let b=h.querySelector('.rsc');if(!b){b=document.createElement('b');b.className='rsc';h.appendChild(b)}b.textContent=formatNumber(n)}});
    let em=pn.querySelector('.rpEmpty');if(!em){em=document.createElement('div');em.className='empty rpEmpty';em.textContent='در این بخش فعلاً کاری نیست.';pn.appendChild(em)}em.hidden=!!vis||pn.dataset.rpane==='ex'||pn.id==='rAll'});
  try{tileEmpty()}catch(e){}}
document.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('.rsec>.rsh[data-sec]');if(!h||e.target.closest('button,a'))return;const k=h.dataset.sec;collapsedSections[k]=!collapsedSections[k];if(!collapsedSections[k])delete collapsedSections[k];try{localStorage.setItem('implantSecC',JSON.stringify(collapsedSections))}catch(x){}h.parentNode.classList.toggle('col',!!collapsedSections[k])});
/* referred to the surgeon and no session recorded yet: the booking task and the appointment are closed by then, so this card keeps the patient, with «تعیین تکلیف مالی», at reception (owner, 2026-12-28) */
const listPatientsWithSurgeon=()=>queueItems.filter(x=>x.queue==='surgery');
const withSurgeonText=x=>`نزد جراح${x.surgAt?' از ساعت '+esc(formatClockTime(x.surgAt)):''}${x.surgN?' · '+formatNumber(x.surgN)+' جلسه ثبت شده':''}`;
function renderPatientsWithSurgeon(){const L=$('raWs');if(!L)return;const W=listPatientsWithSurgeon();L.dataset.n=W.length;
  L.innerHTML=W.map(x=>`<div class="item kg-sg"><div class="row1"><div><span class="nm">${esc(x.name)}</span><div class="meta">${withSurgeonText(x)}${x.phone?' · '+esc(toPersianDigits(x.phone)):''}</div></div>${buildQueuePillHtml(x)}</div><div class="acts">${x.phone?buildCallButtonHtml(x.phone):''}${fileBtn(x.id,x.name)}${settleMenuItem(x.id)}</div></div>`).join('')}
/* the booked appointments; their tile is refreshed too */
function renderRecepAppts(){if(currentRole==='staff'&&$('raSg')){const day=convertDayChoiceToDate(receptionDayChoice),dl=receptionDayChoice==='t'?'امروز':'فردا',A=queueAppointments.filter(a=>a.st==='set'&&a.day===day).sort(compareAppointmentTimes);
  document.querySelectorAll('[data-rad]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rad===receptionDayChoice));
  renderFilteredAppointments(A.filter(a=>SURGERY_APPOINTMENT_KINDS.includes(a.kind)),SURGERY_APPOINTMENT_KINDS,receptionKindFilters.sg,'raSgF','raSg',dl+' نوبت جراحی ثبت نشده.');
  renderPatientsWithSurgeon();
  if($('raCk'))renderFilteredAppointments(A.filter(a=>CHECKUP_APPOINTMENT_KINDS.includes(a.kind)),CHECKUP_APPOINTMENT_KINDS,receptionKindFilters.ck||'all','raCkF','raCk',dl+' نوبت چکاپ یا بخیه ثبت نشده.');
  if($('raUnc')){const U=A.filter(a=>a.kind==='uncover');$('raUnc').dataset.n=U.length;$('raUnc').innerHTML=U.length?U.map(a=>apptCard(Object.assign({},a))).join(''):`<div class="empty">${dl} نوبت انکاوری ثبت نشده.</div>`}
  renderFilteredAppointments(A.filter(a=>APPOINTMENT_KIND_GROUPS.pr.includes(a.kind)),APPOINTMENT_KIND_GROUPS.pr,receptionKindFilters.pr,'raPrF','raPr',dl+' نوبت پروتز ثبت نشده.');
  const O=A.filter(a=>!APPOINTMENT_KIND_GROUPS.sg.includes(a.kind)&&!APPOINTMENT_KIND_GROUPS.pr.includes(a.kind)&&!APPOINTMENT_KIND_GROUPS.cs.includes(a.kind)&&!APPOINTMENT_KIND_GROUPS.cp.includes(a.kind));$('raOt').innerHTML=O.map(a=>apptCard(Object.assign({},a))).join('');
  $('raOt').dataset.n=O.length;renderRecepBar();tidySecs();if(!$('ckSheet').hidden)renderCheckupSheet()}
  try{if(currentRole==='staff'&&activeTile==='bkd'){loadBookedAppointments();renderBookedAppointments()}}catch(e){console.error(e)}}
function renderRecepBar(){if(currentRole!=='staff'||!$('rTabs'))return;const td=getTehranDayIso(),T=queueAppointments.filter(a=>a.st==='set'&&a.day===td),open=(ks,h)=>receptionTasks.filter(t=>!t.done&&ks.includes(t.kind)&&countDaysBetween(t.due,td)<=h).length;
  const N={ex:queueItems.filter(staffOwn).length,ap:T.filter(a=>!APPOINTMENT_KIND_GROUPS.cs.includes(a.kind)&&!APPOINTMENT_KIND_GROUPS.cp.includes(a.kind)).length,bk:open(['book'],3650)+open(['suture','labready'],1)+open(['uncover','recall'],0),fl:open(['fol1','fol4'],0)+open(['numb','week','pweek'],0)+settlementQueue.length+receptionTasks.filter(t=>!t.done&&t.kind==='book'&&t.info!=='cont'&&countDaysBetween(td,t.due)>30).length};
  Object.keys(N).forEach(k=>{const b=$('rtN_'+k);if(b){b.textContent=N[k]?formatNumber(N[k]):'';b.hidden=!N[k]}});
  ['cs','cp'].forEach(g=>{const n=T.filter(a=>APPOINTMENT_KIND_GROUPS[g].includes(a.kind)).length,b=$('rfN_'+g);b.textContent=n?formatNumber(n):'';b.hidden=!n});
  if(!document.querySelector('[data-rpane="'+receptionTab+'"]'))receptionTab='ex';
  document.querySelectorAll('[data-rtab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rtab===receptionTab));document.querySelectorAll('[data-rpane]').forEach(p=>p.hidden=p.dataset.rpane!==receptionTab);
  renderNow()}
function renderSurgAppts(){const el=$('qAppt');if(!el)return;if(currentRole!=='surgery'||!queueAppointments.length){el.innerHTML='';return}
  el.innerHTML=`<div class="qhead"><h2>نوبت‌های جراحی امروز</h2></div><div class="list">${queueAppointments.slice().sort((a,b)=>a.time<b.time?-1:1).map(a=>{const x=queueItems.find(v=>v.id===a.plan);
    return `<div class="item appt st-${a.st}"><div class="row1"><div><span class="tm">${toPersianDigits(a.time)}</span> <span class="nm">${esc(a.name)}</span><div class="meta">${a.doc?esc(a.doc):''}${a.note?' · '+esc(a.note):''}</div></div>${a.st==='done'?'<span class="pill done">انجام شد</span>':''}</div>
      <div class="acts">${x?`<button class="btn sm" type="button" data-qopen="${esc(x.id)}">${x.queue==='surgery'?'ادامه‌ی ثبت جراحی':'شروع ثبت جراحی'}</button>`:''}${a.plan?`<button class="btn sm ghost" type="button" data-file="${esc(a.plan)}" data-fname="${esc(a.name)}">پرونده</button>`:''}</div></div>`}).join('')}</div>`}
