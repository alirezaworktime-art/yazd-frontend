/* ---------- money boxes: digits only ---------- */
/* money inputs take digits only (Persian digits and thousand separators are fine); the list has every box whose text is read as an amount by its digits:
   the joint payment rows, the correction of a payment, the credit transfer, the re-implant tariff, the cheque amounts of «تعیین تکلیف مالی»,
   the cash and the cheques of the surgery-difference form, and the amount of the surgical guide too */
const AMOUNT_INPUT_SELECTOR='#py_amount,#st_amt,#rf_amt,#fx4_rfa,#fx4_wv,#pc_cash,#p_cash,#p_chq1,#p_cs,#p_cp,#p_disc,#ic_total,#ic_pre,#a6Rem,#ae_amt,#cp_amt,#uxAskSh input[data-ak][inputmode="numeric"],#pcx_amount,#pmvAmt,[data-rjam],[data-rcmrp],[data-m12a],#m50Cash,[data-m50ca],#m45GdA';
const INVALID_AMOUNT_MESSAGE='فقط رقم بنویسید — بدون اعشار، منفی یا حرف (جداکننده‌ی هزارگان مجاز است).';
const isInvalidAmountText=v=>{const s=toEnglishDigits(String(v==null?'':v)).replace(/[\s,٬،'’‌٬]/g,'');return s!==''&&!/^\d+$/.test(s)};
const isInvalidAmountInput=i=>isInvalidAmountText(i.value)||i.dataset.fx7bad==='1';/* a formatter may already have taken the minus / dot out: the mark stays until the field is edited */
const markInvalidAmountInput=(el,bad,text)=>{el.dataset.fx7bad=bad?'1':'';el.classList.toggle('fx7bad',bad);if(bad)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');let m=el.parentNode&&el.parentNode.querySelector(':scope > .fx7am');if(bad&&!m){m=document.createElement('small');m.className='fx7am';m.setAttribute('role','alert');m.textContent=text||'فقط رقم — بدون اعشار، منفی یا حرف.';el.insertAdjacentElement('afterend',m)}else if(!bad&&m)m.remove()};
/* the percents that may have a decimal part («تخفیف کلی» in percent, the cash percent of option 3) are stored as digits and a dot (plan/plan-form-input-events.js);
   a text kept from an older page («۲/۵», read as 25) is refused at the final confirmation until it is typed again. The stored text is what is checked, the one
   the count reads and the server checks by the same pattern (plans/older-page-plan-entries.js), not the text of a box. Refused too: a percent the count takes for
   another one (above 100: «تخفیف کلی» takes 100, option 3 its default 70, as it does for 0), e.g. an amount left in the box when «تومان» is changed to «درصد» */
const DECIMAL_PERCENT_INPUT_SELECTOR='#p_gdv,#p_c3',INVALID_PERCENT_MESSAGE='درصد را دوباره بنویسید: عددی تا ۱۰۰، فقط رقم، اعشار با نقطه (مثل ۲.۵).';
const isInvalidPercentText=(v,k)=>{const s=toEnglishDigits(String(v==null?'':v)).trim(),n=parseFloat(s);return s!==''&&(!/^\d+(\.\d+)?\s*[%٪]?$/.test(s)||n>100||(k==='c3'&&n===0))};
const isDecimalPercentInUse=(k,p)=>k==='gdv'?p.gdm==='p':String(p.opt)==='3'&&getPaymentMode()!=='cash';
const findInvalidPercentKey=()=>{const p=planForm&&planForm.pay;return (p&&currentRole!=='doctor'/* the doctor's form has no payment terms */&&['gdv','c3'].find(k=>isDecimalPercentInUse(k,p)&&isInvalidPercentText(p[k],k)))||''};
document.addEventListener('input',e=>{const t=e.target;if(t&&t.matches&&t.matches(AMOUNT_INPUT_SELECTOR))markInvalidAmountInput(t,isInvalidAmountText(t.value));else if(t&&t.matches&&t.matches(DECIMAL_PERCENT_INPUT_SELECTOR))markInvalidAmountInput(t,false)},true);
window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button.btn');if(!t||t.classList.contains('ghost')||t.classList.contains('chip'))return;
  /* «نتیجه‌ی مشاوره» / «ثبت نهایی» is outside the card of the payment terms: its boxes in use are checked there (2.5% was read as 25%) */
  const cf=t.id==='confirmBtn',c=cf?$('payCard'):t.closest('.sheet,form,.card,[role=dialog]');if(!c)return;const bad=[...c.querySelectorAll(AMOUNT_INPUT_SELECTOR)].find(i=>!i.disabled&&(!cf||i.offsetParent||(i.id==='p_disc'&&c.offsetParent&&discOn(planForm))/* out of sight in instalments, but in use when the surgery part is all cash */)&&isInvalidAmountInput(i));
  const badPercent=cf&&!bad?findInvalidPercentKey():'';
  if(badPercent){e.preventDefault();e.stopImmediatePropagation();const i=$('p_'+badPercent);if(i){markInvalidAmountInput(i,true,INVALID_PERCENT_MESSAGE);try{i.focus({preventScroll:false})}catch(x){}}toast(INVALID_PERCENT_MESSAGE,true);return}
  if(!bad)return;
  e.preventDefault();e.stopImmediatePropagation();markInvalidAmountInput(bad,true);try{bad.focus({preventScroll:false})}catch(x){}const m=c.querySelector('#uxAskM');if(m){m.className='msg err';m.textContent=INVALID_AMOUNT_MESSAGE}else toast(bad.offsetParent?INVALID_AMOUNT_MESSAGE:'درصد تخفیف نقدی اعشاری یا نادرست است؛ «نقد کامل» را بزنید و آن را با رقم صحیح بنویسید.',true)},true);
