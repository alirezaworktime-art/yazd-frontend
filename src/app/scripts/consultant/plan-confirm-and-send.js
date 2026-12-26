/* ---------- confirm flow ---------- */
let lastPDF=null,confirmBusy=false;
const confirmFlowState={btn:null};

/* leaving the form also removes the «درمان‌های انتخاب‌نشده» bar button and closes the patient's tab in the consultant's open-patients bar */
function leaveForm(msg){const id=planForm&&planForm.id;try{const x=$('m48BarMore');if(x)x.remove()}catch(e){}
  toast(msg);if(planForm.id)deletePlanDraft(planForm.id);planFormDirty=false;planForm=blankForm();currentPlanNumber=1;renderForm();showView('queue');renderQueue();
  try{if(id){dropConsultantPatientTab(id);renderPatientTabsBar()}}catch(e){}}
/* doctor: treatment plan goes to the consultant's inbox (background, no waiting) */
function sendToConsult(t){
  if(planEmpty(planForm)&&!t.dataset.armed){t.dataset.armed='1';alertMsg('هیچ درمانی در طرح انتخاب نشده است. اگر درست است، دوباره «ارسال به مشاور» را بزنید.');setTimeout(()=>delete t.dataset.armed,5000);return}delete t.dataset.armed;
  const d=toDoc(planForm);d.updatedAt=new Date().toISOString();const name=planForm.h.name.trim();
  enqueueSendJob({kind:'consult',id:planForm.id,name,payload:{record:{id:planForm.id,data:d,name,nid:planForm.h.nid||'',status:'draft',total:planTotal(planForm),...PLAN_TOTAL_MARK}}});
  leaveForm(`طرح درمان ${name} برای مشاور فرستاده شد.`)}
/* the plan's live non-cheque payments (the same sum as buildDepositWarningHtml) */
function sumNonChequePayments(pays){return (pays||[]).filter(p=>p&&p.st!=='del'&&p.kind!=='chq').reduce((s,p)=>s+(Number(p.amount)||0),0)}
/* is the consultation deposit of this plan in the file? any 'dep-<id36>-' row (also a voided one: the chain was handled) or a live «بیعانه» row */
function isDepositRecorded(id,pays){const pre='dep-'+String(id||'').slice(0,36)+'-';return (pays||[]).some(p=>p&&(String(p.id||'').startsWith(pre)||(p.st!=='del'&&p.kind!=='chq'&&String(p.note||'').includes('بیعانه'))))}
/* consultant: final approval → PDF downloads on this device now; Drive + email in the background */
/* the final approval, in this order:
   (editing a confirmed plan: a changed deposit (بیعانه) is corrected on the server first; stops on a missing method or a failed correction;
   the previous value goes along, so the server refuses when the recorded consultation deposit is not that value),
   the same deposit typed again on a plan whose consultation deposit was never recorded (no 'dep-<id36>-' row at all, nothing on this
   device's send queue) records it now (depEdit fill); the consultant's first confirm with a deposit stops here, the form still open, when today's cash
   day is closed (depDay) — the deposit could not be recorded; the fill only for the consultant, only while the plan's live payments
   are less than the deposit, and only after the consultant says yes (never silently); the dialog asks the day the money was
   received (today by default; the server takes it only from the plan's first save to today, with that day's cash-day guards); no correction while this plan's confirm or deposit still waits
   in this device's send queue (the server copy would be old),
   a total discount needs its reason, (an operated patient: the consultant decides about the earlier surgery difference; planForm._sgd is
   cleared afterwards), then the approval itself (PDF on this device now, Drive + email in the background). */
