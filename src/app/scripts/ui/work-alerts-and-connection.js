function initBeepAudioContext(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}

/* 6. sound + browser notification when new work arrives */
let MQ_N=-1;
const SND=()=>{try{return localStorage.getItem('implantSnd')!=='0'}catch(e){return true}};
function mqNotify(n){if(MQ_N>=0&&n>MQ_N&&SND()){try{beep()}catch(e){}try{if(document.hidden&&'Notification' in window&&Notification.permission==='granted')new Notification('طرح درمان ایمپلنت',{body:'کار تازه در صف شما ('+fa(n)+')',tag:'implant-q'})}catch(e){}}MQ_N=n}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#sndBtn');if(!t)return;const on=!SND();try{localStorage.setItem('implantSnd',on?'1':'0')}catch(x){}
  if(on&&'Notification' in window&&Notification.permission==='default'){try{Notification.requestPermission()}catch(x){}}t.textContent=on?'🔔':'🔕';t.title=on?'صدای کار تازه روشن است':'صدای کار تازه خاموش است';if(on)try{beep()}catch(x){}});
/* 7. save / connection status */
/* netPill is declared once, in ui/ux5-usability-round.js (A16); that declaration was already the one in use here */
setInterval(netPill,1500);
window.addEventListener('online',netPill);
window.addEventListener('offline',netPill);
