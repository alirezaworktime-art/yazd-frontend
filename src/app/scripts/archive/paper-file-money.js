const canSeePaperMoney=()=>['staff','consultant','accountant','manager'].includes(currentRole);
/* the money of a paper file: implants priced per brand group, the per-line discounts synced first, the same arithmetic as the server (syncPaperFileBalance).
   Earlier payments above the cost after discount: the patient in credit, unless settled or a remaining debt is given.
   «settled» / a remaining debt as the file was stored: what the server counted for it is kept (payments made on the site since then lower the debt, a bounced
   cheque or a refund raises it), so the form shows the balance the file and the lists show. Ticked or changed in this form: it speaks of the balance of this
   moment (the server's arcNow: what such a statement counts besides the form's own earlier payments). X = what the stored file owes or holds beyond its
   paper cost and the stored earlier payments, from the server's balance */
function calcPaperTotals(){try { syncPaperDiscountTotals() } catch (e) { }
  const S=paperFile,cost=S.lines.reduce((s,l)=>s+calcImplantLineAmount(l),0),pa=p=>{const v=p.m==='p'?Math.round(cost*Math.min(100,Number(toEnglishDigits(String(p.v)).replace(/[^\d.]/g,''))||0)/100):parseNumber(p.v);return v};
  const dc=pa(S.disc.c),dd=pa(S.disc.d),net=cost-dc-dd,j=S.j||{},num=v=>Number(v)||0,rf=(j.refunds||[]).filter(x=>x.st==='paid').reduce((a,x)=>a+num(x.amount),0);
  const other=(j.pays||[]).filter(p=>p.kind!=='arc'&&p.st!=='del').reduce((a,p)=>a+(p.st==='ok'||(p.kind==='chq'&&p.st==='wait')?num(p.amount):0),0); /* money moved to another file is a minus row */
  const arcP=S.pays.reduce((a,p)=>a+parseNumber(p.amount),0),paid=arcP+other-rf,rem=S.rem===''||S.rem==null?null:parseNumber(S.rem),stated=!!S.settled||rem!=null,due=S.settled||rem==null?0:rem;
  const d0=j.data||{},a0=d0.arc||{},arc0=(j.pays||[]).filter(p=>p.kind==='arc'&&p.st==='ok').reduce((a,p)=>a+num(p.amount),0),vt0=a0.vt!=null&&(a0.v6||d0.fx4c)?num(a0.vt):num(j.total);
  const X=j.bal&&typeof j.bal==='object'?num(j.bal.rest)-vt0+arc0:rf-other,rem0=a0.rem==null||a0.rem===''?null:num(a0.rem);
  const kept=!!a0.v6&&stated&&!!a0.settled===!!S.settled&&rem0===rem; /* the statement as it was stored */
  const counted=arcP+(kept?num(a0.vt)-(a0.settled||rem0==null?0:rem0)-arc0:j.arcNow!=null?num(j.arcNow):-X); /* what the statement counts as paid */
  const imp=stated?Math.max(0,net-counted-due):0,want=counted+due,vt=Math.max(net-imp,stated&&want>net?want:0);
  return {cost,dc,dd,net,arcP,other,paid,imp,bal:vt+X-arcP,m41over:vt-(net-imp)}}
/* the money card: with per-treatment discounts the file-level discount inputs become their sum; hints say what «remaining debt» means, the amount added to the
   file and a credit of the patient. Each hint calls calcPaperTotals() again. */
