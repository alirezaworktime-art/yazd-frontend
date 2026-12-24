/* ---------- events ---------- */
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.id==='tabFin'){if(planFormDirty&&!$('viewForm').hidden){alertMsg('اول فرم را ذخیره کنید.');return}showView('fin');return}
  if(t.dataset.fsec){financeState.sec=t.dataset.fsec;renderFinancePanel();return}
  if(t.dataset.perk){const [id,k]=t.dataset.perk.split(':');financeState.per[id]=getFinancePeriodRange(k);renderFinancePanel();return}
  if(t.dataset.pergo){readFinancePeriod(t.dataset.pergo);renderFinancePanel();return}
  if(t.dataset.frc){const [pid,st]=t.dataset.frc.split(':');t.disabled=true;try{await api('paySet',{pid,st});await api('finSync');showFinanceMessage(st==='ok'?'چک وصول شد و به بانک رفت.':st==='bounce'?'چک برگشتی ثبت شد؛ مبلغ دوباره بدهی بیمار شد.':'به انتظار برگشت.');renderFinancePanel()}catch(err){showFinanceMessage(err.message,1);t.disabled=false}return}
  if(t.dataset.mvgo==='rcv'){const day=parseJalaliDate($('mv_day').value.trim());t.disabled=true;try{await api('finMove',{sendId:uuid(),m:{t:'rcv',day,amount:readMoneyInput('mv_amt'),from:$('mv_from').value,acc:$('mv_acc').value,desc:$('mv_desc').value}});showFinanceMessage('دریافت ثبت شد.');renderFinancePanel()}catch(err){showFinanceMessage(err.message,1)}finally{t.disabled=false}return}
  if(t.dataset.pyt){financeState.pay.t=t.dataset.pyt;const c=t.closest('section');c.innerHTML='<h3>پرداخت</h3>'+buildOutgoingPaymentFormHtml();toggleOutgoingChequeFields();return}
  if(t.id==='pyGo'){saveOutgoingPayment(t);return}
  if(t.id==='byGo'){const day=parseJalaliDate($('by_day').value.trim());t.disabled=true;try{await api('finMove',{sendId:uuid(),m:{t:'buy',day,pname:$('by_v').value.trim(),acc:$('by_acc').value,amount:readMoneyInput('by_amt'),vat:readMoneyInput('by_vat'),desc:$('by_desc').value.trim()?'خرید از '+$('by_v').value.trim()+' — '+$('by_desc').value.trim():''}});showFinanceMessage('خرید ثبت شد.');renderFinancePanel()}catch(err){showFinanceMessage(err.message,1)}finally{t.disabled=false}return}
  if(t.dataset.fco){const [id,op]=t.dataset.fco.split(':');let day='';if(op==='paid'){const d=await promptDialog('تاریخ پاس شدن (خالی = تاریخ سررسید)','','date','ثبت پاس شدن','پاس شدن چک');if(d===null)return;day=d?parseJalaliDate(d):''}else if(!await confirmDialog(op==='void'?'این چک باطل شود؟':op==='bounce'?'برگشت چک ثبت شود؟':'پاس شدن برگردانده شود؟',op==='void'?'ابطال چک':op==='bounce'?'ثبت برگشت چک':'برگرداندن پاس شدن',true))return;
    try{await api('finChqo',{op,id,day});showFinanceMessage('انجام شد.');renderFinancePanel()}catch(err){showFinanceMessage(err.message,1)}return}
  if(t.id==='xfGo'){t.disabled=true;try{await api('finMove',{sendId:uuid(),m:{t:'xfer',day:parseJalaliDate($('xf_day').value.trim()),from:$('xf_from').value,to:$('xf_to').value,amount:readMoneyInput('xf_amt'),fee:readMoneyInput('xf_fee'),desc:$('xf_desc').value.trim()}});showFinanceMessage('انتقال ثبت شد.');renderFinancePanel()}catch(err){showFinanceMessage(err.message,1)}finally{t.disabled=false}return}
  if(t.dataset.fdp){financeState.docp=t.dataset.fdp;renderFinancePanel();return}
  if(t.dataset.fdpay){financeState.sec='pay';financeState.pay.t='doctor';await renderFinancePanel();if($('py_party'))$('py_party').value='d:'+t.dataset.fdpay;return}
  if(t.id==='prGo'){financeState.pm=[Number(toEnglishDigits($('pr_y').value))||getCurrentJalaliYearMonth()[0],Number($('pr_m').value)];renderFinancePanel();return}
  if(t.dataset.prslip!==undefined){const x=financeState.prows[+t.dataset.prslip],[y,m]=financeState.pm||getCurrentJalaliYearMonth();printHTML(buildPayslipPrintHtml(x,getJalaliMonthRange(y,m).l));return}
  if(t.dataset.prsave!==undefined){const [y,m]=financeState.pm||getCurrentJalaliYearMonth(),r=getJalaliMonthRange(y,m),post=t.dataset.prsave==='1';if(post&&!await confirmDialog('سند حقوق '+r.l+' ثبت شود؟ بعد از ثبت، فقط با ابطال سند قابل تغییر است.','ثبت سند حقوق',false))return;
    t.disabled=true;try{await api('finPayrollSave',{month:r.k,day:parseJalaliDate($('pr_day').value.trim()),post,rows:financeState.prows});showFinanceMessage(post?'سند حقوق ثبت شد.':'محاسبه و ذخیره شد.');renderFinancePanel()}catch(err){showFinanceMessage(err.message,1)}finally{t.disabled=false}return}
  if(t.id==='vfAdd'){readVoucherForm();financeState.vl.push({acc:'',dr:0,cr:0});t.closest('section').innerHTML='<h3>سند دستی</h3>'+buildManualVoucherFormHtml();return}
  if(t.dataset.vld!==undefined){readVoucherForm();financeState.vl.splice(+t.dataset.vld,1);t.closest('section').innerHTML='<h3>سند دستی</h3>'+buildManualVoucherFormHtml();return}
  if(t.id==='vfGo'){readVoucherForm();const day=parseJalaliDate(financeState.vday);t.disabled=true;try{await api('finMove',{sendId:uuid(),m:{t:'voucher',day,desc:financeState.vdesc,open:financeState.vopen,lines:financeState.vl.map(l=>({acc:l.acc,dr:l.dr,cr:l.cr,pname:l.pname,party:l.pname?'o:'+normalizePersonName(l.pname):''}))}});financeState.vl=null;financeState.vdesc='';showFinanceMessage('سند ثبت شد.');renderFinancePanel()}catch(err){showFinanceMessage(err.message,1)}finally{t.disabled=false}return}
  if(t.dataset.fjv){const n=await promptDialog('علت ابطال سند','','text','ابطال سند','ابطال سند');if(!n)return;try{await api('finDocVoid',{did:t.dataset.fjv,note:n});showFinanceMessage('سند باطل شد.');renderFinancePanel()}catch(err){showFinanceMessage(err.message,1)}return}
  if(t.dataset.fla){financeState.led={acc:t.dataset.fla,party:''};await renderFinancePanel();$('fl_acc')&&$('fl_acc').scrollIntoView({behavior:'smooth'});return}
  if(t.dataset.flp!==undefined){financeState.led={acc:financeState.pacc||'1106',party:t.dataset.flp,pn:t.dataset.flpn};await renderFinancePanel();$('fl_acc')&&$('fl_acc').scrollIntoView({behavior:'smooth'});return}
  if(t.id==='flNoP'){financeState.led.party='';renderFinancePanel();return}
  if(t.id==='bdGo'){financeState.by=Number(toEnglishDigits($('bd_y').value))||getCurrentJalaliYearMonth()[0];financeState.bm=Number($('bd_m').value);renderFinancePanel();return}
  if(t.dataset.bdsave){const y=financeState.by||getCurrentJalaliYearMonth()[0],m=financeState.bm||getCurrentJalaliYearMonth()[1],months=t.dataset.bdsave==='12'?[...Array(12)].map((_,i)=>getJalaliMonthRange(y,i+1).k):[getJalaliMonthRange(y,m).k],rows=[];document.querySelectorAll('[data-bd]').forEach(i=>months.forEach(k=>rows.push({month:k,acc:i.dataset.bd,amount:parseMoneyText(i.value)})));
    try{await api('finBudget',{op:'save',rows});showFinanceMessage('بودجه ذخیره شد.');renderFinancePanel()}catch(err){showFinanceMessage(err.message,1)}return}
  if(t.dataset.fst){financeState.stab=t.dataset.fst;renderFinancePanel();return}
  if(t.dataset.fse!==undefined){const [k,id]=t.dataset.fse.split(':');openFinanceSettingEditor(k,id);return}
  if(t.dataset.sesave){const [k,id]=t.dataset.sesave.split(':');saveFinanceSetting(k,id);return}
  if(t.id==='seClose'){$('fsSheet').hidden=true;return}
  if(t.id==='feeSave'){const rows=[...document.querySelectorAll('[data-fee]')].map(i=>{const [svc,payee]=i.dataset.fee.split('|');return {svc,payee,amount:parseMoneyText(i.value)}});t.disabled=true;try{await api('finCatSave',{t:'fees',x:{rows}});showFinanceMessage('تعرفه‌ی سهم پزشکان ذخیره شد.');await loadFinanceCatalog(true)}catch(err){showFinanceMessage(err.message,1)}finally{t.disabled=false}return}
  if(t.id==='costSave'){const rows=[...document.querySelectorAll('[data-cost]')].map(i=>({k:i.dataset.cost,cost:parseMoneyText(i.value)}));try{await api('finCatSave',{t:'cost',x:{rows}});showFinanceMessage('ذخیره شد.')}catch(err){showFinanceMessage(err.message,1)}return}
  if(t.id==='gsSave'){const x={};['vatRate','insEmp','insEr','taxRate','stdHours','otRate'].forEach(k=>x[k]=normalizeDecimalText($('gs_'+k).value));['taxFree','labUnit'].forEach(k=>x[k]=readMoneyInput('gs_'+k));['posAcc','bankAcc','cashAcc'].forEach(k=>x[k]=$('gs_'+k).value);
    x.vatCats=[...document.querySelectorAll('[data-gvc]')].filter(i=>i.checked).map(i=>i.dataset.gvc);const ld=$('gs_lockDay').value.trim();x.lockDay=ld?parseJalaliDate(ld):'';if(ld&&!x.lockDay)return showFinanceMessage('تاریخ بستن دوره را درست بنویسید.',1);
    try{await api('finCatSave',{t:'set',x});showFinanceMessage('تنظیمات ذخیره شد.');await loadFinanceCatalog(true)}catch(err){showFinanceMessage(err.message,1)}return}});