async function isCashDayClosedForDeposit(){let c=null;try{c=await api('depDay',{},{timeout:8000})}catch(e){}return !!(c&&c.closed)}
const buildClosedCashDayText=pay=>'صندوق امروز بسته شده است؛ بیعانه‌ی '+formatNumber(parseNumber(pay.rcv))+' تومان را فقط حسابدار می‌تواند ثبت کند و طرح تأیید نشد. از حسابدار بخواهید صندوق امروز را باز کند و دوباره تأیید کنید، یا مبلغ بیعانه را پاک کنید و حسابدار دریافتی را در «پرداخت‌ها» ثبت کند.';
/* a deposit changed on an agreed plan: the recorded one is corrected from prev to the amount in the form; throws when the server refuses */
async function correctChangedDeposit(prev){const p=planForm.pay,now=parseNumber(p.rcv),via=p.mt==='cash'?'cash':p.mt==='xfer'?'xfer':(p.pos||'cash');
  const q=await api('depEdit',{id:planForm.id,amount:now,prev,pay:{kind:getPaymentKindOfReader(via),pos:getCardReaderId(via),acct:via==='xfer'?p.acct||'':'',by:ROLE_LBL[currentRole]},sendId:uuid()});
  if(!q||q.ok===false)throw new Error((q&&q.error)||'خطای نامعلوم');
  try{const g2=await api('get',{id:planForm.id});if(g2&&Array.isArray(g2.pays))planForm.pays=g2.pays}catch(e){}
  if(!q.same)toast('بیعانه از '+formatNumber(q.from)+' به '+formatNumber(q.to)+' تومان اصلاح شد.')}
