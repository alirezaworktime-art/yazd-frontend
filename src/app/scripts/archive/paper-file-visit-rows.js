var FX2SVC=null;
const FX2M={cash:'نقد',card:'کارت',bank:'واریز بانکی',chq:'چک'};
const fx2Num=v=>Number(toEn(String(v||'')).replace(/[^\d]/g,''))||0;
function archiveVisitRowHtml(x,i){const dl=x.dayJ!==undefined?x.dayJ:(x.day?jDay(x.day):'');
  return `<div class="fx2v" data-fx2v="${i}">
   <label>تاریخ *<input data-v="day" placeholder="۱۴۰۲/۰۵/۱۰" value="${esc(dl)}"></label>
   <label class="w2">کار انجام‌شده<input data-v="svc" list="fx2Svcs" value="${esc(x.svc||'')}" placeholder="مثلاً جراحی ایمپلنت، تحویل روکش"></label>
   <label>دندان‌ها<input data-v="teeth" value="${esc(x.teeth||'')}" placeholder="۳۶، ۳۷"></label>
   <label>پزشک<input data-v="doc" list="fxDocs" value="${esc(x.doc||'')}"></label>
   <label>هزینه (تومان)<input data-v="cost" inputmode="numeric" value="${x.cost?esc(faD(String(x.cost))):''}"></label>
   <label>پرداختی (تومان)<input data-v="paid" inputmode="numeric" value="${x.paid?esc(faD(String(x.paid))):''}"></label>
   <label>روش پرداخت<select data-v="method">${Object.keys(FX2M).map(k=>`<option value="${k}"${k===(x.method||'cash')?' selected':''}>${FX2M[k]}</option>`).join('')}</select></label>
   <label>شماره چک / پیگیری<input data-v="no" value="${esc(x.no||'')}"></label>
   <label class="w2">توضیح<input data-v="note" value="${esc(x.note||'')}"></label>
   <button class="btn sm ghost x" type="button" data-fx2vrm="${i}" aria-label="حذف این مراجعه">✕</button></div>`}
function archiveVisitsHtml(A){const V=A.visits||[];const C=V.reduce((s,x)=>s+fx2Num(x.cost),0),P=V.reduce((s,x)=>s+fx2Num(x.paid),0);
  return `<h4 style="margin:6px 0 0">مراجعات، درمان‌ها و پرداخت‌ها به تفکیک تاریخ</h4><p class="note">هر ردیف یک روز مراجعه است. هزینه و پرداختی‌ها در پرونده‌ی بیمار و حسابداری ثبت می‌شوند (به‌عنوان مانده‌ی قبلی بیمار، نه موجودی صندوق امروز).</p>
   <datalist id="fx2Svcs">${(FX2SVC||[]).map(s=>`<option value="${esc(s)}">`).join('')}</datalist>
   <div id="fx2Vis">${V.map(archiveVisitRowHtml).join('')||'<p class="note">مراجعه‌ای وارد نشده.</p>'}</div>
   <button class="btn sm ghost" type="button" id="fx2VAdd">+ مراجعه / پرداخت</button>
   <p class="note" id="fx2Sum">جمع هزینه ${fa(C)} · جمع پرداختی ${fa(P)} · مانده ${fa(C-P)} تومان</p>`}
function readArchiveVisits(){return [...document.querySelectorAll('#fxArcSheet .fx2v')].map(r=>{const v=k=>(r.querySelector('[data-v="'+k+'"]')||{}).value||'';
  return {dayJ:v('day').trim(),day:parseJ(v('day')),svc:v('svc').trim(),teeth:v('teeth').trim(),doc:v('doc').trim(),cost:fx2Num(v('cost')),paid:fx2Num(v('paid')),method:v('method')||'cash',no:v('no').trim(),note:v('note').trim()}})}
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.closest||!t.closest('#fx2Vis'))return;const el=$('fx2Sum');if(!el)return;const V=readArchiveVisits(),C=V.reduce((s,x)=>s+x.cost,0),P=V.reduce((s,x)=>s+x.paid,0);el.textContent=`جمع هزینه ${fa(C)} · جمع پرداختی ${fa(P)} · مانده ${fa(C-P)} تومان`});
