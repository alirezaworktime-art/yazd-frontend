/* ---------- sig1 (owner, 2026-12-02): the consent signature had too little room, and the clinic bought a fingerprint scanner.
   (1) Full-screen signing: «امضا در صفحه‌ی کامل» (or a tap on the small pad) turns the whole screen into the signing area (Fullscreen API when
   the browser allows it, a fixed layer otherwise), canvas at device-pixel resolution, a baseline with the signer's name (patient, or the guardian
   of ex1), pen pressure when the pen gives it; while a pen is in use the palm / hand is ignored (M21 of core/palm-while-pen-use.js plus: once a pen
   was seen in this view every touch is ignored, and touch ink of the last second is dropped when the pen lands). Mouse and finger work without a pen.
   «تأیید امضا» shows the ink in the small pad and keeps a PNG cropped to the ink (up to 1200 x 480, transparent like the small pad, under
   SIGNATURE_MAX_LENGTH characters) that signData() returns. Esc / «انصراف» = cancel (the strokes before opening come back).
   (2) Fingerprint (optional): the helper on this PC (yazd-frontend/tools/fp-helper, http://127.0.0.1:17917, GET /status, POST /capture).
   The image is kept as F.fprint (data URL, at most 512 px on the long side, JPEG or PNG, whichever is smaller) with the finger F.fprintF; both go
   with the confirm like the signature. Without it everything works as before. ---------- */
const fullSignature={strokes:[],cur:null,pen:false,open:false,fs:false,closing:false,snap:null,W:0,H:0,dpr:1};
const SIGNATURE_MAX_WIDTH=1200,SIGNATURE_MAX_HEIGHT=480,SIGNATURE_MAX_LENGTH=280000,SIGNATURE_INK_COLOR='#0b1f4a';
function getSignatureSigner(){const pn=((planForm&&planForm.h&&planForm.h.name)||'').trim();let g=null;
  try{const b=document.querySelector('#sgnSheet [data-ex1g="1"]');if(b&&b.getAttribute('aria-pressed')==='true')g={name:(($('ex1_gname')||{}).value||'').trim(),rel:(($('ex1_grel')||{}).value||'').trim()}}catch(e){}
  if(g)return {who:'امضای ولی / قیم بیمار'+(pn?' — '+pn:''),name:(g.name||'نام ولی / قیم')+(g.rel?' ('+g.rel+')':'')};
  return {who:'امضای بیمار',name:pn}}
const getSignatureBaseWidth=()=>Math.max(2.4,Math.min(5,fullSignature.H/170));
function getFullSignatureContext(){const c=$('sgnFull'),x=c.getContext('2d');x.setTransform(fullSignature.dpr,0,0,fullSignature.dpr,0,0);return x}
function paintSignatureStrokes(x,S){x.strokeStyle=SIGNATURE_INK_COLOR;x.fillStyle=SIGNATURE_INK_COLOR;x.lineCap='round';x.lineJoin='round';
  S.forEach(s=>{const P=s.pts;if(!P.length)return;if(P.length===1){x.beginPath();x.arc(P[0][0],P[0][1],P[0][2]/2,0,7);x.fill();return}
    for(let i=1;i<P.length;i++){x.lineWidth=(P[i-1][2]+P[i][2])/2;x.beginPath();x.moveTo(P[i-1][0],P[i-1][1]);x.lineTo(P[i][0],P[i][1]);x.stroke()}})}
function redrawFullSignature(){const c=$('sgnFull');if(!c||!c.width)return;const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);paintSignatureStrokes(getFullSignatureContext(),fullSignature.strokes)}
function resizeFullSignature(){const c=$('sgnFull'),a=$('sgfArea');if(!c||!a||!fullSignature.open)return;const r=a.getBoundingClientRect(),w=r.width,h=r.height,d=window.devicePixelRatio||1;if(!w||!h)return;
  fullSignature.W=w;fullSignature.H=h;fullSignature.dpr=d;const bw=Math.round(w*d),bh=Math.round(h*d);if(c.width!==bw||c.height!==bh){c.width=bw;c.height=bh}redrawFullSignature()}