async function finalizePlan(t){
  try{const ed=HAS_SERVER&&planForm&&planForm.id&&(planForm.status==='confirmed'||planForm.status==='modified')&&['consultant','manager','staff'].includes(currentRole)&&planForm.pay&&String(planForm.pay.rcv==null?'':planForm.pay.rcv).trim()!=='';
    if(ed&&pendingSendJobs.some(o=>o.id===planForm.id&&(o.kind==='dep'||o.kind==='confirm'))){alertMsg('طرح و بیعانه‌ی قبلی این بیمار هنوز در صف ارسال است؛ چند ثانیه بعد دوباره تأیید کنید.');try{processOutbox()}catch(e){}return}
    if(ed){const g=await api('get',{id:planForm.id},{timeout:10000});const prev=parseNumber(((g&&g.data&&g.data.pay)||{}).rcv),now=parseNumber(planForm.pay.rcv);
      if(prev!==now){const p=planForm.pay,via=p.mt==='cash'?'cash':p.mt==='xfer'?'xfer':(p.pos||'');
        if(now>prev&&!via){alertMsg('روش دریافت بیعانه (اسکناس / کارتخوان / واریز) را انتخاب کنید.');return}
        await correctChangedDeposit(prev)}
      else if(currentRole==='consultant'&&now>0&&g&&Array.isArray(g.pays)&&!isDepositRecorded(planForm.id,g.pays)&&sumNonChequePayments(g.pays)<now&&!pendingSendJobs.some(o=>o.kind==='dep'&&o.id===planForm.id)){const p=planForm.pay,via=p.mt==='cash'?'cash':p.mt==='xfer'?'xfer':(p.pos||'');
        if(!via){alertMsg('بیعانه‌ی '+formatNumber(now)+' تومان این طرح در «پرداخت‌ها» ثبت نشده است. روش دریافت بیعانه (اسکناس / کارتخوان / واریز) را انتخاب کنید تا همین حالا ثبت شود.');return}
        const vl=via==='cash'?'اسکناس':via==='xfer'?'واریز به حساب':'کارتخوان';
        const ans=await askDialog({title:'بیعانه‌ی ثبت‌نشده',msg:'بیعانه‌ی '+formatNumber(now)+' تومان ('+vl+') این طرح در «پرداخت‌ها» ثبت نشده است. اگر این پول را گرفته‌اید و جای دیگری ثبت نشده، با تاریخ روزی که پول را گرفته‌اید ثبت شود؟',fields:[{k:'day',l:'تاریخ دریافت بیعانه',type:'date',v:formatJalaliDay(getTehranDayIso()),req:1,full:1}],ok:'بله، ثبت شود',cancel:'نه، فقط طرح تأیید شود'});
        if(ans){const rd=parseJalaliDate(ans.day);if(!rd){alertMsg('تاریخ دریافت بیعانه درست نیست (مثلاً '+formatJalaliDay(getTehranDayIso())+')؛ بیعانه ثبت نشد.');return}if(rd>getTehranDayIso()){alertMsg('تاریخ دریافت بیعانه از امروز جلوتر است؛ بیعانه ثبت نشد.');return}
        const q=await api('depEdit',{id:planForm.id,amount:now,prev,fill:1,rcvDay:rd,pay:{kind:getPaymentKindOfReader(via),pos:getCardReaderId(via),acct:via==='xfer'?p.acct||'':'',by:ROLE_LBL[currentRole]},sendId:uuid()});
        if(!q||q.ok===false){alertMsg('بیعانه‌ی ثبت‌نشده ثبت نشد: '+((q&&q.error)||'خطای نامعلوم'));return}
        try{failedDeposits=failedDeposits.filter(x=>x.id!==planForm.id);localStorage.setItem('implantDepErr',JSON.stringify(failedDeposits));renderSendQueueBar()}catch(e){}
        try{const g2=await api('get',{id:planForm.id});if(g2&&Array.isArray(g2.pays))planForm.pays=g2.pays}catch(e){}
        toast('بیعانه‌ی '+formatNumber(now)+' تومان که ثبت نشده بود با تاریخ '+formatJalaliDay(rd)+' در پرونده ثبت شد.')}}}
    else if(HAS_SERVER&&planForm&&currentRole==='consultant'&&planForm.status!=='confirmed'&&planForm.status!=='modified'&&planForm.pay&&parseNumber(planForm.pay.rcv)>0&&Date.now()-remainderPaymentClickedAt>20000){
      if(await isCashDayClosedForDeposit()){alertMsg(buildClosedCashDayText(planForm.pay));try{const r=$('pl9Rcv');if(r)r.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}return}}}
  catch(e){alertMsg('اصلاح بیعانه: '+(e&&e.message||e));return}
  try{if(planForm&&planForm.pay&&readConsultantGuideDiscount(planForm.pay)&&!String(planForm.pay.gdwhy||'').trim()){alertMsg('برای تخفیف کلی، «دلیل تخفیف» را بنویسید.');const i=$('p_gdwhy');if(i){i.focus();i.scrollIntoView({behavior:'smooth',block:'center'})}return}}catch(e){}
  if(confirmBusy)return;if(!(await confirmSurgeryDiffBeforeSave()))return;
  try{if(confirmBusy)return;
  if(planForm.brand==='ref'&&needBrand(planForm)&&!(planForm.pay&&planForm.pay.blater)){alertMsg('برند ایمپلنت انتخاب نشده (ارجاع به مشاور). اول در «جمع کل درمان» برند بیمار را انتخاب کنید.');const bt=$('brandTotals');if(bt)bt.scrollIntoView({behavior:'smooth',block:'center'});return}
  confirmBusy=true;const old=t.textContent;t.disabled=true;t.textContent='در حال ساخت PDF…';
  try{const j=toJalaliDate(new Date()),fname=`${safeName(planForm.h.name||'بیمار')} - ${j.dash}.pdf`;
    const wasConfirmed=planForm.status==='confirmed'||planForm.status==='modified';
    let sv=null;if(HAS_SERVER&&planForm.id&&wasConfirmed&&(!planForm.surg||!planForm.sign||!planForm.fprint)){try{const g=await api('get',{id:planForm.id},{timeout:8000});if(!planForm.surg&&g.surg&&(g.surg.sessions||[]).length)planForm.surg=g.surg;sv=g}catch(e){}} /* and the saved signature / fingerprint for the PDF */
    planForm.status='confirmed';planForm.jalali=j.slash;planForm.pdfName=fname;if(wasConfirmed)planForm.edits=(planForm.edits||0)+1;
    const pdf=await withSavedSignatureFields(planForm,sv,()=>buildPDF(planForm,{jalali:j.slash}));downloadBlob(pdf.blob,fname);
    const d=toDoc(planForm);d.updatedAt=new Date().toISOString();const name=planForm.h.name.trim();
    enqueueSendJob({kind:'confirm',id:planForm.id,name,payload:{record:{id:planForm.id,data:d,name,nid:planForm.h.nid||'',status:'confirmed',total:planTotal(planForm),jalali:planForm.jalali,...PLAN_TOTAL_MARK},pdf:pdf.b64,fileName:fname,mail:mailFor(planForm),sign:planForm.sign||'',fprint:planForm.fprint||'',fprintF:planForm.fprintF||'',next:planForm._next||''}});
    const nx=planForm._next,refer=!!nx&&planForm._refer?planForm.id:'',snapF=wasConfirmed?null:Object.assign({},planForm,{_dep1st:1});delete planForm._next;leaveForm(refer?`طرح ${name} ثبت شد؛ در حال ارجاع به جراح…`:nx==='book'?`طرح ${name} ثبت شد و به صف نوبت‌دهی پذیرش رفت.`:nx==='today'?`طرح ${name} ثبت شد؛ نوبت امروز با عنوان «جراحی خارج نوبت» در کارتابل پذیرش قرار گرفت.`:`PDF ${name} دانلود شد؛ ذخیره در پس‌زمینه انجام می‌شود.`);if(currentRole==='consultant'&&HAS_SERVER&&snapF)setTimeout(()=>{try{openPostConfirm(snapF)}catch(e){console.error(e)}},300);if(refer)referAfterConfirm(refer,name).catch(e=>toast(e.message,1))}
  catch(e){alertMsg('ساخت PDF ناموفق بود: '+(e&&e.message||e))}
  finally{confirmBusy=false;t.disabled=false;t.textContent=old}}finally{if(planForm)delete planForm._sgd}}
