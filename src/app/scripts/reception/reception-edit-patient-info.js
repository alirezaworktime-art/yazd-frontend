/* ---------- td2 #10 (owner, 2026-12-17): «اجازه‌ی ویرایش در همه بخش‌ها» — reception edits its own section (who the patient is: name, national id,
   phone, age, city, referrer, medical history, note) from the patient file at any stage, not only while the patient waits for the doctor.
   The treatment type (فقط پروتز / فقط پایه / سایر) belongs to the plan once the doctor has opened the file: shown, not changed (the server keeps it).
   The manager edits every section, this one too: the same sheet, without the mobile and national id (the manager login never sees them; the server
   keeps the recorded ones). ---------- */
(function(){
const TYPE=['rc_ponly','rc_ionly','rc_oonly'];
const MG=()=>ROLE==='manager';
/* the manager login: mobile / national id rows hidden (never shown to the manager, kept by the server) */
const mgRows=on=>['rc_nid','rc_phone'].forEach(k=>{const c=$(k),l=c&&c.closest('label.f');if(l)l.hidden=on});
const lockType=on=>TYPE.forEach(k=>{const c=$(k);if(c){c.disabled=on;const l=c.closest('label');if(l)l.classList.toggle('td2off',on)}});
{const _r=rcReset;rcReset=function(){const r=_r.apply(this,arguments);try{lockType(false);mgRows(false)}catch(e){}return r}}
async function td2Intake(id){try{
  const j=await api('get',{id},{timeout:12000}),d=j.data||{},h=d.h||{};
  if(MG()){const sh=$('rcSheet');if(sh&&sh.parentNode!==document.body)document.body.appendChild(sh)}/* the sheet lives in the reception view, hidden for the manager */
  else try{if($('viewRecep').hidden)goTile('plan')}catch(e){}
  rcReset();RC_EDIT=id;RC_REOPEN=null;RC_MED=medNorm(d.med);renderMed('rc');fillRecep(h.asst||'');
  RCF.forEach(k=>{if(k==='asst')return;const el=$('rc_'+k);if(el)el.value=k==='note'?(d.note||''):(h[k]==null?'':String(h[k]))});
  {const c=$('rc_nophone');if(c)c.checked=!!h.nophone}
  try{if(typeof loadMarketerList==='function')loadMarketerList().then(syncMarketerReferral)}catch(e){}/* a marketer's referral shows as the marketer */
  const W=(j.queue||'')==='waiting';[['rc_ponly','pOnly'],['rc_ionly','iOnly'],['rc_oonly','oOnly']].forEach(([k,f])=>{const c=$(k);if(c)c.checked=!!h[f]});lockType(!W);mgRows(MG());
  try{$('pfSheet').hidden=true}catch(e){}
  $('rcTitle').textContent='ویرایش مشخصات بیمار';$('rcSend').textContent='ذخیره‌ی تغییرات';$('rcCancel').hidden=false;
  const m=$('rcMsg');m.className='msg';m.textContent=(W?'':'نوع درمان (فقط پروتز / فقط پایه / سایر) بعد از باز شدن پرونده با طرح درمان است و این‌جا عوض نمی‌شود.')+(MG()?(W?'':' ')+'شماره‌ی موبایل و کد ملی در ورود مدیر نمایش داده نمی‌شود و همان قبلی می‌ماند.':'');$('rcSheet').hidden=false}
  catch(e){toast(e.message||'خطا',1)}}
/* the button in the patient file */
{const _r=renderFile;renderFile=function(){const out=_r.apply(this,arguments);try{if((ROLE==='staff'||MG())&&PF&&PF.j&&!PF.sess){const a=$('pfActs');
    if(a&&!a.querySelector('[data-td2int]'))a.insertAdjacentHTML('beforeend',`<button class="btn sm ghost" type="button" data-td2int="${esc(PF.id)}">ویرایش مشخصات بیمار</button>`)}}catch(e){console.error('td2 intake btn',e)}return out}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-td2int]');if(!t)return;e.preventDefault();td2Intake(t.dataset.td2int)});});
/* the manager's save: the sheet's own fields; mobile / national id are not sent (the server keeps the recorded ones) */
{const _s=rcSend;rcSend=async function(t){if(!(MG()&&RC_EDIT))return _s.apply(this,arguments);if(t.disabled)return;
  const m=$('rcMsg'),p={},id=RC_EDIT;RCF.forEach(k=>{if(k!=='phone'&&k!=='nid'){const el=$('rc_'+k);p[k]=el?el.value.trim():''}});p.med=medNorm(RC_MED);
  [['rc_ponly','pOnly'],['rc_ionly','iOnly'],['rc_oonly','oOnly']].forEach(([k,f])=>{const c=$(k);if(c)p[f]=c.checked?1:0});
  {const c=$('rc_mkt'),x=$('rc_mktn');if(c&&c.checked&&!(x&&x.value)){m.className='msg err';m.textContent='نام بازاریاب را انتخاب کنید (یا تیک «ارجاع توسط بازاریاب» را بردارید).';return}}
  if((SET.recep||[]).length&&!p.asst){m.className='msg err';m.textContent='پذیرنده را انتخاب کنید.';return}
  t.disabled=true;m.className='msg';m.textContent='در حال ذخیره…';
  try{await api('queueUpdate',{id,patient:p});m.textContent='';rcReset();await rcpDone('rcSheet','تغییرات ذخیره شد.');try{if(PF&&PF.id===id)openFile(id,p.name||'')}catch(e){}}
  catch(e){m.className='msg err';m.textContent=e.message}finally{t.disabled=false}}}
window.td2Intake=td2Intake;
})();
