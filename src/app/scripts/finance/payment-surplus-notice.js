/* owner, 2026-12-24: money above the cost of the file never raises the cost (the clinic's amount for the work done or agreed); the rest is the patient's credit, and the two payment forms say so while the amount is typed */
const calcPaymentSurplus=(amount,bal)=>bal&&bal.rest!==undefined?Math.max(0,Math.round((Number(amount)||0)-Math.max(0,Number(bal.rest)||0))):0;
const buildSurplusNoticeHtml=x=>x?`<div class="banner info"><b>${formatNumber(x)}</b> تومان بیشتر از هزینه‌ی این پرونده است. هزینه عوض نمی‌شود؛ این مبلغ بستانکاری بیمار می‌شود.</div>`:'';
/* the sheet «تعیین تکلیف مالی»: the cash and the cheques of the sheet together */
function calcSheetSurplus(){if(!paymentSheet)return 0;const j=patientBalanceState.id===paymentSheet.id&&patientBalanceState.j?patientBalanceState.j:paymentSheet._j,c=$('pc_cash');let q=0;if(!paymentSheet.dep)try{q=listSheetCheques().reduce((a,x)=>a+(Number(x.amount)||0),0)}catch(e){}
  return calcPaymentSurplus((c?parseNumber(c.value):0)+q,(j||{}).bal)}
function showSheetSurplus(){const c=$('pc_cash'),f=c&&c.closest('.fields');if(!f||!paymentSheet)return;let b=$('pcOver');if(!b){b=document.createElement('div');b.id='pcOver';b.style.gridColumn='1/-1';b.setAttribute('aria-live','polite');f.append(b)}const h=buildSurplusNoticeHtml(calcSheetSurplus());if(b.innerHTML!==h)b.innerHTML=h}
/* the payment form of the patient file */
function showPaymentFormSurplus(){const m=$('pyMsg'),i=$('py_amount');if(!m||!i||!currentPatientFile)return;let b=$('pyOver');if(!b){b=document.createElement('div');b.id='pyOver';b.setAttribute('aria-live','polite');m.before(b)}b.innerHTML=buildSurplusNoticeHtml(calcPaymentSurplus(parseNumber(i.value),(currentPatientFile.j||{}).bal))}
__onReady(()=>{const later=f=>setTimeout(()=>{try{f()}catch(e){console.error('surplus notice',e)}},0);
  document.addEventListener('input',e=>{const t=e.target;if(!t)return;if(t.id==='pc_cash'||(t.dataset&&t.dataset.m12a!==undefined))later(showSheetSurplus);else if(t.id==='py_amount')later(showPaymentFormSurplus)});});
