function gasCall(body){return new Promise((ok,no)=>google.script.run.withSuccessHandler(r=>{try{ok(JSON.parse(r))}catch(e){no(new Error('پاسخ سرور قابل خواندن نبود.'))}}).withFailureHandler(e=>no(new Error('اتصال به سرور برقرار نشد: '+(e&&e.message||e)))).api(body))}
/* One request at a time. Two requests in flight at once stall each other for 10–30 s on the clinic's
   connection, so every call goes through this queue: user actions first, background sends next, polls last.
   A user action aborts a running poll, so a slow poll may take its time: cut off early it is asked for again and the screen never moves. When background
   work waits behind it (a plan on its way, the images of an open sheet) the poll still ends at 4 s; a stalled request is cut off and retried instead of waiting. */
const RQ={list:[],cur:null};
const RQ_OPT=CF_ON?{user:{timeout:6000,tries:3},bg:{timeout:12000,tries:2},poll:{timeout:12000,tries:1}}:{user:{timeout:7000,tries:3},bg:{timeout:12000,tries:2},poll:{timeout:6000,tries:1}};
function rqPump(){if(RQ.cur||!RQ.list.length)return;RQ.list.sort((a,b)=>a.rank-b.rank);const job=RQ.list.shift();RQ.cur=job;job.at=Date.now();
  rqRun(job).then(job.ok,job.no).finally(()=>{RQ.cur=null;rqPump()})}
async function rqRun(job){const o=Object.assign({},RQ_OPT[job.prio],job.opt||{});let last;
  for(let i=0;i<o.tries;i++){if(job.aborted)throw new Error('aborted');const ctrl=new AbortController();job.ctrl=ctrl;const tm=setTimeout(()=>ctrl.abort(),o.timeout);
    try{const res=await fetch(API.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:job.body,signal:ctrl.signal});return await res.json()}
    catch(e){last=e;if(job.aborted)throw new Error('aborted')}
    finally{clearTimeout(tm)}}
  throw last||new Error('fail')}
async function rqCall(body,prio,opt){const j=await queueServerRequest(body,prio,opt);dropFileDeletedOnServer(j);warnAboutPatientCheques(j);return j}
function queueServerRequest(body,prio,opt){return new Promise((ok,no)=>{const job={body,prio,opt,rank:prio==='user'?0:prio==='bg'?1:2,ok,no,aborted:false};
  if(prio==='user'&&RQ.cur&&RQ.cur.prio==='poll'){RQ.cur.aborted=true;RQ.cur.ctrl&&RQ.cur.ctrl.abort()}
  if(CF_ON&&prio==='bg'&&RQ.cur&&RQ.cur.prio==='poll'){const c=RQ.cur;setTimeout(()=>{if(RQ.cur===c){c.aborted=true;c.ctrl&&c.ctrl.abort()}},Math.max(0,4000-(Date.now()-c.at)))}
  RQ.list.push(job);rqPump()})}

async function gasApi(action,payload={},opt={}){const prio=opt.prio||'user';
  if(IN_GAS){const j=await gasCall(JSON.stringify({action,password:API.pw,...payload}));
    if(!j.ok){if(j.error==='auth'){logout();throw new Error('رمز عبور اشتباه است.')}throw new Error(j.error||'خطای سرور')}return j}
  if(!API.url)throw new Error('آدرس سرور تنظیم نشده است.');
  let j;
  try{const ro={};if(opt.timeout)ro.timeout=opt.timeout;if(opt.tries)ro.tries=opt.tries;j=await rqCall(JSON.stringify({action,password:API.pw,...payload}),prio,ro)}
  catch(e){if(e&&e.message==='aborted')throw new Error('aborted');throw new Error('اتصال به سرور برقرار نشد. اینترنت یا فیلترشکن را چک کنید.')}
  if(!j||typeof j!=='object')throw new Error('پاسخ سرور قابل خواندن نبود. آدرس سرور را چک کنید.');
  if(!j.ok){if(j.error==='auth'){try{const c=AUTHC();delete c[ROLE||LROLE];localStorage.setItem('implantAuth',JSON.stringify(c))}catch(e){}logout();throw new Error('رمز عبور اشتباه است.')}throw new Error(j.error||'خطای سرور')}
  return j}