function buildPaperMoneyHtml(){const C=calcPaperTotals(),S=paperFile,dm=(w)=>{const p=S.disc[w];return `<div class="a6dr"><span>${w==='c'?'تخفیف سهم کلینیک':'تخفیف سهم پزشک'}</span><div class="seg" role="group"><button type="button" data-a6dm="${w}" data-m="p" aria-pressed="${p.m==='p'}">درصد</button><button type="button" data-a6dm="${w}" data-m="a" aria-pressed="${p.m!=='p'}">مبلغ</button></div><input data-a6dv="${w}" inputmode="numeric" value="${esc(p.v===''||p.v==null?'':p.m==='p'?toPersianDigits(String(p.v)):fmtInput(String(p.v)))}" placeholder="${p.m==='p'?'٪':'تومان'}" aria-label="${w==='c'?'تخفیف سهم کلینیک':'تخفیف سهم پزشک'}"><b>${formatNumber(w==='c'?C.dc:C.dd)}</b></div>`};
  let h=`<h2>هزینه‌ها، تخفیف و پرداخت‌ها</h2>${S.warn?`<div class="banner info">${esc(S.warn)}</div>`:''}
   <div id="a6Tab">${buildPaperCostTableHtml(C)}</div>${archiveGlobalDiscountHtml()}
   <div class="a6disc">${dm('c')}${dm('d')}<div class="a6dr a6dt"><span>تخفیف کل</span><b>${formatNumber(C.dc+C.dd)}</b></div></div>
   <div class="a6sum"><span>هزینه پس از تخفیف</span><b>${formatNumber(C.net)} تومان</b></div>
   <h3>پرداخت‌های قبلی (با تاریخ)</h3><p class="note">${S.id?'پرداخت‌هایی که قبل از ورود این پرونده به سایت انجام شده. پرداخت‌های بعد از آن را در «مالی بیماران» با تاریخ خودش ثبت کنید.':'پرداخت‌هایی که قبل از امروز انجام شده. این پرداخت‌ها در صندوق امروز نمی‌آیند. پرداخت امروز را در «مالی بیماران» ثبت کنید.'}</p>
   <div id="a6Pays">${S.pays.map(buildPaperPaymentRowHtml).join('')||'<p class="note">پرداختی وارد نشده.</p>'}</div>
   <div class="btns"><button type="button" class="btn sm ghost" id="a6PAdd">+ پرداخت قبلی</button></div>
   ${C.other>0?`<p class="note">پرداخت‌های ثبت‌شده در سایت برای این بیمار: ${formatNumber(C.other)} تومان</p>`:C.other<0?`<p class="note">از پرداخت‌های این بیمار ${formatNumber(-C.other)} تومان به پرونده‌ی دیگری منتقل شده است.</p>`:''}
   <div class="a6bal"><label class="a6ck"><input type="checkbox" id="a6Set"${S.settled?' checked':''}> حساب تسویه است (مانده صفر)</label>
    <label class="f">مانده‌ی بدهی طبق پرونده (تومان)<input id="a6Rem" inputmode="numeric" class="price" value="${esc(S.rem===''?'':fmtInput(S.rem))}" placeholder="خالی = حساب از روی هزینه و پرداخت‌ها"${S.settled?' disabled':''}></label></div>
   <div class="a6sum"><span>جمع پرداخت‌ها</span><b>${formatNumber(C.paid)}</b></div><div class="a6sum imp"${C.imp?'':' hidden'}><span>تسویه‌ی قبلی طبق پرونده</span><b>${formatNumber(C.imp)}</b></div>
   <div class="a6sum big${C.bal>0?' warn':''}"><span>مانده‌ی بیمار</span><b>${formatNumber(Math.max(0,C.bal))} تومان${C.bal<0?' · بستانکار '+formatNumber(-C.bal):''}</b></div>`;
  try { if (hasLineDiscounts() || !(parseNumber((paperFile.disc.c || {}).v) || parseNumber((paperFile.disc.d || {}).v))) h = h.replace(/<div class="seg" role="group"><button type="button" data-a6dm="(c|d)"[\s\S]*?<\/div><input data-a6dv="\1"[^>]*>/g, '<span class="a8sum">جمع تخفیف درمان‌ها</span>') } catch (e) { }
  try{const C=calcPaperTotals(),S=paperFile;
    const hint=`<p class="m41hint">«مانده‌ی بدهی طبق پرونده» یعنی بدهی‌ای که <b>بعد از پرداخت‌های بالا</b> هنوز مانده است. اگر بیمار همه را پرداخته، این خانه را خالی بگذارید و «حساب تسویه است» را بزنید.${S.rem!==''&&S.rem!=null&&!S.lines.length?' برای ذخیره، اول درمان‌های پرونده را وارد کنید.':''}${C.m41over>0?' جمع هزینه‌ی درمان‌های واردشده '+formatNumber(C.m41over)+' تومان کمتر از «پرداخت‌ها + مانده» است؛ همین مقدار به جمع پرونده اضافه می‌شود.':''}</p>`;
    h=h.replace('<div class="a6sum"><span>جمع پرداخت‌ها</span>',hint+'<div class="a6sum"><span>جمع پرداخت‌ها</span>')}catch(e){}
  try{const C=calcPaperTotals();if(C.bal<0){
    const hint=`<p class="m41hint" id="m41bCr">پرداخت‌ها ${formatNumber(-C.bal)} تومان بیشتر از هزینه پس از تخفیف است؛ بیمار همین مقدار <b>بستانکار</b> ثبت می‌شود و در درمان بعدی از بدهی او کم می‌شود.</p>`;
    h=h.replace('<div class="a6sum"><span>جمع پرداخت‌ها</span>',hint+'<div class="a6sum"><span>جمع پرداخت‌ها</span>')}}catch(e){}
  return h}
