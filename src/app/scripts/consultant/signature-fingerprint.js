/* ---------- sig1 (owner, 2026-12-02): the consent signature had too little room, and the clinic bought a fingerprint scanner.
   (1) Full-screen signing: «امضا در صفحه‌ی کامل» (or a tap on the small pad) turns the whole screen into the signing area (Fullscreen API when
   the browser allows it, a fixed layer otherwise), canvas at device-pixel resolution, a baseline with the signer's name (patient, or the guardian
   of ex1), pen pressure when the pen gives it; while a pen is in use the palm / hand is ignored (M21 of core/palm-while-pen-use.js plus: once a pen
   was seen in this view every touch is ignored, and touch ink of the last second is dropped when the pen lands). Mouse and finger work without a pen.
   «تأیید امضا» shows the ink in the small pad and keeps a PNG cropped to the ink (up to 1200 x 480, transparent like the small pad, under
   SG1_MAXLEN characters) that signData() returns. Esc / «انصراف» = cancel (the strokes before opening come back).
   (2) Fingerprint (optional): the helper on this PC (yazd-frontend/tools/fp-helper, http://127.0.0.1:17917, GET /status, POST /capture).
   The image is kept as F.fprint (data URL, at most 512 px on the long side, JPEG or PNG, whichever is smaller) with the finger F.fprintF; both go
   with the confirm like the signature. Without it everything works as before. ---------- */
const SGF={strokes:[],cur:null,pen:false,open:false,fs:false,closing:false,snap:null,W:0,H:0,dpr:1};
const SG1_MAXW=1200,SG1_MAXH=480,SG1_MAXLEN=280000,SG1_INK='#0b1f4a';
function sgfSigner(){const pn=((F&&F.h&&F.h.name)||'').trim();let g=null;
  try{const b=document.querySelector('#sgnSheet [data-ex1g="1"]');if(b&&b.getAttribute('aria-pressed')==='true')g={name:(($('ex1_gname')||{}).value||'').trim(),rel:(($('ex1_grel')||{}).value||'').trim()}}catch(e){}
  if(g)return {who:'امضای ولی / قیم بیمار'+(pn?' — '+pn:''),name:(g.name||'نام ولی / قیم')+(g.rel?' ('+g.rel+')':'')};
  return {who:'امضای بیمار',name:pn}}
const sgfBase=()=>Math.max(2.4,Math.min(5,SGF.H/170));
function sgfCtx(){const c=$('sgnFull'),x=c.getContext('2d');x.setTransform(SGF.dpr,0,0,SGF.dpr,0,0);return x}
function sgfPaint(x,S){x.strokeStyle=SG1_INK;x.fillStyle=SG1_INK;x.lineCap='round';x.lineJoin='round';
  S.forEach(s=>{const P=s.pts;if(!P.length)return;if(P.length===1){x.beginPath();x.arc(P[0][0],P[0][1],P[0][2]/2,0,7);x.fill();return}
    for(let i=1;i<P.length;i++){x.lineWidth=(P[i-1][2]+P[i][2])/2;x.beginPath();x.moveTo(P[i-1][0],P[i-1][1]);x.lineTo(P[i][0],P[i][1]);x.stroke()}})}
function sgfRedraw(){const c=$('sgnFull');if(!c||!c.width)return;const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);sgfPaint(sgfCtx(),SGF.strokes)}
function sgfSize(){const c=$('sgnFull'),a=$('sgfArea');if(!c||!a||!SGF.open)return;const r=a.getBoundingClientRect(),w=r.width,h=r.height,d=window.devicePixelRatio||1;if(!w||!h)return;
  SGF.W=w;SGF.H=h;SGF.dpr=d;const bw=Math.round(w*d),bh=Math.round(h*d);if(c.width!==bw||c.height!==bh){c.width=bw;c.height=bh}sgfRedraw()}
