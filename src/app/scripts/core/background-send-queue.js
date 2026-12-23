/* ---------- background send queue: the doctor never waits for upload/email ---------- */
let OUTBOX=[],OB_RUN=false,OB_TIMER=null;
const SENDING=new Set();
try{OUTBOX=JSON.parse(localStorage.getItem('implantOutbox')||'[]')||[]}catch(e){OUTBOX=[]}
OUTBOX.forEach(o=>o.id&&o.kind!=='dep'&&SENDING.add(o.id));
function saveOutbox(){try{localStorage.setItem('implantOutbox',JSON.stringify(OUTBOX))}catch(e){}}
/* audit2 #5 (M2): a consultation deposit (kind 'dep', pl10Dep) waits in the same queue, behind its confirm, until the server records it.
   A refused deposit stays on this bar (red, lasting) until the patient file is opened from it; the patient file keeps its own warning (pfDepWarn). */
let OB_DEPERR=[];
try{OB_DEPERR=JSON.parse(localStorage.getItem('implantDepErr')||'[]')||[]}catch(e){OB_DEPERR=[]}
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
