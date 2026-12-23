/* medical history (filled at reception; default = No) */
const MEDICAL_QUESTIONS=[['cur','آیا در حال حاضر مبتلا به بیماری خاصی هستید؟'],['drug','آیا تحت درمان دارویی بوده یا هستید؟'],['dent','آیا در درمان‌های دندانپزشکی دچار مشکل شده‌اید؟'],['alg','آیا به دارو یا غذایی حساسیت داشته‌اید؟'],['hosp','آیا سابقه‌ی بستری در بیمارستان دارید؟']];
const YEARS_SINCE_OPTIONS=['کمتر از یک سال','بیشتر از یک سال'];
const DISEASE_OPTIONS=[['diab','دیابت',['قند ناشتا بالای ۱۸۰','قند ناشتا زیر ۱۸۰']],['bp','فشار خون'],['angio','سابقه جراحی آنژیوگرافی',YEARS_SINCE_OPTIONS],['ohs','عمل قلب باز',YEARS_SINCE_OPTIONS],['chemo','سابقه شیمی‌درمانی یا پرتودرمانی'],['cort','مصرف داروهای کورتون'],['resp','بیماری تنفسی'],['seiz','سابقه تشنج']];
/* items of the previous form (kept only so older records still show what was recorded) */
const MED_OLD=[['heart','بیماری قلبی'],['asthma','تنگی نفس (آسم)'],['infect','بیماری‌های عفونی'],['hep','زردی، یرقان، هپاتیت'],['thyroid','تیروئید'],['diab','بیماری قند (دیابت)'],['preg','بارداری'],['bp','فشار خون'],['addict','اعتیاد'],['blood','بیماری‌های خونی'],['gi','بیماری گوارشی'],['liver','بیماری کبدی'],['tb','سل'],['neuro','بیماری‌های عصبی (تشنج، صرع…)'],['aids','ایدز'],['joint','درد مفاصل'],['rheum','تب روماتیسمی']];
const blankMed=()=>({y:{},t:{},other:''});
function normalizeMedicalHistory(m){m=m||{};return {y:{...(m.y||{})},t:{...(m.t||{})},other:m.other||''}}
function listMedicalNotes(m){m=normalizeMedicalHistory(m);const L=[];MEDICAL_QUESTIONS.forEach(([k,l])=>{if(m.y[k])L.push(l.replace(/^آیا /,'').replace(/؟$/,'')+((m.t[k]||'').trim()?': '+m.t[k].trim():''))});
  const d=listPatientDiseases(m);if(d.length)L.push('مبتلا: '+d.join('، '));if(m.other.trim())L.push('توضیحات: '+m.other.trim());return L}