function sgfPt(e){const c=$('sgnFull'),r=c.getBoundingClientRect();return [(e.clientX-r.left)/(r.width||1)*SGF.W,(e.clientY-r.top)/(r.height||1)*SGF.H]}
function sgfW(e,s){if(e.pointerType==='pen'&&e.pressure>0){const p=s&&s.pp!=null?s.pp*.6+e.pressure*.4:e.pressure;if(s)s.pp=p;return sgfBase()*(.35+1.3*Math.min(1,p))}return sgfBase()}
/* sg1has: the pad has a signature (its hint text is hidden); «امضا در صفحه‌ی کامل» is in its own row above the pad, never over the ink */
function markSignaturePadDrawn(){const w=$('sgnPadW');if(w)w.classList.toggle('sg1has',!!SG.drawn)}
function sgfReset(){SGF.strokes=[];SGF.cur=null;SGF.snap=null;SG.full=null;markSignaturePadDrawn()}
function sgfOpen(){const o=$('sgnFS');if(!o||SGF.open||$('sgnSheet').hidden)return;const s=sgfSigner();$('sgfWho').textContent=s.who;$('sgfName').textContent=s.name;
  const m=$('sgfMsg');m.className='msg';m.textContent='';SGF.open=true;SGF.pen=false;SGF.cur=null;SGF.closing=false;SGF.snap=SGF.strokes.slice();o.hidden=false;
  SGF.fs=false;try{if(o.requestFullscreen&&!document.fullscreenElement){const p=o.requestFullscreen({navigationUI:'hide'});SGF.fs=true;if(p&&p.catch)p.catch(()=>{SGF.fs=false})}}catch(e){SGF.fs=false}
  sgfSize();requestAnimationFrame(sgfSize);setTimeout(sgfSize,300);try{$('sgfOk').focus({preventScroll:true})}catch(e){}}
function sgfClose(){const o=$('sgnFS');SGF.open=false;SGF.cur=null;if(o)o.hidden=true;
  try{if(document.fullscreenElement&&document.fullscreenElement===o){SGF.closing=true;const p=document.exitFullscreen();if(p&&p.catch)p.catch(()=>{})}}catch(e){}SGF.fs=false;
  try{$('sgnFullBtn').focus({preventScroll:true})}catch(e){}}
function sgfCancel(){if(!SGF.open)return;SGF.strokes=SGF.snap||[];SGF.snap=null;sgfClose()}
/* the saved image: the ink only, with padding, at up to SG1_MAXW x SG1_MAXH (never more than 3x the screen size); smaller if the PNG is too long */
function sgfExport(){const S=SGF.strokes.filter(s=>s.pts.length);if(!S.length)return null;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,mw=0;
  S.forEach(s=>s.pts.forEach(p=>{if(p[0]<x0)x0=p[0];if(p[1]<y0)y0=p[1];if(p[0]>x1)x1=p[0];if(p[1]>y1)y1=p[1];if(p[2]>mw)mw=p[2]}));
  const pad=mw/2+14;x0-=pad;y0-=pad;x1+=pad;y1+=pad;const bw=x1-x0,bh=y1-y0;let k=Math.min(SG1_MAXW/bw,SG1_MAXH/bh,3);
  for(let i=0;;i++){const o=document.createElement('canvas');o.width=Math.max(1,Math.round(bw*k));o.height=Math.max(1,Math.round(bh*k));const x=o.getContext('2d');x.setTransform(k,0,0,k,-x0*k,-y0*k);sgfPaint(x,S);
    const u=o.toDataURL('image/png');if(u.length<=SG1_MAXLEN||i>=8)return {url:u,cv:o,w:o.width,h:o.height};k*=.8}}
/* the ink in the small pad, centred, with a small margin (no control sits on the pad) */
function sgfToPad(cv){const c=$('sgnPad'),x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);const m=14,k=Math.min((c.width-2*m)/cv.width,(c.height-2*m)/cv.height);const w=cv.width*k,h=cv.height*k;x.drawImage(cv,(c.width-w)/2,(c.height-h)/2,w,h)}
function sgfOk(){const e=sgfExport();if(!e){const m=$('sgfMsg');m.className='msg err';m.textContent='هنوز امضا نشده.';return}
  sgfToPad(e.cv);SG.full=e.url;SG.drawn=true;markSignaturePadDrawn();SGF.snap=null;const sm=$('sgnMsg');if(sm&&sm.classList.contains('err')){sm.className='msg';sm.textContent=''}sgfClose()}
