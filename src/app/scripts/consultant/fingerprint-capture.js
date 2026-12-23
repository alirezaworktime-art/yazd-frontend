/* fingerprint polarity: the scanner gives white ridges on a black box; the page always saves and shows black ridges on white.
   Only a clear border decides: mean < 100 → dark (colours inverted), > 156 → light (left as it is). In between (a finger
   covering the whole frame) → unsure: a new capture follows this device's last clear capture (localStorage fpPol), a saved
   print is shown as it is. Stored data is never rewritten. */
function fpIsDark(p,w,h){const b=Math.max(1,Math.round(Math.min(w,h)*.04));let s=0,n=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(y>=b&&y<h-b&&x>=b&&x<w-b)continue;const i=(y*w+x)*4;s+=(p[i]*299+p[i+1]*587+p[i+2]*114)/1000;n++}if(!n)return null;const m=s/n;return m<100?true:m>156?false:null}
function fpToBlack(c,cap){try{const x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height),p=d.data;let k=fpIsDark(p,c.width,c.height);
  if(cap){try{if(k!==null)localStorage.setItem('fpPol',k?'dark':'light');else k=localStorage.getItem('fpPol')==='dark'}catch(e){}}if(!k)return false;for(let i=0;i<p.length;i+=4){p[i]=255-p[i];p[i+1]=255-p[i+1];p[i+2]=255-p[i+2]}x.putImageData(d,0,0);return true}catch(e){return false}}
function fpNorm(src){return new Promise(ok=>{if(!/^data:image\/(png|jpeg|webp);base64,/.test(String(src||'')))return ok(src||'');const im=new Image();im.onerror=()=>ok(src);im.onload=()=>{try{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0);ok(fpToBlack(c)?c.toDataURL('image/png'):src)}catch(e){ok(src)}};im.src=src})}

/* ---------- fingerprint ---------- */
const FP={cur:null,busy:false,gen:0,st:null};
const FP_NOAPP=['برنامه‌ی اسکنر روی این رایانه باز نیست؛ ',['start-fp-helper'],' را اجرا کنید.'];
/* a device that never used the scanner (tablets, PCs without one) never contacts the helper on its own: Chrome / Edge would ask every such device
   for «Local Network Access». The helper is asked only when «گرفتن اثر انگشت» is pressed, or on open on a device that already reached it once
   (localStorage fpUsed; sig1 fix) */
const FP_ASK='اگر اسکنر دارید «گرفتن اثر انگشت» را بزنید؛ بار اول Chrome یک بار «اجازه» می‌خواهد.';
const fpUsed=()=>{try{return localStorage.getItem('fpUsed')==='1'}catch(e){return false}};
const fpMark=()=>{try{localStorage.setItem('fpUsed','1')}catch(e){}};
/* a helper in test mode (-Mock, model "mock") gives a synthetic print: only a test page on this PC may use it, never a patient on the clinic site */
const FP_MOCK='برنامه‌ی اسکنر در حالت آزمایشی (Mock) باز است و برای بیمار اثر انگشت نمی‌گیرد. آن را ببندید و بدون Mock دوباره باز کنید.';
const fpLocalPage=()=>{try{return location.protocol==='http:'&&/^(localhost|127[.]0[.]0[.]1)$/.test(location.hostname)}catch(e){return false}};
const fpMockHere=j=>!!j&&String(j.model||'').trim().toLowerCase()==='mock'&&!fpLocalPage();
const fpBase=()=>{try{const v=localStorage.getItem('fpUrl');if(v&&/^http:\/\/(127\.0\.0\.1|localhost):\d{2,5}$/.test(v))return v}catch(e){}return 'http://127.0.0.1:17917'};
async function fpFetch(path,opt,ms){const ac=typeof AbortController==='function'?new AbortController():null,tm=setTimeout(()=>{try{if(ac)ac.abort()}catch(e){}},ms);
  try{const r=await fetch(fpBase()+path,Object.assign({mode:'cors',credentials:'omit',cache:'no-store',signal:ac?ac.signal:undefined},opt||{}));try{return await r.json()}catch(e){return null}}catch(e){return null}finally{clearTimeout(tm)}}
function fpSay(t,k,spin){const s=$('fpStat');if(!s)return;s.className='sg1fps'+(k?' '+k:'');s.textContent='';if(spin){const i=document.createElement('i');i.className='sg1spin';i.setAttribute('aria-hidden','true');s.appendChild(i)}(Array.isArray(t)?t:[t]).forEach(x=>{if(Array.isArray(x)){const b=document.createElement('bdi');b.className='sg1nw';b.textContent=x.join('');s.appendChild(b)}else s.appendChild(document.createTextNode(String(x)))})}
let FP_SHOW=0;
/* ready = a fresh capture, already black on white: shown at once. A saved print: the old thumbnail is cleared at once (never another
   patient's print on this sheet), then the print is shown black on white (fpNorm) */
function fpShow(u,ready){const i=$('fpImg'),p=$('fpPh'),t=++FP_SHOW,on=v=>{i.src=v;i.hidden=false;p.setAttribute('hidden','')};
  if(u&&ready)on(u);else if(u){i.removeAttribute('src');i.hidden=true;fpNorm(u).then(v=>{if(t===FP_SHOW)on(v)})}else{i.removeAttribute('src');i.hidden=true;p.removeAttribute('hidden')}}
function fpBtn(){const b=$('fpGo');if(b)b.textContent=FP.cur||(F&&F.fprint)?'دوباره':'گرفتن اثر انگشت'}
/* a press may be the first contact with the helper: Chrome / Edge hold that request until the clerk answers the one-time «اجازه» (Local Network
   Access) prompt, so a press waits up to a minute for /status (with a line about the prompt after a moment); the check on open keeps 2.5 s (sig1 fix) */
