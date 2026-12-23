const a6Money0=()=>['staff','consultant','accountant','manager'].includes(ROLE);
/* a6Calc — the money of a paper file. Layers: archive/arcb1 (implants priced per brand group; replaced the arc6 version) + finance/arc8
   (the per-line discounts are synced first) + finance/m41 (the same arithmetic as the server) + finance/m41b (earlier payments above the cost after
   discount: the patient in credit, unless settled or a remaining debt is given) */
function a6Calc(){try { a8Sync() } catch (e) { }
  const S=A6,cost=S.lines.reduce((s,l)=>s+arbAmt(l),0),pa=p=>{const v=p.m==='p'?Math.round(cost*Math.min(100,Number(toEn(String(p.v)).replace(/[^\d.]/g,''))||0)/100):num(p.v);return v};
  const dc=pa(S.disc.c),dd=pa(S.disc.d),net=cost-dc-dd,j=S.j||{},rf=(j.refunds||[]).filter(x=>x.st==='paid').reduce((a,x)=>a+num(x.amount),0);
  const other=(j.pays||[]).filter(p=>p.kind!=='arc'&&p.st!=='del').reduce((a,p)=>a+(p.st==='ok'||(p.kind==='chq'&&p.st==='wait')?num(p.amount):0),0);
  const arcP=S.pays.reduce((a,p)=>a+num(p.amount),0),paid=arcP+other-rf,rem=S.rem===''?null:num(S.rem),imp=S.settled?Math.max(0,net-paid):rem!=null?Math.max(0,net-paid-rem):0;
  const C={cost,dc,dd,net,arcP,other,paid,imp,bal:net-imp-paid};
  try{const S=A6,rem=S.rem===''||S.rem==null?null:num(S.rem),want=C.paid+(!S.settled&&rem!=null?rem:0),vt=Math.max(C.net-C.imp,want>C.net?want:0);C.m41over=vt-(C.net-C.imp);C.bal=vt-C.paid}catch(e){}
  try{const S=A6;if(!S.settled&&(S.rem===''||S.rem==null)){C.m41over=0;C.bal=C.net-C.imp-C.paid}}catch(e){}
  return C}
/* a6MoneyHTML — layers: archive/arc6 base + finance/arc8 (per-treatment discounts: the file-level discount inputs become their sum) + finance/m41
   (what «remaining debt» means; the amount added to the file) + finance/m41b (the patient in credit). Each hint calls a6Calc() again. */