(function(){const c=$('sgnFull'),o=$('sgnFS');if(!c||!o)return;
  const end=e=>{const s=SGF.cur;if(s&&e.pointerId===s.id){s.end=Date.now();SGF.cur=null}};
  c.addEventListener('pointerdown',e=>{if(!SGF.open)return;e.preventDefault();if(e.pointerType==='mouse'&&e.button>0)return;
    if(e.pointerType==='pen')SGF.pen=true;
    if(e.pointerType==='touch'&&SGF.pen)return; /* the palm or another finger while a pen is used */
    const a=SGF.cur;if(a&&a.id!==e.pointerId){if(!(e.pointerType==='pen'&&a.t!=='pen'))return;a.end=Date.now()} /* one pointer at a time; the pen takes over from a touch */
    if(e.pointerType==='pen'){const now=Date.now();SGF.strokes=SGF.strokes.filter(s=>!(s.t==='touch'&&now-(s.end||now)<1000))} /* the hand landed just before the pen */
    try{c.setPointerCapture(e.pointerId)}catch(x){}
    const s={t:e.pointerType,id:e.pointerId,at:Date.now(),end:0,pp:null,pts:[]};const p=sgfPt(e);s.pts.push([p[0],p[1],sgfW(e,s)]);SGF.cur=s;SGF.strokes.push(s);sgfRedraw()});
  c.addEventListener('pointermove',e=>{if(!SGF.open)return;if(e.pointerType==='pen')SGF.pen=true;const s=SGF.cur;if(!s||e.pointerId!==s.id)return;e.preventDefault();
    let L=[];try{L=e.getCoalescedEvents?e.getCoalescedEvents():[]}catch(x){}if(!L||!L.length)L=[e];const x=sgfCtx();x.strokeStyle=SG1_INK;x.lineCap='round';x.lineJoin='round';
    L.forEach(v=>{const p=sgfPt(v),q=s.pts[s.pts.length-1];if(Math.hypot(p[0]-q[0],p[1]-q[1])<.6)return;const n=[p[0],p[1],sgfW(v,s)];s.pts.push(n);x.lineWidth=(q[2]+n[2])/2;x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(n[0],n[1]);x.stroke()})});
  ['pointerup','pointercancel','lostpointercapture'].forEach(t=>c.addEventListener(t,end));
  o.addEventListener('pointermove',e=>{if(SGF.open&&e.pointerType==='pen')SGF.pen=true},true); /* a hovering pen counts too */
  o.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;if(b.id==='sgfOk')sgfOk();else if(b.id==='sgfClear'){SGF.strokes=[];SGF.cur=null;sgfRedraw();const m=$('sgfMsg');m.className='msg';m.textContent=''}else if(b.id==='sgfCancel')sgfCancel()});
  ['selectstart','contextmenu','dragstart'].forEach(t=>o.addEventListener(t,e=>e.preventDefault()));
  window.addEventListener('keydown',e=>{if(SGF.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();sgfCancel()}},true);
  window.addEventListener('resize',()=>{if(SGF.open)sgfSize()});
  /* leaving full screen (Esc in full screen, a swipe): cancel when nothing was drawn, otherwise keep signing in the fixed layer */
  document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement)return;const was=SGF.fs;SGF.fs=false;if(SGF.closing){SGF.closing=false;return}
    if(SGF.open&&was){const same=SGF.snap&&SGF.strokes.length===SGF.snap.length&&SGF.strokes.every((s,i)=>s===SGF.snap[i]);if(same)sgfCancel();else sgfSize()}});
  $('sgnFullBtn').addEventListener('click',()=>sgfOpen());
  /* a tap on the small pad (no movement) opens the full-screen view; drawing on the small pad still works as before */
  const sp=$('sgnPad');let d=null;
  sp.addEventListener('pointerdown',e=>{let im=null;try{im=sp.getContext('2d').getImageData(0,0,sp.width,sp.height)}catch(x){}d={id:e.pointerId,x:e.clientX,y:e.clientY,t:Date.now(),mv:0,im,drawn:SG.drawn,full:SG.full}});
  sp.addEventListener('pointermove',e=>{if(d&&e.pointerId===d.id)d.mv=Math.max(d.mv,Math.hypot(e.clientX-d.x,e.clientY-d.y))});
  sp.addEventListener('pointerup',e=>{const q=d;d=null;if(!q||e.pointerId!==q.id||!e.isTrusted||q.mv>=6||Date.now()-q.t>700)return;
    try{if(q.im)sp.getContext('2d').putImageData(q.im,0,0)}catch(x){}SG.drawn=q.drawn;SG.full=q.full;setTimeout(sgfOpen,0)});
  ['pointerup','pointercancel'].forEach(t=>sp.addEventListener(t,()=>setTimeout(markSignaturePadDrawn,0)))})();
