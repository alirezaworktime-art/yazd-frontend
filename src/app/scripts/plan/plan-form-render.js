/* the whole plan form: the form itself, then the parts each feature adds, in this order */
function renderForm(){
  renderPlanFormBody();
  try{showQuoteBanner()}catch(e){}
  try{uxFormSync()}catch(e){}
  try{toggleConsultantBackButton()}catch(e){}
  try{markSurgeryOrProsthesisOnlyForm()}catch(e){}
  try{mountConsultantDiscountGuide();refreshConsultantDiscountGuide();renderDiscountGuideTotalRows()}catch(e){}
  mountPlanFormStageNotes();
  applyImplantOnlyPlanForm();
  mountSurgicalGuideCard();
  loadPlanFormRadiographs();
  mountAlternativePlansCard();
  try{setupConsultantReferenceBrand()}catch(e){}
  try{m11Mode();updateConsultantSectionVisibility(true)}catch(e){}
  moveDoctorNotesToFormEnd();
  mountGeneralAnesthesiaCard();
  try{renderImplantOnlyHealingForm()}catch(e){console.error('cl15 heal',e)}}
function renderPlanFormBody(){
  if(CUR>=2&&!(CUR===2&&F.alt.mode==='text')&&!(F.alt.mode==='full'&&F.sx&&F.sx[CUR-2]))CUR=1;
  const textOnly=CUR===2&&F.alt.mode==='text';
  const head=CUR>=2?`<section class="card plan2"><h2>طرح درمان پیشنهادی ${fa(CUR)}<button type="button" class="btn sm ghost" id="altDel">حذف این طرح</button></h2>
      ${textOnly?`<label class="f">توضیحات طرح دوم<textarea id="altText" rows="7" placeholder="شرح طرح درمان پیشنهادی دوم…">${esc(F.alt.text)}</textarea></label>`
        :'<p class="note">این طرح از روی طرح ۱ کپی شده و بخش‌های ایمپلنت آن خالی است؛ نوع ایمپلنت یا جایگزین (اوردنچر، All on X، …) را مشخص کنید. در PDF بعد از طرح‌های قبلی می‌آید.</p>'}</section>`:'';
  document.getElementById('sections').innerHTML=head+(textOnly?'':SECTIONS.map(sectionHTML).join(''));
  document.getElementById('totalsCard').hidden=textOnly;
  if(!F.h.doc||F.h.doc==='دکتر سید مجتبی علویکیا')F.h.doc=MAIN_DOC;HDOC_O=F.h.doc!==MAIN_DOC;
  document.querySelectorAll('[data-h]').forEach(i=>i.value=F.h[i.dataset.h]||'');hdocSync();try{pSumRender()}catch(e){}
  ['n1','m2','n3','cs','cp','disc','cash','chq1'].forEach(k=>{const i=document.getElementById('p_'+k);i.value=F.pay[k]||'';if(i.dataset.fx7bad==='1')fx7Mark(i,false)});
  const en=document.getElementById('editNote');
  if(F.status==='confirmed'||F.status==='modified'){en.hidden=false;en.textContent=`این فرم در ${F.jalali||''} ثبت شده است. اگر چیزی را عوض کنید و دوباره «ثبت نهایی» بزنید، PDF تازه ساخته و دوباره ایمیل می‌شود.`}else en.hidden=true;
  document.getElementById('confirmBtn').textContent=ROLE==='doctor'?'ارسال به مشاور':ROLE==='consultant'&&CF_ON&&!(F.status==='confirmed'||F.status==='modified')?'نتیجه‌ی مشاوره':(F.status==='confirmed'||F.status==='modified')?'تأیید ویرایش و دانلود PDF':'تأیید نهایی و دانلود PDF';
  document.getElementById('payCard').hidden=ROLE==='doctor';
  renderMed('f');const sn=document.getElementById('staffNote');sn.hidden=!F.note;sn.textContent=F.note?'توضیحات پذیرش: '+F.note:'';
  renderPlanSw();recalc()}

function renderPlanSw(){const m=F.alt.mode;
  const N=m==='full'?(F.sx||[]).length:0;
  document.getElementById('planSw').innerHTML=`<button type="button" class="ps" data-plan="1" aria-pressed="${CUR===1}">طرح ۱</button>`+
    (m==='none'?`<button type="button" class="ps add" id="altAdd">+ طرح دوم</button>`:m==='text'?`<button type="button" class="ps" data-plan="2" aria-pressed="${CUR===2}">طرح ۲ (توضیحات)</button>`:Array.from({length:N},(_,i)=>`<button type="button" class="ps" data-plan="${i+2}" aria-pressed="${CUR===i+2}">طرح ${fa(i+2)}</button>`).join('')+((ROLE==='doctor'||ROLE==='consultant')?`<button type="button" class="ps add" id="altAdd">+ طرح دیگر</button>`:''))}
const MAIN_DOC='دکتر علویکیا';
/* doc1: name */let HDOC_O=false;
function hdocSync(){const i=$('h_doc');if(!i)return;i.hidden=!HDOC_O;document.querySelectorAll('[data-hdoc]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.hdoc==='o')===HDOC_O))}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-hdoc]');if(!b)return;HDOC_O=b.dataset.hdoc==='o';F.h.doc=HDOC_O?'':MAIN_DOC;$('h_doc').value=F.h.doc;hdocSync();touch();if(HDOC_O)$('h_doc').focus()});
const touch=()=>{dirty=true;if(F.status==='confirmed')F.status='modified'};

/* doctor: the notes block sits at the end of the plan form */
function moveDoctorNotesToFormEnd() { try { if (ROLE === 'doctor') { const s = document.querySelector('#viewForm .pk3n'), sec = $('sections'); if (s && sec && sec.nextElementSibling !== s) sec.insertAdjacentElement('afterend', s) } } catch (e) { } }
