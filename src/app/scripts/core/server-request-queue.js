function callAppsScript(body){return new Promise((ok,no)=>google.script.run.withSuccessHandler(r=>{try{ok(JSON.parse(r))}catch(e){no(new Error('پاسخ سرور قابل خواندن نبود.'))}}).withFailureHandler(e=>no(new Error('اتصال به سرور برقرار نشد: '+(e&&e.message||e)))).api(body))}
/* One request at a time. Two requests in flight at once stall each other for 10–30 s on the clinic's
   connection, so every call goes through this queue: user actions first, background sends next, polls last.
   A user action aborts a running poll, so a slow poll may take its time: cut off early it is asked for again and the screen never moves. When background
   work waits behind it (a plan on its way, the images of an open sheet) the poll still ends at 4 s; a stalled request is cut off and retried instead of waiting. */
const requestQueue={list:[],cur:null};
const REQUEST_RETRY_OPTIONS=HAS_SERVER?{user:{timeout:6000,tries:3},bg:{timeout:12000,tries:2},poll:{timeout:12000,tries:1}}:{user:{timeout:7000,tries:3},bg:{timeout:12000,tries:2},poll:{timeout:6000,tries:1}};
function runNextRequest(){if(requestQueue.cur||!requestQueue.list.length)return;requestQueue.list.sort((a,b)=>a.rank-b.rank);const job=requestQueue.list.shift();requestQueue.cur=job;job.at=Date.now();
  sendRequestWithRetry(job).then(job.ok,job.no).finally(()=>{requestQueue.cur=null;runNextRequest()})}
async function sendRequestWithRetry(job){const o=Object.assign({},REQUEST_RETRY_OPTIONS[job.prio],job.opt||{});let last;
  for(let i=0;i<o.tries;i++){if(job.aborted)throw new Error('aborted');const ctrl=new AbortController();job.ctrl=ctrl;const tm=setTimeout(()=>ctrl.abort(),o.timeout);
    try{const res=await fetch(apiConnection.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:job.body,signal:ctrl.signal});return await res.json()}
    catch(e){last=e;if(job.aborted)throw new Error('aborted')}
    finally{clearTimeout(tm)}}
  throw last||new Error('fail')}
async function requestServer(body,prio,opt){const j=await queueServerRequest(body,prio,opt);dropFileDeletedOnServer(j);warnAboutPatientCheques(j);return j}
function queueServerRequest(body,prio,opt){return new Promise((ok,no)=>{const job={body,prio,opt,rank:prio==='user'?0:prio==='bg'?1:2,ok,no,aborted:false};
  if(prio==='user'&&requestQueue.cur&&requestQueue.cur.prio==='poll'){requestQueue.cur.aborted=true;requestQueue.cur.ctrl&&requestQueue.cur.ctrl.abort()}
  if(HAS_SERVER&&prio==='bg'&&requestQueue.cur&&requestQueue.cur.prio==='poll'){const c=requestQueue.cur;setTimeout(()=>{if(requestQueue.cur===c){c.aborted=true;c.ctrl&&c.ctrl.abort()}},Math.max(0,4000-(Date.now()-c.at)))}
  requestQueue.list.push(job);runNextRequest()})}

async function callServerApi(action,payload={},opt={}){const prio=opt.prio||'user';
  if(IN_GAS){const j=await callAppsScript(JSON.stringify({action,password:apiConnection.pw,...payload}));
    if(!j.ok){if(j.error==='auth'){signOut();throw new Error('رمز عبور اشتباه است.')}throw new Error(j.error||'خطای سرور')}return j}
  if(!apiConnection.url)throw new Error('آدرس سرور تنظیم نشده است.');
  let j;
  try{const ro={};if(opt.timeout)ro.timeout=opt.timeout;if(opt.tries)ro.tries=opt.tries;j=await requestServer(JSON.stringify({action,password:apiConnection.pw,...payload}),prio,ro)}
  catch(e){if(e&&e.message==='aborted')throw new Error('aborted');throw new Error('اتصال به سرور برقرار نشد. اینترنت یا فیلترشکن را چک کنید.')}
  if(!j||typeof j!=='object')throw new Error('پاسخ سرور قابل خواندن نبود. آدرس سرور را چک کنید.');
  if(!j.ok){if(j.error==='auth'){try{const c=readSavedAuthHashes();delete c[currentRole||loginRole];localStorage.setItem('implantAuth',JSON.stringify(c))}catch(e){}signOut();throw new Error('رمز عبور اشتباه است.')}
    const err=new Error(j.error||'خطای سرور');if(j.consent)err.consent=1; /* the referral waits for the consent (askConsentBeforeReferral) */if(j.healingLeft)err.message=HEALING_LEFT_PLAN_MESSAGE; /* a queued plan is refused with the text older pages know */if(j.unusualShares)err.unusualShares=j.unusualShares; /* a doctor share far from the share table waits for a «yes» (saveInvoice) */if(j.refused)err.refused=j.refused; /* which receipts were refused and why (surgery-receipts-edit.js) */if(j.stale&&j.settings)err.fresh=j; /* the list was changed by someone else: the answer has it as it is now (implant-brands-form.js) */if(j.deposit)err.deposit=j.deposit; /* the question about the deposit has to be answered (again): its state now */
    throw err}
  return j}
