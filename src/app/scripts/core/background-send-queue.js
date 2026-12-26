/* ---------- background send queue: the doctor never waits for upload/email ---------- */
let pendingSendJobs=[],sendQueueRunning=false,sendQueueTimer=null;
const sendingPlanIds=new Set();
try{pendingSendJobs=JSON.parse(localStorage.getItem('implantOutbox')||'[]')||[]}catch(e){pendingSendJobs=[]}
pendingSendJobs.forEach(o=>o.id&&o.kind!=='dep'&&sendingPlanIds.add(o.id));
function saveOutbox(){try{localStorage.setItem('implantOutbox',JSON.stringify(pendingSendJobs))}catch(e){}}
/* a consultation deposit (kind 'dep', enqueueConsultationDeposit) waits in the same queue, behind its confirm, until the server records it.
   A refused deposit stays on this bar (red, lasting) until the patient file is opened from it; the patient file keeps its own warning (buildDepositWarningHtml). */
let failedDeposits=[];
try{failedDeposits=JSON.parse(localStorage.getItem('implantDepErr')||'[]')||[]}catch(e){failedDeposits=[]}
function listFailedDepositsOfRole(){return failedDeposits.filter(x=>x&&x.role===currentRole)}
function renderSendQueueBar(){const el=$('obBar'),M=pendingSendJobs.filter(o=>(o.role||'doctor')===currentRole&&o.kind!=='pdf'),n=M.filter(o=>o.kind!=='dep').length,nd=M.length-n,DE=listFailedDepositsOfRole();
  if(DE.length&&!M.some(o=>o.err)){const x=DE[DE.length-1];el.hidden=false;el.className='obbar err dep';el.dataset.dep=x.id;el.dataset.depn=x.name||'';el.setAttribute('role','alert');
    el.textContent=`بیعانه‌ی ${formatNumber(x.amt)} تومان ${x.name} در پرونده ثبت نشد: ${x.err}`+(DE.length>1?` (و ${formatNumber(DE.length-1)} بیعانه‌ی دیگر)`:'')+' — برای دیدن پرونده بزنید';return}
  el.removeAttribute('role');delete el.dataset.dep;if(!M.length){el.hidden=true;return}
  const err=M.find(o=>o.err);el.hidden=false;el.className='obbar'+(err?' err':'');
  const w=n?`${formatNumber(n)} طرح درمان`+(nd?` و ${formatNumber(nd)} بیعانه`:''):`${formatNumber(nd)} بیعانه`;
  el.textContent=err?`ارسال ${w} انجام نشد؛ خودکار دوباره تلاش می‌شود…`:`در حال ارسال ${w} در پس‌زمینه…`}
/* a server refusal of a deposit (closed cash day, …) is final: it is not retried; network errors are.
   Only a known refusal is final; any other error (a temporary server error, …) is retried like the network, at most 20 times.
   a deposit job queued by an older page (no rcvAt) is sent with the time it was queued (o.at) as the time of receipt;
   with the device clock at send time (sentAt), so the server corrects rcvAt by the device clock's difference */
