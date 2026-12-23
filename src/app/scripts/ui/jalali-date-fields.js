/* ---------- m6: the Jalali calendar opens on every date field (report from/to, accounting, inventory, lab, manager reports, …) + «پاک کردن» in the calendar ---------- */
const JALALI_DATE_INPUT_IDS = new Set(['ae_day','ap_from','ap_to','ar_from','ar_to','by_day','fi_day','fxa_due','gs_lockDay','h_date','i2Day','i2From','i2To','i9From','i9To','ic_first','ivDay','l2rf','l2rt','l5lf','l5lt','l5rf','l5rt','l5to','l6flf','l6flt','l6ft','l6mf','l6mt','l8eFrom','l8eTo','lo_due','m1From','m1To','mrFrom','mrTo','mv_day','p2_until','pr_day','py_day','vf_day','xf_day']);
const readLabelText = el => { const L = el.closest && el.closest('label'); if (!L) return ''; let t = ''; L.childNodes.forEach(n => { if (n.nodeType === 3) t += n.textContent }); return t.replace(/\s+/g, ' ').trim() };
function isJalaliDateInput(el) {
  if (!el || el.tagName !== 'INPUT' || el.disabled || el.dataset.jd !== undefined || el.dataset.nojd !== undefined) return false;
  const ty = (el.getAttribute('type') || 'text').toLowerCase(); if (!['text', 'search', 'tel', ''].includes(ty)) return false;
  if (JALALI_DATE_INPUT_IDS.has(el.id) || el.dataset.pf === 'from' || el.dataset.pf === 'to') return true;
  const t = readLabelText(el); return /تاریخ|سررسید/.test(t) || /^(از|تا)\s*\*?$/.test(t);
}
const markJalaliDateInput = e => { const t = e.target; if (isJalaliDateInput(t)) t.dataset.jd = '1' };
__onReady(()=>{window.addEventListener('pointerdown', markJalaliDateInput, true);
window.addEventListener('focusin', markJalaliDateInput, true);
window.addEventListener('mousedown', markJalaliDateInput, true);
/* «پاک کردن» next to «امروز» */
window.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('.fx2dp button[data-dpc]'); if (!b || !datePickerState) return; e.preventDefault(); e.stopImmediatePropagation(); const i = datePickerState.inp; i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); closeJalaliDatePicker() }, true);});
