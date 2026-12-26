const QUEUE_POLL_MS=HAS_SERVER?3000:5000;
let beepAudioContext=null;
function playBeep(){try{beepAudioContext=beepAudioContext||new (window.AudioContext||window.webkitAudioContext)();const t=beepAudioContext.currentTime;[0,0.18].forEach((d,i)=>{const o=beepAudioContext.createOscillator(),g=beepAudioContext.createGain();o.type='sine';o.frequency.value=i?1046:784;g.gain.setValueAtTime(0.0001,t+d);g.gain.exponentialRampToValueAtTime(0.25,t+d+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+d+0.16);o.connect(g).connect(beepAudioContext.destination);o.start(t+d);o.stop(t+d+0.17)})}catch(e){}}
function startPoll(){stopPoll();if(FIRESTORE_ENABLED){startFirestoreListeners();return}queuePollTimer=setInterval(()=>pollQueue(false),QUEUE_POLL_MS)}
function stopPoll(){if(queuePollTimer)clearInterval(queuePollTimer);queuePollTimer=null;if(FIRESTORE_ENABLED)stopFirestoreListeners()}
let LAST_ACT=Date.now(),LAST_POLL=0;
['pointerdown','keydown','touchstart','wheel'].forEach(e=>addEventListener(e,()=>{const idle=Date.now()-LAST_ACT>QUEUE_IDLE_MS;LAST_ACT=Date.now();if(idle)pollQueue(false)},{passive:true}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&currentRole)pollQueue(false)});
const QUEUE_IDLE_MS=15*60*1000;
/* the hash of the content on the screen (set in applyQueue with it): when a change elsewhere left it as it is, the server answers «same» with the new version.
   A forced poll clears it, so also when it meets a running one the next change brings the full answer. */
async function pollQueue(force){if(currentRole==='inventory'||currentRole==='lab'||currentRole==='accountant')return;if(force)queueHash='';if(!currentRole||queuePollBusy)return;if(!force){if(document.hidden)return;if(Date.now()-LAST_ACT>QUEUE_IDLE_MS&&Date.now()-LAST_POLL<30000)return}LAST_POLL=Date.now();if(FIRESTORE_ENABLED&&firestoreUnsubscribers.length){rebuildFirestoreQueue(currentRole);return}queuePollBusy=true;
  try{const j=await api('queue',{ver:force?'':queueVersion,qhash:queueVersion?queueHash:''},{prio:'poll'});setLive(true);applyQueue(j);if(j&&j.same&&j.qh&&j.qh===queueHash&&j.ver!==queueVersion)queueSameContent(j.ver);if(j&&j.sv&&settingsVersion&&j.sv!==settingsVersion){settingsVersion=j.sv;api('ping',{},{prio:'bg'}).then(p=>{if(p.settings)applySettings(p.settings)}).catch(()=>{})}if(j&&j.sv)settingsVersion=j.sv}
  catch(e){if(e.message!=='aborted')setLive(false)}finally{queuePollBusy=false}}
/* after a change of this page: a poll already on its way may have read the queue before the change, so it is waited for and the queue is asked again */
async function pollQueueAfterChange(){for(let i=0;i<100&&queuePollBusy;i++)await new Promise(r=>setTimeout(r,100));return pollQueue(true)}
/* a new version with the same content: nothing to apply; only what is not in the answer follows — the booked-visits list, the archive list that is still
   missing, and once a minute the waiting times and late visits (they move with the clock) */
