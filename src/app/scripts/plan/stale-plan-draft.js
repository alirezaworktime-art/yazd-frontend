/* ---------- fix6b: money consistency, versioned saves, surgery difference choice, inventory ↔ surgery catalog ---------- */
const FX6_STALE='این پرونده در این فاصله تغییر کرده است؛ دوباره باز کنید.',FX6_SK='implantStale:';
/* A9: the cash note says what the typed amount means (in cashNoteRender) */
/* A4: the version the form was opened with travels with every save / confirm */
function stashPlanDraftLocally(rec,ob){try{if(!rec||!rec.id||!rec.data)return;const d=Object.assign({},rec.data);delete d.sgDiff;
  localStorage.setItem(FX6_SK+rec.id,JSON.stringify({role:ROLE,at:Date.now(),d}));ldDel(rec.id);
  if(ob){try{if(PC&&PC.id===rec.id){const s=$('pcSheet');if(s)s.hidden=true;PC=null}}catch(e){}const n=OUTBOX.length;/* audit2 M2 review: a dropped deposit stays as the lasting red bar until the kept plan is confirmed again (which queues it again) */
    OUTBOX.filter(o=>o.id===rec.id&&o.kind==='dep').forEach(o=>{try{obDepErrAdd({id:o.id,name:o.name,amt:num(o.payload.pay.amount),err:'طرح تأیید نشد (نسخه‌ی قدیمی)؛ بیعانه ثبت نشد. طرح را دوباره تأیید کنید.',role:o.role||ROLE,at:Date.now()})}catch(e){}});
    OUTBOX=OUTBOX.filter(o=>!(o.id===rec.id&&(o.kind==='consult'||o.kind==='confirm'||o.kind==='dep')));if(OUTBOX.length!==n){saveOutbox();try{SENDING.delete(rec.id)}catch(e){}try{obBar()}catch(e){}}}}catch(e){}}
function getStashedPlanDraft(id){try{const x=JSON.parse(localStorage.getItem(FX6_SK+id)||'null');return x&&x.role===ROLE&&x.d?x:null}catch(e){return null}}
async function keepLocalCopyOfStalePlan(action,payload,opt,next){try{return await next(action,payload,opt)}catch(e){
  if(e&&e.message===FX6_STALE&&['save','toConsult','confirm','undecided'].includes(action)&&payload&&payload.record){stashPlanDraftLocally(payload.record,true);
    try{toast(FX6_STALE+' تغییرات شما روی همین دستگاه نگه داشته شد؛ پرونده را دوباره باز کنید و در صورت نیاز «بازگرداندن نسخه‌ی من» را بزنید.',true)}catch(x){}}
  throw e}}

/* a local draft based on an older version is not restored over the newer file: it is kept aside instead */
function showStalePlanDraftBar(){let b=$('fx6Stale');if(b)b.remove();if(!F||!F.id)return;const s=getStashedPlanDraft(F.id);if(!s)return;
  let when='';try{when=new Date(s.at).toLocaleString('fa-IR',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'})}catch(e){}
  b=document.createElement('div');b.id='fx6Stale';b.className='fx6stale';b.setAttribute('role','status');
  b.innerHTML='<div>تغییرات شما در این پرونده ('+esc(when)+') ثبت نشد، چون پرونده در این فاصله تغییر کرده بود. آن نسخه روی این دستگاه نگه داشته شده است.</div><div class="btns"><button class="btn sm" type="button" data-fx6st="use">بازگرداندن نسخه‌ی من</button><button class="btn sm ghost" type="button" data-fx6st="drop">دور انداختن</button></div>';
  const v=$('viewForm');if(v)v.insertBefore(b,v.firstChild)}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-fx6st]');if(!t||!F||!F.id)return;const s=getStashedPlanDraft(F.id);
  if(t.dataset.fx6st==='use'&&s){const cur=F,r=fromDoc(cur.id,s.d);r._v=cur._v;['status','jalali','emailStatus','pdfName','edits','surg'].forEach(k=>{if(cur[k]!==undefined)r[k]=cur[k]});F=r;CUR=1;renderForm();dirty=true;toast('نسخه‌ی شما بازگردانده شد؛ بررسی و ذخیره کنید.')}
  try{localStorage.removeItem(FX6_SK+F.id)}catch(x){}const b=$('fx6Stale');if(b)b.remove()});
