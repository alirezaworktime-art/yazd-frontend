function pyRead(){const g=id=>($(id)||{}).value;['amount','note','due','no','bank','repl'].forEach(k=>{const v=g('py_'+k);if(v!==undefined)PYF[k]=v})}
function pyDueHint(){const v=$('py_due').value.trim(),iso=parseJ(v),h=$('py_dueH');if(!h)return;h.className='dhint'+(v&&!iso?' bad':'');h.textContent=v?(iso?dayHint(iso):'تاریخ را به شکل ۱۴۰۵/۰۹/۱۵ بنویسید.'):''}
/* pyAdd: base + fix7d M7 (the payments tab checks the amount itself too; the form may be redrawn between typing and the click) */
async function pyAdd(t){const i=$('py_amount');if(i&&fx7IsBad(i)){fx7Mark(i,true);const m=$('pyMsg');if(m){m.className='msg err';m.textContent=FX7_AMT_MSG}return}
  pyRead();const m=$('pyMsg'),amount=num(PYF.amount);if(!amount){m.className='msg err';m.textContent='مبلغ را وارد کنید.';return}
  const due=PYF.kind==='chq'?parseJ(PYF.due||''):'';if(PYF.kind==='chq'&&!due){m.className='msg err';m.textContent='تاریخ سررسید چک را درست وارد کنید.';return}
  if(PYF.kind==='card'&&!PYF.pos){m.className='msg err';m.textContent='کارتخوان (یا کارت‌به‌کارت) را انتخاب کنید.';return}if(PYF.kind==='card'&&PYF.pos==='xfer'&&!PYF.acct){m.className='msg err';m.textContent='حساب مقصد کارت‌به‌کارت را انتخاب کنید.';return}if(PYF.kind==='chq'&&(!PYF.ctype||!PYF.payee)){m.className='msg err';m.textContent='نوع چک (صیادی / دیجیتال) و «در وجه» را انتخاب کنید.';return}
  t.disabled=true;if(!t.dataset.sid)t.dataset.sid=uuid();
  try{await api('payAdd',{id:PF.id,pay:{kind:PYF.kind,part:PYF.part,amount,due,no:PYF.no||'',bank:PYF.bank||'',note:((PYF.kind==='chq'&&(PYF.repl||'').trim())?'جایگزین چک شماره‌ی '+faD((PYF.repl||'').trim())+(PYF.note?' — ':''):'')+(PYF.note||''),pos:PYF.kind==='card'?posId(PYF.pos):'',acct:PYF.kind==='card'&&PYF.pos==='xfer'?PYF.acct||'':'',ctype:PYF.kind==='chq'?PYF.ctype||'':'',payee:PYF.kind==='chq'?PYF.payee||'':''},sendId:t.dataset.sid});delete t.dataset.sid;
    toast(`${PAY_K[PYF.kind]} ${fa(amount)} تومان ثبت شد.`);PYF={kind:PYF.kind,part:PYF.part,bank:PYF.kind==='chq'?PYF.bank:'',ctype:PYF.kind==='chq'?PYF.ctype:'',payee:PYF.kind==='chq'?PYF.payee:''};refreshFile();pollQ(true)}
  catch(e){m.className='msg err';m.textContent=e.message;t.disabled=false}}

/* ---- «مالی بیماران» / payments tab: payment date (an earlier date is an earlier payment, not today's cash box) ---- */
/* (pfPays: the payment date field — merged into finance/patient-file-extra-tabs.js) */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#pyAdd');if(!t)return;const i=$('py_day');A6PD='';if(!i)return;const v=i.value.trim(),d=v?parseJ(v):tDay(),m=$('pyMsg');
  if(!d||d>tDay()){e.preventDefault();e.stopImmediatePropagation();if(m){m.className='msg err';m.textContent=!d?'تاریخ پرداخت درست نیست.':'تاریخ پرداخت نمی‌تواند بعد از امروز باشد.'}return}if(d<tDay()){A6PD=d;setTimeout(()=>{A6PD=''},0)}},true);
document.addEventListener('input',e=>{if(e.target&&e.target.id==='py_day')A6PDV=e.target.value.trim()});
function addPaperFilePaymentDay(action,payload){if(action==='payAdd'&&A6PD&&payload&&payload.pay&&typeof payload.pay==='object'){payload.pay.day=A6PD;A6PD='';A6PDV=''}}
