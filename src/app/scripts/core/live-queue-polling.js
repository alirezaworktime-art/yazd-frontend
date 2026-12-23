const QPOLL=CF_ON?3000:5000;
let AC=null;
function beep(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime;[0,0.18].forEach((d,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=i?1046:784;g.gain.setValueAtTime(0.0001,t+d);g.gain.exponentialRampToValueAtTime(0.25,t+d+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+d+0.16);o.connect(g).connect(AC.destination);o.start(t+d);o.stop(t+d+0.17)})}catch(e){}}
function startPoll(){stopPoll();if(FS_ON){fsListen();return}QTIMER=setInterval(()=>pollQ(false),QPOLL)}
function stopPoll(){if(QTIMER)clearInterval(QTIMER);QTIMER=null;if(FS_ON)fsStopListen()}
let LAST_ACT=Date.now(),LAST_POLL=0;
['pointerdown','keydown','touchstart','wheel'].forEach(e=>addEventListener(e,()=>{const idle=Date.now()-LAST_ACT>QIDLE;LAST_ACT=Date.now();if(idle)pollQ(false)},{passive:true}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ROLE)pollQ(false)});
const QIDLE=15*60*1000;
/* QH = the hash of the content on the screen (set in applyQueue with it): when a change elsewhere left it as it is, the server answers «same» with the new version.
   A forced poll clears it, so also when it meets a running one the next change brings the full answer. */
async function pollQ(force){if(ROLE==='inventory'||ROLE==='lab'||ROLE==='accountant')return;if(force)QH='';if(!ROLE||QBUSY)return;if(!force){if(document.hidden)return;if(Date.now()-LAST_ACT>QIDLE&&Date.now()-LAST_POLL<30000)return}LAST_POLL=Date.now();if(FS_ON&&FS_UNSUB.length){fsRebuild(ROLE);return}QBUSY=true;
  try{const j=await api('queue',{ver:force?'':QV,qhash:QV?QH:''},{prio:'poll'});setLive(true);applyQueue(j);if(j&&j.same&&j.qh&&j.qh===QH&&j.ver!==QV)queueSameContent(j.ver);if(j&&j.sv&&SV&&j.sv!==SV){SV=j.sv;api('ping',{},{prio:'bg'}).then(p=>{if(p.settings)applySettings(p.settings)}).catch(()=>{})}if(j&&j.sv)SV=j.sv}
  catch(e){if(e.message!=='aborted')setLive(false)}finally{QBUSY=false}}
/* a new version with the same content: nothing to apply; only what is not in the answer follows — the booked-visits list, the archive list that is still
   missing, and once a minute the waiting times and late visits (they move with the clock) */
let QDRAWN=0;
function queueSameContent(ver){QV=ver;loadMissingArchive();if(Date.now()-QDRAWN>=60000){QDRAWN=Date.now();renderQ()}else if(ROLE==='staff'&&TILE==='bkd')bkdLoad()}
function loadMissingArchive(){if(ROLE==='staff'&&!listLoaded&&CF_ON&&Date.now()-(window._llAt||0)>60000){window._llAt=Date.now();loadList().catch(()=>{})}}
const NEWQ={doctor:'waiting',consultant:'consult',surgery:'surgery'};
let SV='';
/* one answer of the live queue. An «unchanged» poll rebuilds nothing (at most once a minute) but the marks on the cards still run. */
function applyQueue(j){
  readChequeAlarms(j);readReceptionBalances(j);readChequeDiscrepancies(j);
  if(!isRepeatedUnchangedPoll(j)){
    readMissingLabOrders(j);readNextFileNumber(j);readTodayProsthesisSessions(j);readProsthesisReferrals(j);
    applyQueueData(j);
    refreshProsthesisReferralViews();
    try{f6RenderStaff();f6RenderSurg()}catch(e){}}
  decorateChequeAmountItems();
  try{if(ROLE==='surgery')loadSameDaySessions(false)}catch(e){}
  try{rcmBadgeSoon()}catch(e){}}
function applyQueueData(j){if(!j||j.same||!j.items)return;if(Array.isArray(j.settle))QSET=j.settle;if(Array.isArray(j.intake)){QINT=j.intake;try{renderIntake()}catch(e){}}if(j.tasks){TASKS=j.tasks;try{renderTasks()}catch(e){}}loadMissingArchive();if(j.chq)QCHQ=j.chq;if(j.rfd)QRFD=j.rfd;if(j.past)QPAST=j.past;if(j.pidle)QPIDLE=j.pidle;if(j.labNeed)QLABN=j.labNeed;if(j.prosDec)QPDEC=j.prosDec;if(j.labLate)QLAB=j.labLate;if(j.und)QUND=j.und;if(j.appts)QAPPT=j.appts;QV=j.ver;QH=j.qh||'';QDRAWN=Date.now();try{localStorage.setItem('implantQ:'+ROLE,JSON.stringify({ver:j.ver,items:j.items}))}catch(e){}const prev=QSEEN;QITEMS=j.items;
  const fresh=prev?QITEMS.filter(x=>x.queue===NEWQ[ROLE]&&!prev.has(x.id)).map(x=>x.id):[];
  QSEEN=new Set(QITEMS.map(x=>x.id));
  if(NEWQ[ROLE]&&fresh.length){beep();fresh.forEach(id=>FRESH.add(id));setTimeout(()=>{fresh.forEach(id=>FRESH.delete(id));renderQ()},15000)}
  renderQ()}

const FRESH=new Set();
function setLive(ok){['qLive','rLive'].forEach(id=>{const el=$(id);el.classList.toggle('off',!ok);el.textContent=ok?'زنده':'اتصال قطع است؛ دوباره تلاش می‌شود…'})}

let QCHQ=[],QUND=[],QAPPT=[];

/* A16: «ذخیره شد» only for a few seconds after something was really saved */
var UX_NP={last:'',until:0};
function netPill(){const p=$('netPill');if(!p||!ROLE)return;const n=(typeof OUTBOX!=='undefined'?OUTBOX.filter(o=>(o.role||'doctor')===ROLE).length:0);
  let c='ok',t='';if(!navigator.onLine){c='bad';t='بدون اینترنت'}else if(n){c='warn';t='در حال ارسال '+fa(n)}else if(typeof dirty!=='undefined'&&dirty&&!$('viewForm').hidden){c='warn';t='تغییر ذخیره‌نشده'}
  if(c==='ok'){if(UX_NP.last==='warn')UX_NP.until=Date.now()+4000;if(Date.now()<UX_NP.until)t='ذخیره شد'}
  UX_NP.last=c;p.className='netp '+c;p.textContent=t}
