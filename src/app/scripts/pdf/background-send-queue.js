/* ---------- background send queue: the doctor never waits for upload/email ---------- */
let OUTBOX=[],OB_RUN=false,OB_TIMER=null;const SENDING=new Set();
try{OUTBOX=JSON.parse(localStorage.getItem('implantOutbox')||'[]')||[]}catch(e){OUTBOX=[]}
OUTBOX.forEach(o=>o.id&&o.kind!=='dep'&&SENDING.add(o.id));
function saveOutbox(){try{localStorage.setItem('implantOutbox',JSON.stringify(OUTBOX))}catch(e){}}
/* audit2 #5 (M2): a consultation deposit (kind 'dep', pl10Dep) waits in the same queue, behind its confirm, until the server records it.
   A refused deposit stays on this bar (red, lasting) until the patient file is opened from it; the patient file keeps its own warning (pfDepWarn). */
let OB_DEPERR=[];try{OB_DEPERR=JSON.parse(localStorage.getItem('implantDepErr')||'[]')||[]}catch(e){OB_DEPERR=[]}
function obDepErr(){return OB_DEPERR.filter(x=>x&&x.role===ROLE)}
function obBar(){const el=$('obBar'),M=OUTBOX.filter(o=>(o.role||'doctor')===ROLE&&o.kind!=='pdf'),n=M.filter(o=>o.kind!=='dep').length,nd=M.length-n,DE=obDepErr();
  if(DE.length&&!M.some(o=>o.err)){const x=DE[DE.length-1];el.hidden=false;el.className='obbar err dep';el.dataset.dep=x.id;el.dataset.depn=x.name||'';el.setAttribute('role','alert');
    el.textContent=`بیعانه‌ی ${fa(x.amt)} تومان ${x.name} در پرونده ثبت نشد: ${x.err}`+(DE.length>1?` (و ${fa(DE.length-1)} بیعانه‌ی دیگر)`:'')+' — برای دیدن پرونده بزنید';return}
  el.removeAttribute('role');delete el.dataset.dep;if(!M.length){el.hidden=true;return}
  const err=M.find(o=>o.err);el.hidden=false;el.className='obbar'+(err?' err':'');
  const w=n?`${fa(n)} طرح درمان`+(nd?` و ${fa(nd)} بیعانه`:''):`${fa(nd)} بیعانه`;
  el.textContent=err?`ارسال ${w} انجام نشد؛ خودکار دوباره تلاش می‌شود…`:`در حال ارسال ${w} در پس‌زمینه…`}
/* a server refusal of a deposit (closed cash day, …) is final: it is not retried; network errors are.
   audit2 M2 review: only a known refusal is final; any other error (a temporary server error, …) is retried like the network, at most 20 times.
   audit2 money R3 (#9): a deposit job queued by an older page (no rcvAt) is sent with the time it was queued (o.at) as the time of receipt;
   audit2 money R3-B (round 3): with the device clock at send time (sentAt), so the server corrects rcvAt by the device clock's difference */
const obNet=m=>/^(اتصال به سرور برقرار نشد|پاسخ سرور قابل خواندن نبود|aborted|هنوز در حال انجام است)/.test(String(m||''));
const obDepFinal=(m,n)=>!obNet(m)&&(n>=20||/بسته شده|قبلاً|پیدا نشد|درست نیست|درست وارد|انتخاب کنید|وارد کنید|بنویسید|تکراری|جدا از مشاوره|دوره‌ی بسته|این کار با|اجازه|دسترسی/.test(String(m||'')));
function obDepErrAdd(x){OB_DEPERR=OB_DEPERR.filter(v=>!(v.id===x.id&&v.role===x.role)).concat([x]).slice(-20);try{localStorage.setItem('implantDepErr',JSON.stringify(OB_DEPERR))}catch(e){}}
/* toast — base + ux8 (while a live «برگرداندن» undo button shows, a plain message goes to a second line and keeps the button).
   layer 1 (lab/m23) is folded below behind __fl_toast_1 (it reads M23_E0, a let of a later script). */
