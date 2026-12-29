/* GBR units per tooth of older sessions (s.icnt['gn:UR4']; default 1); the surgery day records only the session's totals (surgery/surgery-day-gbr-totals.js) */
/* surgery day: doctor per tooth — pick the doctor, then tap the teeth he / she did (default: the section's assistant) */
const listSurgeryDoctors = () => { const L = SURG_ASSTS(), s = getDefaultSurgeon(); if (s && !L.includes(s)) L.push(s); return L };
/* the doctors marked per unit on this form ({ section: { unit: doctor } }); it starts with every mark of the recorded session or draft (surgeryDay.st), not only those of the card opened first:
   a card that is never opened keeps its doctors */
const getMarkedUnitDoctors = () => surgeryDay.pl9st = surgeryDay.pl9st || JSON.parse(JSON.stringify(surgeryDay.st || {}));
/* keep the per-tooth doctors across a redraw of the card: once before the card is made, once after */
function keepToothDoctorsBeforeRedraw(x) { try { if (surgeryDay) { getMarkedUnitDoctors(); if (surgeryDay.st && surgeryDay.st[x.id] && !surgeryDay.pl9st[x.id]) surgeryDay.pl9st[x.id] = Object.assign({}, surgeryDay.st[x.id]) } } catch (e) { } }
function restoreToothDoctorsAfterRedraw(x) { try { if (surgeryDay && surgeryDay.pl9st && surgeryDay.pl9st[x.id]) { surgeryDay.st = surgeryDay.st || {}; surgeryDay.st[x.id] = surgeryDay.pl9st[x.id] } } catch (e) { } }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('button'); if (!t || !surgeryDay) return;
  if (t.dataset.pl9b) { e.stopImmediatePropagation(); const id = t.dataset.pl9b; surgeryDay.pl9b = surgeryDay.pl9b || {}; surgeryDay.pl9b[id] = surgeryDay.pl9b[id] === t.dataset.n ? '' : t.dataset.n; rerenderPlanSection(id); return }
  const set = (id, k, B) => { const a1 = surgeryDay.sa[id] || surgeryDay.asst || ''; const M = getMarkedUnitDoctors(), m = M[id] = M[id] || {}; if (B === a1) delete m[k]; else m[k] = B; surgeryDay.st = surgeryDay.st || {}; surgeryDay.st[id] = m };
  if (t.dataset.pl9u) { e.stopImmediatePropagation(); const [id, k] = t.dataset.pl9u.split('|'), B = (surgeryDay.pl9b || {})[id]; if (!B) { toast('اول پزشک را از ردیف بالا بزنید.'); return } const a1 = surgeryDay.sa[id] || surgeryDay.asst || '', cur = ((surgeryDay.pl9st || {})[id] || {})[k] || a1; set(id, k, cur === B ? a1 : B); surgeryDay.dirty = true; rerenderPlanSection(id); return }
  if (t.dataset.pl9all) { e.stopImmediatePropagation(); const id = t.dataset.pl9all, B = (surgeryDay.pl9b || {})[id]; if (!B) return; listSectionUnits(surgeryDay.s[id]).forEach(k => set(id, k, B)); surgeryDay.dirty = true; rerenderPlanSection(id); return } }, true);});
