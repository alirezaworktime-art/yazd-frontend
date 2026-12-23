/* ---------- views ---------- */
function show(v){keepConsultantDraftOnLeave(v);
  if(v!=='surg'||(SURG&&!SURG.arc))arcUndo();
  rememberVisitedView(v);
  showViewSections(v);
  syncTilesWithView(v);
  setTimeout(ttlSet,0);if(v==='login')ttlLoginClean();
  document.body.classList.toggle('ttlout',v==='login');if(v==='login')document.body.classList.remove('ux2tc');   /* the tiles strip has its own display rule: it is hidden on the sign-in page through this class */
  [['viewArc6','arc6'],['viewM1','m1'],['viewDr','dr']].forEach(([id,name])=>{const el=$(id);if(!el)return;const was=el.hidden;el.hidden=v!==name;
    if(name==='arc6'&&was!==el.hidden)renderTiles()});   /* the open paper-file form marks its own tile */
  leaveSurgeryDaySessionEdit(v);
  leaveSurgerySessionCorrection(v);
  try{m57Load();m57Bar()}catch(e){}}
function showViewSections(v){try{if(v!=='surg')sgDraftSave()}catch(e){}try{showExtra(v)}catch(e){}$('viewLogin').hidden=v!=='login';$('nav').hidden=v==='login';$('viewList').hidden=v!=='list';$('viewForm').hidden=v!=='form';$('formBar').hidden=v!=='form';$('planSw').hidden=v!=='form';
  $('viewQueue').hidden=v!=='queue';$('viewRecep').hidden=v!=='recep';$('viewSurg').hidden=v!=='surg';$('viewInv').hidden=v!=='inv';$('invAdd').hidden=v!=='inv'||ROLE!=='inventory';$('tabInv').setAttribute('aria-current',v==='inv');if(v!=='surg'){SURG=null;$('surgSecs').innerHTML=''}
  $('tabQueue').setAttribute('aria-current',v==='queue');$('tabRecep').setAttribute('aria-current',v==='recep');
  $('tabList').setAttribute('aria-current',v==='list');$('tabNew').setAttribute('aria-current',v==='form'&&!F.id);
  if(v==='queue'||v==='recep')renderQ();window.scrollTo(0,0)}

/* open a plan in the form; the consultant's unsaved plan of before is kept first */
function openForm(r){
  try{if(ROLE==='consultant'&&F&&F.id&&dirty)ldSave()}catch(e){}
  try{preparePlanFormDefaults(r)}catch(e){}
  M11_SHOW=false;UXCF.all=false;F=r;CUR=1;dirty=false;PK.undo=null;
  renderForm();show('form');loadPhoto();
  try{showStalePlanDraftBar()}catch(e){}
  fillGuideChargeFromPlan();
  try{if(ROLE==='consultant'&&F)addConsultantPatientTab(F.id,F.h&&F.h.name);m57Bar()}catch(e){}}
['cSheet','sSheet','aSheet'].forEach(id=>$(id).addEventListener('click',e=>{if(e.target.id===id&&!busy)e.target.hidden=true}));
$('q').addEventListener('input',()=>renderArchiveRows(ARCHIVE));
$('qS').addEventListener('input',()=>{if(ROLE==='surgery')renderSurgQ()});
window.addEventListener('beforeunload',e=>{if(dirty||OUTBOX.length){e.preventDefault();e.returnValue=''}});