let queueDrawnAt=0;
function queueSameContent(ver){queueVersion=ver;loadMissingArchive();if(Date.now()-queueDrawnAt>=60000){queueDrawnAt=Date.now();renderQueue()}else if(currentRole==='staff'&&activeTile==='bkd')loadBookedAppointments()}
function loadMissingArchive(){if(currentRole==='staff'&&!listLoaded&&HAS_SERVER&&Date.now()-(window._llAt||0)>60000){window._llAt=Date.now();loadList().catch(()=>{})}}
const INCOMING_QUEUE_BY_ROLE={doctor:'waiting',consultant:'consult',surgery:'surgery'};
let settingsVersion='';
/* one answer of the live queue. An «unchanged» poll rebuilds nothing (at most once a minute) but the marks on the cards still run. */
function applyQueue(j){
  readChequeAlarms(j);readReceptionBalances(j);readChequeDiscrepancies(j);
  if(!isRepeatedUnchangedPoll(j)){
    readMissingLabOrders(j);readNextFileNumber(j);readTodayProsthesisSessions(j);readProsthesisReferrals(j);
    applyQueueData(j);
    refreshProsthesisReferralViews();
    try{renderReceptionMissingLabOrders();renderDoctorMissingLabOrders()}catch(e){}}
  decorateChequeAmountItems();
  try{if(currentRole==='surgery')loadSameDaySessions(false)}catch(e){}
  try{scheduleBalanceBadges()}catch(e){}}
function applyQueueData(j){if(!j||j.same||!j.items)return;if(Array.isArray(j.settle))settlementQueue=j.settle;if(Array.isArray(j.intake)){onlineIntakeForms=j.intake;try{renderIntake()}catch(e){}}if(j.discAsk)pricePlansBeforeDiscount(j.discAsk);if(j.tasks){receptionTasks=j.tasks;try{renderTasks()}catch(e){}}loadMissingArchive();if(j.chq)dueCheques=j.chq;if(j.rfd)unpaidRefunds=j.rfd;if(j.past)unresolvedPastAppointments=j.past;if(j.pidle)idleProsthesisPatients=j.pidle;if(j.labNeed)patientsNeedingLabOrder=j.labNeed;if(j.prosDec)prosthesisDecisionQueue=j.prosDec;if(j.labLate)overdueLabOrders=j.labLate;if(j.und)undecidedPlans=j.und;if(j.appts)queueAppointments=j.appts;queueVersion=j.ver;queueHash=j.qh||'';queueDrawnAt=Date.now();try{localStorage.setItem('implantQ:'+currentRole,JSON.stringify({ver:j.ver,items:j.items}))}catch(e){}const prev=seenQueueIds;queueItems=j.items;
  const fresh=prev?queueItems.filter(x=>x.queue===INCOMING_QUEUE_BY_ROLE[currentRole]&&!prev.has(x.id)).map(x=>x.id):[];
  seenQueueIds=new Set(queueItems.map(x=>x.id));
  if(INCOMING_QUEUE_BY_ROLE[currentRole]&&fresh.length){playBeep();fresh.forEach(id=>newQueueItemIds.add(id));setTimeout(()=>{fresh.forEach(id=>newQueueItemIds.delete(id));renderQueue()},15000)}
  renderQueue()}

const newQueueItemIds=new Set();
function setLive(ok){['qLive','rLive'].forEach(id=>{const el=$(id);el.classList.toggle('off',!ok);el.textContent=ok?'زنده':'اتصال قطع است؛ دوباره تلاش می‌شود…'})}

let dueCheques=[],undecidedPlans=[],queueAppointments=[];

/* «ذخیره شد» only for a few seconds after something was really saved */
var connectionPillState={last:'',until:0};
function updateConnectionPill(){const p=$('netPill');if(!p||!currentRole)return;const n=(typeof pendingSendJobs!=='undefined'?pendingSendJobs.filter(o=>(o.role||'doctor')===currentRole).length:0);
  let c='ok',t='';if(!navigator.onLine){c='bad';t='بدون اینترنت'}else if(n){c='warn';t='در حال ارسال '+formatNumber(n)}else if(typeof planFormDirty!=='undefined'&&planFormDirty&&!$('viewForm').hidden){c='warn';t='تغییر ذخیره‌نشده'}
  if(c==='ok'){if(connectionPillState.last==='warn')connectionPillState.until=Date.now()+4000;if(Date.now()<connectionPillState.until)t='ذخیره شد'}
  connectionPillState.last=c;p.className='netp '+c;p.textContent=t}
