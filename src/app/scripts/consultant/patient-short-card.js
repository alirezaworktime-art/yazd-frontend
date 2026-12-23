/* ux2: doctor/consultant see a short patient summary (filled by reception) and go straight to the treatment sections */
let expandedPatientCardId=null;
function renderPatientSummary(){renderPatientShortCard();showGuideAndDiscountLine()}
function renderPatientShortCard(){const c=$('pCard');if(!c)return;const h=planForm.h||{},on=(currentRole==='doctor'||currentRole==='consultant')&&!!String(h.name||'').trim()&&expandedPatientCardId!==(planForm.id||'new');c.classList.toggle('pcol',on);if(!on)return;
  const L=listMedicalNotes(planForm.med),info=[h.pOnly?'⚑ فقط پروتز (ایمپلنت در جای دیگر)':'',h.age?'سن '+toPersianDigits(h.age):'',h.phone?toPersianDigits(h.phone):'',h.nid?'کد ملی '+toPersianDigits(h.nid):'',h.city||'',h.ref?'معرف: '+h.ref:'',h.date?'مراجعه '+h.date:'',h.asst?'پذیرنده: '+h.asst:''].filter(Boolean);
  $('pSum').innerHTML='<div class="pn">'+esc(h.name)+'</div><div class="pl">'+info.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>'+
    (L.length?'<div class="mw">⚠ '+L.map(esc).join(' · ')+'</div>':'<div class="ok">سابقه‌ی پزشکی خاصی ثبت نشده.</div>')+
    '<button type="button" class="btn sm ghost" id="pEdit" style="margin-top:10px">ویرایش مشخصات و سابقه‌ی پزشکی</button>'}

document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#pEdit');if(!t)return;expandedPatientCardId=planForm.id||'new';renderPatientSummary()});
(function(){const ps=$('planSw'),sec=$('sections');if(ps&&sec&&matchMedia('(max-width:900px)').matches){sec.parentNode.insertBefore(ps,sec);ps.classList.add('inl')}})();
document.addEventListener('toggle',e=>{const d=e.target;if(!(d&&d.matches&&d.matches('details.more'))||!d.open)return;const m=d.querySelector('.menu');if(!m)return;m.style.insetInlineEnd='';m.style.insetInlineStart='';const r=m.getBoundingClientRect();if(r.right>innerWidth-8){m.style.insetInlineEnd='auto';m.style.insetInlineStart='0'}else if(r.left<8){m.style.insetInlineStart='auto';m.style.insetInlineEnd='0'}},true);
