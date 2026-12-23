/* (2) consultant: the «ref» card = reception decides (brand + plan) */
const q7PL=()=>!!(F&&F.pay&&F.pay.plater&&F.alt&&F.alt.mode!=='none');
function setupConsultantReferenceBrand(){if(ROLE!=='consultant')return;const bt=$('brandTotals');if(!bt)return;const rf=bt.querySelector('[data-brand="ref"]'),bl=bt.querySelector('[data-pl10bl]');if(bl)bl.hidden=true;if(!rf)return;
  const on=!!(F&&F.pay&&F.pay.blater&&F.brand==='ref');rf.innerHTML=`<small>برند و طرح</small><b>ارجاع به پذیرش جهت نوبت‌دهی</b><small>${F&&F.alt&&F.alt.mode!=='none'?'پذیرش روز جراحی برند و طرح بیمار را ثبت می‌کند':'پذیرش روز جراحی برند بیمار را ثبت می‌کند'}</small>`;rf.setAttribute('aria-pressed',String(on))}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#brandTotals [data-brand]');if(!t||!F||!F.pay||ROLE!=='consultant')return;
  if(t.dataset.brand==='ref'){e.preventDefault();e.stopImmediatePropagation();F.brand='ref';F.pay.blater=1;F.pay.plater=(F.alt&&F.alt.mode!=='none')?1:0;touch();recalc();try{addPlanBrandButton()}catch(x){}setupConsultantReferenceBrand();return}
  F.pay.plater=0},true);});
/* plan-later skips the «which plan?» sheet at the final confirmation */
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#confirmBtn');if(!t||ROLE!=='consultant'||!q7PL()||t.dataset.picked)return;t.dataset.picked='1';setTimeout(()=>{try{delete t.dataset.picked}catch(x){}},0)},true);
/* the «which plan?» sheet also offers «پذیرش روز جراحی انتخاب می‌کند» (its button: in pkRender, finance/fin2.js) */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#q7Later');if(!t||!F||!F.pay)return;e.preventDefault();F.pay.plater=1;touch();$('pkSheet').hidden=true;const b=PK.btn;if(b){b.dataset.picked='1';b.click();delete b.dataset.picked}},true);});
