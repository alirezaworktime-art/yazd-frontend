/* (8) GBR units per tooth of the sessions recorded before td2 (s.icnt['gn:UR4']; default 1) — td2 (surgery/td2-gbr.js): the surgery day now records only the session's totals */
/* (5) surgery day: doctor per tooth — pick the doctor, then tap the teeth he / she did (default: the section's assistant) */
const PL9D = () => { const L = SURG_ASSTS(), s = SURGEON(); if (s && !L.includes(s)) L.push(s); return L };
/* keep the per-tooth doctors across a redraw of the card: once before the card is made, once after */
function keepToothDoctorsBeforeRedraw(x) { try { if (SURG) { SURG.pl9st = SURG.pl9st || {}; if (SURG.st && SURG.st[x.id] && !SURG.pl9st[x.id]) SURG.pl9st[x.id] = Object.assign({}, SURG.st[x.id]) } } catch (e) { } }
function restoreToothDoctorsAfterRedraw(x) { try { if (SURG && SURG.pl9st && SURG.pl9st[x.id]) { SURG.st = SURG.st || {}; SURG.st[x.id] = SURG.pl9st[x.id] } } catch (e) { } }
/* renderSurgeryDoctorSplit and surgeryUnitDoctorState of (5): merged into surgery/pa5-assistant-per-tooth-non.js */
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('button'); if (!t || !SURG) return;
  if (t.dataset.pl9b) { e.stopImmediatePropagation(); const id = t.dataset.pl9b; SURG.pl9b = SURG.pl9b || {}; SURG.pl9b[id] = SURG.pl9b[id] === t.dataset.n ? '' : t.dataset.n; reSec(id); return }
  const set = (id, k, B) => { const a1 = SURG.sa[id] || SURG.asst || ''; SURG.pl9st = SURG.pl9st || {}; const m = SURG.pl9st[id] = SURG.pl9st[id] || {}; if (B === a1) delete m[k]; else m[k] = B; SURG.st = SURG.st || {}; SURG.st[id] = m };
  if (t.dataset.pl9u) { e.stopImmediatePropagation(); const [id, k] = t.dataset.pl9u.split('|'), B = (SURG.pl9b || {})[id]; if (!B) { toast('اول پزشک را از ردیف بالا بزنید.'); return } const a1 = SURG.sa[id] || SURG.asst || '', cur = ((SURG.pl9st || {})[id] || {})[k] || a1; set(id, k, cur === B ? a1 : B); SURG.dirty = true; reSec(id); return }
  if (t.dataset.pl9all) { e.stopImmediatePropagation(); const id = t.dataset.pl9all, B = (SURG.pl9b || {})[id]; if (!B) return; p5Units(SURG.s[id]).forEach(k => set(id, k, B)); SURG.dirty = true; reSec(id); return } }, true);});