function a6MoneyHTML(){const C=a6Calc(),S=A6,dm=(w)=>{const p=S.disc[w];return `<div class="a6dr"><span>${w==='c'?'تخفیف سهم کلینیک':'تخفیف سهم پزشک'}</span><div class="seg" role="group"><button type="button" data-a6dm="${w}" data-m="p" aria-pressed="${p.m==='p'}">درصد</button><button type="button" data-a6dm="${w}" data-m="a" aria-pressed="${p.m!=='p'}">مبلغ</button></div><input data-a6dv="${w}" inputmode="numeric" value="${esc(p.v===''||p.v==null?'':p.m==='p'?faD(String(p.v)):fmtInput(String(p.v)))}" placeholder="${p.m==='p'?'٪':'تومان'}" aria-label="${w==='c'?'تخفیف سهم کلینیک':'تخفیف سهم پزشک'}"><b>${fa(w==='c'?C.dc:C.dd)}</b></div>`};
  let h=`<h2>هزینه‌ها، تخفیف و پرداخت‌ها</h2>${S.warn?`<div class="banner info">${esc(S.warn)}</div>`:''}
   <div id="a6Tab">${a6TabHTML(C)}</div>${archiveGlobalDiscountHtml()}
   <div class="a6disc">${dm('c')}${dm('d')}<div class="a6dr a6dt"><span>تخفیف کل</span><b>${fa(C.dc+C.dd)}</b></div></div>
   <div class="a6sum"><span>هزینه پس از تخفیف</span><b>${fa(C.net)} تومان</b></div>
   <h3>پرداخت‌های قبلی (با تاریخ)</h3><p class="note">پرداخت‌هایی که قبل از امروز انجام شده. این پرداخت‌ها در صندوق امروز نمی‌آیند. پرداخت امروز را در «مالی بیماران» ثبت کنید.</p>
   <div id="a6Pays">${S.pays.map(a6PayRow).join('')||'<p class="note">پرداختی وارد نشده.</p>'}</div>
   <div class="btns"><button type="button" class="btn sm ghost" id="a6PAdd">+ پرداخت قبلی</button></div>
   ${C.other?`<p class="note">پرداخت‌های ثبت‌شده در سایت برای این بیمار: ${fa(C.other)} تومان</p>`:''}
   <div class="a6bal"><label class="a6ck"><input type="checkbox" id="a6Set"${S.settled?' checked':''}> حساب تسویه است (مانده صفر)</label>
    <label class="f">مانده‌ی بدهی طبق پرونده (تومان)<input id="a6Rem" inputmode="numeric" class="price" value="${esc(S.rem===''?'':fmtInput(S.rem))}" placeholder="خالی = حساب از روی هزینه و پرداخت‌ها"${S.settled?' disabled':''}></label></div>
   <div class="a6sum"><span>جمع پرداخت‌ها</span><b>${fa(C.paid)}</b></div><div class="a6sum imp"${C.imp?'':' hidden'}><span>تسویه‌ی قبلی طبق پرونده</span><b>${fa(C.imp)}</b></div>
   <div class="a6sum big${C.bal>0?' warn':''}"><span>مانده‌ی بیمار</span><b>${fa(Math.max(0,C.bal))} تومان${C.bal<0?' · بستانکار '+fa(-C.bal):''}</b></div>`;
  try { if (a8Any() || !(num((A6.disc.c || {}).v) || num((A6.disc.d || {}).v))) h = h.replace(/<div class="seg" role="group"><button type="button" data-a6dm="(c|d)"[\s\S]*?<\/div><input data-a6dv="\1"[^>]*>/g, '<span class="a8sum">جمع تخفیف درمان‌ها</span>') } catch (e) { }
  try{const C=a6Calc(),S=A6;
    const hint=`<p class="m41hint">«مانده‌ی بدهی طبق پرونده» یعنی بدهی‌ای که <b>بعد از پرداخت‌های بالا</b> هنوز مانده است. اگر بیمار همه را پرداخته، این خانه را خالی بگذارید و «حساب تسویه است» را بزنید.${S.rem!==''&&S.rem!=null&&!S.lines.length?' برای ذخیره، اول درمان‌های پرونده را وارد کنید.':''}${C.m41over>0?' جمع هزینه‌ی درمان‌های واردشده '+fa(C.m41over)+' تومان کمتر از «پرداخت‌ها + مانده» است؛ همین مقدار به جمع پرونده اضافه می‌شود.':''}</p>`;
    h=h.replace('<div class="a6sum"><span>جمع پرداخت‌ها</span>',hint+'<div class="a6sum"><span>جمع پرداخت‌ها</span>')}catch(e){}
  try{const C=a6Calc();if(C.bal<0){
    const hint=`<p class="m41hint" id="m41bCr">پرداخت‌ها ${fa(-C.bal)} تومان بیشتر از هزینه پس از تخفیف است؛ بیمار همین مقدار <b>بستانکار</b> ثبت می‌شود و در درمان بعدی از بدهی او کم می‌شود.</p>`;
    h=h.replace('<div class="a6sum"><span>جمع پرداخت‌ها</span>',hint+'<div class="a6sum"><span>جمع پرداخت‌ها</span>')}}catch(e){}
  return h}
/* a6TabHTML — the cost table: the plan/reopening m16 version (rows by kind and tariff, m16Rows) is the one in use; it replaced
   finance/layer m15, pdf/arc10 and finance/arc9, which replaced the arc6 version and its archive/arcb1 wrapper */
function a6TabHTML(C) { const rows = A6.lines.slice().sort((a, b) => String(a.day).localeCompare(String(b.day))).flatMap(l => m16Rows(l).map(r => `<tr><td>${esc(l.dayJ || '')}</td><td>${esc(r.lab)}</td><td>${esc(l.doc || '')}</td><td>${fa(r.n)} × ${fa(r.p)}</td><td>${fa(r.a)}</td></tr>`)).join('');
  return `<table class="a6ct a9ct"><thead><tr><th>تاریخ</th><th>شرح درمان</th><th>نام پزشک</th><th>تعداد × تعرفه</th><th>مبلغ کل</th></tr></thead><tbody>${rows || '<tr><td colspan="5">هنوز درمانی وارد نشده.</td></tr>'}</tbody><tfoot><tr><td colspan="4">هزینه‌ی کل</td><td>${fa(C.cost)}</td></tr></tfoot></table>` }
