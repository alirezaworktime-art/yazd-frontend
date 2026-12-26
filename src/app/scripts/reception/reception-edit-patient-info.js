/* ---------- owner, 2026-12-17: «اجازه‌ی ویرایش در همه بخش‌ها» — reception edits its own section (who the patient is: name, national id,
   phone, age, city, referrer, medical history, note) from the patient file at any stage, not only while the patient waits for the doctor.
   The treatment type (فقط پروتز / فقط پایه / فقط اوردنچر) can be changed at any stage too (owner, 2026-12-20): the page prices the prosthesis part of the
   stored plan and the server changes the plan total, balance and history.
   The manager edits every section, this one too: the same sheet, without the mobile and national id (the manager login never sees them; the server
   keeps the recorded ones). ---------- */

const TREATMENT_TYPE_CHECKBOX_IDS=['rc_ponly','rc_ionly','rc_oonly'];
const isManagerRole=()=>currentRole==='manager';
/* the manager login: mobile / national id rows hidden (never shown to the manager, kept by the server) */
const toggleContactRows=on=>['rc_nid','rc_phone'].forEach(k=>{const c=$(k),l=c&&c.closest('label.f');if(l)l.hidden=on});
const lockType=on=>TREATMENT_TYPE_CHECKBOX_IDS.forEach(k=>{const c=$(k);if(c){c.disabled=on;const l=c.closest('label');if(l)l.classList.toggle('td2off',on)}});

async function openPatientInfoEdit(id){try{
  const j=await api('get',{id},{timeout:12000}),d=j.data||{},h=d.h||{};
  if(isManagerRole()){const sh=$('rcSheet');if(sh&&sh.parentNode!==document.body)document.body.appendChild(sh)}/* the sheet lives in the reception view, hidden for the manager */
  else try{if($('viewRecep').hidden)openRoleTile('plan')}catch(e){}
  resetReceptionForm();editedPatientId=id;originalReceptionValues=Object.assign(collectLoadedReceptionValues(h,d.note,d.med),{nophone:h.nophone?1:0});reopenedPatientId=null;receptionMedicalHistory=normalizeMedicalHistory(d.med);renderMed('rc');fillRecep(h.asst||'');
  RECEPTION_FIELDS.forEach(k=>{if(k==='asst')return;const el=$('rc_'+k);if(el)el.value=k==='note'?(d.note||''):(h[k]==null?'':String(h[k]))});
  {const c=$('rc_nophone');if(c)c.checked=!!h.nophone}
  try{if(typeof loadMarketerList==='function')loadMarketerList().then(syncMarketerReferral)}catch(e){}/* a marketer's referral shows as the marketer */
  const W=(j.queue||'')==='waiting'&&!['confirmed','modified'].includes(j.status||'');TYPE_REC={id,data:d,queue:j.queue||'',surg:j.surg};[['rc_ponly','pOnly'],['rc_ionly','iOnly'],['rc_oonly','oOnly']].forEach(([k,f])=>{const c=$(k);if(c)c.checked=!!h[f]});lockType(false);toggleContactRows(isManagerRole());
  try{$('pfSheet').hidden=true}catch(e){}
  $('rcTitle').textContent='ویرایش مشخصات بیمار';$('rcSend').textContent='ذخیره‌ی تغییرات';$('rcCancel').hidden=false;
  const m=$('rcMsg');m.className='msg';m.textContent=(W?'':'با عوض کردن نوع درمان (فقط پروتز / فقط ایمپلنت / فقط اوردنچر) هزینه‌ی طرح و مانده از نو حساب می‌شود و در سابقه می‌ماند.')+(isManagerRole()?(W?'':' ')+'شماره‌ی موبایل و کد ملی در ورود مدیر نمایش داده نمی‌شود و همان قبلی می‌ماند.':'');$('rcSheet').hidden=false}
  catch(e){toast(e.message||'خطا',1)}}
/* the button in the patient file */
function addEditPatientInfoButton(){if((currentRole==='staff'||isManagerRole())&&currentPatientFile&&currentPatientFile.j&&!currentPatientFile.sess){const a=$('pfActs');
    if(a&&!a.querySelector('[data-td2int]'))a.insertAdjacentHTML('beforeend',`<button class="btn sm ghost" type="button" data-td2int="${esc(currentPatientFile.id)}">ویرایش مشخصات بیمار</button>`)}}