/* when not busy and a PDF is ready: first the earlier-surgery-difference question; cancel stops here */
async function confirmPlan(){if(confirmBusy||!lastPDF)return;if(!(await confirmSurgeryDiffBeforeSave()))return;if(confirmBusy||!lastPDF)return;if(planForm.brand==='ref'&&needBrand(planForm)&&!(planForm.pay&&planForm.pay.blater)){alertMsg('اول برند بیمار را انتخاب کنید.');return}confirmBusy=true;
  try{const wasConfirmed=planForm.status==='confirmed'||planForm.status==='modified';
    planForm.status='confirmed';planForm.jalali=lastPDF.jalali.slash;planForm.pdfName=lastPDF.name;if(wasConfirmed)planForm.edits=(planForm.edits||0)+1;
    const d=toDoc(planForm);d.updatedAt=new Date().toISOString();
    const payload={record:{id:planForm.id,data:d,name:planForm.h.name.trim(),nid:planForm.h.nid||'',status:'confirmed',total:planTotal(planForm),jalali:planForm.jalali,...PLAN_TOTAL_MARK},pdf:lastPDF.b64,fileName:lastPDF.name,mail:mailFor(planForm)};
    if(planForm.id)pendingSendJobs=pendingSendJobs.filter(o=>o.id!==planForm.id);
    pendingSendJobs.push({id:planForm.id,name:planForm.h.name.trim(),payload,at:Date.now()});
    if(planForm.id)sendingPlanIds.add(planForm.id);
    saveOutbox();planFormDirty=false;lastPDF=null;$('cSheet').hidden=true;
    toast(`طرح درمان ${planForm.h.name.trim()} در صف ارسال قرار گرفت.`);const snap=wasConfirmed?planForm:Object.assign({},planForm,{_dep1st:1});
    planForm=blankForm();currentPlanNumber=1;renderForm();
    if(currentRole==='doctor'){showView('queue');renderQueue()}else showView('list');
    processOutbox();if(currentRole==='consultant'&&HAS_SERVER)setTimeout(()=>{try{openPostConfirm(snap)}catch(e){console.error(e)}},300)}
  finally{confirmBusy=false}}