const FP_PRESS_MS=60000,FP_LNA='در حال بررسی اسکنر… اگر Chrome «اجازه» خواست، «اجازه» (Allow) را بزنید.';
async function fpCheck(ms){const j=await fpFetch('/status',{method:'GET'},ms||2500);
  if(!j||j.app!=='impyar-fp')return {app:false,dev:false,msg:FP_NOAPP,k:'warn'};fpMark();
  if(fpMockHere(j))return {app:true,dev:false,mock:true,msg:FP_MOCK,k:'err'};
  if(!j.device)return {app:true,dev:false,msg:String(j.error||'اسکنر اثر انگشت وصل نیست.'),k:'err'};
  return {app:true,dev:true,msg:'اسکنر آماده است.',k:'ok'}}
async function fpStatus(){const g=FP.gen,s=await fpCheck();if(g!==FP.gen||FP.busy)return s;FP.st=s;
  if(s.dev&&(FP.cur||(F&&F.fprint)))fpSay(FP.cur?'اثر انگشت گرفته شد.':'اثر انگشت قبلی ثبت شده است؛ برای گرفتن دوباره «دوباره» را بزنید.','ok');else fpSay(s.msg,s.k);return s}
/* the helper's PNG → at most 512 px on the long side, JPEG (0.9, white background) or PNG, whichever is shorter */
function fpImage(src){return new Promise(ok=>{if(!/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(String(src||'')))return ok(null);const im=new Image();im.onerror=()=>ok(null);
  im.onload=()=>{try{let k=Math.min(1,512/Math.max(im.width,im.height));for(let i=0;;i++){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);const inv=fpToBlack(c,true);
    const j=c.toDataURL('image/jpeg',.9),p=k===1&&!inv?src:c.toDataURL('image/png'),u=p.length<j.length?p:j;if(u.length<=SG1_MAXLEN||i>=6)return ok({url:u,w:c.width,h:c.height});k*=.8}}catch(e){ok(null)}};im.src=src})}
async function fpCapture(){if(FP.busy)return;const g=FP.gen,b=$('fpGo');FP.busy=true;if(b)b.disabled=true;
  try{fpSay('در حال بررسی اسکنر…','',true);let w=true;const tl=setTimeout(()=>{if(w&&g===FP.gen)fpSay(FP_LNA,'',true)},1500);
    let s;try{s=await fpCheck(FP_PRESS_MS)}finally{w=false;clearTimeout(tl)}if(g!==FP.gen)return;FP.st=s;if(!s.dev){fpSay(s.msg,s.k);return}
    fpSay('انگشت را روی دستگاه بگذارید.','',true);const j=await fpFetch('/capture',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({timeout:15000})},25000);if(g!==FP.gen)return;
    if(!j){fpSay(FP_NOAPP,'warn');return}
    if(!j.ok){fpSay(String(j.error||'اثر انگشت گرفته نشد. دوباره امتحان کنید.'),'err');return}
    const im=await fpImage(j.png);if(g!==FP.gen)return;if(!im){fpSay('تصویر اثر انگشت خوانده نشد. دوباره امتحان کنید.','err');return}
    FP.cur=im.url;fpShow(im.url,true);const low=j.q!=null&&j.q!==''&&Number(j.q)<25;fpSay(low?'اثر انگشت گرفته شد ولی واضح نیست؛ بهتر است «دوباره» را بزنید.':'اثر انگشت گرفته شد.',low?'warn':'ok')}
  finally{if(g===FP.gen){FP.busy=false;if(b)b.disabled=false;fpBtn()}}}
/* a capture still running when the sheet is closed or opened again: the helper stops it (POST /cancel, answered with code "cancel") */
function fpCancel(){try{fpFetch('/cancel',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'},3000)}catch(e){}}
function fpStop(){if(FP.busy)fpCancel();FP.gen++;FP.busy=false;const b=$('fpGo');if(b)b.disabled=false}
function fpOpen(){fpStop();FP.cur=null;const f=$('fpFinger');if(f){const v=(F&&F.fprintF)||'شست راست';f.value=[...f.options].some(o=>o.value===v)?v:'شست راست'}
  fpShow(F&&F.fprint||'');fpBtn();
  if(fpUsed()){fpSay('در حال بررسی اسکنر…','',true);fpStatus()}else if(F&&F.fprint)fpSay('اثر انگشت قبلی ثبت شده است؛ برای گرفتن دوباره «دوباره» را بزنید.','ok');else fpSay(FP_ASK,'')}
/* on «ثبت امضا…» / «ثبت نهایی بدون امضا»: a new fingerprint replaces the old one; without a new one the old one stays (like «ادامه با امضای قبلی») */
function fpCommit(){if(!F)return;const f=(($('fpFinger')||{}).value||'').slice(0,30);if(FP.cur){F.fprint=FP.cur;F.fprintF=f}else if(F.fprint&&f)F.fprintF=f;fpStop();FP.cur=null}
(function(){const b=$('fpGo');if(b)b.addEventListener('click',()=>fpCapture());document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#sgnClose'))fpStop()},true);
  /* every way the sheet closes («انصراف», Esc, ثبت) ends a running capture */
  const sh=$('sgnSheet');if(sh&&typeof MutationObserver==='function')new MutationObserver(()=>{if(sh.hidden)fpStop()}).observe(sh,{attributes:true,attributeFilter:['hidden']})})();
