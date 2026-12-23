/* ---- sec6: the doctor sees settings read-only (only the prescription template, in «نسخه‌ها», is editable by the doctor) ---- */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t||t.id!=='tabSet')return;
  const sh=$('sSheet');if(!sh)return;const ro=currentRole==='doctor';
  sh.querySelectorAll('input,textarea,select').forEach(i=>{i.disabled=ro});
  ['set_surgpw','set_invpw','set_labpw','set_mgrpw'].forEach(id=>{const i=$(id);if(!i)return;const h8=ro||id!=='set_mgrpw';const l=i.closest('label');if(l)l.hidden=h8;const n=$(id+'N');if(n)n.hidden=h8});
  const sv=$('sSave');if(sv)sv.hidden=ro;
  let n=$('sRoNote');if(!n){n=document.createElement('p');n.id='sRoNote';n.className='msg';sh.querySelector('.in h3').after(n)}
  n.hidden=!ro;n.textContent=ro?'تنظیمات برای پزشک فقط خواندنی است. قالب نسخه و دستورات بعد از جراحی را از بخش «نسخه‌ها» ویرایش کنید.':''});

/* ---------- sec7: manager changes the shared staff / doctor / consultant passwords from «کاربران» (the old password stops working) ---------- */
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-rolepw]');if(!t)return;const f=t.dataset.rolepw,i=$(t.dataset.rpin),m=$('uaRoleMsg'),v=i?i.value:'',L={staffPw:'منشی',docPw:'پزشک',consPw:'مشاور',surgPw:'دستیار جراحی',invPw:'انباردار',labPw:'لابراتوار'}[f]||'';
  if(v.length<8){m.className='msg err';m.textContent=`رمز ${L} حداقل ۸ حرف باشد.`;return}
  t.disabled=true;try{await api('settings',{settings:{[f]:v}});i.value='';m.className='msg ok';m.textContent=`رمز مشترک ${L} عوض شد؛ رمز قبلی ${L} از همین حالا کار نمی‌کند.`}catch(err){m.className='msg err';m.textContent=err.message}finally{t.disabled=false}},true);
