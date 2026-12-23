/* (2) consultant: the «ref» card = reception decides (brand + plan) */
const isPlanChoicePostponed=()=>!!(planForm&&planForm.pay&&planForm.pay.plater&&planForm.alt&&planForm.alt.mode!=='none');
function setupConsultantReferenceBrand(){if(currentRole!=='consultant')return;const bt=$('brandTotals');if(!bt)return;const rf=bt.querySelector('[data-brand="ref"]'),bl=bt.querySelector('[data-pl10bl]');if(bl)bl.hidden=true;if(!rf)return;
  const on=!!(planForm&&planForm.pay&&planForm.pay.blater&&planForm.brand==='ref');rf.innerHTML=`<small>برند و طرح</small><b>ارجاع به پذیرش جهت نوبت‌دهی</b><small>${planForm&&planForm.alt&&planForm.alt.mode!=='none'?'پذیرش روز جراحی برند و طرح بیمار را ثبت می‌کند':'پذیرش روز جراحی برند بیمار را ثبت می‌کند'}</small>`;rf.setAttribute('aria-pressed',String(on))}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#brandTotals [data-brand]');if(!t||!planForm||!planForm.pay||currentRole!=='consultant')return;
  if(t.dataset.brand==='ref'){e.preventDefault();e.stopImmediatePropagation();planForm.brand='ref';planForm.pay.blater=1;planForm.pay.plater=(planForm.alt&&planForm.alt.mode!=='none')?1:0;markPlanChanged();recalcPlanForm();try{addPlanBrandButton()}catch(x){}setupConsultantReferenceBrand();return}
  planForm.pay.plater=0},true);});
/* plan-later skips the «which plan?» sheet at the final confirmation */
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#confirmBtn');if(!t||currentRole!=='consultant'||!isPlanChoicePostponed()||t.dataset.picked)return;t.dataset.picked='1';setTimeout(()=>{try{delete t.dataset.picked}catch(x){}},0)},true);
/* the «which plan?» sheet also offers «پذیرش روز جراحی انتخاب می‌کند» (its button: in renderPlanPicker, finance/fin2.js) */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#q7Later');if(!t||!planForm||!planForm.pay)return;e.preventDefault();planForm.pay.plater=1;markPlanChanged();$('pkSheet').hidden=true;const b=confirmFlowState.btn;if(b){b.dataset.picked='1';b.click();delete b.dataset.picked}},true);});
