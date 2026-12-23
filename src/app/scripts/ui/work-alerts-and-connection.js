function initBeepAudioContext(){try{beepAudioContext=beepAudioContext||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}

/* 6. sound + browser notification when new work arrives */
let lastMyQueueCount=-1;
const isSoundOn=()=>{try{return localStorage.getItem('implantSnd')!=='0'}catch(e){return true}};
function notifyNewQueueWork(n){if(lastMyQueueCount>=0&&n>lastMyQueueCount&&isSoundOn()){try{playBeep()}catch(e){}try{if(document.hidden&&'Notification' in window&&Notification.permission==='granted')new Notification('طرح درمان ایمپلنت',{body:'کار تازه در صف شما ('+formatNumber(n)+')',tag:'implant-q'})}catch(e){}}lastMyQueueCount=n}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#sndBtn');if(!t)return;const on=!isSoundOn();try{localStorage.setItem('implantSnd',on?'1':'0')}catch(x){}
  if(on&&'Notification' in window&&Notification.permission==='default'){try{Notification.requestPermission()}catch(x){}}t.textContent=on?'🔔':'🔕';t.title=on?'صدای کار تازه روشن است':'صدای کار تازه خاموش است';if(on)try{playBeep()}catch(x){}});
/* 7. save / connection status */
/* updateConnectionPill is declared once, in ui/ux5-usability-round.js (A16); that declaration was already the one in use here */
setInterval(updateConnectionPill,1500);
window.addEventListener('online',updateConnectionPill);
window.addEventListener('offline',updateConnectionPill);
