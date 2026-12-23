document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.i2rep){selectStockReport(t.dataset.i2rep);return}
  if(t.dataset.i2pre){const k=t.dataset.i2pre;stockReportState.pk=k;if(k!=='c'){readStockReportFilters();stockReportState.per=Object.assign(stockReportState.per||{},presetDateRange(k));renderInventoryTab($('invBody'),true);runStockReport()}else{document.querySelectorAll('[data-i2pre]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.i2pre==='c'));const f=$('i2From')||$('i2To');if(f)f.focus()}return}
  if(t.id==='i2Go'){runStockReport();return}
  if(t.dataset.i2x){if(!stockReportState.res||stockReportState.res.kind!==stockReportState.rep){toast('اول «نمایش گزارش» را بزنید.',1);return}const k=t.dataset.i2x;t.disabled=true;try{if(k==='x')exportStockReportExcel();else if(k==='p')printStockReport();else await exportStockReportPdf()}catch(err){toast('خروجی ساخته نشد: '+err.message,1)}finally{t.disabled=false}return}
  if(t.id==='i2bSave'){const a=parseWholeNumber($('i2bAmt').value);t.disabled=true;try{await api('invBudget',{rows:[{month:$('i2bMon').value,grp:$('i2bGrp').value,amount:a}]});toast('بودجه ذخیره شد.');runStockReport()}catch(err){toast(err.message,1)}finally{t.disabled=false}return}
  if(t.id==='i2LAdd'){readStockReceiptForm();stockReportState.recv.lines.push({});renderStockReceipt();return}
  if(t.dataset.i2ldel!==undefined){readStockReceiptForm();stockReportState.recv.lines.splice(+t.dataset.i2ldel,1);if(!stockReportState.recv.lines.length)stockReportState.recv.lines.push({});renderStockReceipt();return}
  if(t.id==='i2LNew'){readStockReceiptForm();stockReportState.pick=true;$('i2Sheet').hidden=true;openInvNew();$('inSave').textContent='افزودن به '+(stockReportState.mode==='po'?'سفارش':'رسید');return}
  if(t.id==='i2SupNew'){$('i2SupW').hidden=!$('i2SupW').hidden;if(!$('i2SupW').hidden)$('i2SupName').focus();return}
  if(t.id==='i2SupSave'){const name=$('i2SupName').value.trim(),m=$('i2RMsg');if(!name){m.className='msg err';m.textContent='نام تأمین‌کننده را بنویسید.';return}t.disabled=true;
    try{const j=await api('invSup',{s:{name,phone:$('i2SupPh').value.trim()}});await pollInv(true);readStockReceiptForm();stockReportState.recv.sup=j.id;renderStockReceipt();toast('تأمین‌کننده اضافه شد.')}catch(err){m.className='msg err';m.textContent=err.message}finally{t.disabled=false}return}
  if(t.id==='i2RSave'){saveStockReceipt(t,false);return}if(t.id==='i2Again'){saveStockReceipt($('i2RSave'),true);return}if(t.id==='i2RClose'){closeInventorySheet();return}
  if(t.dataset.i2ck!==undefined){stockReportState.cntK=t.dataset.i2ck;renderInventoryTab($('invBody'),true);return}
  if(t.id==='i2CntSave'){saveStockCount(t);return}if(t.id==='i2CntClr'){stockReportState.cnt={};renderInventoryTab($('invBody'),true);return}
  if(t.id==='i2PoNew'){openStockReceipt({mode:'po'});return}
  if(t.id==='i2PoPrint'){if(stockReportState.poCur)printHTML(buildPurchaseOrderPrintHtml(stockReportState.poCur));return}if(t.id==='i2PoPdf'){t.disabled=true;try{await exportPurchaseOrderPdf()}finally{t.disabled=false}return}
  if(t.dataset.i2po){const [k,id]=t.dataset.i2po.split(':');
    if(k==='v'){try{await showPurchaseOrder(id)}catch(err){toast(err.message,1)}return}
    if(k==='c'){if(!t.dataset.armed){t.dataset.armed='1';t.textContent='لغو؟ دوباره بزنید';setTimeout(()=>{delete t.dataset.armed;t.textContent='لغو'},4000);return}try{await api('invPo',{op:'cancel',id});toast('سفارش لغو شد.');stockReportState.po=null;renderInventoryTab($('invBody'),true)}catch(err){toast(err.message,1)}return}
    if(k==='r'){try{const j=await api('invPo',{op:'get',id}),it=x=>(inventoryState.items||[]).find(i=>i.id===x);const lines=j.lines.filter(l=>l.qty>l.got).map(l=>({l:getStockItemLabelOrDeleted(it(l.item)),item:l.item,n:l.qty-l.got,p:l.price||0}));
      openStockReceipt({po:j.po.id,poNo:j.po.no,sup:j.po.sup,lines:lines.length?lines:[{}]})}catch(err){toast(err.message,1)}return}}});
document.addEventListener('input',e=>{const t=e.target;
  if(t.dataset&&t.dataset.i2l){const [i,k]=t.dataset.i2l.split(':'),l=stockReportState.recv&&stockReportState.recv.lines[+i];if(!l)return;if(k==='l'){l.l=t.value;delete l.item;delete l.spec}else if(k==='n')l.n=parseNumber(t.value);else{l.p=parseWholeNumber(t.value);t.value=l.p?formatNumber(l.p):''}updateReceiptTotals();return}
  if(t.dataset&&t.dataset.i2c){const v=toEnglishDigits(t.value).trim();if(v==='')delete stockReportState.cnt[t.dataset.i2c];else{const n=parseInt(v.replace(/[^\d]/g,''),10);if(isFinite(n))stockReportState.cnt[t.dataset.i2c]=n}updateStockCountDifferences();return}
  if(t.id==='i2CntQ'){stockReportState.cntQ=t.value;const pos=t.selectionStart;renderInventoryTab($('invBody'),true);const q=$('i2CntQ');if(q){q.focus();try{q.setSelectionRange(pos,pos)}catch(err){}}return}
  if(t.id==='i2bAmt'||t.id==='ivPrice'){const n=parseWholeNumber(t.value);t.value=n?formatNumber(n):''}
  if(t.id==='i2From'||t.id==='i2To'){stockReportState.pk='c';document.querySelectorAll('[data-i2pre]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.i2pre==='c'))}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.closest&&e.target.closest('.i2bar')){e.preventDefault();runStockReport()}});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='i2Sel')selectStockReport(e.target.value)});