function getSignaturePoint(e){const c=$('sgnFull'),r=c.getBoundingClientRect();return [(e.clientX-r.left)/(r.width||1)*fullSignature.W,(e.clientY-r.top)/(r.height||1)*fullSignature.H]}
function getSignatureStrokeWidth(e,s){if(e.pointerType==='pen'&&e.pressure>0){const p=s&&s.pp!=null?s.pp*.6+e.pressure*.4:e.pressure;if(s)s.pp=p;return getSignatureBaseWidth()*(.35+1.3*Math.min(1,p))}return getSignatureBaseWidth()}
/* sg1has: the pad has a signature (its hint text is hidden); «امضا در صفحه‌ی کامل» is in its own row above the pad, never over the ink */
function markSignaturePadDrawn(){const w=$('sgnPadW');if(w)w.classList.toggle('sg1has',!!signatureState.drawn)}
function resetFullSignature(){fullSignature.strokes=[];fullSignature.cur=null;fullSignature.snap=null;signatureState.full=null;markSignaturePadDrawn()}
function openFullSignature(){const o=$('sgnFS');if(!o||fullSignature.open||$('sgnSheet').hidden)return;const s=getSignatureSigner();$('sgfWho').textContent=s.who;$('sgfName').textContent=s.name;
  const m=$('sgfMsg');m.className='msg';m.textContent='';fullSignature.open=true;fullSignature.pen=false;fullSignature.cur=null;fullSignature.closing=false;fullSignature.snap=fullSignature.strokes.slice();o.hidden=false;
  fullSignature.fs=false;try{if(o.requestFullscreen&&!document.fullscreenElement){const p=o.requestFullscreen({navigationUI:'hide'});fullSignature.fs=true;if(p&&p.catch)p.catch(()=>{fullSignature.fs=false})}}catch(e){fullSignature.fs=false}
  resizeFullSignature();requestAnimationFrame(resizeFullSignature);setTimeout(resizeFullSignature,300);try{$('sgfOk').focus({preventScroll:true})}catch(e){}}
function closeFullSignature(){const o=$('sgnFS');fullSignature.open=false;fullSignature.cur=null;if(o)o.hidden=true;
  try{if(document.fullscreenElement&&document.fullscreenElement===o){fullSignature.closing=true;const p=document.exitFullscreen();if(p&&p.catch)p.catch(()=>{})}}catch(e){}fullSignature.fs=false;
  try{$('sgnFullBtn').focus({preventScroll:true})}catch(e){}}
function cancelFullSignature(){if(!fullSignature.open)return;fullSignature.strokes=fullSignature.snap||[];fullSignature.snap=null;closeFullSignature()}
/* the saved image: the ink only, with padding, at up to SIGNATURE_MAX_WIDTH x SIGNATURE_MAX_HEIGHT (never more than 3x the screen size); smaller if the PNG is too long */
function exportSignatureImage(){const S=fullSignature.strokes.filter(s=>s.pts.length);if(!S.length)return null;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,mw=0;
  S.forEach(s=>s.pts.forEach(p=>{if(p[0]<x0)x0=p[0];if(p[1]<y0)y0=p[1];if(p[0]>x1)x1=p[0];if(p[1]>y1)y1=p[1];if(p[2]>mw)mw=p[2]}));
  const pad=mw/2+14;x0-=pad;y0-=pad;x1+=pad;y1+=pad;const bw=x1-x0,bh=y1-y0;let k=Math.min(SIGNATURE_MAX_WIDTH/bw,SIGNATURE_MAX_HEIGHT/bh,3);
  for(let i=0;;i++){const o=document.createElement('canvas');o.width=Math.max(1,Math.round(bw*k));o.height=Math.max(1,Math.round(bh*k));const x=o.getContext('2d');x.setTransform(k,0,0,k,-x0*k,-y0*k);paintSignatureStrokes(x,S);
    const u=o.toDataURL('image/png');if(u.length<=SIGNATURE_MAX_LENGTH||i>=8)return {url:u,cv:o,w:o.width,h:o.height};k*=.8}}
/* the ink in the small pad, centred, with a small margin (no control sits on the pad) */
function copySignatureToPad(cv){const c=$('sgnPad'),x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);const m=14,k=Math.min((c.width-2*m)/cv.width,(c.height-2*m)/cv.height);const w=cv.width*k,h=cv.height*k;x.drawImage(cv,(c.width-w)/2,(c.height-h)/2,w,h)}
function acceptFullSignature(){const e=exportSignatureImage();if(!e){const m=$('sgfMsg');m.className='msg err';m.textContent='هنوز امضا نشده.';return}
  copySignatureToPad(e.cv);signatureState.full=e.url;signatureState.drawn=true;markSignaturePadDrawn();fullSignature.snap=null;const sm=$('sgnMsg');if(sm&&sm.classList.contains('err')){sm.className='msg';sm.textContent=''}closeFullSignature()}