/* a signature drawn on the small pad itself: the ink cropped at the pad's own resolution (up to 900 x 300), not shrunk to 600 x 200 */
function signaturePadInkBounds(){const c=$('sgnPad');if(!c||!c.width)return null;const W=c.width,H=c.height,d=c.getContext('2d').getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>16){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return null;const m=14;x0=Math.max(0,x0-m);y0=Math.max(0,y0-m);x1=Math.min(W-1,x1+m);y1=Math.min(H-1,y1+m);const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;
  o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);return o.toDataURL('image/png')}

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

/* ---------- the sheet's layout helpers (sig1 fix) ---------- */
/* --sg1bar: the sticky button bar's height, so a control scrolled into view stops above it; sg1more: the consent text continues below (fade) */
function layoutSignatureSheet(){try{const I=document.querySelector('#sgnSheet>.in'),b=I&&I.querySelector(':scope>.btns:last-child');if(I&&b)I.style.setProperty('--sg1bar',Math.ceil(b.getBoundingClientRect().height)+'px');
  const t=$('sgnTxt'),w=$('sgnTxtW');if(t&&w)w.classList.toggle('sg1more',t.scrollHeight-t.scrollTop-t.clientHeight>1)}catch(e){}}
(function(){const t=$('sgnTxt'),I=document.querySelector('#sgnSheet>.in');if(!t||!I)return;t.addEventListener('scroll',layoutSignatureSheet,{passive:true});window.addEventListener('resize',layoutSignatureSheet);
  if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(()=>layoutSignatureSheet());ro.observe(t);ro.observe(I);const b=I.querySelector(':scope>.btns:last-child');if(b)ro.observe(b)}})();
/* a message of the sheet («بیمار هنوز امضا نکرده.», the guardian name, …) is scrolled into view above the sticky button bar whenever it gets text:
   the empty line takes no room, so a message can make the sheet scroll, or appear below the part in view (sig1 fix) */
function showSignatureSheetMessage(){try{const sh=$('sgnSheet'),m=$('sgnMsg'),I=sh&&sh.querySelector(':scope>.in'),b=I&&I.querySelector(':scope>.btns:last-child');
  if(!m||!I||!b||sh.hidden||!(m.textContent||'').trim())return;const r=m.getBoundingClientRect();if(!r.height)return;const ir=I.getBoundingClientRect(),bt=b.getBoundingClientRect().top;
  if(r.bottom>bt-8)I.scrollTop+=Math.ceil(r.bottom-(bt-8));else if(r.top<ir.top+8)I.scrollTop-=Math.ceil(ir.top+8-r.top)}catch(e){}}
(function(){const m=$('sgnMsg');if(!m||typeof MutationObserver!=='function')return;
  new MutationObserver(()=>{showSignatureSheetMessage();requestAnimationFrame(showSignatureSheetMessage)}).observe(m,{childList:true,characterData:true,subtree:true})})();
/* the patient PDF of a re-finalize: the signature and fingerprint already saved for the plan (a record opened from the queue carries neither) are
   drawn into the PDF; they are only lent to buildPDF and never sent back with the confirm (the server keeps them anyway) */
function withSavedSignatureFields(r,g,fn){const K=['sign','fprint','fprintF'],old={};K.forEach(k=>{old[k]=Object.prototype.hasOwnProperty.call(r,k)?{v:r[k]}:null});
  if(g&&g.ok!==false){if(!r.sign&&g.sign)r.sign=g.sign;if(!r.fprint&&g.fprint){r.fprint=g.fprint;r.fprintF=g.fprintF||''}}
  return Promise.resolve().then(fn).finally(()=>K.forEach(k=>{if(old[k])r[k]=old[k].v;else delete r[k]}))}
