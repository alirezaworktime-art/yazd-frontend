/* ---------- arc9: پرونده‌های جا مانده (درخواست مالک ۱۷ آبان) — (۱) پزشک پیش‌فرض پونتیک/آنکاوری = «پزشک کلینیک»؛ (۲) عکس گرافی OPG/CBCT در فرم،
   پرونده و روز جراحی با نمایشگر زوم؛ (۳) سرجیکال گاید با نمودار دندان و اسکن فک بالا/پایین/هر دو (مبلغ = تعداد فک × تعرفه)؛ (۴) مرحله‌ی بعدی «منتظر کاشت ایمپلنت»
   → صف نوبت‌دهی جراحی منشی؛ (۵) بخیه در انتهای فرم (دارد/ندارد → جذبی/غیرجذبی)؛ (۶) تخفیف کلی سهم کلینیک (درصد/تومان) روی مانده‌ی بعد از تخفیف هر درمان؛
   (۷) جدول هزینه‌ها: تاریخ، شرح درمان، نام پزشک، تعداد × تعرفه، مبلغ کل (فرم و PDF). ---------- */
const A9 = { pend: [], scan: { U: 'فک بالا', L: 'فک پایین', B: 'هر دو فک' }, xr: ['opg', 'cbct'] };
/* (3) surgical guide: one amount per scanned jaw */
const a9Jaws = l => l.scan === 'B' ? 2 : 1;
function showGuideJawChoice(h, l) { if (!l || l.k !== 'sgd') return h;
  try { h = h.replace(/<p class="note a6tn">[\s\S]*?<\/p>/, m => `<p class="note a6tn">${l.teeth.length ? 'محل ایمپلنت‌ها روی گاید: ' + esc(toothTxt(l.teeth)) : 'دندان‌های محل ایمپلنت را بزنید (اختیاری)'} · مبلغ برای ${fa(a9Jaws(l))} فک</p><div class="grp a9scan"><span>اسکن کدام فک انجام شد</span><div class="chips" role="group">${['U', 'L', 'B'].map(s => `<button type="button" class="chip" data-a9scan="${s}" data-l="${l.id}" aria-pressed="${(l.scan || 'U') === s}">${A9.scan[s]}</button>`).join('')}</div></div>`) } catch (e) { } return h }

__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-a9scan]'); if (!t || !A6) return; e.preventDefault(); e.stopPropagation(); const l = A6.lines.find(x => x.id === t.dataset.l); if (!l) return; l.scan = t.dataset.a9scan; l.n = a9Jaws(l); A6.dirty = true; const sc = window.scrollY; a6Render(); window.scrollTo(0, sc) }, true);});
/* (5) suture at the end: has / has not, then absorbable / not */

__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-a9has],[data-a6sutf]'); if (!t || !A6 || !t.closest('.a6sutf')) return; if (t.dataset.a9has) { e.preventDefault(); e.stopPropagation(); A6.sut = A6.sut === 'non' ? 'non' : 'abs'; A6.lines.forEach(l => { l.sut = A6.sut }); A6.dirty = true } setTimeout(() => { const w = document.querySelector('#a6Root .a6sutf'); if (w && A6) w.outerHTML = paperFileSutureChoiceHtml(A6) }, 0) }, true);});
function readFileDiscountAndGuideJaws(S, j) { try { const a = ((j || {}).data || {}).arc || {}; if (a.gd && typeof a.gd === 'object') S.gd = { m: a.gd.m === 'p' ? 'p' : 'a', v: a.gd.v == null ? '' : String(a.gd.v) }; S.lines.forEach(l => { if (l.k === 'sgd') { l.scan = ['U', 'L', 'B'].includes(l.scan) ? l.scan : 'U'; l.n = a9Jaws(l) } }) } catch (e) { } }
/* the surgical guide and the kind of scan of each line go with the save */
function addPaperFileGuideAndScans(action, payload) {
  if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) { try { payload.arc.gd = A6.gd ? { m: A6.gd.m, v: A6.gd.v } : null; const by = {}; A6.lines.forEach(l => by[l.id] = l.scan); (payload.arc.lines || []).forEach(x => { if (by[x.id]) x.scan = by[x.id] }) } catch (e) { } } }
