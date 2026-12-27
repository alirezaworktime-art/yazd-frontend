/* ---------- money consistency, versioned saves, surgery difference choice, inventory ↔ surgery catalog ---------- */
const STALE_FILE_MESSAGE='این پرونده در این فاصله تغییر کرده است؛ دوباره باز کنید.',STALE_DRAFT_KEY_PREFIX='implantStale:';
/* a plan sent by an older page (it waited in this device's queue): its total is without the healing by units (server surgery/healing-deposit.js, the same text) — kept aside like a stale one */
const HEALING_NOT_IN_TOTAL_MESSAGE='این صفحه قدیمی است و هزینه‌ی هیلینگ را در جمع طرح حساب نکرده است؛ صفحه را تازه کنید و طرح را دوباره باز و ثبت کنید.';
/* a plan sent by a page that still had healing in the plan (healingLeft in the refusal, core/server-request-queue.js) — kept aside too; opened again, it is counted without it */
const HEALING_LEFT_PLAN_MESSAGE='این صفحه قدیمی است و هزینه‌ی هیلینگ را در طرح آورده است؛ هیلینگ حالا فقط روز جراحی گرفته می‌شود. صفحه را تازه کنید و طرح را دوباره باز و ثبت کنید.';
/* a plan with exact amounts (pay.exact) sent by an older page, which rounds them (server finance/plan-amount-rounding.js, the same text) — kept aside too */
const ROUNDED_AMOUNTS_MESSAGE='این صفحه قدیمی است و مبلغ‌های این طرح را گرد می‌کند؛ صفحه را تازه کنید و طرح را دوباره باز و ثبت کنید.';
/* a final confirmation sent by an older page with a percent it read wrongly («۲/۵» as 25, or above 100; server plans/older-page-plan-entries.js, the same text) — kept aside too */
const MISREAD_PERCENT_MESSAGE='این صفحه قدیمی است و درصد این طرح را اشتباه می‌خواند؛ صفحه را تازه کنید و طرح را دوباره باز و ثبت کنید.';
/* a plan sent by an older page with two «موارد خاص» rows on one tooth, which it prices twice (server plans/older-page-plan-entries.js, the same text) — kept aside too */
const TWO_SPECIAL_ROWS_MESSAGE='این صفحه قدیمی است و دو مورد خاص روی یک دندان را دو بار حساب می‌کند؛ صفحه را تازه کنید و طرح را دوباره باز و ثبت کنید.';
/* why the server turned a plan of an older page away, as the toast says it */
const OLDER_PAGE_REFUSALS={[HEALING_NOT_IN_TOTAL_MESSAGE]:'هزینه‌ی هیلینگ در جمع آن نبود.',[HEALING_LEFT_PLAN_MESSAGE]:'هزینه‌ی هیلینگ در آن بود و هیلینگ حالا فقط روز جراحی گرفته می‌شود.',[ROUNDED_AMOUNTS_MESSAGE]:'مبلغ‌های آن گرد شده بود.',[MISREAD_PERCENT_MESSAGE]:'درصد آن اشتباه خوانده شده بود.',[TWO_SPECIAL_ROWS_MESSAGE]:'دو مورد خاص روی یک دندان دو بار حساب شده بود.'};
/* the version the form was opened with travels with every save / confirm */
function stashPlanDraftLocally(rec,ob){try{if(!rec||!rec.id||!rec.data)return;const d=Object.assign({},rec.data);delete d.sgDiff;
  localStorage.setItem(STALE_DRAFT_KEY_PREFIX+rec.id,JSON.stringify({role:currentRole,at:Date.now(),d}));deletePlanDraft(rec.id);
  if(ob){try{if(paymentSheet&&paymentSheet.id===rec.id){const s=$('pcSheet');if(s)s.hidden=true;paymentSheet=null}}catch(e){}const n=pendingSendJobs.length;/* a dropped deposit stays as the lasting red bar until the kept plan is confirmed again (which queues it again) */
    pendingSendJobs.filter(o=>o.id===rec.id&&o.kind==='dep').forEach(o=>{try{addFailedDeposit({id:o.id,name:o.name,amt:parseNumber(o.payload.pay.amount),err:'طرح تأیید نشد (نسخه‌ی قدیمی)؛ بیعانه ثبت نشد. طرح را دوباره تأیید کنید.',role:o.role||currentRole,at:Date.now()})}catch(e){}});
    pendingSendJobs=pendingSendJobs.filter(o=>!(o.id===rec.id&&(o.kind==='consult'||o.kind==='confirm'||o.kind==='dep')));if(pendingSendJobs.length!==n){saveOutbox();try{sendingPlanIds.delete(rec.id)}catch(e){}try{renderSendQueueBar()}catch(e){}}}}catch(e){}}
