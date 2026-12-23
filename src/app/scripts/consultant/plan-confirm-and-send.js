/* ---------- confirm flow ---------- */
let lastPDF=null,busy=false;
const PK={btn:null};

/* leaveForm — base + m48a (removes the «درمان‌های انتخاب‌نشده» bar button) + m57a (closes the patient's tab in the consultant's open-patients bar) */
function leaveForm(msg){const id=F&&F.id;try{const x=$('m48BarMore');if(x)x.remove()}catch(e){}
  toast(msg);if(F.id)ldDel(F.id);dirty=false;F=blankForm();CUR=1;renderForm();show('queue');renderQ();
  try{if(id){dropConsultantPatientTab(id);m57Bar()}}catch(e){}}
/* doctor: treatment plan goes to the consultant's inbox (background, no waiting) */
function sendToConsult(t){
  if(planEmpty(F)&&!t.dataset.armed){t.dataset.armed='1';alertMsg('هیچ درمانی در طرح انتخاب نشده است. اگر درست است، دوباره «ارسال به مشاور» را بزنید.');setTimeout(()=>delete t.dataset.armed,5000);return}delete t.dataset.armed;
  const d=toDoc(F);d.updatedAt=new Date().toISOString();const name=F.h.name.trim();
  enqueue({kind:'consult',id:F.id,name,payload:{record:{id:F.id,data:d,name,nid:F.h.nid||'',status:'draft',total:planTotal(F)}}});
  leaveForm(`طرح درمان ${name} برای مشاور فرستاده شد.`)}
/* audit2 M2 review: the plan's live non-cheque payments (the same sum as pfDepWarn) */
function depPaid(pays){return (pays||[]).filter(p=>p&&p.st!=='del'&&p.kind!=='chq').reduce((s,p)=>s+(Number(p.amount)||0),0)}
/* audit2 #5 (M2): is the consultation deposit of this plan in the file? any 'dep-<id36>-' row (also a voided one: the chain was handled) or a live «بیعانه» row */
function depKnown(id,pays){const pre='dep-'+String(id||'').slice(0,36)+'-';return (pays||[]).some(p=>p&&(String(p.id||'').startsWith(pre)||(p.st!=='del'&&p.kind!=='chq'&&String(p.note||'').includes('بیعانه'))))}
/* consultant: final approval → PDF downloads on this device now; Drive + email in the background */
/* finalize — one definition of the old layers, run in this order:
   dep1 (editing a confirmed plan: a changed deposit (بیعانه) is corrected on the server first; stops on a missing method or a failed correction;
   fa1: the previous value goes along, so the server refuses when the recorded consultation deposit is not that value),
   audit2 #5 (M2): the same deposit typed again on a plan whose consultation deposit was never recorded (no 'dep-<id36>-' row at all, nothing on this
   device's send queue) records it now (depEdit fill); the consultant's first confirm with a deposit stops here, the form still open, when today's cash
   day is closed (depDay) — the deposit could not be recorded; audit2 M2 review: the fill only for the consultant, only while the plan's live payments
   are less than the deposit, and only after the consultant says yes (never silently); audit2 money R2-B: the dialog asks the day the money was
   received (today by default; the server takes it only from the plan's first save to today, with that day's cash-day guards); no correction while this plan's confirm or deposit still waits
   in this device's send queue (the server copy would be old),
   pk1 (a total discount needs its reason), fix6b A3 (an operated patient: the consultant decides about the earlier surgery difference; F._sgd is
   cleared afterwards), then the base (PDF on this device now, Drive + email in the background). */
