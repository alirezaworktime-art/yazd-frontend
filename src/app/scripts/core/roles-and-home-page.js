/* ---------- roles, live queue, reception ---------- */
let currentRole='',loginRole='staff',queueVersion='',queueItems=[],seenQueueIds=null,queuePollTimer=null,queuePollBusy=false,editedPatientId=null,originalReceptionValues=null,reopenedPatientId=null,shouldReturnToQueue=false,TYPE_REC=null/* the file opened in the reception sheet, for a change of its type: { id, data, queue } */;
const ROLE_LBL={staff:'منشی',doctor:'پزشک طرح درمان',consultant:'مشاور',surgery:'پزشک',inventory:'انباردار',lab:'لابراتوار',manager:'مدیر',accountant:'حسابدار',system:'سامانه'};
/* the page for the current role: tabs, title, tiles, then the parts that depend on the account */
function applyRole(){document.body.dataset.role=currentRole||'';try{$('attBtn').hidden=!currentRole||!HAS_SERVER}catch(e){}document.querySelectorAll('#nav [data-role]').forEach(b=>b.hidden=!b.dataset.role.split(' ').includes(currentRole)||(['tabInv','tabCal','tabPros','tabLab','tabDash','tabPday','tabWb','tabAcc','tabRx','tabFin'].includes(b.id)&&!HAS_SERVER));$('undBtn').hidden=true;$('whoami').textContent=currentRole?(currentUserName?currentUserName+' · ':'')+(ROLE_LBL[currentRole]||'')+(settings.clinic?' · '+settings.clinic:''):'';$('qTitle').textContent=currentRole==='consultant'?'کارتابل مشاور':currentRole==='surgery'?'بیماران ارجاع‌شده برای جراحی':'بیماران در صف انتظار';
  try{renderTiles()}catch(e){}markNoUserBodyClass();
  try{updateRoleSwitchButton()}catch(e){}
  mountExtraDetailsButtons();
  try{if(BALANCE_BADGE_ROLES[currentRole])on_receptionMoneyRequests()}catch(e){}}

/* home: base + archive/ui.js (open the role's tile) + surgery/queue.js («صف من» tile first);
   the two tile parts run after every branch of the base. */
function openHomePage(){
  if(HOME_QUEUE_ROLES[currentRole]){activeTile=savedTileByRole[currentRole]&&savedTileByRole[currentRole]!=='q'&&tileList(1).some(t=>t.k===savedTileByRole[currentRole])?savedTileByRole[currentRole]:'q'}
  if(currentRole==='lab'){showView('lab')}else if(currentRole==='accountant'){showView('fin')}else if(currentRole==='manager'){showView('dash')}else if(currentRole==='inventory'){showView('inv');renderInv();pollInv(true)}else{if(currentRole==='staff'){showView('recep');resetReceptionForm()}else showView('queue');renderQueue();pollQueue(false);if(HAS_SERVER&&(currentRole==='doctor'||currentRole==='consultant'))pollInv(true)}
  try{if(!activeTile||!tileList(1).some(t=>t.k===activeTile))activeTile=savedTileByRole[currentRole]||'';openRoleTile(activeTile||(tileList(1)[0]||{}).k,{keep:1})}catch(e){console.error(e)}
  try{if(currentRole==='manager'){mountMyQueue();openRoleTile('q',{keep:1})}}catch(e){console.error(e)}}

const canAppt=()=>currentRole==='staff';/* bk1: only reception books */
const canPros=()=>['staff','consultant','doctor','surgery'].includes(currentRole);
const canLab=()=>['doctor','surgery'].includes(currentRole);
const seesMoney=()=>['consultant','manager','staff','accountant'].includes(currentRole);

/* ---------- views + polling ---------- */
let viewRefreshTimer=null;
function showExtra(v){['cal','pros','lab','dash','pday','users','wb','acc','rx','fin'].forEach(k=>{const el=$('view'+k[0].toUpperCase()+k.slice(1));if(el)el.hidden=v!==k});
  [['tabCal','cal'],['tabPros','pros'],['tabLab','lab'],['tabDash','dash'],['tabPday','pday'],['tabUsers','users'],['tabWb','wb'],['tabAcc','acc'],['tabRx','rx'],['tabFin','fin']].forEach(([t,k])=>$(t).setAttribute('aria-current',v===k));
  clearInterval(viewRefreshTimer);viewRefreshTimer=null;
  if(v==='cal'){loadCal();viewRefreshTimer=setInterval(()=>{if(!document.hidden)loadCal()},30000)}
  if(v==='pros'){loadPros();viewRefreshTimer=setInterval(()=>{if(!document.hidden)loadPros()},20000)}
  if(v==='pday'){loadPday();viewRefreshTimer=setInterval(()=>{if(!document.hidden)loadPday()},30000)}
  if(v==='users'){accountsView.edit=null;loadUsers();loadAttPerf()}
  if(v==='wb')loadWinBackList();
  if(v==='acc')initAccountingView();
  if(v==='rx')loadPrescriptionTemplates();
  if(v==='fin')loadFin();
  if(v==='lab'){pollLab(true);viewRefreshTimer=setInterval(()=>pollLab(false),8000)}
  if(v==='dash'){loadDash();try{toggleReportsPage()}catch(e){}}}

/* (2) «⏱ حضور» only for a personal account; the manager keeps it (clinic internet setup lives in that sheet) */
function markNoUserBodyClass(){try{document.body.classList.toggle('ux6nouser',!!currentRole&&!currentUserName&&currentRole!=='manager')}catch(e){}}
