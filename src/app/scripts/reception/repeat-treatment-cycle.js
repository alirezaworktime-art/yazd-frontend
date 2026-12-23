/* ---------- ex1: استثناهای روند (تصمیم‌های مالک ۱۶ آبان) — فقط افزوده؛ محاسبه‌ها و ذخیره‌ی قبلی دست نخورده ----------
   a) ارجاع به جراح بدون برند: همان‌جا برگه‌ی برند باز می‌شود   b) مانده‌ی حساب هنگام «ادامه نمی‌دهد»: بخشیده شد / وصول شود
   c) دوره‌ی درمان تازه برای بیمار تمام‌شده   e) فیکسچر امانی/شخصی وقتی انبار صفر است   f) «فیل اولیه» با/بی کاشت دوباره، قیمت «کاشت مجدد»
   g) جایگزین چک شماره‌ی …   h) تعطیلات رسمی در تنظیمات؛ امضاکننده‌ی رضایت‌نامه (ولی/قیم) */
let previousFileId = null;
const isTreatmentFinished = j => { try { const pr = j.pros || null, sg = j.surg || null; return !!((pr && pr.stage === 'done') || (sg && sg.finished && !pr)); } catch (e) { return false } };
function addTreatmentCycleLinks() { if (!currentPatientFile || !currentPatientFile.j) return; const d = currentPatientFile.j.data || {}, h = d.h || {}, kv = document.querySelector('#pfSheet .pf-head .kv'); if (!kv) return;
    const L = []; if (h.prev) L.push(`<span>دوره‌ی قبلی</span><span><button type="button" class="btn sm ghost" data-ex1open="${esc(h.prev)}">پرونده‌ی قبلی${h.prevJ ? ' (' + esc(h.prevJ) + ')' : ''}</button></span>`);
    (Array.isArray(d.next) ? d.next : []).forEach((id, i) => L.push(`<span>دوره‌ی بعدی</span><span><button type="button" class="btn sm ghost" data-ex1open="${esc(id)}">پرونده‌ی بعدی${d.next.length > 1 ? ' ' + formatNumber(i + 1) : ''}</button></span>`));
    if (currentRole === 'staff' && isTreatmentFinished(currentPatientFile.j) && !(Array.isArray(d.next) && d.next.length)) L.push(`<span>درمان تازه</span><span><button type="button" class="btn sm" data-ex1new="1">دوره‌ی درمان تازه</button></span>`);
    if (L.length) kv.insertAdjacentHTML('beforeend', L.join('')) }

__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-ex1open],[data-ex1new]'); if (!t) return; e.preventDefault(); e.stopPropagation();
  if (t.dataset.ex1open) { const id = t.dataset.ex1open; try { $('pfSheet').hidden = true } catch (x) { } openFile(id); return }
  if (t.dataset.ex1new && currentPatientFile) { const h = ((currentPatientFile.j || {}).data || {}).h || {}; sendToDoctor(currentPatientFile.id, h.name || currentPatientFile.j.name || '', h.phone || '') } }, true);});
