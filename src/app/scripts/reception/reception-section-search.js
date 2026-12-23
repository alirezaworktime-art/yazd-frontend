/* ---------- rsq1 (owner, 2026-12-09): reception quick search inside a section (e.g. «جراحی‌شده‌ی امروز») shows that section's own cards with all their buttons (ترخیص, نوبت, …), not only the name ----------
   While the box #rS has text and a reception section tile is open, the section's own cards are filtered in place: the row caps and
   «نمایش بیشتر» limits are lifted (renderTasks, renderDischargeSection, listMyQueueItems, renderBookedAppointments read isSectionSearchOnFor()), cards of other patients, empty groups and
   empty sections are hidden. Inside a section no patient-wide list is shown (rsq2); «صف من» and the archive keep it.
   Nothing is sent to the server and no card is drawn differently: the cards are the section's own. */
var sectionSearchText='',sectionSearchWasOn=false,sectionSearchHitCount=0;
const SECTION_SEARCH_CARD_SELECTOR='.item,.mqi,.mql',RSQ_SKIP=['q','arch','wb'];/* rsq2: «صف من» keeps the patient-wide list (as the archive) */
/* search mode: reception, a section tile open, text in the box (RSQ first, so nothing else is read before the first search) */
function isSectionSearchOn(){return !!sectionSearchText&&currentRole==='staff'&&!!activeTile&&!RSQ_SKIP.includes(activeTile)&&!!$('viewRecep')&&!$('viewRecep').hidden}
/* the limit is lifted only for a list of the open section (id = the list) */
function isSectionSearchOnFor(id){if(!isSectionSearchOn())return false;const e=$(id),s=e&&e.closest('#rAll>[data-tile]');return !s||s.dataset.tile.split(/\s+/).includes(activeTile)}
function listSearchedSections(){const a=$('rAll');if(!a)return [];if(activeTile==='q'){const m=$('myq');return m?[m]:[]}
  return [...a.children].filter(s=>s.id!=='myq'&&s.dataset&&s.dataset.tile&&s.dataset.tile.split(/\s+/).includes(activeTile))}
/* patients the text finds (same fields as the quick search: name, national id, mobile, file number) */
function findMatchingPatientIds(q){const ids=new Set();[...queueItems,...archiveFiles].forEach(x=>{if(!x||!x.id)return;
  if(String(x.name||'').toLowerCase().includes(q)||toEnglishDigits(x.nid||'').includes(q)||toEnglishDigits(x.phone||'').includes(q)||(x.fno!=null&&x.fno!==''&&toEnglishDigits(String(x.fno)).toLowerCase().includes(q)))ids.add(x.id)});return {ids}}
const isMobileNumber=v=>/^0?9\d{9}$/.test(v);
/* one card: its patient name contains the text, or it carries the id of a found patient, or (digits) its patient's mobile */
function cardMatchesSearch(el,q,H,num){const nm=el.querySelector('.nm')||(el.matches('.nm')?el:null);const name=(nm?nm.textContent:el.textContent).toLowerCase();if(name.includes(q))return true;
  for(const e of [el,...el.querySelectorAll('*')])for(const a of e.attributes){if(!a.name.startsWith('data-')&&a.name!=='href')continue;const v=a.value;
    if(H.ids.has(v))return true;if(num){const d=toEnglishDigits(v.replace(/^tel:/,''));if(isMobileNumber(d)&&d.includes(num))return true}}return false}
/* hide what does not match; a group (a day, a kind) with no matching card is hidden; top-level notes, «more» buttons and empty lines too */
function hideNonMatchingCards(node,top,q,H,num){let n=0;for(const c of [...node.children]){
  if(c.matches(SECTION_SEARCH_CARD_SELECTOR)){if(cardMatchesSearch(c,q,H,num))n++;else c.classList.add('rsqx');continue}
  if(c.querySelector(SECTION_SEARCH_CARD_SELECTOR)){const k=hideNonMatchingCards(c,false,q,H,num);if(!k)c.classList.add('rsqx');n+=k}
  else if(top&&!c.matches('.mqh'))c.classList.add('rsqx')}return n}
function applySectionSearch(){sectionSearchHitCount=0;document.querySelectorAll('.rsqx').forEach(e=>e.classList.remove('rsqx'));
  const on=isSectionSearchOn();document.body.classList.toggle('rsqon',on);if(!on)return;
  const q=sectionSearchText,H=findMatchingPatientIds(q),num=/^\d{3,}$/.test(q)?q:'';
  for(const s of listSearchedSections()){const lists=s.id==='myq'?[s]:[...s.querySelectorAll('.list')];let n=0;
    for(const L of lists)n+=hideNonMatchingCards(L,true,q,H,num);
    if(lists.length&&!n)s.classList.add('rsqx');sectionSearchHitCount+=n}}
/* lifted caps need a fresh draw when search mode starts, ends or moves to another section (sectionSearchWasOn = the section it is on) */
function rerenderReceptionLists(){try{renderQueue()}catch(e){}try{renderTasks()}catch(e){}try{renderDischargeSection()}catch(e){}try{renderMyQueue()}catch(e){}try{renderBookedAppointments()}catch(e){}}
function setSectionSearch(q){sectionSearchText=q||'';const now=isSectionSearchOn()?activeTile:false;if(now!==sectionSearchWasOn){sectionSearchWasOn=now;rerenderReceptionLists()}applySectionSearch()}
/* rsq2 (owner, 2026-12-09): inside a section only that section's cards — no patient-wide list under the box (that list stays in «صف من» and the archive) */
function buildNoSearchHitHtml(){return sectionSearchHitCount?'':'<div class="rsqh">در این بخش بیماری با این مشخصات نیست.</div>'}
/* any redraw of the reception lists (poll, a button, a tile change) filters again and refreshes the list under the box */
let RSQ_OBS=null,RSQ_RAF=0;
function watchReceptionLists(){const a=$('rAll');if(!a||RSQ_OBS)return;RSQ_OBS=new MutationObserver(()=>{if(!sectionSearchText&&!sectionSearchWasOn)return;if(RSQ_RAF)return;RSQ_RAF=requestAnimationFrame(()=>{RSQ_RAF=0;try{searchReceptionPatients()}catch(e){}})});RSQ_OBS.observe(a,{childList:true,subtree:true})}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='rS')watchReceptionLists()},true);
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-tile].htile');if(t&&sectionSearchText)requestAnimationFrame(()=>{try{searchReceptionPatients()}catch(e){}})});