/* the cost table: rows by kind and tariff (buildPaperFileCostRows) */
function buildPaperCostTableHtml(C) { const rows = paperFile.lines.slice().sort((a, b) => String(a.day).localeCompare(String(b.day))).flatMap(l => buildPaperFileCostRows(l).map(r => `<tr><td>${esc(l.dayJ || '')}</td><td>${esc(r.lab)}</td><td>${esc(l.doc || '')}</td><td>${formatNumber(r.n)} × ${formatNumber(r.p)}</td><td>${formatNumber(r.a)}</td></tr>`)).join('');
  return `<table class="a6ct a9ct"><thead><tr><th>تاریخ</th><th>شرح درمان</th><th>نام پزشک</th><th>تعداد × تعرفه</th><th>مبلغ کل</th></tr></thead><tbody>${rows || '<tr><td colspan="5">هنوز درمانی وارد نشده.</td></tr>'}</tbody><tfoot><tr><td colspan="4">هزینه‌ی کل</td><td>${formatNumber(C.cost)}</td></tr></tfoot></table>` }
function buildPaperPaymentRowHtml(p){const pos=(cardReaders||[]).filter(x=>Number(x.active)||x.id===p.pos);
  return `<div class="a6pr" data-p="${p.id}"><label class="f">تاریخ *<input data-a6pf="dayJ" data-p="${p.id}" data-jd="1" data-anc="${esc(paperFile.last.day||'')}" placeholder="۱۴۰۲/۰۳/۱۵" value="${esc(p.dayJ||'')}" autocomplete="off"></label>
   <label class="f">مبلغ (تومان) *<input data-a6pf="amount" data-p="${p.id}" inputmode="numeric" class="price" value="${esc(p.amount?fmtInput(p.amount):'')}"></label>
   <div class="f a6pm"><span>روش پرداخت</span><div class="chips">${Object.keys(PAPER_PAYMENT_METHODS).map(m=>`<button type="button" class="chip" data-a6pm="${m}" data-p="${p.id}" aria-pressed="${p.meth===m}">${PAPER_PAYMENT_METHODS[m]}</button>`).join('')}</div></div>
   ${p.meth==='xfer'?`<label class="f">به کدام حساب *<select data-a6pf="acct" data-p="${p.id}"><option value="">انتخاب کنید</option>${TRANSFER_ACCOUNTS.map(a=>`<option${a===p.acct?' selected':''}>${esc(a)}</option>`).join('')}</select></label>`:''}
   ${p.meth==='pos'?`<label class="f">کدام کارتخوان *<select data-a6pf="pos" data-p="${p.id}"><option value="">انتخاب کنید</option>${pos.map(x=>`<option value="${esc(x.id)}"${x.id===p.pos?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label>`:''}
   ${p.meth==='chq'?`<label class="f">شماره چک<input data-a6pf="no" data-p="${p.id}" inputmode="numeric" value="${esc(p.no||'')}"></label><label class="f">سررسید<input data-a6pf="dueJ" data-p="${p.id}" data-jd="1" placeholder="۱۴۰۲/۰۵/۱۰" value="${esc(p.dueJ||'')}" autocomplete="off"></label><label class="f">بانک<input data-a6pf="bank" data-p="${p.id}" value="${esc(p.bank||'')}"></label>`:''}
   <label class="f">توضیح<input data-a6pf="note" data-p="${p.id}" value="${esc(p.note||'')}"></label><button type="button" class="btn sm ghost danger" data-a6pdel="${p.id}">حذف</button></div>`}
function redrawPaperMoney(){const m=$('a6Money');if(!m||!paperFile)return;const f=document.activeElement,fid=f&&f.closest&&f.closest('#a6Money')?(f.dataset.a6dv?'[data-a6dv="'+f.dataset.a6dv+'"]':f.id?'#'+f.id:f.dataset.a6pf?`[data-a6pf="${f.dataset.a6pf}"][data-p="${f.dataset.p}"]`:''):'',ss=fid&&f.selectionStart;
  m.innerHTML=buildPaperMoneyHtml();if(fid){const n=m.querySelector(fid);if(n){n.focus();try{n.setSelectionRange(n.value.length,n.value.length)}catch(e){}}}}
/* the money totals on the page: the whole-file discount amount, also without the money card */
function updatePaperMoneyTotals(){const m=$('a6Money');if(m){const C=calcPaperTotals();m.querySelectorAll('.a6sum b,.a6dr b').forEach(()=>{});
  const tb=$('a6Tab');if(tb)tb.innerHTML=buildPaperCostTableHtml(C);
  const dr=m.querySelectorAll('.a6disc .a6dr b');if(dr[0])dr[0].textContent=formatNumber(C.dc);if(dr[1])dr[1].textContent=formatNumber(C.dd);if(dr[2])dr[2].textContent=formatNumber(C.dc+C.dd);
  const sm=m.querySelectorAll('.a6sum b');if(sm[0])sm[0].textContent=formatNumber(C.net)+' تومان';if(sm[1])sm[1].textContent=formatNumber(C.paid);const im=m.querySelector('.a6sum.imp b');if(im){im.textContent=formatNumber(C.imp);im.parentNode.hidden=!C.imp}const big=m.querySelector('.a6sum.big b');if(big)big.textContent=formatNumber(Math.max(0,C.bal))+' تومان'+(C.bal<0?' · بستانکار '+formatNumber(-C.bal):'')}
  try { const o = $('a9gdo'); if (o) o.textContent = formatNumber(calcWholeFileDiscount()) } catch (e) { }}
/* payment kind with the card reader's name in the PDF table */
const getPaperPaymentKindLabel=p=>p.kind==='tr'?getPaymentKindLabel(p):p.kind==='arc'&&p.meth?'پرداخت قبلی · '+(PAPER_PAYMENT_METHODS[p.meth]||''):(PAYMENT_KIND_NAMES[p.kind]||p.kind||'—');

/* a doctor change refreshes the table at once */
__onReady(()=>{['change', 'input'].forEach(ev => document.addEventListener(ev, e => { const t = e.target; if (t && t.matches && t.matches('#a6Root [data-a6f="doc"]')) setTimeout(() => { try { updatePaperMoneyTotals() } catch (x) { } }, 0) }));});
