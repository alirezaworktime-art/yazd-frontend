/* ---------- fin1: card-to-card destination account, cheque kind (صیادی / دیجیتال) and payee, consultant takes only the deposit,
   «مالی بیماران» tile (search a patient → his payments) ---------- */
const TRANSFER_ACCOUNTS=['K10','K700','K797','نگارین','ربی طب','مائده سادات','حسین علویکیا']; /* q10 */
const CHEQUE_PAYEES=['مجتبی سادات‌الحسینی','مریم بیرجندی','ربابه کاظمی','سید مجتبی علویکیا','مائده سادات','مبینا سادات','نگارین',['*','سایر']];
const CHEQUE_TYPE_OPTIONS=[['sayad','صیادی'],['digi','دیجیتال']];
const buildChoiceChipsHtml=(attr,L,sel)=>`<div class="chips">${L.map(x=>{const [v,l]=Array.isArray(x)?x:[x,x];return `<button type="button" class="chip" data-${attr}="${esc(v)}" aria-pressed="${sel===v}">${esc(l)}</button>`}).join('')}</div>`;
function buildTransferAccountHtml(attr,show,sel){return `<div class="f fin1w" data-fin1w="${attr}"${show?'':' hidden'}><span>به کدام حساب کارت‌به‌کارت / واریز شد؟ *</span>${buildChoiceChipsHtml(attr,TRANSFER_ACCOUNTS,sel)}</div>`}
function buildChequeTypeAndPayeeHtml(pre,o){return `<div class="f fin1w"><span>نوع چک *</span>${buildChoiceChipsHtml(pre+'ct',CHEQUE_TYPE_OPTIONS,o.ctype)}</div><div class="f fin1w"><span>در وجه *</span>${buildChoiceChipsHtml(pre+'pe',CHEQUE_PAYEES,o.payee)}</div>`}
function pickChoiceChip(t,attr){t.closest('.chips').querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',b===t));return t.dataset[attr]}
const toggleTransferAccountBox=(attr,on)=>{const w=document.querySelector(`[data-fin1w="${attr}"]`);if(w)w.hidden=!on};
window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.pyacct!==undefined){paymentFormState.acct=pickChoiceChip(t,'pyacct');return}
  if(d.pyct!==undefined){paymentFormState.ctype=pickChoiceChip(t,'pyct');return}
  if(d.pype!==undefined){paymentFormState.payee=pickChoiceChip(t,'pype');return}
  if(d.pcacct!==undefined&&paymentSheet){paymentSheet.acct=pickChoiceChip(t,'pcacct');return}
  if(d.pcct!==undefined&&paymentSheet){paymentSheet.ctype=pickChoiceChip(t,'pcct');return}
  if(d.pcpe!==undefined&&paymentSheet){paymentSheet.payee=pickChoiceChip(t,'pcpe');return}
  if(d.pypos!==undefined)setTimeout(()=>toggleTransferAccountBox('pyacct',paymentFormState.pos==='xfer'),0);
  if(d.pcpos!==undefined)setTimeout(()=>toggleTransferAccountBox('pcacct',paymentSheet&&paymentSheet.via==='xfer'),0);
  /* «مالی بیماران»: a patient picked from the list opens on his payments */
  if(d.file!==undefined&&activeTile==='pay'&&['staff','consultant'].includes(currentRole)&&t.closest('#viewList')){e.preventDefault();e.stopImmediatePropagation();openFile(d.file,d.fname,'pay');return}},true);
/* consultant: the collection sheet after confirmation takes only the deposit (reception collects the rest) */

/* the deposit / full collection need the account (card-to-card) and the cheque kind and payee */
window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#pcSave');if(!t||!paymentSheet)return;const m=$('pcMsg'),bad=x=>{e.preventDefault();e.stopImmediatePropagation();m.className='msg err';m.textContent=x};
  const cash=paymentSheet.dep?parseNumber(($('pc_cash')||{}).value):paymentSheet.rcash;
  if(paymentSheet.dep&&!cash)return bad('مبلغ بیعانه را بنویسید.');
  if(cash>0&&!paymentSheet.via)return bad(paymentSheet.dep?'مشخص کنید بیعانه با کدام کارتخوان، اسکناس یا کارت‌به‌کارت دریافت شد.':'مشخص کنید مبلغ نقد با کدام کارتخوان، اسکناس یا کارت‌به‌کارت دریافت شد.');
  if(cash>0&&paymentSheet.via==='xfer'&&!paymentSheet.acct)return bad('حساب مقصد کارت‌به‌کارت را انتخاب کنید.');
  /* rcm1: only cheque rows really left need a kind (per cheque) and a payee; all cash asks neither */
  if(!paymentSheet.dep){let R=[];try{R=listSheetCheques()}catch(x){}if(R.length){const k=R.findIndex((x,i)=>!((paymentSheet.cts&&paymentSheet.cts[i])||paymentSheet.ctype));if(k>=0)return bad('نوع چک '+formatNumber(k+1)+' (صیادی / دیجیتال) را انتخاب کنید.');if(!paymentSheet.payee)return bad('«در وجه» چک‌ها را انتخاب کنید.')}}},true);
