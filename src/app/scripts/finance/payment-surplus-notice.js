/* owner, 2026-12-24: money above the cost of the file never raises the cost (the clinic's amount for the work done or agreed); the rest is the patient's credit, and the two payment forms say so while the amount is typed */
const calcPaymentSurplus=(amount,bal)=>bal&&bal.rest!==undefined?Math.max(0,Math.round((Number(amount)||0)-Math.max(0,Number(bal.rest)||0))):0;
/* w: the part of it that stands on cheques not cashed yet (bal.creditW of the server) */
const waitingCreditText=(usable,w)=>`${usable>0?formatNumber(w)+' تومان آن ':''}بعد از وصول چک‌ها قابل استرداد یا انتقال است`;
const buildSurplusNoticeHtml=(x,w)=>x?`<div class="banner info"><b>${formatNumber(x)}</b> تومان بیشتر از هزینه‌ی این پرونده است. هزینه عوض نمی‌شود؛ این مبلغ بستانکاری بیمار می‌شود${w>0?' و '+waitingCreditText(x-w,w):''}.</div>`:'';
/* received: the money typed now without cheques */
const calcWaitingSurplus=(x,received,bal)=>x&&bal?Math.max(0,Math.min(x,x-Math.max(0,Math.round((Number(received)||0)+(Number(bal.paid)||0)-(Number(bal.total)||0)-(Number(bal.credit)||0))))):0;
/* the sheet «تعیین تکلیف مالی»: the cash and the cheques of the sheet together */
const getSheetBalance=()=>((patientBalanceState.id===paymentSheet.id&&patientBalanceState.j?patientBalanceState.j:paymentSheet._j)||{}).bal;
function calcSheetSurplus(){if(!paymentSheet)return 0;const c=$('pc_cash');let q=0;if(!paymentSheet.dep)try{q=listSheetCheques().reduce((a,x)=>a+(Number(x.amount)||0),0)}catch(e){}
  return calcPaymentSurplus((c?parseNumber(c.value):0)+extraCashTotal(paymentSheet)+q+sheetProsthesisAdvance(),getSheetBalance())}
function showSheetSurplus(){const c=$('pc_cash'),f=c&&c.closest('.fields');if(!f||!paymentSheet)return;let b=$('pcOver');if(!b){b=document.createElement('div');b.id='pcOver';b.style.gridColumn='1/-1';b.setAttribute('aria-live','polite');f.append(b)}const x=calcSheetSurplus(),h=buildSurplusNoticeHtml(x,calcWaitingSurplus(x,(c?parseNumber(c.value):0)+extraCashTotal(paymentSheet)+sheetProsthesisAdvance(),getSheetBalance()));renderChequeAmountsSum();if(b.innerHTML!==h)b.innerHTML=h}
/* before the impression the two parts are two accounts: money above the part it is typed for is said at once, also while the whole file still owes */
function buildPartSurplusHtml(v,bal,part){const x=(bal||{}).split;if(!x||!(x.P>0)||x.due||!(v>0))return '';const p=part==='p',more=Math.round(Math.min(v,Math.max(0,Number(bal.rest)||0))-Math.max(0,p?x.pRest:x.sRest));if(!(more>0))return '';
  return `<div class="banner info"><b>${formatNumber(more)}</b> تومان بیشتر از مانده‌ی پارت ${p?'پروتز است و به حساب پارت جراحی می‌رود':'جراحی است و به حساب پروتز می‌رود؛ اگر بیمار برای پروتز می‌پردازد، آن را جدا در «علی‌الحساب پارت پروتز» ثبت کنید'}.</div>`}
/* the payment form of the patient file */
function showPaymentFormSurplus(){const m=$('pyMsg'),i=$('py_amount');if(!m||!i||!currentPatientFile)return;let b=$('pyOver');if(!b){b=document.createElement('div');b.id='pyOver';b.setAttribute('aria-live','polite');m.before(b)}const v=parseNumber(i.value),bal=(currentPatientFile.j||{}).bal,x=calcPaymentSurplus(v,bal);b.innerHTML=buildPartSurplusHtml(v,bal,paymentFormState.part)+buildSurplusNoticeHtml(x,calcWaitingSurplus(x,paymentFormState.kind==='chq'?0:v,bal))}
__onReady(()=>{const later=f=>setTimeout(()=>{try{f()}catch(e){console.error('surplus notice',e)}},0);
  document.addEventListener('input',e=>{const t=e.target;if(!t)return;if(t.id==='pc_cash'||(t.dataset&&t.dataset.m12a!==undefined))later(showSheetSurplus);else if(t.id==='py_amount')later(showPaymentFormSurplus)});});