var __fl_toast_1=false;
function toast__0(t,bad){const el=$('toast');const live=el&&el._ux8u&&el._ux8u>Date.now()&&!el.hidden&&el.querySelector('.tundo:not(:disabled)');
  if(live){let s=el.querySelector('.ux8m');if(!s){s=document.createElement('div');s.className='ux8m';el.appendChild(s)}s.textContent=t;s.classList.toggle('err',!!bad);return}
  el.textContent=t;el.className='toast'+(bad?' err':'');el.hidden=false;clearTimeout(el._t);el._t=setTimeout(()=>el.hidden=true,6000)}

/* toast layer 1 (was lab/m23-lab-prosthesis-paused-prosthesis.js) */
function toast(t,bad){if(!__fl_toast_1)return toast__0.apply(this,arguments);if(M23_E0&&Date.now()-M23_E0<5000&&!bad&&/^وضعیت سفارش/.test(String(t||''))){M23_E0=0;t='لابراتوار هنوز این سفارش را شروع نکرده بود؛ اصلاح به‌عنوان ویرایش سفارش ثبت شد و برگشتی حساب نمی‌شود.'}return toast__0.call(this,t,bad)}

async function processOutbox(){processPdf();const mine=()=>OUTBOX.filter(o=>(o.role||'doctor')===ROLE&&o.kind!=='pdf');
  if(OB_RUN||!ROLE||!mine().length)return obBar();OB_RUN=true;clearTimeout(OB_TIMER);
  try{while(mine().length){const o=mine()[0];obBar();
      try{if(!o.sid)o.sid=uuid();o.payload.sendId=o.sid;if(o.kind==='dep'&&!o.payload.rcvAt&&o.at)o.payload.rcvAt=new Date(o.at).toISOString();if(o.kind==='dep')o.payload.sentAt=new Date().toISOString();const j=await api(o.kind==='consult'?'toConsult':o.kind==='dep'?'payAdd':'confirm',CF_ON&&o.kind==='confirm'?Object.assign({},o.payload,{pdf:undefined}):o.payload,{prio:'bg',timeout:o.kind==='confirm'&&!CF_ON?30000:10000,tries:2});OUTBOX=OUTBOX.filter(v=>v!==o);if((FS_ON||CF_ON)&&o.kind==='confirm'&&o.payload.pdf){OUTBOX.push({kind:'pdf',pid:o.id||j.id,role:o.role,name:o.name,at:Date.now(),payload:Object.assign({},o.payload,{record:Object.assign({},o.payload.record,{id:o.id||j.id})})});processPdf()}saveOutbox();if(o.kind==='dep'){toast(j&&j.dup?`بیعانه‌ی ${o.name} قبلاً ثبت شده بود.`:`بیعانه‌ی ${fa(num(o.payload.pay.amount))} تومان ${o.name} در پرونده ثبت شد؛ مانده‌ی نقد و چک‌ها با منشی.`);try{if(PF&&PF.id===o.id&&!$('pfSheet').hidden)refreshFile()}catch(e){}continue}if(o.id){SENDING.delete(o.id);const l=ldGet(o.id);if(!l||(l.updatedAt||'')<=((o.payload.record||{}).data||{}).updatedAt)ldDel(o.id)}
        if(o.kind==='consult')toast(`${o.name} به کارتابل مشاور رسید.`);
        else if(!j.emailStatus)toast(FS_ON||CF_ON?`طرح درمان ${o.name} ثبت شد.`:`طرح درمان ${o.name} ثبت و در Drive ذخیره شد.`);else if(j.emailStatus==='sent')toast(`طرح درمان ${o.name} ثبت و ایمیل شد.`);else toast(`طرح درمان ${o.name} ثبت شد ولی ایمیل نرفت: ${j.emailError||''} (از بایگانی دوباره بفرستید)`,true);
        if(!$('viewList').hidden)loadList();pollQ(true)}
      catch(e){if(!API.pw)break;
        if(o.kind==='dep'&&obDepFinal(e.message,(o.tries||0)+1)){OUTBOX=OUTBOX.filter(v=>v!==o);saveOutbox();obDepErrAdd({id:o.id,name:o.name,amt:num(o.payload.pay.amount),err:e.message||'خطا',role:ROLE,at:Date.now()});
          toast(`بیعانه‌ی ${fa(num(o.payload.pay.amount))} تومان ${o.name} در پرونده ثبت نشد: ${e.message||'خطا'}`,1);try{if(PF&&PF.id===o.id&&!$('pfSheet').hidden)renderFile()}catch(x){}continue}
        o.err=e.message||'خطا';o.tries=(o.tries||0)+1;saveOutbox();obBar();OB_TIMER=setTimeout(processOutbox,15000);break}}}
  finally{OB_RUN=false;obBar()}}
