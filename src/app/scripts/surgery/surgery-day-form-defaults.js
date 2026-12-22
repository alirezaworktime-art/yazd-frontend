/* ---------- m50d (owner, 2026-11-18): surgery day defaults — «این آخرین جلسه است» starts ticked, «فردا: چک بی‌حسی» starts unticked.
   A draft of the same day keeps its own follow-up ticks; the edit of a stored session (m43b) and paper files set their own values after this. Page only. ---------- */
/* asked before the sheet opens: opening restores the draft */
function hasSurgeryDraft(x) { try { return !!localStorage.getItem(SGDK(x && x.id)) } catch (e) { return false } }
function setSurgeryDayDefaults(hadDraft) {
  try { if (SURG && !SURG.arc) { const f = $('sg_fin'); if (f && !f.disabled && !SURG.dfin) f.checked = true; if (!(hadDraft && SURG.dirty)) { const n = document.querySelector('#viewSurg [data-fu="numb"]'); if (n && !n.disabled) n.checked = false } } } catch (e) { console.error('m50d', e) } }
