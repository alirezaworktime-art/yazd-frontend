/* ---------- m10: full-flow check fixes (owner, 2026-11-11) — (1) surgery card doctor («پزشک انجام‌دهنده»): tapping a tooth already chosen (e.g. from the plan) with another doctor picked now gives it to that doctor instead of dropping it · (2) cheques printed from «تعیین تکلیف مالی» carry the chosen «در وجه» · (3) first cheque date defaults to one month from today; the lab work-order sheet takes the file number · (4) «تعیین تکلیف مالی پروتز» on try-in / delivery appointment cards · (5) «پزشک این جلسه» in every prosthesis session (share goes to him/her; default = last pick) · (6) prosthesis sections («فقط روکش»، «روکش موقت») are not pre-ticked on the surgery day ---------- */
/* 1 — chart teeth toggle on pointerdown (drag-select), so the pen works there too */
let M10SW = null;
const m10Pt = e => { const t = e.target.closest && e.target.closest('#surgSecs .chart .t[data-sid]'); if (!t || t.disabled) return null; const id = t.dataset.sid, k = t.dataset.k; return (id && k && m9On(id)) ? { t, id, k } : null };
__onReady(()=>{window.addEventListener('pointerdown', e => { try { if (!SURG || e.button > 0) return; const o = m10Pt(e); if (!o) return; const pen = surgerySectionPen(o.id);
  if (m9Sel(o.id, o.k) && m9Who(o.id, o.k) !== pen) { e.preventDefault(); e.stopImmediatePropagation(); M10SW = { t: o.t, at: Date.now() }; setSurgerySectionDoctor(o.id, o.k, pen); SURG.dirty = true; reSec(o.id) } } catch (x) { } }, true);
['pointerup', 'pointercancel'].forEach(ev => window.addEventListener(ev, () => { try { if (!SURG || typeof DRAG === 'undefined' || !DRAG || !m9On(DRAG.sid)) return; const id = DRAG.sid, P = (DRAG.path || []).slice(), pen = surgerySectionPen(id); if (!P.length) return;
  setTimeout(() => { try { P.forEach(k => setSurgerySectionDoctor(id, k, m9Sel(id, k) ? pen : '')); reSec(id) } catch (x) { } }, 0) } catch (x) { } }, true));
window.addEventListener('click', e => { try { if (!SURG) return; const t = e.target.closest && e.target.closest('button'); if (!t) return;
  if (M10SW && Date.now() - M10SW.at < 900 && (t === M10SW.t || (t.dataset.sid && t.dataset.sid === M10SW.t.dataset.sid && t.dataset.k === M10SW.t.dataset.k))) { e.preventDefault(); e.stopImmediatePropagation(); M10SW = null; return }
  if (t.disabled || !t.closest('#surgSecs')) return;
  const id = t.dataset.sid || t.dataset.isid, k = t.dataset.k || t.dataset.ik; if (!id || !k || !m9On(id)) return; const pen = surgerySectionPen(id);
  if (t.dataset.isid && m9Sel(id, k) && m9Who(id, k) !== pen) { e.preventDefault(); e.stopImmediatePropagation(); setSurgerySectionDoctor(id, k, pen); SURG.dirty = true; reSec(id) } } catch (x) { } }, true);});
/* 6 */
function clearProsthesisMarksOfSurgery(){try { if (SURG && !SURG.arc) { let ch = 0; SECTIONS.filter(x => x.pros).forEach(x => { const s = SURG.s && SURG.s[x.id]; if (!s) return;
  ['sel', 'isel'].forEach(f => { if (s[f] && typeof s[f] === 'object') Object.keys(s[f]).forEach(k => { if (s[f][k]) { s[f][k] = false; ch = 1 } }) }); if (s.jc) { if (s.jc.U || s.jc.L) ch = 1; s.jc = { U: '', L: '' } } if (s.cnt) { s.cnt = ''; ch = 1 }
  if (SURG.need) delete SURG.need[x.id]; if (SURG.openSecs) SURG.openSecs.delete(x.id) }); if (ch) renderSurg() } } catch (e) { }}
