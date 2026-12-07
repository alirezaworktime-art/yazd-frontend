/* ---------- dep1 (owner, 2026-11-26): editing a confirmed plan also corrects the recorded deposit (بیعانه); the re-downloaded patient PDF and the debt follow ---------- */
/* finalize: the deposit correction is now the first part of the single definition in pdf/background-send-queue-doctor-never.js */
/* audit2 #5 (M2): a lasting warning in the patient file while the deposit typed at the consultation is not in «پرداخت‌ها» (no deposit row and the live
   payments are less than it); it says whether it still waits on this device's send queue or how to record it (depKnown: pdf/background-send-queue) */
function pfDepWarn(id,j){try{if(!['consultant','staff','manager','accountant'].includes(ROLE)||!j||!(j.status==='confirmed'||j.status==='modified'))return '';
  const a=num(((j.data||{}).pay||{}).rcv);if(!(a>0)||depKnown(id,j.pays))return '';
  const paid=(j.pays||[]).filter(p=>p&&p.st!=='del'&&p.kind!=='chq').reduce((s,p)=>s+(Number(p.amount)||0),0);if(paid>=a)return '';
  const q=OUTBOX.some(o=>o.kind==='dep'&&o.id===id);
  return `<div class="qwarn pfdep" id="pfDepW" role="alert">⚠ بیعانه‌ی ${fa(a)} تومان در طرح نوشته شده ولی در «پرداخت‌ها» ثبت نشده است${q?'؛ روی همین دستگاه در صف ارسال است و خودکار دوباره فرستاده می‌شود.':'. مشاور: طرح را باز کنید و با همان مبلغ بیعانه دوباره تأیید کنید تا ثبت شود؛ یا حسابدار دریافتی را در «پرداخت‌ها» ثبت کند.'}</div>`}catch(e){return ''}}
