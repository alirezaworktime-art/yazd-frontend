/* local safety copy of the open patient (survives reloads, flaky internet, re-opening) */
const uuid=()=>(crypto.randomUUID?crypto.randomUUID():'x'+Date.now()+Math.random().toString(16).slice(2));
const LD='implantDraft:';
function ldSave(){if(!F||!F.id||!dirty||$('viewForm').hidden)return;try{const d=toDoc(F);d.updatedAt=new Date().toISOString();localStorage.setItem(LD+F.id,JSON.stringify({role:ROLE,d}))}catch(e){}}
function ldGet(id){try{const x=JSON.parse(localStorage.getItem(LD+id)||'null');return x&&x.role===ROLE?x.d:null}catch(e){return null}}
function ldDel(id){try{localStorage.removeItem(LD+id)}catch(e){}}
setInterval(ldSave,1500);
addEventListener('pagehide',ldSave);
document.addEventListener('visibilitychange',ldSave);
function planEmpty(r){const has=S=>S&&Object.values(S).some(v=>Object.values(v.sel||{}).some(Boolean)||num(v.cnt)||(v.text||'').trim()||(v.jc&&(num(v.jc.U)||num(v.jc.L)))||Object.values(v.icnt||{}).some(x=>num(x))||Object.values(v.isel||{}).some(Boolean));
  return !has(r.s)&&!(r.alt.mode==='full'&&(r.sx||[]).some(has))&&!(r.alt.mode==='text'&&(r.alt.text||'').trim())}
/* prefer the newest of: server copy, unsent outbox copy, local safety copy
   (layers: base + fix6b — a local draft based on an older version is kept aside first, not restored over the newer file) */
function newestDoc(id,serverDoc){try{const l=ldGet(id);if(l&&serverDoc&&typeof l._v==='string'&&typeof serverDoc._v==='string'&&l._v!==serverDoc._v)stashPlanDraftLocally({id,data:l},false)}catch(e){}
  let best=serverDoc,bt=serverDoc&&serverDoc.updatedAt||'';
  OUTBOX.filter(o=>o.id===id&&o.payload&&o.payload.record).forEach(o=>{const d=o.payload.record.data;if(d&&(d.updatedAt||'')>bt){best=d;bt=d.updatedAt}});
  const l=ldGet(id);if(l&&(l.updatedAt||'')>bt){best=l;bt=l.updatedAt}
  return best===serverDoc?null:best}