const isTemporarySendError=m=>/^(اتصال به سرور برقرار نشد|پاسخ سرور قابل خواندن نبود|aborted|هنوز در حال انجام است)/.test(String(m||''));
const isFinalDepositError=(m,n)=>!isTemporarySendError(m)&&(n>=20||/بسته شده|قبلاً|پیدا نشد|درست نیست|درست وارد|انتخاب کنید|وارد کنید|بنویسید|تکراری|جدا از مشاوره|دوره‌ی بسته|این کار با|اجازه|دسترسی/.test(String(m||'')));
function addFailedDeposit(x){failedDeposits=failedDeposits.filter(v=>!(v.id===x.id&&v.role===x.role)).concat([x]).slice(-20);try{localStorage.setItem('implantDepErr',JSON.stringify(failedDeposits))}catch(e){}}
/* the deposit question of this plan was answered: its red bar is done */
function forgetFailedDeposit(id){failedDeposits=failedDeposits.filter(x=>x.id!==id);try{localStorage.setItem('implantDepErr',JSON.stringify(failedDeposits))}catch(e){}renderSendQueueBar()}
async function processOutbox(){processPdf();const mine=()=>pendingSendJobs.filter(o=>(o.role||'doctor')===currentRole&&o.kind!=='pdf');
  if(sendQueueRunning||!currentRole||!mine().length)return renderSendQueueBar();sendQueueRunning=true;clearTimeout(sendQueueTimer);
  try{while(mine().length){const o=mine()[0];renderSendQueueBar();
      try{if(!o.sid)o.sid=uuid();o.payload.sendId=o.sid;if(o.kind==='dep'&&!o.payload.rcvAt&&o.at)o.payload.rcvAt=new Date(o.at).toISOString();if(o.kind==='dep')o.payload.sentAt=new Date().toISOString();const j=await api(o.kind==='consult'?'toConsult':o.kind==='dep'?'payAdd':'confirm',HAS_SERVER&&o.kind==='confirm'?Object.assign({},o.payload,{pdf:undefined}):o.payload,{prio:'bg',timeout:o.kind==='confirm'&&!HAS_SERVER?30000:10000,tries:2});pendingSendJobs=pendingSendJobs.filter(v=>v!==o);if((FIRESTORE_ENABLED||HAS_SERVER)&&o.kind==='confirm'&&o.payload.pdf){pendingSendJobs.push({kind:'pdf',pid:o.id||j.id,role:o.role,name:o.name,at:Date.now(),payload:Object.assign({},o.payload,{record:Object.assign({},o.payload.record,{id:o.id||j.id})})});processPdf()}saveOutbox();if(o.kind==='dep'){toast(j&&j.dup?`بیعانه‌ی ${o.name} قبلاً ثبت شده بود.`:`بیعانه‌ی ${formatNumber(parseNumber(o.payload.pay.amount))} تومان ${o.name} در پرونده ثبت شد؛ مانده‌ی نقد و چک‌ها با منشی.`);try{if(currentPatientFile&&currentPatientFile.id===o.id&&!$('pfSheet').hidden)refreshFile()}catch(e){}continue}if(o.id){sendingPlanIds.delete(o.id);const l=readPlanDraft(o.id);if(!l||(l.updatedAt||'')<=((o.payload.record||{}).data||{}).updatedAt)deletePlanDraft(o.id)}
        if(o.kind==='consult')toast(`${o.name} به کارتابل مشاور رسید.`);
        else if(!j.emailStatus)toast(FIRESTORE_ENABLED||HAS_SERVER?`طرح درمان ${o.name} ثبت شد.`:`طرح درمان ${o.name} ثبت و در Drive ذخیره شد.`);else if(j.emailStatus==='sent')toast(`طرح درمان ${o.name} ثبت و ایمیل شد.`);else toast(`طرح درمان ${o.name} ثبت شد ولی ایمیل نرفت: ${j.emailError||''} (از بایگانی دوباره بفرستید)`,true);
        if(!$('viewList').hidden)loadList();pollQueue(true)}
      catch(e){if(!apiConnection.pw)break;
        if(o.kind==='dep'&&isFinalDepositError(e.message,(o.tries||0)+1)){pendingSendJobs=pendingSendJobs.filter(v=>v!==o);saveOutbox();addFailedDeposit({id:o.id,name:o.name,amt:parseNumber(o.payload.pay.amount),err:e.message||'خطا',role:currentRole,at:Date.now()});
          toast(`بیعانه‌ی ${formatNumber(parseNumber(o.payload.pay.amount))} تومان ${o.name} در پرونده ثبت نشد: ${e.message||'خطا'}`,1);try{if(currentPatientFile&&currentPatientFile.id===o.id&&!$('pfSheet').hidden)renderFile()}catch(x){}continue}
        o.err=e.message||'خطا';o.tries=(o.tries||0)+1;saveOutbox();renderSendQueueBar();sendQueueTimer=setTimeout(processOutbox,15000);break}}}
  finally{sendQueueRunning=false;renderSendQueueBar()}}
/* PDF copy to Google Drive (slow, Apps Script): its own runner so it never delays anything else */
let PDF_RUN=false,PDF_TIMER=null;
async function processPdf(){if(PDF_RUN||!currentRole)return;const mine=()=>pendingSendJobs.filter(o=>o.kind==='pdf'&&(o.role||'doctor')===currentRole);if(!mine().length)return;PDF_RUN=true;clearTimeout(PDF_TIMER);
  try{while(mine().length){const o=mine()[0];
    try{if(!o.sid)o.sid=uuid();o.payload.sendId=o.sid;const j=await api('gasConfirm',o.payload,{prio:'bg',timeout:60000,tries:1});
      pendingSendJobs=pendingSendJobs.filter(v=>v!==o);saveOutbox();if(HAS_SERVER&&j&&o.pid){api('setFile',{id:o.pid,fileId:String(j.fileUrl||''),emailStatus:j.emailStatus||'',emailError:j.emailError||''},{prio:'bg'}).catch(()=>{})}else if(j&&j.id&&o.pid&&FIRESTORE_ENABLED){loadFirebase().then(({F})=>F.updateDoc(getPlanDocRef(o.pid),{fileId:String(j.fileUrl||'')})).catch(()=>{})}}
    catch(e){if(!apiConnection.pw)break;o.err=e.message;o.tries=(o.tries||0)+1;saveOutbox();PDF_TIMER=setTimeout(processPdf,30000);break}}}
  finally{PDF_RUN=false}}
/* the red deposit bar opens that patient's file (where the warning says what to do) and is dismissed */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#obBar.dep');if(!b||!b.dataset.dep)return;const id=b.dataset.dep,n=b.dataset.depn||'';failedDeposits=failedDeposits.filter(x=>!(x.id===id&&x.role===currentRole));try{localStorage.setItem('implantDepErr',JSON.stringify(failedDeposits))}catch(x){}renderSendQueueBar();try{openFile(id,n,'pay')}catch(x){}});
function enqueueSendJob(job){if(job.id)pendingSendJobs=pendingSendJobs.filter(o=>!(o.id===job.id&&o.kind===job.kind));pendingSendJobs.push(Object.assign({role:currentRole,at:Date.now()},job));if(job.id&&job.kind!=='dep')sendingPlanIds.add(job.id);saveOutbox();processOutbox()}
