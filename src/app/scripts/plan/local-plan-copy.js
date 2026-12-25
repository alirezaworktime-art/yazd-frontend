/* local safety copy of the open patient (survives reloads, flaky internet, re-opening) */
const uuid=()=>(crypto.randomUUID?crypto.randomUUID():'x'+Date.now()+Math.random().toString(16).slice(2));
const PLAN_DRAFT_KEY_PREFIX='implantDraft:';
function savePlanDraft(){if(!planForm||!planForm.id||!planFormDirty||$('viewForm').hidden)return;try{const d=toDoc(planForm);d.updatedAt=new Date().toISOString();localStorage.setItem(PLAN_DRAFT_KEY_PREFIX+planForm.id,JSON.stringify({role:currentRole,d}))}catch(e){}}
function readPlanDraft(id){try{const x=JSON.parse(localStorage.getItem(PLAN_DRAFT_KEY_PREFIX+id)||'null');return x&&x.role===currentRole?x.d:null}catch(e){return null}}
function deletePlanDraft(id){try{localStorage.removeItem(PLAN_DRAFT_KEY_PREFIX+id)}catch(e){}}
setInterval(savePlanDraft,1500);
addEventListener('pagehide',savePlanDraft);
document.addEventListener('visibilitychange',savePlanDraft);
function planEmpty(r){const has=S=>S&&Object.values(S).some(v=>Object.values(v.sel||{}).some(Boolean)||parseNumber(v.cnt)||(v.text||'').trim()||(v.jc&&(parseNumber(v.jc.U)||parseNumber(v.jc.L)))||Object.values(v.icnt||{}).some(x=>parseNumber(x))||Object.values(v.isel||{}).some(Boolean));
  return !has(r.s)&&!(r.alt.mode==='full'&&(r.sx||[]).some(has))&&!(r.alt.mode==='text'&&(r.alt.text||'').trim())}
/* prefer the newest of: server copy, unsent outbox copy, local safety copy
   (a local draft based on an older version is kept aside first, not restored over the newer file) */
function newestDoc(id,serverDoc){try{const l=readPlanDraft(id);if(l&&serverDoc&&typeof l._v==='string'&&typeof serverDoc._v==='string'&&l._v!==serverDoc._v)stashPlanDraftLocally({id,data:l},false)}catch(e){}
  let best=serverDoc,bt=serverDoc&&serverDoc.updatedAt||'';
  pendingSendJobs.filter(o=>o.id===id&&o.payload&&o.payload.record).forEach(o=>{const d=o.payload.record.data;if(d&&(d.updatedAt||'')>bt){best=d;bt=d.updatedAt}});
  const l=readPlanDraft(id);if(l&&(l.updatedAt||'')>bt){best=l;bt=l.updatedAt}
  if(best!==serverDoc&&serverDoc&&serverDoc.arc)best=Object.assign({},best,{arc:serverDoc.arc,fx4c:serverDoc.fx4c,ctot:serverDoc.ctot});/* a copy of this device is without the marks of a paper file (readPlanRecord) */
  if(best!==serverDoc&&serverDoc&&best.pay&&(serverDoc._discountTurnsExact||(serverDoc.pay&&serverDoc.pay.discExact)))best=Object.assign({},best,{_discountTurnsExact:1});/* nor does it know that the cash discount is exact now */
  return best===serverDoc?null:best}