function a6PayRow(p){const pos=(POSL||[]).filter(x=>Number(x.active)||x.id===p.pos);
  return `<div class="a6pr" data-p="${p.id}"><label class="f">تاریخ *<input data-a6pf="dayJ" data-p="${p.id}" data-jd="1" data-anc="${esc(A6.last.day||'')}" placeholder="۱۴۰۲/۰۳/۱۵" value="${esc(p.dayJ||'')}" autocomplete="off"></label>
   <label class="f">مبلغ (تومان) *<input data-a6pf="amount" data-p="${p.id}" inputmode="numeric" class="price" value="${esc(p.amount?fmtInput(p.amount):'')}"></label>
   <div class="f a6pm"><span>روش پرداخت</span><div class="chips">${Object.keys(A6M).map(m=>`<button type="button" class="chip" data-a6pm="${m}" data-p="${p.id}" aria-pressed="${p.meth===m}">${A6M[m]}</button>`).join('')}</div></div>
   ${p.meth==='xfer'?`<label class="f">به کدام حساب *<select data-a6pf="acct" data-p="${p.id}"><option value="">انتخاب کنید</option>${FIN1_ACC.map(a=>`<option${a===p.acct?' selected':''}>${esc(a)}</option>`).join('')}</select></label>`:''}
   ${p.meth==='pos'?`<label class="f">کدام کارتخوان *<select data-a6pf="pos" data-p="${p.id}"><option value="">انتخاب کنید</option>${pos.map(x=>`<option value="${esc(x.id)}"${x.id===p.pos?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label>`:''}
   ${p.meth==='chq'?`<label class="f">شماره چک<input data-a6pf="no" data-p="${p.id}" inputmode="numeric" value="${esc(p.no||'')}"></label><label class="f">سررسید<input data-a6pf="dueJ" data-p="${p.id}" data-jd="1" placeholder="۱۴۰۲/۰۵/۱۰" value="${esc(p.dueJ||'')}" autocomplete="off"></label><label class="f">بانک<input data-a6pf="bank" data-p="${p.id}" value="${esc(p.bank||'')}"></label>`:''}
   <label class="f">توضیح<input data-a6pf="note" data-p="${p.id}" value="${esc(p.note||'')}"></label><button type="button" class="btn sm ghost danger" data-a6pdel="${p.id}">حذف</button></div>`}
function a6MoneyUpd(){const m=$('a6Money');if(!m||!A6)return;const f=document.activeElement,fid=f&&f.closest&&f.closest('#a6Money')?(f.dataset.a6dv?'[data-a6dv="'+f.dataset.a6dv+'"]':f.id?'#'+f.id:f.dataset.a6pf?`[data-a6pf="${f.dataset.a6pf}"][data-p="${f.dataset.p}"]`:''):'',ss=fid&&f.selectionStart;
  m.innerHTML=a6MoneyHTML();if(fid){const n=m.querySelector(fid);if(n){n.focus();try{n.setSelectionRange(n.value.length,n.value.length)}catch(e){}}}}
/* light refresh of the money summary while typing (keeps the focused field) */
/* a6MoneyLite — layers: archive/arc6 base + finance/gd2 (the whole-file discount amount, also without the money card) */
function a6MoneyLite(){const m=$('a6Money');if(m){const C=a6Calc();m.querySelectorAll('.a6sum b,.a6dr b').forEach(()=>{});
  const tb=$('a6Tab');if(tb)tb.innerHTML=a6TabHTML(C);
  const dr=m.querySelectorAll('.a6disc .a6dr b');if(dr[0])dr[0].textContent=fa(C.dc);if(dr[1])dr[1].textContent=fa(C.dd);if(dr[2])dr[2].textContent=fa(C.dc+C.dd);
  const sm=m.querySelectorAll('.a6sum b');if(sm[0])sm[0].textContent=fa(C.net)+' تومان';if(sm[1])sm[1].textContent=fa(C.paid);const im=m.querySelector('.a6sum.imp b');if(im){im.textContent=fa(C.imp);im.parentNode.hidden=!C.imp}const big=m.querySelector('.a6sum.big b');if(big)big.textContent=fa(Math.max(0,C.bal))+' تومان'+(C.bal<0?' · بستانکار '+fa(-C.bal):'')}
  try { const o = $('a9gdo'); if (o) o.textContent = fa(a9GdAmt()) } catch (e) { }}
/* payment kind with the card reader's name in the PDF table */
const a6PayK=p=>p.kind==='tr'?pcxKindL(p):p.kind==='arc'&&p.meth?'پرداخت قبلی · '+(A6M[p.meth]||''):(PAY_K[p.kind]||p.kind||'—');

/* (3) a doctor change refreshes the table at once */
__onReady(()=>{['change', 'input'].forEach(ev => document.addEventListener(ev, e => { const t = e.target; if (t && t.matches && t.matches('#a6Root [data-a6f="doc"]')) setTimeout(() => { try { a6MoneyLite() } catch (x) { } }, 0) }));});
