/* ---------- views ---------- */
function showView(v){keepConsultantDraftOnLeave(v);
  if(v!=='surg'||(surgeryDay&&!surgeryDay.arc))leavePaperSurgeryMode();
  rememberVisitedView(v);
  showViewSections(v);
  syncTilesWithView(v);
  setTimeout(updateAppBarTitle,0);if(v==='login')hideWorkspaceWhenSignedOut();
  document.body.classList.toggle('ttlout',v==='login');if(v==='login')document.body.classList.remove('ux2tc');   /* the tiles strip has its own display rule: it is hidden on the sign-in page through this class */
  [['viewArc6','arc6'],['viewM1','m1'],['viewDr','dr']].forEach(([id,name])=>{const el=$(id);if(!el)return;const was=el.hidden;el.hidden=v!==name;
    if(name==='arc6'&&was!==el.hidden)renderTiles()});   /* the open paper-file form marks its own tile */
  leaveSurgeryDaySessionEdit(v);
  leaveSurgerySessionCorrection(v);
  try{loadPatientTabs();renderPatientTabsBar()}catch(e){}}
function showViewSections(v){try{if(v!=='surg')saveSurgeryDraft()}catch(e){}try{showExtra(v)}catch(e){}$('viewLogin').hidden=v!=='login';$('nav').hidden=v==='login';$('viewList').hidden=v!=='list';$('viewForm').hidden=v!=='form';$('formBar').hidden=v!=='form';$('planSw').hidden=v!=='form';
  $('viewQueue').hidden=v!=='queue';$('viewRecep').hidden=v!=='recep';$('viewSurg').hidden=v!=='surg';$('viewInv').hidden=v!=='inv';$('invAdd').hidden=v!=='inv'||currentRole!=='inventory';$('tabInv').setAttribute('aria-current',v==='inv');if(v!=='surg'){surgeryDay=null;$('surgSecs').innerHTML=''}
  $('tabQueue').setAttribute('aria-current',v==='queue');$('tabRecep').setAttribute('aria-current',v==='recep');
  $('tabList').setAttribute('aria-current',v==='list');$('tabNew').setAttribute('aria-current',v==='form'&&!planForm.id);
  if(v==='queue'||v==='recep')renderQueue();window.scrollTo(0,0)}

/* open a plan in the form; the consultant's unsaved plan of before is kept first */
function openForm(r){
  try{if(currentRole==='consultant'&&planForm&&planForm.id&&planFormDirty)savePlanDraft()}catch(e){}
  try{preparePlanFormDefaults(r);refreshAddedGroupPrices(r)}catch(e){}
  unselectedTreatmentsShown=false;planFormFoldState.all=false;planForm=r;currentPlanNumber=1;planFormDirty=false;confirmFlowState.undo=null;
  formerFileOfPlan.key='';/* the former files are read again on every opening */
  renderForm();showView('form');loadPhoto();
  try{showStalePlanDraftBar()}catch(e){}
  fillGuideChargeFromPlan();
  try{if(currentRole==='consultant'&&planForm)addConsultantPatientTab(planForm.id,planForm.h&&planForm.h.name);renderPatientTabsBar()}catch(e){}}
['cSheet','sSheet','aSheet'].forEach(id=>$(id).addEventListener('click',e=>{if(e.target.id===id&&!confirmBusy)e.target.hidden=true}));
$('q').addEventListener('input',()=>renderArchiveRows(archiveFiles));
$('qS').addEventListener('input',()=>{if(currentRole==='surgery')renderSurgeryQueue()});
window.addEventListener('beforeunload',e=>{if(planFormDirty||pendingSendJobs.length){e.preventDefault();e.returnValue=''}});