document.addEventListener('change',async e=>{const t=e.target;if(!t||!t.id&&!t.dataset)return;
  if(t.id==='py_how'){toggleOutgoingChequeFields();return}
  if(t.id==='fiQ'){financeState.invq=t.value.trim();renderFinancePanel();return}
  if(t.id==='jr_src'){financeState.jsrc=t.value;renderFinancePanel();return}if(t.id==='jr_void'){financeState.jvoid=t.checked;renderFinancePanel();return}
  if(t.id==='tb_lvl'){financeState.tlvl=t.value;renderFinancePanel();return}if(t.id==='fl_acc'){financeState.led={acc:t.value,party:''};renderFinancePanel();return}if(t.id==='fp_acc'){financeState.pacc=t.value;renderFinancePanel();return}
  if(t.id==='rc_acc'){financeState.rec.acc=t.value;renderFinancePanel();return}if(t.id==='rc_stm'){financeState.rec.stm=parseMoneyText(t.value);renderFinancePanel();return}
  if(t.dataset&&t.dataset.frec){try{await api('finRec',{lid:t.dataset.frec,on:t.checked})}catch(err){showFinanceMessage(err.message,1)}return}
  if(t.dataset&&t.dataset.vl){readVoucherForm();t.closest('section').innerHTML='<h3>سند دستی</h3>'+buildManualVoucherFormHtml();return}
  if(t.dataset&&t.dataset.pr){const x=financeState.prows[+t.dataset.i];if(!x)return;x[t.dataset.pr]=t.dataset.pr==='otH'?Number(normalizeDecimalText(t.value))||0:parseMoneyText(t.value)}});
