/* ---------- card-to-card destination account, cheque kind (صیادی / دیجیتال / سنتی) and payee, consultant takes only the deposit,
   «مالی بیماران» tile (search a patient → his payments) ---------- */
const TRANSFER_ACCOUNTS=['K10','K700','K797','نگارین','ربی طب','مائده سادات','حسین علویکیا'];
const CHEQUE_PAYEES=['مجتبی سادات‌الحسینی','مریم بیرجندی','ربابه کاظمی','سید مجتبی علویکیا','مائده سادات','مبینا سادات','نگارین',['*','سایر']];
/* the kinds of a cheque and the one every new cheque starts at (owner, 2026-12-27): each cheque has its own kind, no sheet sets all of them at once */
const CHEQUE_TYPE_LABELS={sayad:'صیادی',digi:'دیجیتال',sonnati:'سنتی'},DEFAULT_CHEQUE_TYPE='sayad';
const chequeTypeOptionsHtml=v=>Object.keys(CHEQUE_TYPE_LABELS).map(k=>`<option value="${k}"${v===k?' selected':''}>${CHEQUE_TYPE_LABELS[k]}</option>`).join('');
const buildChoiceChipsHtml=(attr,L,sel)=>`<div class="chips">${L.map(x=>{const [v,l]=Array.isArray(x)?x:[x,x];return `<button type="button" class="chip" data-${attr}="${esc(v)}" aria-pressed="${sel===v}">${esc(l)}</button>`}).join('')}</div>`;
/* note: what reception writes about the transfer, so that the accountant can find it in the account (owner, 2026-12-29); its input is read by finance/transfer-check.js; id: the correction forms read it by its id (readCorrectionFields) */
function buildTransferAccountHtml(attr,show,sel,note,id){return `<div class="f fin1w" data-fin1w="${attr}"${show?'':' hidden'}><span>به کدام حساب کارت‌به‌کارت / واریز شد؟ *</span>${buildChoiceChipsHtml(attr,TRANSFER_ACCOUNTS,sel)}<label class="f xfnote">توضیحات کارت‌به‌کارت<input${id?` id="${id}"`:''} data-xfnote="${attr}" maxlength="200" autocomplete="off" placeholder="مثلاً شماره پیگیری، نام واریزکننده، ساعت" value="${esc(note||'')}"></label></div>`}
function buildChequePayeeHtml(pre,o){return `<div class="f fin1w"><span>در وجه *</span>${buildChoiceChipsHtml(pre+'pe',CHEQUE_PAYEES,o.payee)}</div>`}
/* a form of one cheque: its kind and payee */
function buildChequeTypeAndPayeeHtml(pre,o){return `<div class="f fin1w"><span>نوع چک *</span>${buildChoiceChipsHtml(pre+'ct',Object.entries(CHEQUE_TYPE_LABELS),o.ctype)}</div>${buildChequePayeeHtml(pre,o)}`}
/* the bank of a cheque: the list, or «سایر» with the name typed by hand (owner, 2026-12-27). The select always holds the final name (the typed one is the value of
   its «سایر» option), so a form reads and hears only the select. A stored name that is not in the list opens as typed; without a bank the first row asks for it */
function buildBankSelectHtml(attrs,bank){const own=!!bank&&(bank==='سایر'||!BANK_NAMES.includes(bank));
  return `<select class="bankpick" ${attrs}>${bank?'':'<option value="">— انتخاب کنید —</option>'}${BANK_NAMES.map(b=>b==='سایر'?`<option value="${own?esc(bank):''}" data-ownbank="1"${own?' selected':''}>سایر</option>`:`<option${b===bank?' selected':''}>${b}</option>`).join('')}</select><input class="bankown" maxlength="60" autocomplete="off" placeholder="نام بانک را بنویسید" aria-label="نام بانک" value="${own?esc(bank):''}"${own?'':' hidden'}>`}
const getRememberedBank=()=>{const b=chequePrintSettings.get('bank','');return b==='سایر'?'':b};
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.classList||!t.classList.contains('bankown'))return;const s=t.previousElementSibling,o=s&&s.querySelector('[data-ownbank]');if(!o)return;o.value=t.value.trim();s.dispatchEvent(new Event('change',{bubbles:true}))});
window.addEventListener('change',e=>{const s=e.target;if(!s||!s.classList||!s.classList.contains('bankpick'))return;const i=s.nextElementSibling,o=s.selectedOptions[0],own=!!(o&&o.dataset.ownbank);if(!i||i.hidden!==own)return;i.hidden=!own;if(own){o.value=i.value.trim();i.focus()}},true);
function pickChoiceChip(t,attr){t.closest('.chips').querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',b===t));return t.dataset[attr]}
const toggleTransferAccountBox=(attr,on)=>{const w=document.querySelector(`[data-fin1w="${attr}"]`);if(w)w.hidden=!on};
window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.pyacct!==undefined){paymentFormState.acct=pickChoiceChip(t,'pyacct');return}
  if(d.pyct!==undefined){paymentFormState.ctype=pickChoiceChip(t,'pyct');return}
  if(d.pype!==undefined){paymentFormState.payee=pickChoiceChip(t,'pype');return}
  if(d.pcacct!==undefined&&paymentSheet){paymentSheet.acct=pickChoiceChip(t,'pcacct');return}
  if(d.pcpe!==undefined&&paymentSheet){paymentSheet.payee=pickChoiceChip(t,'pcpe');return}
  if(d.pypos!==undefined)setTimeout(()=>toggleTransferAccountBox('pyacct',paymentFormState.pos==='xfer'),0);
  if(d.pcpos!==undefined)setTimeout(()=>toggleTransferAccountBox('pcacct',paymentSheet&&paymentSheet.via==='xfer'),0);
  /* «مالی بیماران»: a patient picked from the list opens on his payments */
  if(d.file!==undefined&&activeTile==='pay'&&['staff','consultant'].includes(currentRole)&&t.closest('#viewList')){e.preventDefault();e.stopImmediatePropagation();openFile(d.file,d.fname,'pay');return}},true);

/* the deposit / full collection need the account (card-to-card) and the payee of the cheques */
window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#pcSave');if(!t||!paymentSheet)return;const m=$('pcMsg'),bad=x=>{e.preventDefault();e.stopImmediatePropagation();m.className='msg err';m.textContent=x};
  const cash=paymentSheet.dep?parseNumber(($('pc_cash')||{}).value):paymentSheet.rcash;
  if(paymentSheet.dep&&!cash)return bad('مبلغ بیعانه را بنویسید.');
  if(cash>0&&!paymentSheet.via)return bad(paymentSheet.dep?'مشخص کنید بیعانه با کدام کارتخوان، اسکناس یا کارت‌به‌کارت دریافت شد.':'مشخص کنید مبلغ نقد با کدام کارتخوان، اسکناس یا کارت‌به‌کارت دریافت شد.');
  if(cash>0&&paymentSheet.via==='xfer'&&!paymentSheet.acct)return bad('حساب مقصد کارت‌به‌کارت را انتخاب کنید.');
  {const x=extraCashError(paymentSheet);if(x)return bad(x)}
  /* only cheque rows really left need a payee; all cash asks none */
  if(!paymentSheet.dep){let R=[];try{R=listSheetCheques()}catch(x){}if(R.length&&!paymentSheet.payee)return bad('«در وجه» چک‌ها را انتخاب کنید.')}},true);