async function finalize(t){
  try{const ed=CF_ON&&F&&F.id&&(F.status==='confirmed'||F.status==='modified')&&['consultant','manager','staff'].includes(ROLE)&&F.pay&&String(F.pay.rcv==null?'':F.pay.rcv).trim()!=='';
    if(ed&&OUTBOX.some(o=>o.id===F.id&&(o.kind==='dep'||o.kind==='confirm'))){alertMsg('طرح و بیعانه‌ی قبلی این بیمار هنوز در صف ارسال است؛ چند ثانیه بعد دوباره تأیید کنید.');try{processOutbox()}catch(e){}return}
    if(ed){const g=await api('get',{id:F.id},{timeout:10000});const prev=num(((g&&g.data&&g.data.pay)||{}).rcv),now=num(F.pay.rcv);
      if(prev!==now){const p=F.pay,via=p.mt==='cash'?'cash':p.mt==='xfer'?'xfer':(p.pos||'');
        if(now>prev&&!via){alertMsg('روش دریافت بیعانه (اسکناس / کارتخوان / واریز) را انتخاب کنید.');return}
        const q=await api('depEdit',{id:F.id,amount:now,prev,pay:{kind:posKind(via||'cash'),pos:posId(via||'cash'),acct:via==='xfer'?p.acct||'':'',by:ROLE_LBL[ROLE]},sendId:uuid()});
        if(!q||q.ok===false){alertMsg('بیعانه اصلاح نشد: '+((q&&q.error)||'خطای نامعلوم'));return}
        try{const g2=await api('get',{id:F.id});if(g2&&Array.isArray(g2.pays))F.pays=g2.pays}catch(e){}
        if(!q.same)toast('بیعانه از '+fa(q.from)+' به '+fa(q.to)+' تومان اصلاح شد.')}
      else if(ROLE==='consultant'&&now>0&&g&&Array.isArray(g.pays)&&!depKnown(F.id,g.pays)&&depPaid(g.pays)<now&&!OUTBOX.some(o=>o.kind==='dep'&&o.id===F.id)){const p=F.pay,via=p.mt==='cash'?'cash':p.mt==='xfer'?'xfer':(p.pos||'');
        if(!via){alertMsg('بیعانه‌ی '+fa(now)+' تومان این طرح در «پرداخت‌ها» ثبت نشده است. روش دریافت بیعانه (اسکناس / کارتخوان / واریز) را انتخاب کنید تا همین حالا ثبت شود.');return}
        const vl=via==='cash'?'اسکناس':via==='xfer'?'واریز به حساب':'کارتخوان';
        const ans=await uxAsk({title:'بیعانه‌ی ثبت‌نشده',msg:'بیعانه‌ی '+fa(now)+' تومان ('+vl+') این طرح در «پرداخت‌ها» ثبت نشده است. اگر این پول را گرفته‌اید و جای دیگری ثبت نشده، با تاریخ روزی که پول را گرفته‌اید ثبت شود؟',fields:[{k:'day',l:'تاریخ دریافت بیعانه',type:'date',v:jDay(tDay()),req:1,full:1}],ok:'بله، ثبت شود',cancel:'نه، فقط طرح تأیید شود'});
        if(ans){const rd=parseJ(ans.day);if(!rd){alertMsg('تاریخ دریافت بیعانه درست نیست (مثلاً '+jDay(tDay())+')؛ بیعانه ثبت نشد.');return}if(rd>tDay()){alertMsg('تاریخ دریافت بیعانه از امروز جلوتر است؛ بیعانه ثبت نشد.');return}
        const q=await api('depEdit',{id:F.id,amount:now,prev,fill:1,rcvDay:rd,pay:{kind:posKind(via),pos:posId(via),acct:via==='xfer'?p.acct||'':'',by:ROLE_LBL[ROLE]},sendId:uuid()});
        if(!q||q.ok===false){alertMsg('بیعانه‌ی ثبت‌نشده ثبت نشد: '+((q&&q.error)||'خطای نامعلوم'));return}
        try{OB_DEPERR=OB_DEPERR.filter(x=>x.id!==F.id);localStorage.setItem('implantDepErr',JSON.stringify(OB_DEPERR));obBar()}catch(e){}
        try{const g2=await api('get',{id:F.id});if(g2&&Array.isArray(g2.pays))F.pays=g2.pays}catch(e){}
        toast('بیعانه‌ی '+fa(now)+' تومان که ثبت نشده بود با تاریخ '+jDay(rd)+' در پرونده ثبت شد.')}}}
    else if(CF_ON&&F&&ROLE==='consultant'&&F.status!=='confirmed'&&F.status!=='modified'&&F.pay&&num(F.pay.rcv)>0&&Date.now()-PL10_P4>20000){let c=null;try{c=await api('depDay',{},{timeout:8000})}catch(e){}
      if(c&&c.closed){alertMsg('صندوق امروز بسته شده است؛ بیعانه‌ی '+fa(num(F.pay.rcv))+' تومان را فقط حسابدار می‌تواند ثبت کند و طرح تأیید نشد. از حسابدار بخواهید صندوق امروز را باز کند و دوباره تأیید کنید، یا مبلغ بیعانه را پاک کنید و حسابدار دریافتی را در «پرداخت‌ها» ثبت کند.');try{const r=$('pl9Rcv');if(r)r.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}return}}}
  catch(e){alertMsg('اصلاح بیعانه: '+(e&&e.message||e));return}
  try{if(F&&F.pay&&readConsultantGuideDiscount(F.pay)&&!String(F.pay.gdwhy||'').trim()){alertMsg('برای تخفیف کلی، «دلیل تخفیف» را بنویسید.');const i=$('p_gdwhy');if(i){i.focus();i.scrollIntoView({behavior:'smooth',block:'center'})}return}}catch(e){}
  if(busy)return;if(!(await confirmSurgeryDiffBeforeSave()))return;
  try{if(busy)return;
  if(F.brand==='ref'&&needBrand(F)&&!(F.pay&&F.pay.blater)){alertMsg('برند ایمپلنت انتخاب نشده (ارجاع به مشاور). اول در «جمع کل درمان» برند بیمار را انتخاب کنید.');const bt=$('brandTotals');if(bt)bt.scrollIntoView({behavior:'smooth',block:'center'});return}
  busy=true;const old=t.textContent;t.disabled=true;t.textContent='در حال ساخت PDF…';
  try{const j=jalali(new Date()),fname=`${safeName(F.h.name||'بیمار')} - ${j.dash}.pdf`;
    const wasConfirmed=F.status==='confirmed'||F.status==='modified';
    let sv=null;if(CF_ON&&F.id&&wasConfirmed&&(!F.surg||!F.sign||!F.fprint)){try{const g=await api('get',{id:F.id},{timeout:8000});if(!F.surg&&g.surg&&(g.surg.sessions||[]).length)F.surg=g.surg;sv=g}catch(e){}} /* sig1: and the saved signature / fingerprint for the PDF */
    F.status='confirmed';F.jalali=j.slash;F.pdfName=fname;if(wasConfirmed)F.edits=(F.edits||0)+1;
    const pdf=await withSavedSignatureFields(F,sv,()=>buildPDF(F,{jalali:j.slash}));downloadBlob(pdf.blob,fname);
    const d=toDoc(F);d.updatedAt=new Date().toISOString();const name=F.h.name.trim();
    enqueue({kind:'confirm',id:F.id,name,payload:{record:{id:F.id,data:d,name,nid:F.h.nid||'',status:'confirmed',total:planTotal(F),jalali:F.jalali},pdf:pdf.b64,fileName:fname,mail:mailFor(F),sign:F.sign||'',fprint:F.fprint||'',fprintF:F.fprintF||'',next:F._next||''}});
    const nx=F._next,snapF=wasConfirmed?null:Object.assign({},F,{_dep1st:1});delete F._next;leaveForm(nx==='book'?`طرح ${name} ثبت شد و به صف نوبت‌دهی پذیرش رفت.`:nx==='today'?`طرح ${name} ثبت شد؛ نوبت امروز با عنوان «جراحی خارج نوبت» در کارتابل پذیرش قرار گرفت.`:`PDF ${name} دانلود شد؛ ذخیره در پس‌زمینه انجام می‌شود.`);if(ROLE==='consultant'&&CF_ON&&snapF)setTimeout(()=>{try{openPostConfirm(snapF)}catch(e){console.error(e)}},300)}
  catch(e){alertMsg('ساخت PDF ناموفق بود: '+(e&&e.message||e))}
  finally{busy=false;t.disabled=false;t.textContent=old}}finally{if(F)delete F._sgd}}
