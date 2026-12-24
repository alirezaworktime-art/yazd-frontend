/* ---------- «فقط ایمپلنت» (reception tick): the doctor/consultant form hides the prosthesis sections (روکش، روکش موقت، پروتز All on X / ساب‌پریوستئال / اوردنچر) and the consultant's prosthesis cash/cheque fields; only the surgery part is calculated. ---------- */
function applyImplantOnlyPlanForm(){try{if(typeof planForm==='undefined'||!planForm||!planForm.h||(typeof surgeryDay!=='undefined'&&surgeryDay))return;const io=!!planForm.h.iOnly;
  ['crw','tmp'].forEach(id=>{const c=document.querySelector('[data-sec="'+id+'"]');if(c)c.classList.toggle('q4hide',io)});
  [$('pr_aox'),$('pr_sub'),$('pr_ovd'),document.querySelector('[data-ip="aox"][data-ik="lq"]')/* prosthesis of a long All on X */].forEach(e=>{const l=e&&e.closest('label');if(l)l.classList.toggle('q4hide',io)});
  const cp=$('p_cp');if(cp){const f=cp.closest('.fields'),g=f&&f.previousElementSibling;[f,(g&&g.classList.contains('grp'))?g:null,$('payPros')].forEach(e=>{if(e)e.classList.toggle('q4hide',io)})}
  const h=$('pl11Tag');if(h&&io)h.textContent='فقط ایمپلنت — پروتز در جای دیگر انجام می‌شود؛ بخش‌های پروتز و نقد/چک پروتز در این طرح خاموش است.'}catch(e){}}