/* a re-confirm of a patient who came back through a cartable (reception's «ارسال به پزشک», «بیمار برگشت», the archive after انصراف) and has
   no surgery, no open booking and no coming surgery appointment yet gets the outcome sheet as on the first confirm (prosthesis only: no impression yet).
   Impression work put back after the confirm of a lost prosthesis-only patient (tasks closed «انصراف بیمار (فقط پروتز)», appointments in
   pros.f7cCa) counts as booked, as on the server. Answer: false = no sheet; {s:1} = a signed plan (the server refuses «فکر کند» / «پشیمان شد»: those two are hidden) */
function toggleUndecidedOutcomes(on){document.querySelectorAll('#outSheet [data-out=think],#outSheet [data-out=other],#outSheet [data-out=lost]').forEach(b=>b.hidden=!on)}
async function checkOutcomeStillNeeded(id){try{const g=await api('get',{id},{timeout:8000});if(!g||!['consult','consulting','undecided','lost'].includes(g.queue||''))return false;
  const td=getTehranDayIso(),ap=g.appts||[],tk=g.tasks||[];
  const out=()=>({s:g.status==='confirmed'||(g.status==='modified'&&!(g.data||{}).fx4chg)?1:0});
  if(((g.data||{}).h||{}).pOnly){const st=(g.pros||{}).stage||'',ca=((g.pros||{}).f7cCa||[]).map(String);return (!st||st==='impr')&&!tk.some(x=>x.kind==='impr'&&(!Number(x.done)||x.note==='انصراف بیمار (فقط پروتز)'))&&!ap.some(a=>a.kind==='impr'&&a.day>=td&&(a.st==='set'||(a.st==='cancel'&&ca.includes(String(a.id)))))?out():false}
  return !Number(g.surgN)&&!((g.surg||{}).sessions||[]).length&&!tk.some(x=>x.kind==='book'&&!Number(x.done))&&!ap.some(a=>['surg','tooth','soft'].includes(a.kind)&&a.st==='set'&&a.day>=td)?out():false}catch(e){return false}}

/* consultant «برگشت به پزشک طرح درمان» (required note) */
function toggleConsultantBackButton(){const b=$('fx7Back');if(!b)return;let on=false;try{const x=currentRole==='consultant'&&planForm&&planForm.id?(queueItems||[]).find(v=>v.id===planForm.id):null;on=!!x&&['consult','consulting'].includes(x.queue)}catch(e){}b.hidden=!on}
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('#fx7Back');if(!t)return;e.preventDefault();e.stopPropagation();if(!planForm||!planForm.id)return;
  const v=await askDialog({title:'برگشت به پزشک طرح درمان',who:(planForm.h&&planForm.h.name)||'',msg:'طرح به کارتابل پزشک طرح درمان برمی‌گردد و توضیح شما روی کارت بیمار دیده می‌شود.'+(planFormDirty?' تغییرهای ذخیره‌نشده‌ی این فرم ثبت نمی‌شود.':''),fields:[{k:'note',l:'توضیح برای پزشک طرح درمان (الزامی)',type:'textarea',req:true,full:1}],ok:'برگرداندن به پزشک'});
  if(!v||!v.note)return;if(v.note.trim().length<3){toast('توضیح را کامل‌تر بنویسید.',true);return}
  t.disabled=true;try{await api('fx7aBack',{id:planForm.id,note:v.note,by:currentUserName||ROLE_LBL[currentRole]});leaveForm('طرح به پزشک طرح درمان برگشت.');pollQueue(true)}catch(err){toast(err.message,true)}finally{t.disabled=false}},true);
