const RECEPTION_FIELDS=['name','nid','date','phone','age','asst','city','ref','note'];
function fillRecep(v){const el=$('rc_asst');if(!el)return;const L=(settings.recep||[]).filter(Boolean);const cur=v!==undefined?v:el.value;
  el.innerHTML=`<option value="">${L.length?'— انتخاب پذیرنده —':'— فهرست پذیرنده‌ها در تنظیمات وارد نشده —'}</option>`+L.map(n=>`<option${n===cur?' selected':''}>${esc(n)}</option>`).join('')+(cur&&!L.includes(cur)?`<option selected>${esc(cur)}</option>`:'');
  if(!cur){let last='';try{last=localStorage.getItem('implantRecep')||''}catch(e){}if(L.includes(last))el.value=last}}
function resetReceptionForm(){previousFileId=null;editedPatientId=null;originalReceptionValues=null;reopenedPatientId=null;TYPE_REC=null;receptionIntakeToken='';fillRecep();receptionMedicalHistory=blankMed();renderMed('rc');const keep=$('rc_asst').value;RECEPTION_FIELDS.forEach(k=>$('rc_'+k).value='');$('rc_asst').value=keep;$('rc_date').value=toJalaliDate(new Date()).slash;
  $('rcTitle').textContent='پذیرش بیمار';$('rcSend').textContent='ارسال به کارتابل پزشک';$('rcCancel').hidden=true;
  const c=$('rc_ponly');if(c)c.checked=false;
  try{['rc_ionly','rc_oonly'].forEach(id=>{if($(id))$(id).checked=false})}catch(e){}
  try{syncMarketerReferral()}catch(e){}
  try{lockType(false);toggleContactRows(false)}catch(e){}}
/* collectLoadedReceptionValues: the values the edit form was filled with; the server compares them, so an old form does not write over a colleague's newer change */
const collectLoadedReceptionValues=(h,note,med)=>Object.assign(Object.fromEntries(RECEPTION_FIELDS.map(k=>[k,h[k]==null?'':String(h[k])])),{note:note||'',med:normalizeMedicalHistory(med),pOnly:h.pOnly?1:0,iOnly:h.iOnly?1:0,oOnly:h.oOnly?1:0});
/* the parts after the first block (treatment type, notes panel, marketer) also run when the patient is not in the queue */
function editQueuePatient(id){const x=queueItems.find(v=>v.id===id);if(x){editedPatientId=id;originalReceptionValues=collectLoadedReceptionValues(x,x.note,x.med);reopenedPatientId=null;TYPE_REC=null;receptionMedicalHistory=normalizeMedicalHistory(x.med);renderMed('rc');fillRecep(x.asst||'');RECEPTION_FIELDS.forEach(k=>{if(k!=='asst')$('rc_'+k).value=x[k]||''});
  $('rcTitle').textContent='ویرایش بیمار در صف';$('rcSend').textContent='ذخیره‌ی تغییرات';$('rcCancel').hidden=false;$('rcMsg').textContent='';$('rcSheet').hidden=false}
  {const x=queueItems.find(v=>v.id===id),c=$('rc_ponly');if(c)c.checked=!!(x&&x.pOnly)}
  try { const x = queueItems.find(v => v.id === id) || {}; if ($('rc_ionly')) $('rc_ionly').checked = !!x.iOnly; if ($('rc_oonly')) $('rc_oonly').checked = !!x.oOnly } catch (e) { }
  try{const m=$('rcMsg');const old=document.querySelector('#rcSheet .pk3n');if(old)old.remove();if(m&&editedPatientId===id){m.insertAdjacentHTML('beforebegin',stageNotesPanelHtml(id,'reg',{name:($('rc_name')||{}).value||''}));fillStageNotesPanel(document.querySelector('#rcSheet .pk3n'))}}catch(e){}
  try{syncMarketerReferral()}catch(e){}}

/* order: the manager's own save, the marketer's name, the mobile number (required unless «موبایل ندارد»), a patient already recorded, an empty or
   odd-looking admission, then the save */