(function(){const c=$('sgnFull'),o=$('sgnFS');if(!c||!o)return;
  const end=e=>{const s=fullSignature.cur;if(s&&e.pointerId===s.id){s.end=Date.now();fullSignature.cur=null}};
  c.addEventListener('pointerdown',e=>{if(!fullSignature.open)return;e.preventDefault();if(e.pointerType==='mouse'&&e.button>0)return;
    if(e.pointerType==='pen')fullSignature.pen=true;
    if(e.pointerType==='touch'&&fullSignature.pen)return; /* the palm or another finger while a pen is used */
    const a=fullSignature.cur;if(a&&a.id!==e.pointerId){if(!(e.pointerType==='pen'&&a.t!=='pen'))return;a.end=Date.now()} /* one pointer at a time; the pen takes over from a touch */
    if(e.pointerType==='pen'){const now=Date.now();fullSignature.strokes=fullSignature.strokes.filter(s=>!(s.t==='touch'&&now-(s.end||now)<1000))} /* the hand landed just before the pen */
    try{c.setPointerCapture(e.pointerId)}catch(x){}
    const s={t:e.pointerType,id:e.pointerId,at:Date.now(),end:0,pp:null,pts:[]};const p=getSignaturePoint(e);s.pts.push([p[0],p[1],getSignatureStrokeWidth(e,s)]);fullSignature.cur=s;fullSignature.strokes.push(s);redrawFullSignature()});
  c.addEventListener('pointermove',e=>{if(!fullSignature.open)return;if(e.pointerType==='pen')fullSignature.pen=true;const s=fullSignature.cur;if(!s||e.pointerId!==s.id)return;e.preventDefault();
    let L=[];try{L=e.getCoalescedEvents?e.getCoalescedEvents():[]}catch(x){}if(!L||!L.length)L=[e];const x=getFullSignatureContext();x.strokeStyle=SIGNATURE_INK_COLOR;x.lineCap='round';x.lineJoin='round';
    L.forEach(v=>{const p=getSignaturePoint(v),q=s.pts[s.pts.length-1];if(Math.hypot(p[0]-q[0],p[1]-q[1])<.6)return;const n=[p[0],p[1],getSignatureStrokeWidth(v,s)];s.pts.push(n);x.lineWidth=(q[2]+n[2])/2;x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(n[0],n[1]);x.stroke()})});
  ['pointerup','pointercancel','lostpointercapture'].forEach(t=>c.addEventListener(t,end));
  o.addEventListener('pointermove',e=>{if(fullSignature.open&&e.pointerType==='pen')fullSignature.pen=true},true); /* a hovering pen counts too */
  o.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;if(b.id==='sgfOk')acceptFullSignature();else if(b.id==='sgfClear'){fullSignature.strokes=[];fullSignature.cur=null;redrawFullSignature();const m=$('sgfMsg');m.className='msg';m.textContent=''}else if(b.id==='sgfCancel')cancelFullSignature()});
  ['selectstart','contextmenu','dragstart'].forEach(t=>o.addEventListener(t,e=>e.preventDefault()));
  window.addEventListener('keydown',e=>{if(fullSignature.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();cancelFullSignature()}},true);
  window.addEventListener('resize',()=>{if(fullSignature.open)resizeFullSignature()});
  /* leaving full screen (Esc in full screen, a swipe): cancel when nothing was drawn, otherwise keep signing in the fixed layer */
  document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement)return;const was=fullSignature.fs;fullSignature.fs=false;if(fullSignature.closing){fullSignature.closing=false;return}
    if(fullSignature.open&&was){const same=fullSignature.snap&&fullSignature.strokes.length===fullSignature.snap.length&&fullSignature.strokes.every((s,i)=>s===fullSignature.snap[i]);if(same)cancelFullSignature();else resizeFullSignature()}});
  $('sgnFullBtn').addEventListener('click',()=>openFullSignature());
  /* a tap on the small pad (no movement) opens the full-screen view; drawing on the small pad still works as before */
  const sp=$('sgnPad');let d=null;
  sp.addEventListener('pointerdown',e=>{let im=null;try{im=sp.getContext('2d').getImageData(0,0,sp.width,sp.height)}catch(x){}d={id:e.pointerId,x:e.clientX,y:e.clientY,t:Date.now(),mv:0,im,drawn:signatureState.drawn,full:signatureState.full}});
  sp.addEventListener('pointermove',e=>{if(d&&e.pointerId===d.id)d.mv=Math.max(d.mv,Math.hypot(e.clientX-d.x,e.clientY-d.y))});
  sp.addEventListener('pointerup',e=>{const q=d;d=null;if(!q||e.pointerId!==q.id||!e.isTrusted||q.mv>=6||Date.now()-q.t>700)return;
    try{if(q.im)sp.getContext('2d').putImageData(q.im,0,0)}catch(x){}signatureState.drawn=q.drawn;signatureState.full=q.full;setTimeout(openFullSignature,0)});
  ['pointerup','pointercancel'].forEach(t=>sp.addEventListener(t,()=>setTimeout(markSignaturePadDrawn,0)))})();
/* a signature drawn on the small pad itself: the ink cropped at the pad's own resolution (up to 900 x 300), not shrunk to 600 x 200 */
function signaturePadInkBounds(){const c=$('sgnPad');if(!c||!c.width)return null;const W=c.width,H=c.height,d=c.getContext('2d').getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>16){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return null;const m=14;x0=Math.max(0,x0-m);y0=Math.max(0,y0-m);x1=Math.min(W-1,x1+m);y1=Math.min(H-1,y1+m);const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;
  o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);return o.toDataURL('image/png')}