/* doConfirm — base + fix6b A3 (when not busy and a PDF is ready: first the earlier-surgery-difference question; cancel stops here) */
async function doConfirm(){if(busy||!lastPDF)return;if(!(await confirmSurgeryDiffBeforeSave()))return;if(busy||!lastPDF)return;if(F.brand==='ref'&&needBrand(F)&&!(F.pay&&F.pay.blater)){alertMsg('اول برند بیمار را انتخاب کنید.');return}busy=true;
  try{const wasConfirmed=F.status==='confirmed'||F.status==='modified';
    F.status='confirmed';F.jalali=lastPDF.jalali.slash;F.pdfName=lastPDF.name;if(wasConfirmed)F.edits=(F.edits||0)+1;
    const d=toDoc(F);d.updatedAt=new Date().toISOString();
    const payload={record:{id:F.id,data:d,name:F.h.name.trim(),nid:F.h.nid||'',status:'confirmed',total:planTotal(F),jalali:F.jalali},pdf:lastPDF.b64,fileName:lastPDF.name,mail:mailFor(F)};
    if(F.id)OUTBOX=OUTBOX.filter(o=>o.id!==F.id);
    OUTBOX.push({id:F.id,name:F.h.name.trim(),payload,at:Date.now()});
    if(F.id)SENDING.add(F.id);
    saveOutbox();dirty=false;lastPDF=null;$('cSheet').hidden=true;
    toast(`طرح درمان ${F.h.name.trim()} در صف ارسال قرار گرفت.`);const snap=wasConfirmed?F:Object.assign({},F,{_dep1st:1});
    F=blankForm();CUR=1;renderForm();
    if(ROLE==='doctor'){show('queue');renderQ()}else show('list');
    processOutbox();if(ROLE==='consultant'&&CF_ON)setTimeout(()=>{try{openPostConfirm(snap)}catch(e){console.error(e)}},300)}
  finally{busy=false}}

