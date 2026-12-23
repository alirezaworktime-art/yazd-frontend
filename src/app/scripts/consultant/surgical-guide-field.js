/* ---------- q5: «سرجیکال گاید» at the end of the treatment-plan form (doctor / consultant): jaw (none / upper / lower / both) + optional teeth + note, kept in F.h.sgd.
   The consultant's guide box (pk1) is pre-filled with the doctor's jaw choice; reception sees it in the patient file and the surgeon on the surgery-day page. ---------- */
const PLAN_GUIDE_JAW_NAMES={U:'فک بالا',L:'فک پایین',B:'هر دو فک'};
function getSurgicalGuideData(){if(!planForm.h.sgd||typeof planForm.h.sgd!=='object')planForm.h.sgd={j:'',t:[],note:''};const g=planForm.h.sgd;if(!Array.isArray(g.t))g.t=[];return g}
function surgicalGuideText(h){const g=h&&h.sgd;if(!g||!PLAN_GUIDE_JAW_NAMES[g.j])return '';return PLAN_GUIDE_JAW_NAMES[g.j]+(g.t&&g.t.length?' · دندان‌ها: '+g.t.join('، '):'')+(g.note?' · '+g.note:'')}
function canEditSurgicalGuide(){return currentRole==='doctor'||currentRole==='consultant'}
function surgicalGuideCardHtml(){const g=getSurgicalGuideData(),ro=!canEditSurgicalGuide(),on=j=>g.j==='B'||g.j===j,chip=(v,l)=>`<button type="button" class="chip" data-q5j="${v}" aria-pressed="${(g.j||'')===v}"${ro?' disabled':''}>${l}</button>`;
  const row=j=>`<div class="q5row">${[7,6,5,4,3,2,1].map(n=>`<button type="button" class="q5t" data-q5t="${j}R${n}" aria-pressed="${g.t.includes(j+'R'+n)}"${ro||!on(j)?' disabled':''}>${n}</button>`).join('')}<span class="q5mid"></span>${[1,2,3,4,5,6,7].map(n=>`<button type="button" class="q5t" data-q5t="${j}L${n}" aria-pressed="${g.t.includes(j+'L'+n)}"${ro||!on(j)?' disabled':''}>${n}</button>`).join('')}</div>`;
  return `<section class="card" id="q5Card"><h2>سرجیکال گاید <span class="tag">برای روز جراحی</span></h2><p class="note">اگر برای جراحی گاید لازم است، فک را انتخاب کنید و در صورت نیاز دندان‌ها را مشخص کنید؛ مبلغ گاید را مشاور در «شرایط پرداخت» می‌نویسد.</p>
    <div class="chips">${chip('','ندارد')}${Object.keys(PLAN_GUIDE_JAW_NAMES).map(k=>chip(k,PLAN_GUIDE_JAW_NAMES[k])).join('')}</div>
    <div${PLAN_GUIDE_JAW_NAMES[g.j]?'':' hidden'}><div class="q5chart">${row('U')}${row('L')}<div class="q5sides"><span>راست بیمار</span><span>چپ بیمار</span></div></div>
    <label class="f" style="margin-top:8px">توضیح گاید (اختیاری)<input id="q5Note" maxlength="200" value="${esc(g.note||'')}" placeholder="مثلاً گاید دو فک با اسکن CBCT"${ro?' disabled':''}></label></div>
    <p class="note q5sum">${surgicalGuideText(planForm.h)?'<b class="q5kv">'+esc(surgicalGuideText(planForm.h))+'</b>':''}</p></section>`}
function mountSurgicalGuideCard(){try{if(!planForm||!planForm.h||(typeof surgeryDay!=='undefined'&&surgeryDay))return;const tc=$('totalsCard');if(!tc)return;const old=$('q5Card');if(old)old.outerHTML=surgicalGuideCardHtml();else tc.insertAdjacentHTML('beforebegin',surgicalGuideCardHtml())}catch(e){}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-q5j],[data-q5t]');if(!t||!planForm||!planForm.h||t.disabled)return;e.preventDefault();const g=getSurgicalGuideData();
  if(t.dataset.q5j!==undefined){g.j=PLAN_GUIDE_JAW_NAMES[t.dataset.q5j]?t.dataset.q5j:'';g.t=g.t.filter(k=>g.j==='B'||k[0]===g.j);if(!g.j){g.t=[];g.note=''}
    if(currentRole==='consultant'&&planForm.pay){planForm.pay.sgdj=g.j;if(g.j&&!(Number(toEnglishDigits(String(planForm.pay.sgda||''))))){const d=getTariffPrice('arc_sgd');if(d)planForm.pay.sgda=String(d)}if(!g.j)planForm.pay.sgda=''}}
  else{const k=t.dataset.q5t;const i=g.t.indexOf(k);if(i>=0)g.t.splice(i,1);else g.t.push(k)}
  markPlanChanged();mountSurgicalGuideCard();try{recalcPlanForm()}catch(x){}},true);
document.addEventListener('input',e=>{if(e.target&&e.target.id==='q5Note'&&planForm&&planForm.h){getSurgicalGuideData().note=e.target.value.slice(0,200);markPlanChanged();const s=document.querySelector('#q5Card .q5sum');if(s)s.innerHTML=surgicalGuideText(planForm.h)?'<b class="q5kv">'+esc(surgicalGuideText(planForm.h))+'</b>':''}});});
/* consultant: the doctor's jaw choice pre-fills the guide box in «شرایط پرداخت» (pk1) once */

/* patient file head + surgery-day meta */
function addSurgicalGuideRow(){const h=fromDoc(currentPatientFile.id,currentPatientFile.j.data||{}).h,t=surgicalGuideText(h),kv=document.querySelector('#pfBody .pf-head .kv');if(t&&kv&&!kv.querySelector('[data-q5]'))kv.insertAdjacentHTML('beforeend',`<span data-q5="1">سرجیکال گاید</span><span class="q5kv">${esc(t)}</span>`)}

function showGuideInSurgeryHeader(x){try{const h=((x&&x.data)||{}).h||{},t=surgicalGuideText(h),m=$('sgMeta');if(t&&m&&!/سرجیکال گاید/.test(m.textContent))m.textContent+=(m.textContent?' · ':'')+'سرجیکال گاید: '+t}catch(e){}}
