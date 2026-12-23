document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.i2rep){i2SetRep(t.dataset.i2rep);return}
  if(t.dataset.i2pre){const k=t.dataset.i2pre;INV2.pk=k;if(k!=='c'){i2FiltRead();INV2.per=Object.assign(INV2.per||{},i2Range(k));i2Render($('invBody'),true);i2Run()}else{document.querySelectorAll('[data-i2pre]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.i2pre==='c'));const f=$('i2From')||$('i2To');if(f)f.focus()}return}
  if(t.id==='i2Go'){i2Run();return}
  if(t.dataset.i2x){if(!INV2.res||INV2.res.kind!==INV2.rep){toast('اول «نمایش گزارش» را بزنید.',1);return}const k=t.dataset.i2x;t.disabled=true;try{if(k==='x')i2Excel();else if(k==='p')i2Print();else await i2Pdf()}catch(err){toast('خروجی ساخته نشد: '+err.message,1)}finally{t.disabled=false}return}
  if(t.id==='i2bSave'){const a=mnum($('i2bAmt').value);t.disabled=true;try{await api('invBudget',{rows:[{month:$('i2bMon').value,grp:$('i2bGrp').value,amount:a}]});toast('بودجه ذخیره شد.');i2Run()}catch(err){toast(err.message,1)}finally{t.disabled=false}return}
  if(t.id==='i2LAdd'){i2RecvRead();INV2.recv.lines.push({});i2RecvDraw();return}
  if(t.dataset.i2ldel!==undefined){i2RecvRead();INV2.recv.lines.splice(+t.dataset.i2ldel,1);if(!INV2.recv.lines.length)INV2.recv.lines.push({});i2RecvDraw();return}
  if(t.id==='i2LNew'){i2RecvRead();INV2.pick=true;$('i2Sheet').hidden=true;openInvNew();$('inSave').textContent='افزودن به '+(INV2.mode==='po'?'سفارش':'رسید');return}
  if(t.id==='i2SupNew'){$('i2SupW').hidden=!$('i2SupW').hidden;if(!$('i2SupW').hidden)$('i2SupName').focus();return}
  if(t.id==='i2SupSave'){const name=$('i2SupName').value.trim(),m=$('i2RMsg');if(!name){m.className='msg err';m.textContent='نام تأمین‌کننده را بنویسید.';return}t.disabled=true;
    try{const j=await api('invSup',{s:{name,phone:$('i2SupPh').value.trim()}});await pollInv(true);i2RecvRead();INV2.recv.sup=j.id;i2RecvDraw();toast('تأمین‌کننده اضافه شد.')}catch(err){m.className='msg err';m.textContent=err.message}finally{t.disabled=false}return}
  if(t.id==='i2RSave'){i2RecvSave(t,false);return}if(t.id==='i2Again'){i2RecvSave($('i2RSave'),true);return}if(t.id==='i2RClose'){i2Close();return}
  if(t.dataset.i2ck!==undefined){INV2.cntK=t.dataset.i2ck;i2Render($('invBody'),true);return}
  if(t.id==='i2CntSave'){i2CntSave(t);return}if(t.id==='i2CntClr'){INV2.cnt={};i2Render($('invBody'),true);return}
  if(t.id==='i2PoNew'){i2OpenRecv({mode:'po'});return}
  if(t.id==='i2PoPrint'){if(INV2.poCur)printHTML(i2PoDoc(INV2.poCur));return}if(t.id==='i2PoPdf'){t.disabled=true;try{await i2PoPdf()}finally{t.disabled=false}return}
  if(t.dataset.i2po){const [k,id]=t.dataset.i2po.split(':');
    if(k==='v'){try{await i2PoShow(id)}catch(err){toast(err.message,1)}return}
    if(k==='c'){if(!t.dataset.armed){t.dataset.armed='1';t.textContent='لغو؟ دوباره بزنید';setTimeout(()=>{delete t.dataset.armed;t.textContent='لغو'},4000);return}try{await api('invPo',{op:'cancel',id});toast('سفارش لغو شد.');INV2.po=null;i2Render($('invBody'),true)}catch(err){toast(err.message,1)}return}
    if(k==='r'){try{const j=await api('invPo',{op:'get',id}),it=x=>(INV.items||[]).find(i=>i.id===x);const lines=j.lines.filter(l=>l.qty>l.got).map(l=>({l:i2Lbl(it(l.item)),item:l.item,n:l.qty-l.got,p:l.price||0}));
      i2OpenRecv({po:j.po.id,poNo:j.po.no,sup:j.po.sup,lines:lines.length?lines:[{}]})}catch(err){toast(err.message,1)}return}}});
document.addEventListener('input',e=>{const t=e.target;
  if(t.dataset&&t.dataset.i2l){const [i,k]=t.dataset.i2l.split(':'),l=INV2.recv&&INV2.recv.lines[+i];if(!l)return;if(k==='l'){l.l=t.value;delete l.item;delete l.spec}else if(k==='n')l.n=num(t.value);else{l.p=mnum(t.value);t.value=l.p?fa(l.p):''}i2LineSum();return}
  if(t.dataset&&t.dataset.i2c){const v=toEn(t.value).trim();if(v==='')delete INV2.cnt[t.dataset.i2c];else{const n=parseInt(v.replace(/[^\d]/g,''),10);if(isFinite(n))INV2.cnt[t.dataset.i2c]=n}i2CntDiff();return}
  if(t.id==='i2CntQ'){INV2.cntQ=t.value;const pos=t.selectionStart;i2Render($('invBody'),true);const q=$('i2CntQ');if(q){q.focus();try{q.setSelectionRange(pos,pos)}catch(err){}}return}
  if(t.id==='i2bAmt'||t.id==='ivPrice'){const n=mnum(t.value);t.value=n?fa(n):''}
  if(t.id==='i2From'||t.id==='i2To'){INV2.pk='c';document.querySelectorAll('[data-i2pre]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.i2pre==='c'))}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.closest&&e.target.closest('.i2bar')){e.preventDefault();i2Run()}});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='i2Sel')i2SetRep(e.target.value)});
