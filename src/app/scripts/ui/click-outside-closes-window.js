/* ---------- bdrop: click outside a window closes it like «بستن»; typed text is kept as a temporary draft ---------- */
const windowDrafts={snap:new WeakMap(),drafts:new Map(),down:null,lo:new Map()};
const listWindowFields=sh=>[...sh.querySelectorAll('input,textarea,select')].filter(e=>!['file','password','hidden','button','submit'].includes(e.type)&&!e.disabled&&!e.closest('[hidden]'));
const getWindowFieldKey=(e,i)=>e.id||e.name||(e.dataset&&Object.keys(e.dataset).map(k=>k+'='+e.dataset[k]).join('&'))||('#'+i);
const getWindowFieldValue=e=>e.type==='checkbox'||e.type==='radio'?(e.checked?'1':''):String(e.value);
const getWindowDraftId=sh=>{const h=sh.querySelector('h2,h3');return sh.id+'|'+(h?h.textContent.trim().slice(0,80):'')+(sh.id==='pfSheet'&&typeof currentPatientFile!=='undefined'&&currentPatientFile?'|'+currentPatientFile.id:'')};
function readWindowValues(sh){const o={};listWindowFields(sh).forEach((e,i)=>o[getWindowFieldKey(e,i)]=getWindowFieldValue(e));return o}
/* restoreWindowDraft — merged patch layers: bdrop (base, below) + m4 (surgery/what-unsaved-screen-now-who.js, first part).
   m4: opening rcSheet / pfSheet, the kept or live device text of the last 3 hours comes back into BD.drafts (the bdrop part restores it).
   M4T / readSheetDrafts / writeSheetDrafts live in that later file; before it has run the m4 part fails at M4T and is swallowed, as when that layer was not there yet. */
function restoreWindowDraft(sh){try { if (['rcSheet', 'pfSheet'].includes(sh.id)) { userEditedSheets.delete(sh); const head = getWindowDraftId(sh), K = readSheetDrafts('kept'), L = readSheetDrafts('live'), x = windowDrafts.drafts.get(head) || K[head] || L[head];
      if (x && Date.now() - x.at < 3 * 3600e3) { const cur = readWindowValues(sh); for (const k in x.v || {}) if (cur[k] === '' || cur[k] === undefined) x.v[k].from = cur[k] || ''; windowDrafts.drafts.set(head, x) } delete K[head]; delete L[head]; writeSheetDrafts('kept', K); writeSheetDrafts('live', L) } } catch (e) {}
  windowDrafts.snap.set(sh,{vals:readWindowValues(sh),head:getWindowDraftId(sh)});const k=getWindowDraftId(sh),d=windowDrafts.drafts.get(k);if(!d)return;windowDrafts.drafts.delete(k);if(Date.now()-d.at>3*3600e3)return;
  let n=0;listWindowFields(sh).forEach((e,i)=>{const c=d.v[getWindowFieldKey(e,i)];if(!c||getWindowFieldValue(e)!==c.from)return;if(e.type==='checkbox'||e.type==='radio')e.checked=c.to==='1';else e.value=c.to;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));n++});
  if(n)toast('متنی که قبلاً در این پنجره نوشته بودید برگردانده شد.')}
/* a window with data-asks asks about unsaved values itself: its own «بستن» is pressed and it may stay open */
function pressWindowCloseButton(sh){const b=sh.querySelector('button[id$="Close"]');if(b)b.click();else sh.hidden=true}
function closeWindow(sh){if(sh.id==='cSheet'&&typeof confirmBusy!=='undefined'&&confirmBusy)return;const B=[...sh.querySelectorAll('button')].filter(x=>!x.disabled&&!x.hidden&&x.offsetParent!==null),b=B.find(x=>/(Close|Cancel|No)$/.test(x.id))||B.find(x=>/^(بستن|انصراف|بازگشت)/.test((x.textContent||'').trim()));if(b)b.click();if(!sh.hidden)sh.hidden=true}
function saveWindowDraft(sh){const s=windowDrafts.snap.get(sh);if(!s)return false;const now=readWindowValues(sh),v={};let n=0;
  for(const k in now)if(now[k]!==(s.vals[k]??'')&&String(now[k]).trim()!==''){v[k]={from:s.vals[k]??'',to:now[k]};n++}
  if(sh.id==='pfSheet'&&typeof currentPatientFile!=='undefined'&&currentPatientFile&&typeof labOrderDraft!=='undefined'&&labOrderDraft){try{readLabOrderForm()}catch(e){}windowDrafts.lo.set(currentPatientFile.id,{LO: labOrderDraft,LOF:(typeof labOrderDraftFiles!=='undefined'?labOrderDraftFiles.slice():[]),at:Date.now()});n++}
  if(n)windowDrafts.drafts.set(s.head,{v,at:Date.now()});return n>0}
new MutationObserver(M=>M.forEach(m=>{const sh=m.target;if(!sh.classList||!sh.classList.contains('sheet'))return;if(!sh.hidden&&m.oldValue!==null)setTimeout(()=>{if(!sh.hidden)restoreWindowDraft(sh)},80)})).observe(document.body,{attributes:true,attributeFilter:['hidden'],attributeOldValue:true,subtree:true});
document.addEventListener('pointerdown',e=>{windowDrafts.down=e.target&&e.target.classList&&e.target.classList.contains('sheet')?e.target:null},true);
document.addEventListener('click',e=>{const sh=e.target;if(!sh||!sh.classList||!sh.classList.contains('sheet')||sh.hidden||windowDrafts.down!==sh)return;windowDrafts.down=null;
  if(sh.dataset.asks){pressWindowCloseButton(sh);return}
  const kept=saveWindowDraft(sh);closeWindow(sh);if(kept)toast('پنجره بسته شد؛ نوشته‌ها موقت نگه داشته شد و با باز کردن دوباره برمی‌گردد.')});
/* the lab order form inside the patient file */
/* (its restore when the file opens: in openFile, finance/patient-file-timeline.js) */