function getStashedPlanDraft(id){try{const x=JSON.parse(localStorage.getItem(STALE_DRAFT_KEY_PREFIX+id)||'null');return x&&x.role===currentRole&&x.d?x:null}catch(e){return null}}
async function keepLocalCopyOfStalePlan(action,payload,opt,next){try{return await next(action,payload,opt)}catch(e){
  if(e&&(e.message===STALE_FILE_MESSAGE||OLDER_PAGE_REFUSALS[e.message])&&['save','toConsult','confirm','undecided'].includes(action)&&payload&&payload.record){stashPlanDraftLocally(payload.record,true);
    try{toast((e.message===STALE_FILE_MESSAGE?STALE_FILE_MESSAGE:'طرحی که پیش از تازه شدن صفحه در صف مانده بود ثبت نشد، چون '+OLDER_PAGE_REFUSALS[e.message])+' تغییرات شما روی همین دستگاه نگه داشته شد؛ پرونده را دوباره باز کنید و در صورت نیاز «بازگرداندن نسخه‌ی من» را بزنید.',true)}catch(x){}}
  throw e}}

/* a local draft based on an older version is not restored over the newer file: it is kept aside instead */
function showStalePlanDraftBar(){let b=$('fx6Stale');if(b)b.remove();if(!planForm||!planForm.id)return;const s=getStashedPlanDraft(planForm.id);if(!s)return;
  let when='';try{when=new Date(s.at).toLocaleString('fa-IR',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'})}catch(e){}
  b=document.createElement('div');b.id='fx6Stale';b.className='fx6stale';b.setAttribute('role','status');
  b.innerHTML='<div>تغییرات شما در این پرونده ('+esc(when)+') ثبت نشد، چون پرونده یا روش محاسبه‌ی آن در این فاصله تغییر کرده بود. آن نسخه روی این دستگاه نگه داشته شده است.</div><div class="btns"><button class="btn sm" type="button" data-fx6st="use">بازگرداندن نسخه‌ی من</button><button class="btn sm ghost" type="button" data-fx6st="drop">دور انداختن</button></div>';
  const v=$('viewForm');if(v)v.insertBefore(b,v.firstChild)}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-fx6st]');if(!t||!planForm||!planForm.id)return;const s=getStashedPlanDraft(planForm.id);
  if(t.dataset.fx6st==='use'&&s){const cur=planForm,r=fromDoc(cur.id,s.d);r._v=cur._v;['status','jalali','emailStatus','pdfName','edits','surg'].forEach(k=>{if(cur[k]!==undefined)r[k]=cur[k]});if(cur.pay&&cur.pay.exact)r.pay.exact=1;else delete r.pay.exact;if(cur.pay&&cur.pay.discExact)r.pay.discExact=1;else delete r.pay.discExact;if(cur._discountTurnsExact)r._discountTurnsExact=1;/* exact or rounded amounts: as the file */takeSpecialPriceRuleOfFile(r,cur);/* one special price per tooth: as the file */planForm=r;currentPlanNumber=1;renderForm();planFormDirty=true;toast('نسخه‌ی شما بازگردانده شد؛ بررسی و ذخیره کنید.')}
  try{localStorage.removeItem(STALE_DRAFT_KEY_PREFIX+planForm.id)}catch(x){}const b=$('fx6Stale');if(b)b.remove()});
