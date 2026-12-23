/* ---------- pay4: «فقط بیعانه» in the consultant's collection sheet; the rest is collected later by the consultant from the patient file, as before ---------- */
/* p4Mode: pay4 base + fin1 (cheque kind / payee box follows the mode) */
function p4Mode(dep){if(PC){PC.dep=!!dep;document.querySelectorAll('#p4Mode .chip').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.p4mode==='dep'?PC.dep:!PC.dep)));
  const ci=$('pc_cash'),lb=ci&&ci.closest('label');if(lb&&lb.firstChild&&lb.firstChild.nodeType===3)lb.firstChild.textContent=PC.dep?'مبلغ بیعانه (تومان)':'نقد دریافتی امروز (تومان)';
  if(PC.dep){PC.p4keep=PC.rcash;PC.rcash=0;if(ci){ci.value='';ci.placeholder='مبلغ بیعانه';setTimeout(()=>{try{ci.focus()}catch(e){}},50)}}else if(PC.p4keep!==undefined){PC.rcash=PC.p4keep;if(ci)ci.value=PC.rcash?fa(PC.rcash):'۰'}
  ['pc_first','pc_bank'].forEach(id=>{const x=$(id),l=x&&x.closest('label');if(l)l.hidden=PC.dep});['pcList','pcPrint','pcPrev'].forEach(id=>{const x=$(id);if(x)x.hidden=PC.dep});
  const sv=$('pcSave');if(sv)sv.textContent=PC.dep?'ثبت بیعانه':'ثبت دریافت‌ها در پرونده';const m=$('pcMsg');if(m){m.className='msg';m.textContent=PC.dep?'بیعانه به حساب پارت جراحی ثبت می‌شود؛ مانده‌ی نقد و چک‌ها را بعداً از «پرداخت‌ها»ی پرونده‌ی بیمار بگیرید.':''}}
  const c=$('fin1PcChq');if(c)c.hidden=!!dep||!(PC&&PC.chq&&PC.chq.length)}

document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.p4mode&&PC){e.stopImmediatePropagation();p4Mode(t.dataset.p4mode==='dep');return}
  if(t.dataset.p4rest){e.stopImmediatePropagation();const id=t.dataset.p4rest;t.disabled=true;try{const j=await api('get',{id});openPostConfirm(fromDoc(id,j.data||{}))}catch(err){toast(err.message,1)}finally{t.disabled=false}return}
  if(t.id==='pcSave'&&PC&&PC.dep){e.stopImmediatePropagation();const m=$('pcMsg'),a=num(($('pc_cash')||{}).value);
    if(!a){m.className='msg err';m.textContent='مبلغ بیعانه را بنویسید.';return}if(!PC.via){m.className='msg err';m.textContent='مشخص کنید بیعانه با کدام کارتخوان (یا اسکناس / کارت‌به‌کارت) دریافت شد.';return}
    t.disabled=true;try{const q=await api('payAdd',{id:PC.id,pid:'dep-'+PC.id.slice(0,36)+'-'+PC.k,pay:{kind:posKind(PC.via),pos:posId(PC.via),part:'s',amount:a,by:ROLE_LBL[ROLE],note:'بیعانه',acct:PC.via==='xfer'?PC.acct||'':''}});
      m.className='msg ok';m.textContent=(q&&q.dup?'این بیعانه قبلاً ثبت شده بود.':'بیعانه‌ی '+fa(a)+' تومان در پرونده ثبت شد.');toast(m.textContent);setTimeout(()=>{if($('pcSheet'))$('pcSheet').hidden=true;PC=null},800)}
    catch(err){m.className='msg err';m.textContent=err.message;t.disabled=false}return}},true);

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