async function submitReceptionForm(t){if(isManagerRole()&&editedPatientId)return saveReceptionEditAsManager(t);
  if(marketerNameIsMissing())return;
  {
  const m = $('rcMsg'), ph = toEnglishDigits(($('rc_phone') || {}).value || '').replace(/\D/g, ''), np = $('rc_nophone') && $('rc_nophone').checked;
  if (!np && !MOBILE_NUMBER_PATTERN.test(ph)) { m.className = 'msg err'; m.textContent = 'شماره موبایل بیمار را وارد کنید (۰۹ و ۹ رقم)؛ اگر موبایل ندارد، «موبایل ندارد» را بزنید.'; try { $('rc_phone').focus() } catch (e) { } return }
  /* rcp1 (owner 2026-12-10): a national id or mobile already on another file asks «ادامه / انصراف / پرونده‌ی قبلی»; the server refuses it without that yes */
  t._rcpDup = 0; if (!reopenedPatientId && !previousFileId) { if (t.disabled) return; t.disabled = true; let h; try { h = await checkReceptionDuplicatePatient() } finally { t.disabled = false } if (h) { const a = await askReceptionDuplicateChoice(h, !editedPatientId); if (a === 'old') { await useExistingReceptionPatient(h); return } if (!a) return; t._rcpDup = 1 } } }
  try{if(t&&!t._uxOk){const nm=($('rc_name')&&$('rc_name').value||'').trim(),ph=toEnglishDigits(($('rc_phone')&&$('rc_phone').value)||'').replace(/[\s\-()]/g,'');
  if(!nm&&!ph){const ok=await confirmDialog('نام و شماره‌ی موبایل خالی است. بیمار بدون نام و بدون شماره به کارتابل پزشک فرستاده شود؟','ارسال بدون نام',false,'بیمار بدون نام');if(!ok){$('rc_name').focus();return}}
  else if(ph&&!/^(\+98|0098|98)?0?9\d{9}$/.test(ph)){const ok=await confirmDialog('شماره‌ی موبایل «'+toPersianDigits(ph)+'» درست به نظر نمی‌رسد (باید ۱۱ رقم و با ۰۹ شروع شود). با همین شماره ثبت شود؟','ثبت با همین شماره',false,'شماره‌ی موبایل');if(!ok){$('rc_phone').focus();return}}}}catch(e){}
  const m=$('rcMsg'),p={};RECEPTION_FIELDS.forEach(k=>p[k]=$('rc_'+k).value.trim());p.med=normalizeMedicalHistory(receptionMedicalHistory);p.pOnly=$('rc_ponly')&&$('rc_ponly').checked?1:0;p.nophone=$('rc_nophone')&&$('rc_nophone').checked?1:0;
  if((settings.recep||[]).length&&!p.asst){m.className='msg err';m.textContent='پذیرنده را انتخاب کنید.';return}try{if(p.asst)localStorage.setItem('implantRecep',p.asst)}catch(e){}
  t.disabled=true;m.className='msg';m.textContent='در حال ارسال…';
  const dupOk=t._rcpDup?1:0;try{
    /* a type changed from the queue: the file is read for its amounts (a confirmed file sent back to the doctor is priced) */
    if(editedPatientId&&!TYPE_REC){const id=editedPatientId,x=queueItems.find(v=>v.id===id)||{};if([['rc_ponly','pOnly'],['rc_ionly','iOnly'],['rc_oonly','oOnly']].some(([k,f])=>!!($(k)||{}).checked!==!!x[f])){const j=await api('get',{id},{timeout:12000});if(editedPatientId===id)TYPE_REC={id,data:j.data||{},queue:j.queue||''}}}
    if(editedPatientId)await api('queueUpdate',{id:editedPatientId,patient:p,p0:originalReceptionValues||undefined,dupOk,type:typeof treatmentTypeAmounts==='function'?treatmentTypeAmounts(editedPatientId):undefined});else if(reopenedPatientId)await api('queueReopen',{id:reopenedPatientId,patient:p,type:typeof treatmentTypeAmounts==='function'?treatmentTypeAmounts(reopenedPatientId):undefined});else{/* the id stays for a repeated press of the same patient only */const nk=[p.name,p.nid,p.phone].join('|');if(!t.dataset.nid||t.dataset.nk!==nk){t.dataset.nid=uuid();t.dataset.nk=nk}await api('queueAdd',{id:t.dataset.nid,patient:Object.assign({},p,{prev:previousFileId||''}),intake:receptionIntakeToken||'',dupOk});previousFileId=null;delete t.dataset.nid;receptionIntakeToken=''}
    m.className='msg ok';m.textContent=editedPatientId?'تغییرات ذخیره شد.':`${p.name||'بیمار بدون نام'} به کارتابل پزشک رفت.`;toast(m.textContent);m.textContent='';resetReceptionForm();showSavedAndClose('rcSheet');receptionTab='ex';renderRecepBar();pollQueue(true)}
  catch(e){m.className='msg err';m.textContent=e.message}finally{t.disabled=false}}

/* A3: an empty admission or a wrong-looking mobile number asks first (both stay optional — owner rule pa7) */
document.addEventListener('input',e=>{const t=e.target;if(!t||t.id!=='rc_phone')return;const ph=toEnglishDigits(t.value||'').replace(/[\s\-()]/g,'');let m=$('ux2PhW');if(!m){m=document.createElement('small');m.id='ux2PhW';m.className='ux2w';t.insertAdjacentElement('afterend',m)}
  m.textContent=ph&&ph.length>=2&&!/^(\+98|0098|98)?0?9\d{0,9}$/.test(ph)?'شماره‌ی موبایل باید با ۰۹ شروع شود.':ph.length>11&&/^09/.test(ph)?'شماره‌ی موبایل بیشتر از ۱۱ رقم است.':'';t.setAttribute('aria-invalid',m.textContent?'true':'false')});