const listPatientDiseases=m=>DISEASE_OPTIONS.filter(([k])=>m.y[k]).map(([k,l,o])=>l+(o&&m.t[k]?' ('+m.t[k]+')':'')+(k==='diab'&&m.y.hba?' · قند سه ماهه (HbA1c)'+(m.t.hba?' '+m.t.hba:''):'')).concat(MED_OLD.filter(([k])=>m.y[k]&&!DISEASE_OPTIONS.some(x=>x[0]===k)).map(([,l])=>l));
function summarizeMedicalHistory(m){m=normalizeMedicalHistory(m);const a=listPatientDiseases(m);if(m.y.alg)a.push('حساسیت'+(m.t.alg?' ('+m.t.alg+')':''));MEDICAL_QUESTIONS.forEach(([k,l])=>{if(k!=='alg'&&m.y[k])a.push(l.replace(/^آیا /,'').replace(/؟$/,''))});if(m.other.trim())a.push(m.other.trim());return a.join('، ')}
function buildMedicalFormHtml(m){m=normalizeMedicalHistory(m);const yn=(k)=>`<span class="yn"><button type="button" data-mk="${k}" data-mv="0" aria-pressed="${!m.y[k]}">خیر</button><button type="button" data-mk="${k}" data-mv="1" aria-pressed="${!!m.y[k]}">بله</button></span>`;
  return `<h3>وضعیت عمومی بیمار</h3><div class="medq">`+MEDICAL_QUESTIONS.map(([k,l])=>`<div class="mrow"><span>${l}</span>${yn(k)}${m.y[k]?`<input data-mt="${k}" value="${esc(m.t[k]||'')}" placeholder="${k==='hosp'?'به چه علت؟':'توضیح'}">`:''}</div>`).join('')+'</div>'+
    `<h3>آیا به هیچ‌کدام از حالات و بیماری‌های زیر مبتلا بوده یا هستید؟</h3><div class="mgrid">`+DISEASE_OPTIONS.map(([k,l,o])=>`<div class="mrow"><span>${l}</span>${yn(k)}${o&&m.y[k]?`<span class="msub">${o.map(v=>`<button type="button" class="chip" data-ms="${k}" data-msv="${esc(v)}" aria-pressed="${m.t[k]===v}">${v}</button>`).join('')}</span>`:''}${k==='diab'&&m.y[k]?`<span class="msub hba"><button type="button" class="chip tick" data-mhb aria-pressed="${!!m.y.hba}">${m.y.hba?'☑':'☐'} قند سه ماهه (HbA1c)</button>${m.y.hba?['زیر ۷٫۵','بالای ۷٫۵'].map(v=>`<button type="button" class="chip" data-ms="hba" data-msv="${v}" aria-pressed="${m.t.hba===v}">${v}</button>`).join(''):''}</span>`:''}</div>`).join('')+`</div>`+
    (MED_OLD.some(([k])=>m.y[k]&&!DISEASE_OPTIONS.some(x=>x[0]===k))?`<p class="note">ثبت‌شده در فرم قبلی: ${MED_OLD.filter(([k])=>m.y[k]&&!DISEASE_OPTIONS.some(x=>x[0]===k)).map(([,l])=>l).join('، ')}</p>`:'')+
    `<label class="f full" style="margin-top:8px">توضیحات<textarea data-mo rows="2" placeholder="بیماری یا نکته‌ای که در لیست نیست">${esc(m.other)}</textarea></label>`}
let receptionMedicalHistory=blankMed();
const getMedicalHistoryOfForm=box=>box==='rc'?receptionMedicalHistory:(planForm.med=planForm.med||blankMed());
function renderMed(box){const el=$(box==='rc'?'rcMed':'fMed');if(el)el.innerHTML=buildMedicalFormHtml(getMedicalHistoryOfForm(box))}

renderMed('rc');
/* medical-history yes/no, details, other */
document.addEventListener('click',e=>{const b=e.target.closest('[data-mhb]');if(!b)return;const bx=b.closest('[data-medbox]');if(!bx)return;const box=bx.dataset.medbox,m=getMedicalHistoryOfForm(box);if(m.y.hba){delete m.y.hba;delete m.t.hba}else m.y.hba=1;if(box==='f')planFormDirty=true;renderMed(box)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-ms]');if(!b)return;const bx=b.closest('[data-medbox]');if(!bx)return;const box=bx.dataset.medbox,m=getMedicalHistoryOfForm(box),k=b.dataset.ms,v=b.dataset.msv;
  m.t[k]=m.t[k]===v?'':v;if(box==='f')planFormDirty=true;bx.querySelectorAll(`[data-ms="${k}"]`).forEach(c=>c.setAttribute('aria-pressed',m.t[k]===c.dataset.msv))});
document.addEventListener('click',e=>{const b=e.target.closest('[data-mk]');if(!b)return;const box=b.closest('[data-medbox]').dataset.medbox,m=getMedicalHistoryOfForm(box),k=b.dataset.mk;
  const on=b.dataset.mv==='1';if(!!m.y[k]===on)return;if(on)m.y[k]=1;else{delete m.y[k];delete m.t[k];if(k==='diab'){delete m.y.hba;delete m.t.hba}}if(box==='f')planFormDirty=true;renderMed(box);if(on&&box&&MEDICAL_QUESTIONS.some(q=>q[0]===k)){const i=document.querySelector(`#${box==='rc'?'rcMed':'fMed'} [data-mt="${k}"]`);if(i)i.focus()}});
document.addEventListener('input',e=>{const t=e.target,bx=t.closest&&t.closest('[data-medbox]');if(!bx)return;const m=getMedicalHistoryOfForm(bx.dataset.medbox);
  if(t.dataset.mt)m.t[t.dataset.mt]=t.value;else if(t.hasAttribute('data-mo'))m.other=t.value;else return;if(bx.dataset.medbox==='f')planFormDirty=true;e.stopPropagation()},true);