/* audit2 #14: a re-confirm of a patient who came back through a cartable (reception's «ارسال به پزشک», «بیمار برگشت», the archive after انصراف) and has
   no surgery, no open booking and no coming surgery appointment yet gets the outcome sheet as on the first confirm (prosthesis only: no impression yet).
   G1 review: impression work fix7c puts back after the confirm of a lost prosthesis-only patient (tasks closed «انصراف بیمار (فقط پروتز)», appointments in
   pros.f7cCa) counts as booked, as on the server. Answer: false = no sheet; {s:1} = a signed plan (the server refuses «فکر کند» / «پشیمان شد»: those two are hidden) */
function a2OutAll(on){document.querySelectorAll('#outSheet [data-out=think],#outSheet [data-out=other],#outSheet [data-out=lost]').forEach(b=>b.hidden=!on)}
async function a2ReOut(id){try{const g=await api('get',{id},{timeout:8000});if(!g||!['consult','consulting','undecided','lost'].includes(g.queue||''))return false;
  const td=tDay(),ap=g.appts||[],tk=g.tasks||[];
  const out=()=>({s:g.status==='confirmed'||(g.status==='modified'&&!(g.data||{}).fx4chg)?1:0});
  if(((g.data||{}).h||{}).pOnly){const st=(g.pros||{}).stage||'',ca=((g.pros||{}).f7cCa||[]).map(String);return (!st||st==='impr')&&!tk.some(x=>x.kind==='impr'&&(!Number(x.done)||x.note==='انصراف بیمار (فقط پروتز)'))&&!ap.some(a=>a.kind==='impr'&&a.day>=td&&(a.st==='set'||(a.st==='cancel'&&ca.includes(String(a.id)))))?out():false}
  return !Number(g.surgN)&&!((g.surg||{}).sessions||[]).length&&!tk.some(x=>x.kind==='book'&&!Number(x.done))&&!ap.some(a=>['surg','tooth','soft'].includes(a.kind)&&a.st==='set'&&a.day>=td)?out():false}catch(e){return false}}

/* R8: consultant «برگشت به پزشک طرح درمان» (required note) */
function toggleConsultantBackButton(){const b=$('fx7Back');if(!b)return;let on=false;try{const x=ROLE==='consultant'&&F&&F.id?(QITEMS||[]).find(v=>v.id===F.id):null;on=!!x&&['consult','consulting'].includes(x.queue)}catch(e){}b.hidden=!on}
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('#fx7Back');if(!t)return;e.preventDefault();e.stopPropagation();if(!F||!F.id)return;
  const v=await uxAsk({title:'برگشت به پزشک طرح درمان',who:(F.h&&F.h.name)||'',msg:'طرح به کارتابل پزشک طرح درمان برمی‌گردد و توضیح شما روی کارت بیمار دیده می‌شود.'+(dirty?' تغییرهای ذخیره‌نشده‌ی این فرم ثبت نمی‌شود.':''),fields:[{k:'note',l:'توضیح برای پزشک طرح درمان (الزامی)',type:'textarea',req:true,full:1}],ok:'برگرداندن به پزشک'});
  if(!v||!v.note)return;if(v.note.trim().length<3){toast('توضیح را کامل‌تر بنویسید.',true);return}
  t.disabled=true;try{await api('fx7aBack',{id:F.id,note:v.note,by:USERNAME||ROLE_LBL[ROLE]});leaveForm('طرح به پزشک طرح درمان برگشت.');pollQ(true)}catch(err){toast(err.message,true)}finally{t.disabled=false}},true);