__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-td2int]');if(!t)return;e.preventDefault();openPatientInfoEdit(t.dataset.td2int)});});
/* the manager's save: the sheet's own fields; mobile / national id are not sent (the server keeps the recorded ones) */
async function saveReceptionEditAsManager(t){if(t.disabled)return;
  const m=$('rcMsg'),p={},id=editedPatientId;RECEPTION_FIELDS.forEach(k=>{if(k!=='phone'&&k!=='nid'){const el=$('rc_'+k);p[k]=el?el.value.trim():''}});p.med=normalizeMedicalHistory(receptionMedicalHistory);
  [['rc_ponly','pOnly'],['rc_ionly','iOnly'],['rc_oonly','oOnly']].forEach(([k,f])=>{const c=$(k);if(c)p[f]=c.checked?1:0});
  {const c=$('rc_mkt'),x=$('rc_mktn');if(c&&c.checked&&!(x&&x.value)){m.className='msg err';m.textContent='نام بازاریاب را انتخاب کنید (یا تیک «ارجاع توسط بازاریاب» را بردارید).';return}}
  if((settings.recep||[]).length&&!p.asst){m.className='msg err';m.textContent='پذیرنده را انتخاب کنید.';return}
  t.disabled=true;m.className='msg';m.textContent='در حال ذخیره…';
  try{await api('queueUpdate',{id,patient:p,p0:originalReceptionValues||undefined,type:treatmentTypeAmounts(id)});m.textContent='';resetReceptionForm();await showSavedAndClose('rcSheet','تغییرات ذخیره شد.');try{if(currentPatientFile&&currentPatientFile.id===id)openFile(id,p.name||'')}catch(e){}}
  catch(e){m.className='msg err';m.textContent=e.message}finally{t.disabled=false}}

/* the amounts the server needs when the type changes after the waiting stage: the prosthesis part of the stored plan with the old type (was)
   and with the new one (parts); the server keeps the surgery part as stored, but for the share of a general discount in toman that moves between the
   parts (wasGd, gd: the discount with the old and the new type);
   q7t: the new amounts of a chosen plan that waits for its brand;
   surg: the recorded surgery sessions, priced on the plan with both types (surgeryTypeAmounts) */
function treatmentTypeAmounts(id){try{if(!TYPE_REC||TYPE_REC.id!==id)return undefined;const d0=TYPE_REC.data||{},d1=JSON.parse(JSON.stringify(d0));d1.h=Object.assign({},d1.h||{});
  [['rc_ponly','pOnly'],['rc_ionly','iOnly'],['rc_oonly','oOnly']].forEach(([k,f])=>{const c=$(k);if(c)d1.h[f]=c.checked?1:0});
  if(['pOnly','iOnly','oOnly'].every(f=>!!(d0.h||{})[f]===!!d1.h[f]))return undefined;
  if((d0.h||{}).iOnly&&!d1.h.iOnly)d1.pay=discountBeforeTypeChange(d0.pay);
  const r0=fromDoc(id,d0),r1=fromDoc(id,d1);return {was:{S:getSurgeryPartTotal(r0),P:getProsthesisPartTotal(r0)},parts:{S:getSurgeryPartTotal(r1),P:getProsthesisPartTotal(r1)},total:planTotal(r1),wasGd:generalDiscountAmounts(calcPlanTotals(getPlanView(r0,1))),gd:generalDiscountAmounts(calcPlanTotals(getPlanView(r1,1))),q7t:openBrandAmounts(r1),surg:surgeryTypeAmounts(r0,r1,isPaperCourseSurgery(d0,TYPE_REC.surg)?null:TYPE_REC.surg),...PLAN_TOTAL_MARK,exact:countedExact(r1)}}catch(e){console.error('type amounts',e);return undefined}}
/* a general discount in toman lost the share of the crowns when they left the plan after the surgery (pay.gdTyped: v as it was typed, k what was kept); with the crowns the typed one
   is the plan's again, unless another was typed meanwhile. The server: payBeforeTypeChange */
function discountBeforeTypeChange(pay){const c=(pay||{}).gdTyped;return c&&pay.gdm!=='p'&&parseNumber(pay.gdv)===c.k?{...pay,gdv:c.v}:pay}
/* n: the sessions counted; d: what their cost grows by with the new type (their crowns, and what follows them); prs: the crowns in it */
function surgeryTypeAmounts(r0,r1,sg){const L=(sg&&sg.sessions)||[];if(!L.length)return undefined;const a0=surgerySaveAmounts(r0,L),a1=surgerySaveAmounts(r1,L);return {n:L.length,d:a1.actual-a0.actual,prs:a1.prs}}
