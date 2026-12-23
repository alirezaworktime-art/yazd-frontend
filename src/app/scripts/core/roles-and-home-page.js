/* ---------- roles, live queue, reception ---------- */
let ROLE='',LROLE='staff',QV='',QITEMS=[],QSEEN=null,QTIMER=null,QBUSY=false,RC_EDIT=null,RC_P0=null,RC_REOPEN=null,BACK_TO_Q=false,TYPE_REC=null/* the file opened in the reception sheet, for a change of its type: { id, data, queue } */;
const ROLE_LBL={staff:'منشی',doctor:'پزشک طرح درمان',consultant:'مشاور',surgery:'پزشک',inventory:'انباردار',lab:'لابراتوار',manager:'مدیر',accountant:'حسابدار',system:'سامانه'};
/* the page for the current role: tabs, title, tiles, then the parts that depend on the account */
function applyRole(){document.body.dataset.role=ROLE||'';try{$('attBtn').hidden=!ROLE||!CF_ON}catch(e){}document.querySelectorAll('#nav [data-role]').forEach(b=>b.hidden=!b.dataset.role.split(' ').includes(ROLE)||(['tabInv','tabCal','tabPros','tabLab','tabDash','tabPday','tabWb','tabAcc','tabRx','tabFin'].includes(b.id)&&!CF_ON));$('undBtn').hidden=true;$('whoami').textContent=ROLE?(USERNAME?USERNAME+' · ':'')+(ROLE_LBL[ROLE]||'')+(SET.clinic?' · '+SET.clinic:''):'';$('qTitle').textContent=ROLE==='consultant'?'کارتابل مشاور':ROLE==='surgery'?'بیماران ارجاع‌شده برای جراحی':'بیماران در صف انتظار';
  try{renderTiles()}catch(e){}markNoUserBodyClass();
  try{swShow()}catch(e){}
  mountExtraDetailsButtons();
  try{if(RCM_BR[ROLE])on_receptionMoneyRequests()}catch(e){}}

/* home: base + archive/ui.js (open the role's tile) + surgery/queue.js («صف من» tile first);
   the two tile parts run after every branch of the base. */
function home(){
  if(MQ_HOME[ROLE]){TILE=TSAVE[ROLE]&&TSAVE[ROLE]!=='q'&&tileList(1).some(t=>t.k===TSAVE[ROLE])?TSAVE[ROLE]:'q'}
  if(ROLE==='lab'){show('lab')}else if(ROLE==='accountant'){show('fin')}else if(ROLE==='manager'){show('dash')}else if(ROLE==='inventory'){show('inv');renderInv();pollInv(true)}else{if(ROLE==='staff'){show('recep');rcReset()}else show('queue');renderQ();pollQ(false);if(CF_ON&&(ROLE==='doctor'||ROLE==='consultant'))pollInv(true)}
  try{if(!TILE||!tileList(1).some(t=>t.k===TILE))TILE=TSAVE[ROLE]||'';goTile(TILE||(tileList(1)[0]||{}).k,{keep:1})}catch(e){console.error(e)}
  try{if(ROLE==='manager'){mqInit();goTile('q',{keep:1})}}catch(e){console.error(e)}}

const canAppt=()=>ROLE==='staff';/* bk1: only reception books */
const canPros=()=>['staff','consultant','doctor','surgery'].includes(ROLE);
const canLab=()=>['doctor','surgery'].includes(ROLE);
const seesMoney=()=>['consultant','manager','staff','accountant'].includes(ROLE);

/* ---------- views + polling ---------- */
let VTIMER=null;
function showExtra(v){['cal','pros','lab','dash','pday','users','wb','acc','rx','fin'].forEach(k=>{const el=$('view'+k[0].toUpperCase()+k.slice(1));if(el)el.hidden=v!==k});
  [['tabCal','cal'],['tabPros','pros'],['tabLab','lab'],['tabDash','dash'],['tabPday','pday'],['tabUsers','users'],['tabWb','wb'],['tabAcc','acc'],['tabRx','rx'],['tabFin','fin']].forEach(([t,k])=>$(t).setAttribute('aria-current',v===k));
  clearInterval(VTIMER);VTIMER=null;
  if(v==='cal'){loadCal();VTIMER=setInterval(()=>{if(!document.hidden)loadCal()},30000)}
  if(v==='pros'){loadPros();VTIMER=setInterval(()=>{if(!document.hidden)loadPros()},20000)}
  if(v==='pday'){loadPday();VTIMER=setInterval(()=>{if(!document.hidden)loadPday()},30000)}
  if(v==='users'){UA.edit=null;loadUsers();loadAttPerf()}
  if(v==='wb')loadWb();
  if(v==='acc')accInit();
  if(v==='rx')loadRx();
  if(v==='fin')loadFin();
  if(v==='lab'){pollLab(true);VTIMER=setInterval(()=>pollLab(false),8000)}
  if(v==='dash'){loadDash();try{mrApply()}catch(e){}}}

/* (2) «⏱ حضور» only for a personal account; the manager keeps it (clinic internet setup lives in that sheet) */
function markNoUserBodyClass(){try{document.body.classList.toggle('ux6nouser',!!ROLE&&!USERNAME&&ROLE!=='manager')}catch(e){}}
