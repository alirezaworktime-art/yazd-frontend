
/* ---------- lf3: (1) tooth buttons ignore the phone's double-tap zoom, so two quick taps = pontic; (2) a page left open after a release shows
   «نسخه‌ی تازه‌ی سایت آمده — تازه کنید» (the page's ETag is checked every minute and when the tab comes back) ---------- */
const siteUpdateState={tag:null,shown:false,busy:false};
async function checkForSiteUpdate(){if(siteUpdateState.shown||siteUpdateState.busy||!navigator.onLine)return;siteUpdateState.busy=true;
  try{const r=await fetch(location.pathname||'/',{method:'HEAD',cache:'no-store'});const t=r.ok?(r.headers.get('etag')||''):'';if(t){if(siteUpdateState.tag===null)siteUpdateState.tag=t;else if(t!==siteUpdateState.tag)showSiteUpdateNotice()}}catch(e){}finally{siteUpdateState.busy=false}}
function showSiteUpdateNotice(){if(siteUpdateState.shown)return;siteUpdateState.shown=true;const d=document.createElement('div');d.id='lf3Bar';d.className='lf3bar';d.setAttribute('role','status');
  d.innerHTML='<span>نسخه‌ی تازه‌ی سایت آمده است. برای استفاده از تغییرها صفحه را تازه کنید (کار ذخیره‌نشده را اول ذخیره کنید).</span><button type="button" class="btn sm" id="lf3Go">تازه کردن</button><button type="button" class="btn sm ghost" id="lf3No" aria-label="بستن">بعداً</button>';
  document.body.appendChild(d);$('lf3Go').onclick=()=>location.reload();$('lf3No').onclick=()=>{d.remove()}}
__onReady(()=>{checkForSiteUpdate();setInterval(()=>{if(!document.hidden)checkForSiteUpdate()},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkForSiteUpdate()});});
