/* ---------- td2 #10 (owner, 2026-12-17): «اجازه‌ی ویرایش در همه بخش‌ها» — reception edits its own section (who the patient is: name, national id,
   phone, age, city, referrer, medical history, note) from the patient file at any stage, not only while the patient waits for the doctor.
   The treatment type (فقط پروتز / فقط پایه / سایر) belongs to the plan once the doctor has opened the file: shown, not changed (the server keeps it). ---------- */
(function(){
const TYPE=['rc_ponly','rc_ionly','rc_oonly'];
const lockType=on=>TYPE.forEach(k=>{const c=$(k);if(c){c.disabled=on;const l=c.closest('label');if(l)l.classList.toggle('td2off',on)}});
{const _r=rcReset;rcReset=function(){const r=_r.apply(this,arguments);try{lockType(false)}catch(e){}return r}}
async function td2Intake(id){try{
  const j=await api('get',{id},{timeout:12000}),d=j.data||{},h=d.h||{};
  try{if($('viewRecep').hidden)goTile('plan')}catch(e){}
  rcReset();RC_EDIT=id;RC_REOPEN=null;RC_MED=medNorm(d.med);renderMed('rc');fillRecep(h.asst||'');
  RCF.forEach(k=>{if(k==='asst')return;const el=$('rc_'+k);if(el)el.value=k==='note'?(d.note||''):(h[k]==null?'':String(h[k]))});
  {const c=$('rc_nophone');if(c)c.checked=!!h.nophone}
  const W=(j.queue||'')==='waiting';[['rc_ponly','pOnly'],['rc_ionly','iOnly'],['rc_oonly','oOnly']].forEach(([k,f])=>{const c=$(k);if(c)c.checked=!!h[f]});lockType(!W);
  try{$('pfSheet').hidden=true}catch(e){}
  $('rcTitle').textContent='ویرایش مشخصات بیمار';$('rcSend').textContent='ذخیره‌ی تغییرات';$('rcCancel').hidden=false;
  const m=$('rcMsg');m.className='msg';m.textContent=W?'':'نوع درمان (فقط پروتز / فقط پایه / سایر) بعد از باز شدن پرونده با طرح درمان است و این‌جا عوض نمی‌شود.';$('rcSheet').hidden=false}
  catch(e){toast(e.message||'خطا',1)}}
/* the button in the patient file */
{const _r=renderFile;renderFile=function(){const out=_r.apply(this,arguments);try{if(ROLE==='staff'&&PF&&PF.j&&!PF.sess){const a=$('pfActs');
    if(a&&!a.querySelector('[data-td2int]'))a.insertAdjacentHTML('beforeend',`<button class="btn sm ghost" type="button" data-td2int="${esc(PF.id)}">ویرایش مشخصات بیمار</button>`)}}catch(e){console.error('td2 intake btn',e)}return out}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-td2int]');if(!t)return;e.preventDefault();td2Intake(t.dataset.td2int)});
window.td2Intake=td2Intake;
})();
