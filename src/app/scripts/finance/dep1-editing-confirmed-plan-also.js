/* ---------- dep1 (owner, 2026-11-26): editing a confirmed plan also corrects the recorded deposit (بیعانه); the re-downloaded patient PDF and the debt follow ---------- */
/* finalize: the deposit correction is now the first part of the single definition in pdf/background-send-queue-doctor-never.js */
/* audit2 #5 (M2): a lasting warning in the patient file while the deposit typed at the consultation is not in «پرداخت‌ها» (no deposit row and the live
   payments are less than it); it says whether it still waits on this device's send queue or how to record it (depKnown: pdf/background-send-queue).
   audit2 M2 review: a refusal the server kept in the history (event depmiss) keeps the warning even when other payments reached the amount; the
   accountant is told to check with the consultant first (the deposit may still wait on the consultant's device) and to note it «بیعانه» */
function pfDepWarn(id,j){try{if(!['consultant','staff','manager','accountant'].includes(ROLE)||!j||!(j.status==='confirmed'||j.status==='modified'))return '';
  const a=num(((j.data||{}).pay||{}).rcv);if(!(a>0)||depKnown(id,j.pays))return '';
  const ms=((PF&&PF.id===id&&PF.ev)||[]).filter(e=>e&&e.kind==='depmiss'),paid=depPaid(j.pays);if(paid>=a&&!ms.length)return '';
  const q=OUTBOX.some(o=>o.kind==='dep'&&o.id===id);
  const how=q?'؛ روی همین دستگاه در صف ارسال است و خودکار دوباره فرستاده می‌شود.':ROLE==='consultant'&&paid<a?'. طرح را باز کنید و با همان مبلغ بیعانه دوباره تأیید کنید تا ثبت شود.':ROLE==='consultant'?'. پرداخت‌های دیگر پرونده به این مبلغ رسیده‌اند؛ با حسابدار بررسی کنید.':'. پیش از ثبت دستی با مشاور هماهنگ کنید (شاید هنوز روی دستگاه مشاور در صف ارسال باشد)؛ اگر ثبت نشده، دریافتی را در «پرداخت‌ها» با توضیح «بیعانه» ثبت کنید.';
  return `<div class="qwarn pfdep" id="pfDepW" role="alert">⚠ بیعانه‌ی ${fa(a)} تومان در طرح نوشته شده ولی در «پرداخت‌ها» ثبت نشده است${how}${ms.length&&!q?'<br><small>'+esc(String(ms[0].detail||''))+'</small>':''}</div>`}catch(e){return ''}}
