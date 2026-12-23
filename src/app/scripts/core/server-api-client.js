/* ---------- server (Google Apps Script) ---------- */
const API_URL_DEFAULT='https://script.google.com/macros/s/APPS_SCRIPT_DEPLOYMENT_ID/exec'; // after deploying Apps Script, paste its /exec URL here
let apiConnection={url:'',pw:''};
try{const a=JSON.parse(localStorage.getItem('implantApi')||'null');if(a)apiConnection=a}catch(e){}
const SERVER_URL=(location.protocol.startsWith('http')?location.origin:'https://implant-api.implant-yazd.workers.dev')+'/'; //; // Cloudflare Worker (fast backend); empty = Apps Script only
const HAS_SERVER=!!SERVER_URL,GAS_URL=API_URL_DEFAULT;
if(API_URL_DEFAULT)apiConnection.url=API_URL_DEFAULT;
if(HAS_SERVER)apiConnection.url=SERVER_URL;
const saveApi=()=>{try{localStorage.setItem('implantApi',JSON.stringify(apiConnection))}catch(e){}};
const IN_GAS=typeof google!=='undefined'&&google.script&&google.script.run;
function getFirestoreErrorMessage(e){const c=e&&e.code||'';if(c==='permission-denied')return 'auth';if(c==='unavailable'||c==='deadline-exceeded'||/network|fetch|offline/i.test(String(e&&e.message)))return 'اتصال به سرور برقرار نشد. اینترنت را چک کنید.';return String(e&&e.message||e)}
/* the request itself; api() in finance/api-request-steps.js runs every step before and after it */
async function sendApiRequest(action,payload={},opt={}){
  if(FIRESTORE_ENABLED&&action!=='resend'&&action!=='gasConfirm'&&action!=='gasSettings'){let j;
    try{j=await callFirestoreApi(action,payload)}catch(e){const m=getFirestoreErrorMessage(e);j=m==='auth'?{ok:false,error:'auth'}:null;if(!j)throw new Error(m)}
    if(!j.ok){if(j.error==='auth'){try{const c=readSavedAuthHashes();delete c[currentRole||loginRole];localStorage.setItem('implantAuth',JSON.stringify(c))}catch(e){}signOut();throw new Error('رمز عبور اشتباه است.')}throw new Error(j.error||'خطا')}
    return j}
  if(HAS_SERVER&&(action==='resend'||action==='gasConfirm'||action==='gasSettings'))return callGoogleAppsScript(action==='gasConfirm'?'confirm':action==='gasSettings'?'settings':action,payload,opt);
  return callServerApi(action==='gasConfirm'?'confirm':action==='gasSettings'?'settings':action,payload,opt)}

/* Apps Script direct call (CF mode: PDF copy in Drive, manual e-mail, settings backup) — outside the fast request queue */
async function callGoogleAppsScript(action,payload={},opt={}){if(!GAS_URL)throw new Error('آدرس سرور گوگل تنظیم نشده است.');const tries=opt.tries||1;let last;
  for(let i=0;i<tries;i++){const ctrl=new AbortController(),tm=setTimeout(()=>ctrl.abort(),opt.timeout||60000);
    try{const r=await fetch(GAS_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action,password:apiConnection.pw,...payload}),signal:ctrl.signal});const j=await r.json();
      if(!j.ok)throw new Error(j.error==='auth'?'رمز سرور گوگل با این رمز یکی نیست.':(j.error||'خطای سرور گوگل'));return j}
    catch(e){last=e}finally{clearTimeout(tm)}}
  throw new Error(last&&last.name==='AbortError'?'اتصال به سرور گوگل برقرار نشد.':(last&&last.message||'اتصال به سرور گوگل برقرار نشد.'))}
