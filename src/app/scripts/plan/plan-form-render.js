/* the whole plan form: the form itself, then the parts each feature adds, in this order */
function renderForm(){
  try{setPlanHealingDefaults();markPlanExactAmounts()}catch(e){console.error('plan defaults',e)}
  renderPlanFormBody();
  try{showQuoteBanner()}catch(e){}
  try{updatePlanFormFolding()}catch(e){}
  try{toggleConsultantBackButton()}catch(e){}
  try{markSurgeryOrProsthesisOnlyForm()}catch(e){}
  try{mountConsultantDiscountGuide();refreshConsultantDiscountGuide();renderDiscountGuideTotalRows()}catch(e){}
  mountPlanFormStageNotes();
  applyImplantOnlyPlanForm();
  mountSurgicalGuideCard();
  loadPlanFormRadiographs();
  mountAlternativePlansCard();
  try{setupConsultantReferenceBrand()}catch(e){}
  try{renderTreatmentTypeChips();updateConsultantSectionVisibility(true)}catch(e){}
  moveDoctorNotesToFormEnd();
  mountGeneralAnesthesiaCard();
  try{renderImplantOnlyHealingForm()}catch(e){console.error('cl15 heal',e)}
  showFormerFileOnPlan()}
function renderPlanFormBody(){
  if(currentPlanNumber>=2&&!(currentPlanNumber===2&&planForm.alt.mode==='text')&&!(planForm.alt.mode==='full'&&planForm.sx&&planForm.sx[currentPlanNumber-2]))currentPlanNumber=1;
  const textOnly=currentPlanNumber===2&&planForm.alt.mode==='text';
  const head=currentPlanNumber>=2?`<section class="card plan2"><h2>طرح درمان پیشنهادی ${formatNumber(currentPlanNumber)}<button type="button" class="btn sm ghost" id="altDel">حذف این طرح</button></h2>
      ${textOnly?`<label class="f">توضیحات طرح دوم<textarea id="altText" rows="7" placeholder="شرح طرح درمان پیشنهادی دوم…">${esc(planForm.alt.text)}</textarea></label>`
        :'<p class="note">این طرح از روی طرح ۱ کپی شده و بخش‌های ایمپلنت آن خالی است؛ نوع ایمپلنت یا جایگزین (اوردنچر، All on X، …) را مشخص کنید. در PDF بعد از طرح‌های قبلی می‌آید.</p>'}</section>`:'';
  document.getElementById('sections').innerHTML=head+(textOnly?'':PLAN_SECTIONS.map(sectionHTML).join(''));
  document.getElementById('totalsCard').hidden=textOnly;
  if(!planForm.h.doc||planForm.h.doc==='دکتر سید مجتبی علویکیا')planForm.h.doc=MAIN_DOC;otherPlanDoctorSelected=planForm.h.doc!==MAIN_DOC;
  document.querySelectorAll('[data-h]').forEach(i=>i.value=planForm.h[i.dataset.h]||'');hdocSync();try{renderPatientSummary()}catch(e){}
  ['n1','m2','n3','cs','cp','disc','cash','chq1'].forEach(k=>{const i=document.getElementById('p_'+k);i.value=planForm.pay[k]||'';if(i.dataset.fx7bad==='1')markInvalidAmountInput(i,false)});
  const en=document.getElementById('editNote');
  if(planForm.status==='confirmed'||planForm.status==='modified'){en.hidden=false;en.textContent=`این فرم در ${planForm.jalali||''} ثبت شده است. اگر چیزی را عوض کنید و دوباره «ثبت نهایی» بزنید، PDF تازه ساخته و دوباره ایمیل می‌شود.`}else en.hidden=true;
  document.getElementById('confirmBtn').textContent=currentRole==='doctor'?'ارسال به مشاور':currentRole==='consultant'&&HAS_SERVER&&!(planForm.status==='confirmed'||planForm.status==='modified')?'نتیجه‌ی مشاوره':(planForm.status==='confirmed'||planForm.status==='modified')?'تأیید ویرایش و دانلود PDF':'تأیید نهایی و دانلود PDF';
  document.getElementById('payCard').hidden=currentRole==='doctor';
  renderMed('f');const sn=document.getElementById('staffNote');sn.hidden=!planForm.note;sn.textContent=planForm.note?'توضیحات پذیرش: '+planForm.note:'';
  renderPlanSwitch();recalcPlanForm()}

function renderPlanSwitch(){const m=planForm.alt.mode;
  const N=m==='full'?(planForm.sx||[]).length:0;
  document.getElementById('planSw').innerHTML=`<button type="button" class="ps" data-plan="1" aria-pressed="${currentPlanNumber===1}">طرح ۱</button>`+
    (m==='none'?`<button type="button" class="ps add" id="altAdd">+ طرح دوم</button>`:m==='text'?`<button type="button" class="ps" data-plan="2" aria-pressed="${currentPlanNumber===2}">طرح ۲ (توضیحات)</button>`:Array.from({length:N},(_,i)=>`<button type="button" class="ps" data-plan="${i+2}" aria-pressed="${currentPlanNumber===i+2}">طرح ${formatNumber(i+2)}</button>`).join('')+((currentRole==='doctor'||currentRole==='consultant')?`<button type="button" class="ps add" id="altAdd">+ طرح دیگر</button>`:''))}
const MAIN_DOC='دکتر علویکیا';
let otherPlanDoctorSelected=false;
function hdocSync(){const i=$('h_doc');if(!i)return;i.hidden=!otherPlanDoctorSelected;document.querySelectorAll('[data-hdoc]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.hdoc==='o')===otherPlanDoctorSelected))}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-hdoc]');if(!b)return;otherPlanDoctorSelected=b.dataset.hdoc==='o';planForm.h.doc=otherPlanDoctorSelected?'':MAIN_DOC;$('h_doc').value=planForm.h.doc;hdocSync();markPlanChanged();if(otherPlanDoctorSelected)$('h_doc').focus()});
const markPlanChanged=()=>{planFormDirty=true;if(planForm.status==='confirmed')planForm.status='modified'};

/* doctor: the notes block sits at the end of the plan form */
function moveDoctorNotesToFormEnd() { try { if (currentRole === 'doctor') { const s = document.querySelector('#viewForm .pk3n'), sec = $('sections'); if (s && sec && sec.nextElementSibling !== s) sec.insertAdjacentElement('afterend', s) } } catch (e) { } }