/* PDF copy to Google Drive (slow, Apps Script): its own runner so it never delays anything else */
let PDF_RUN=false,PDF_TIMER=null;
async function processPdf(){if(PDF_RUN||!ROLE)return;const mine=()=>OUTBOX.filter(o=>o.kind==='pdf'&&(o.role||'doctor')===ROLE);if(!mine().length)return;PDF_RUN=true;clearTimeout(PDF_TIMER);
  try{while(mine().length){const o=mine()[0];
    try{if(!o.sid)o.sid=uuid();o.payload.sendId=o.sid;const j=await api('gasConfirm',o.payload,{prio:'bg',timeout:60000,tries:1});
      OUTBOX=OUTBOX.filter(v=>v!==o);saveOutbox();if(CF_ON&&j&&o.pid){api('setFile',{id:o.pid,fileId:String(j.fileUrl||''),emailStatus:j.emailStatus||'',emailError:j.emailError||''},{prio:'bg'}).catch(()=>{})}else if(j&&j.id&&o.pid&&FS_ON){fbReady().then(({F})=>F.updateDoc(pRef(o.pid),{fileId:String(j.fileUrl||'')})).catch(()=>{})}}
    catch(e){if(!API.pw)break;o.err=e.message;o.tries=(o.tries||0)+1;saveOutbox();PDF_TIMER=setTimeout(processPdf,30000);break}}}
  finally{PDF_RUN=false}}
/* the red deposit bar opens that patient's file (where the warning says what to do) and is dismissed */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#obBar.dep');if(!b||!b.dataset.dep)return;const id=b.dataset.dep,n=b.dataset.depn||'';OB_DEPERR=OB_DEPERR.filter(x=>!(x.id===id&&x.role===ROLE));try{localStorage.setItem('implantDepErr',JSON.stringify(OB_DEPERR))}catch(x){}obBar();try{openFile(id,n,'pay')}catch(x){}});
function enqueue(job){if(job.id)OUTBOX=OUTBOX.filter(o=>!(o.id===job.id&&o.kind===job.kind));OUTBOX.push(Object.assign({role:ROLE,at:Date.now()},job));if(job.id&&job.kind!=='dep')SENDING.add(job.id);saveOutbox();processOutbox()}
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
/* inside the Android app the page hands files to the app (WebView cannot save blob links itself) */
const IN_APP=!!(window.ImplantApp&&window.ImplantApp.saveFile);
function blobB64(blob){return new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(String(fr.result).split(',')[1]||'');fr.onerror=no;fr.readAsDataURL(blob)})}
function downloadBlob(blob,name){if(IN_APP){blobB64(blob).then(b=>window.ImplantApp.saveFile(b,name,blob.type||'application/pdf')).catch(()=>alertMsg('ذخیره‌ی فایل ممکن نشد.'));return}
  const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
function openForPrint(blob){if(IN_APP){downloadBlob(blob,'plan.pdf');return}const u=URL.createObjectURL(blob);const w=window.open(u,'_blank');if(!w)downloadBlob(blob,'plan.pdf');setTimeout(()=>URL.revokeObjectURL(u),120000)}
