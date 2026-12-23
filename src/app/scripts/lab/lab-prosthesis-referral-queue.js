/* ---------- pref: reception → prosthesis doctor → lab order with scans → lab ---------- */
var prosthesisReferrals=[],labOrderReferralContext={plan:'',aid:''},labOrderDraftFiles=[],seenProsthesisReferralIds=null;
const isProsthesisAppointmentKind=k=>APPOINTMENT_KIND_GROUPS.pr.includes(k)||APPOINTMENT_KIND_GROUPS.cp.includes(k)||k==='rpr';
const findProsthesisReferral=id=>prosthesisReferrals.find(p=>p.id===id);
function readProsthesisReferrals(j){if(j&&!j.same&&j.items){prosthesisReferrals=Array.isArray(j.pref)?j.pref:[];
    if(currentRole==='surgery'){const ids=new Set(prosthesisReferrals.map(p=>p.id));if(seenProsthesisReferralIds&&prosthesisReferrals.some(p=>!seenProsthesisReferralIds.has(p.id))){try{playBeep()}catch(e){}toast('بیمار تازه برای پروتز ارجاع شد.')}seenProsthesisReferralIds=ids}}}
function refreshProsthesisReferralViews(){try{if(currentRole==='surgery'&&$('viewPday')&&!$('viewPday').hidden)renderProsthesisReferralQueue();renderTiles()}catch(e){}}

/* reception: in the patient file (the button on today's appointments is buildAppointmentReferralButton, appointments/appt1) */

async function referToProsthesisDoctor(id,aid,b){if(b)b.disabled=true;try{await api('prosRef',{id,aid:aid||'',op:'set',by:currentUserName||ROLE_LBL[currentRole]});toast('به پزشک پروتز ارجاع شد.');await pollQueue(true);if(currentPatientFile&&currentPatientFile.id===id&&!$('pfSheet').hidden)renderFile()}catch(e){alertMsg(e.message);toast(e.message,1)}finally{if(b)b.disabled=false}}
async function clearProsthesisReferral(id,b){if(b)b.disabled=true;try{await api('prosRef',{id,op:'clear'});toast('ارجاع برداشته شد.');await pollQueue(true);if(currentPatientFile&&currentPatientFile.id===id&&!$('pfSheet').hidden)renderFile();if(currentRole==='surgery')renderProsthesisReferralQueue()}catch(e){alertMsg(e.message)}finally{if(b)b.disabled=false}}
/* prosthesis doctor: referred patients on top of «پروتز» */
function renderProsthesisReferralQueue(){drawProsthesisReferralCards();addWorkAndLabOrderButtons();try{addProsthesisCardActions($('viewPday'))}catch(e){}}
/* names and buttons open the «کار امروز» sheet; that part also runs when no cards are drawn */
function drawProsthesisReferralCards(){const v=$('viewPday');if(v&&currentRole==='surgery'){let b=$('l3Ref');if(!b){b=document.createElement('div');b.id='l3Ref';const q=v.querySelector('.qhead');q.after(b)}
  b.innerHTML=prosthesisReferrals.length?`<div class="qhead"><h2>ارجاع‌شده از پذیرش <small class="note">${formatNumber(prosthesisReferrals.length)} بیمار</small></h2></div><div class="list">${prosthesisReferrals.map(p=>`<div class="item l3it"><div class="row1"><div><span class="nm">${esc(p.name)}</span><div class="meta">ارجاع ${esc(formatJalaliDateTime(p.at).split(' ').pop()||'')}${p.by?' · '+esc(p.by):''}${p.kind?' · نوبت '+esc(APPOINTMENT_KIND_LABELS[p.kind]||p.kind):' · بدون نوبت'}${p.stage?' · مرحله: '+esc(PROSTHESIS_STAGE_NAMES[p.stage]||p.stage):''}</div></div><span class="pill wait">منتظر پزشک</span></div>
    <div class="acts"><button class="btn sm main" type="button" data-l3lab="${esc(p.id)}" data-l3n="${esc(p.name)}" data-aid="${esc(p.aid)}">دستور کار و ارجاع به لابراتوار</button><button class="btn sm ghost" type="button" data-file="${esc(p.id)}" data-fname="${esc(p.name)}" data-ftab="pros">پرونده</button>${p.aid?`<button class="btn sm ghost" type="button" data-adoc="${esc(p.aid)}" data-adn="${esc(p.name)}" data-adp="${esc(p.id)}" data-adk="${esc(p.kind)}">ثبت انجام بدون سفارش</button>`:''}<button class="btn sm ghost" type="button" data-l3clr="${esc(p.id)}">پایان ارجاع</button></div></div>`).join('')}</div>`:'';b.hidden=!prosthesisReferrals.length}
  const b=$('l3Ref');if(b){b.querySelectorAll('[data-l3lab]').forEach(x=>{x.dataset.l5=x.dataset.l3lab;x.dataset.l5n=x.dataset.l3n;delete x.dataset.l3lab;x.textContent='شروع جلسه‌ی پروتز'});b.querySelectorAll('.l3it .nm').forEach((s,i)=>{const p=prosthesisReferrals[i];if(p){s.classList.add('l5nm');s.dataset.l5nm=p.id;s.dataset.l5n=p.name;s.dataset.aid=p.aid}})}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.l3ref){referToProsthesisDoctor(t.dataset.l3ref,t.dataset.aid,t);return}
  if(t.dataset.l3clr){if(t.dataset.armed!=='1'){t.dataset.armed='1';const o=t.textContent;t.textContent='مطمئنید؟ دوباره بزنید';setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent=o}},4000);return}clearProsthesisReferral(t.dataset.l3clr,t);return}
  if(t.dataset.l3lab){openProsthesisLabOrder(t.dataset.l3lab,t.dataset.l3n,t.dataset.aid);return}
  if(t.dataset.lofx!==undefined){readLabOrderForm();labOrderDraftFiles.splice(Number(t.dataset.lofx),1);renderFile();return}},true);
