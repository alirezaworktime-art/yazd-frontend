/* ---------- «فقط بیعانه» in the consultant's collection sheet; the rest is collected later by the consultant from the patient file, as before ---------- */
/* the cheque kind / payee box follows the mode */
function setDepositOnlyMode(dep){if(paymentSheet){clearExtraCash('pc');paymentSheet.dep=!!dep;
  const ci=$('pc_cash'),lb=ci&&ci.closest('label');if(lb&&lb.firstChild&&lb.firstChild.nodeType===3)lb.firstChild.textContent=paymentSheet.dep?'مبلغ بیعانه (تومان)':'نقد دریافتی امروز (تومان)';
  if(paymentSheet.dep){paymentSheet.p4keep=paymentSheet.rcash;paymentSheet.rcash=0;if(ci){ci.value='';ci.placeholder='مبلغ بیعانه';setTimeout(()=>{try{ci.focus()}catch(e){}},50)}}else if(paymentSheet.p4keep!==undefined){paymentSheet.rcash=paymentSheet.p4keep;if(ci)ci.value=paymentSheet.rcash?formatNumber(paymentSheet.rcash):'۰'}
  ['pc_first','pc_bank'].forEach(id=>{const x=$(id),l=x&&x.closest('label');if(l)l.hidden=paymentSheet.dep});['pcList','pcPrint','pcPrev','pcPros'].forEach(id=>{const x=$(id);if(x)x.hidden=paymentSheet.dep});
  const sv=$('pcSave');if(sv)sv.textContent=paymentSheet.dep?'ثبت بیعانه':'ثبت دریافت‌ها در پرونده';const m=$('pcMsg');if(m){m.className='msg';m.textContent=paymentSheet.dep?'بیعانه به حساب پارت جراحی ثبت می‌شود؛ مانده‌ی نقد و چک‌ها را بعداً از «پرداخت‌ها»ی پرونده‌ی بیمار بگیرید.':''}}
  const c=$('fin1PcChq');if(c)c.hidden=!!dep||!(paymentSheet&&paymentSheet.chq&&paymentSheet.chq.length);showSheetSurplus()}

/* before the consultant's final confirmation nothing is agreed yet: the settlement sheet takes money, but proposes no amount, cheque or discount from the unfinished plan (owner, 2026-12-28: the button is on every card) */
const hasAgreedCost=j=>['confirmed','modified'].includes(j.status)||!!((j.surg||{}).sessions||[]).length;
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.p4rest){e.stopImmediatePropagation();const id=t.dataset.p4rest;t.disabled=true;try{const j=await api('get',{id});openPostConfirm(fromDoc(id,hasAgreedCost(j)?j.data||{}:{h:(j.data||{}).h}))}catch(err){toast(err.message,1)}finally{t.disabled=false}return}
  if(t.id==='pcSave'&&paymentSheet&&paymentSheet.dep){e.stopImmediatePropagation();const m=$('pcMsg'),a=parseNumber(($('pc_cash')||{}).value);
    if(!a){m.className='msg err';m.textContent='مبلغ بیعانه را بنویسید.';return}if(!paymentSheet.via){m.className='msg err';m.textContent='مشخص کنید بیعانه با کدام کارتخوان (یا اسکناس / کارت‌به‌کارت) دریافت شد.';return}
    {const x=extraCashError(paymentSheet);if(x){m.className='msg err';m.textContent=x;return}}
    const sheet=paymentSheet;t.disabled=true;setSheetSaving(true);try{let all=0,dup=1;sheet.depositSent=sheet.depositSent||{};for(const x of listCashReceipts(sheet,a)){x.sent=1;const pid='dep-'+sheet.id.slice(0,36)+'-'+sheet.k+(x.n?'-m'+x.n:''),q=await api('payAdd',{id:sheet.id,depositSeen:sheet.depositSeen,pid,pay:{...getReceiptMethod(x),part:'s',amount:x.amount,by:ROLE_LBL[currentRole],note:'بیعانه'}});all+=x.amount;if(!(q&&q.dup))dup=0;
        /* the next card reader's amount is a part of the same deposit: the recorded one has grown by what this sheet has recorded (its ids are its own: «dup» is an amount whose answer was lost) */if(!sheet.depositSent[pid]){sheet.depositSent[pid]=1;if(sheet.depositSeen!=null&&sheet.depositSeen!=='')sheet.depositSeen=Number(sheet.depositSeen)+x.amount}}
      m.className='msg ok';m.textContent=(dup?'این بیعانه قبلاً ثبت شده بود.':'بیعانه‌ی '+formatNumber(all)+' تومان در پرونده ثبت شد.');toast(m.textContent);setTimeout(()=>{if($('pcSheet'))$('pcSheet').hidden=true;if(paymentSheet===sheet)paymentSheet=null},800)}
    catch(err){if(err&&err.deposit)await readSheetDepositAgain();m.className='msg err';m.textContent=err.message;t.disabled=false;setSheetSaving(false);drawExtraCash('pc')}return}},true);
/* the deposit was recorded meanwhile: the sheet shows the money of the file as it is now, so one more «ثبت بیعانه» is of other money */
async function readSheetDepositAgain(){const q=paymentSheet;if(!q)return;try{await api('get',{id:q.id});q.depositSeen=getRecordedDeposit(q.id);q.depositSent={};((fetchedPlansById[q.id]||{}).pays||[]).forEach(p=>{if(p.st!=='del')q.depositSent[p.id]=1});/* counted in it already */if(currentRole==='staff')await loadPaymentSheetFile(q.id)}catch(e){}}

/* ---------- owner, 2026-11-26: editing a confirmed plan also corrects the recorded deposit (بیعانه); the re-downloaded patient PDF and the debt follow ---------- */
/* a lasting warning in the patient file while the deposit typed at the consultation is not in «پرداخت‌ها» and nobody answered about it (j.deposit, the state from the
   server); it says whether it still waits on this device's send queue or how to record it, and why the server refused it (event depmiss). The accountant is told to
   check with the consultant first (the deposit may still wait on the consultant's device) and to note it «بیعانه» */
function buildDepositWarningHtml(id,j){try{if(!['consultant','staff','manager','accountant'].includes(currentRole)||!j||!(j.status==='confirmed'||j.status==='modified'))return '';
  const s=j.deposit;if(!s||!s.open)return '';
  const ms=((currentPatientFile&&currentPatientFile.id===id&&currentPatientFile.ev)||[]).filter(e=>e&&e.kind==='depmiss');
  const q=pendingSendJobs.some(o=>o.kind==='dep'&&o.id===id);
  const how=q?'؛ روی همین دستگاه در صف ارسال است و خودکار دوباره فرستاده می‌شود.':currentRole==='consultant'?'. طرح را باز کنید و با همان مبلغ بیعانه دوباره تأیید کنید؛ همان‌جا می‌پرسد گرفته شده است یا نه.':'. پیش از ثبت دستی با مشاور هماهنگ کنید (شاید هنوز روی دستگاه مشاور در صف ارسال باشد)؛ اگر ثبت نشده، دریافتی را در «پرداخت‌ها» با توضیح «بیعانه» ثبت کنید.';
  return `<div class="qwarn pfdep" id="pfDepW" role="alert">⚠ بیعانه‌ی ${formatNumber(s.typed)} تومان در طرح نوشته شده ولی ${s.recorded>0?formatNumber(s.missing)+' تومان آن ':''}در «پرداخت‌ها» ثبت نشده است${how}${ms.length&&!q?'<br><small>'+esc(String(ms[0].detail||''))+'</small>':''}</div>`}catch(e){return ''}}
