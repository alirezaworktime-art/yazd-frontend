/* ---------- q10: accounts «K70» → «K700», «پاد» → «K10»; cheque payees + مائده سادات، مبینا سادات، نگارین، «سایر» (typed name) ---------- */
const OTHER_PAYEE_VALUE='*';
function toggleOtherPayeeInput(t,attr,obj){const w=t.closest('.chips');if(!w)return;let inp=w.parentElement.querySelector('input.q10other');const on=t.dataset[attr]===OTHER_PAYEE_VALUE;
  if(on){if(!inp){w.insertAdjacentHTML('afterend','<input class="q10other" maxlength="60" placeholder="نام گیرنده‌ی چک را بنویسید" style="margin-top:6px">');inp=w.parentElement.querySelector('input.q10other');inp.addEventListener('input',()=>{obj.payee=inp.value.trim()||OTHER_PAYEE_VALUE})}inp.hidden=false;obj.payee=inp.value.trim()||OTHER_PAYEE_VALUE;setTimeout(()=>{try{inp.focus()}catch(e){}},30)}
  else if(inp)inp.hidden=true}
__onReady(()=>{window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.pype!==undefined){setTimeout(()=>toggleOtherPayeeInput(t,'pype',paymentFormState),0)}else if(d.pcpe!==undefined&&paymentSheet){setTimeout(()=>toggleOtherPayeeInput(t,'pcpe',paymentSheet),0)}},true);});
/* after a re-render (kind / mode chips) the typed payee is shown again with «سایر» pressed */
function restoreOtherPayeeInput(){[['pype',typeof paymentFormState!=='undefined'?paymentFormState:null],['pcpe',typeof paymentSheet!=='undefined'?paymentSheet:null]].forEach(([attr,obj])=>{if(!obj||!obj.payee)return;const ch=document.querySelector(`[data-${attr}="*"]`);if(!ch)return;const w=ch.closest('.chips');if(!w||w.parentElement.querySelector('input.q10other'))return;const listed=[...w.querySelectorAll('.chip')].some(b=>b.dataset[attr]===obj.payee);if(listed)return;
  w.querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',b===ch));w.insertAdjacentHTML('afterend',`<input class="q10other" maxlength="60" value="${esc(obj.payee===OTHER_PAYEE_VALUE?'':obj.payee)}" placeholder="نام گیرنده‌ی چک را بنویسید" style="margin-top:6px">`)})}
__onReady(()=>{document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('button'))setTimeout(restoreOtherPayeeInput,30)},true);
document.addEventListener('input',e=>{const i=e.target;if(!(i&&i.classList&&i.classList.contains('q10other')))return;const w=i.closest('.f,.fin1w')||i.parentElement;const ch=w&&w.querySelector('[data-pype],[data-pcpe]');if(!ch)return;const obj=ch.dataset.pype!==undefined?paymentFormState:paymentSheet;if(obj)obj.payee=i.value.trim()||OTHER_PAYEE_VALUE});});

/* 2 — selectedPaymentPayee is read by buildChequeSheetDocument (m8) */
function selectedPaymentPayee() { if (!paymentSheet || !paymentSheet.payee) return ''; if (paymentSheet.payee !== '*') return paymentSheet.payee; const i = document.querySelector('#pcSheet input.q10other'); return i ? i.value.trim() : '' }
