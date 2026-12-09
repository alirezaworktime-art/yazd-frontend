/* ---------- rsq1 (owner, 2026-12-09): reception quick search inside a section (e.g. «جراحی‌شده‌ی امروز») shows that section's own cards with all their buttons (ترخیص, نوبت, …), not only the name ----------
   While the box #rS has text and a reception section tile is open, the section's own cards are filtered in place: the row caps and
   «نمایش بیشتر» limits are lifted (renderTasks, renderSd, mqItems, bkdRender read rsqOn()), cards of other patients, empty groups and
   empty sections are hidden. The usual quick-search rows stay under the box (every patient found, as before), headed by how many cards this section shows.
   Nothing is sent to the server and no card is drawn differently: the cards are the section's own. */
var RSQ='',RSQ_ST=false,RSQ_N=0;
const RSQ_IT='.item,.mqi,.mql',RSQ_SKIP=['arch','wb'];
/* search mode: reception, a section tile open, text in the box (RSQ first, so nothing else is read before the first search) */
function rsqOn(){return !!RSQ&&ROLE==='staff'&&!!TILE&&!RSQ_SKIP.includes(TILE)&&!!$('viewRecep')&&!$('viewRecep').hidden}
function rsqScope(){const a=$('rAll');if(!a)return [];if(TILE==='q'){const m=$('myq');return m?[m]:[]}
  return [...a.children].filter(s=>s.id!=='myq'&&s.dataset&&s.dataset.tile&&s.dataset.tile.split(/\s+/).includes(TILE))}
/* patients the text finds (same fields as the quick search: name, national id, mobile, file number) */
function rsqHits(q){const ids=new Set();[...QITEMS,...ARCHIVE].forEach(x=>{if(!x||!x.id)return;
  if(String(x.name||'').toLowerCase().includes(q)||toEn(x.nid||'').includes(q)||toEn(x.phone||'').includes(q)||(x.fno!=null&&x.fno!==''&&toEn(String(x.fno)).toLowerCase().includes(q)))ids.add(x.id)});return {ids}}
const rsqPhone=v=>/^0?9\d{9}$/.test(v);
/* one card: its patient name contains the text, or it carries the id of a found patient, or (digits) its patient's mobile */
function rsqCard(el,q,H,num){const nm=el.querySelector('.nm')||(el.matches('.nm')?el:null);const name=(nm?nm.textContent:el.textContent).toLowerCase();let hit=name.includes(q);
  for(const e of [el,...el.querySelectorAll('*')])for(const a of e.attributes){if(!a.name.startsWith('data-')&&a.name!=='href')continue;const v=a.value;
    if(H.ids.has(v))hit=true;else if(num){const d=toEn(v.replace(/^tel:/,''));if(rsqPhone(d)&&d.includes(num))hit=true}}return hit}
/* hide what does not match; a group (a day, a kind) with no matching card is hidden; top-level notes, «more» buttons and empty lines too */
function rsqPrune(node,top,q,H,num){let n=0;for(const c of [...node.children]){
  if(c.matches(RSQ_IT)){if(rsqCard(c,q,H,num))n++;else c.classList.add('rsqx');continue}
  if(c.querySelector(RSQ_IT)){const k=rsqPrune(c,false,q,H,num);if(!k)c.classList.add('rsqx');n+=k}
  else if(top&&!c.matches('.mqh'))c.classList.add('rsqx')}return n}
function rsqApply(){RSQ_N=0;document.querySelectorAll('.rsqx').forEach(e=>e.classList.remove('rsqx'));
  const on=rsqOn();document.body.classList.toggle('rsqon',on);if(!on)return;
  const q=RSQ,H=rsqHits(q),num=/^\d{3,}$/.test(q)?q:'';
  for(const s of rsqScope()){const lists=s.id==='myq'?[s]:[...s.querySelectorAll('.list')];let n=0;
    for(const L of lists)n+=rsqPrune(L,true,q,H,num);
    if(lists.length&&!n)s.classList.add('rsqx');RSQ_N+=n}}
/* lifted caps need a fresh draw when search mode starts or ends */
function rsqRerender(){try{renderQ()}catch(e){}try{renderTasks()}catch(e){}try{renderSd()}catch(e){}try{renderMyQ()}catch(e){}try{bkdRender()}catch(e){}}
function rsqSet(q){RSQ=q||'';const now=rsqOn();if(now!==RSQ_ST){RSQ_ST=now;rsqRerender()}rsqApply()}
/* the line above the usual quick-search rows (they stay as before: file, referral, appointment, call, PDF, «ادامه‌ی درمان») */
function rsqHead(n){if(!rsqOn())return '';if(!RSQ_N)return `<div class="rsqh">در این بخش پیدا نشد${n?'؛ همه‌ی نتایج:':'.'}</div>`;return `<div class="rsqh">${fa(RSQ_N)} کارت در همین بخش، پایین‌تر${n?' · همه‌ی نتایج:':''}</div>`}
/* any redraw of the reception lists (poll, a button, a tile change) filters again and refreshes the list under the box */
let RSQ_OBS=null,RSQ_RAF=0;
function rsqWatch(){const a=$('rAll');if(!a||RSQ_OBS)return;RSQ_OBS=new MutationObserver(()=>{if(!RSQ&&!RSQ_ST)return;if(RSQ_RAF)return;RSQ_RAF=requestAnimationFrame(()=>{RSQ_RAF=0;try{rSearch()}catch(e){}})});RSQ_OBS.observe(a,{childList:true,subtree:true})}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='rS')rsqWatch()},true);
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-tile].htile');if(t&&RSQ)requestAnimationFrame(()=>{try{rSearch()}catch(e){}})});
