/* ---------- fix7d: money (rv4 M3 settle card-to-card, M6 blank cheque count, M7 amount input, W2 refund warning) ---------- */
/* (buildPaymentTermsText gets fillBlankChequeCounts — merged into prosthesis/calc.js) */
/* (calcCashAndCheques gets fillBlankChequeCounts too — merged into fin2.js) */
/* M7: money inputs take digits only (Persian digits and thousand separators are fine) */
const AMOUNT_INPUT_SELECTOR='#py_amount,#st_amt,#rf_amt,#fx4_rfa,#fx4_wv,#pc_cash,#p_cash,#p_chq1,#p_cs,#p_cp,#p_disc,#ic_total,#ic_pre,#a6Rem,#ae_amt,#cp_amt,#uxAskSh input[data-ak][inputmode="numeric"]';
const INVALID_AMOUNT_MESSAGE='فقط رقم بنویسید — بدون اعشار، منفی یا حرف (جداکننده‌ی هزارگان مجاز است).';
const isInvalidAmountText=v=>{const s=toEnglishDigits(String(v==null?'':v)).replace(/[\s,٬،'’‌٬]/g,'');return s!==''&&!/^\d+$/.test(s)};
const isInvalidAmountInput=i=>isInvalidAmountText(i.value)||i.dataset.fx7bad==='1';/* an existing formatter may already have removed the minus / dot: the mark stays until the field is edited */
const markInvalidAmountInput=(el,bad)=>{el.dataset.fx7bad=bad?'1':'';el.classList.toggle('fx7bad',bad);if(bad)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');let m=el.parentNode&&el.parentNode.querySelector(':scope > .fx7am');if(bad&&!m){m=document.createElement('small');m.className='fx7am';m.setAttribute('role','alert');m.textContent='فقط رقم — بدون اعشار، منفی یا حرف.';el.insertAdjacentElement('afterend',m)}else if(!bad&&m)m.remove()};
document.addEventListener('input',e=>{const t=e.target;if(t&&t.matches&&t.matches(AMOUNT_INPUT_SELECTOR))markInvalidAmountInput(t,isInvalidAmountText(t.value))},true);
window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button.btn');if(!t||t.classList.contains('ghost')||t.classList.contains('chip'))return;
  /* «نتیجه‌ی مشاوره» / «ثبت نهایی» is outside the card of the payment terms: its boxes in use are checked there (2.5% was read as 25%) */
  const cf=t.id==='confirmBtn',c=cf?$('payCard'):t.closest('.sheet,form,.card,[role=dialog]');if(!c)return;const bad=[...c.querySelectorAll(AMOUNT_INPUT_SELECTOR)].find(i=>!i.disabled&&(!cf||i.offsetParent||(i.id==='p_disc'&&c.offsetParent&&discOn(planForm))/* out of sight in instalments, but in use when the surgery part is all cash */)&&isInvalidAmountInput(i));if(!bad)return;
  e.preventDefault();e.stopImmediatePropagation();markInvalidAmountInput(bad,true);try{bad.focus({preventScroll:false})}catch(x){}const m=c.querySelector('#uxAskM');if(m){m.className='msg err';m.textContent=INVALID_AMOUNT_MESSAGE}else toast(bad.offsetParent?INVALID_AMOUNT_MESSAGE:'درصد تخفیف نقدی اعشاری یا نادرست است؛ «نقد کامل» را بزنید و آن را با رقم صحیح بنویسید.',true)},true);

/* M7: the payments-tab amount check now lives in addPayment itself (appointments/events.js) */
