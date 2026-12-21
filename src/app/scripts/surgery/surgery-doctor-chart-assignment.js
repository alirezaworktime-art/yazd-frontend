/* ---------- surgery day «پزشک انجام‌دهنده» (td4, owner 2026-12-21; was m9's «قلم پزشک» row on top): every treatment card has its own doctor menu; pick a doctor, then tap the teeth/areas he/she did on that card's chart → those units are his/hers (badge with the initial, colour per doctor); switch the menu to mark another doctor's units. Unmarked units = the surgeon. Implants / All on X / overdenture / subperiosteal stay with the surgeon. Also: VIP/GBR/CGF quadrants and sinus «راست/چپ» in the chart's view: patient's right on the LEFT of the screen ---------- */
const M9C = ['#0f766e', '#b45309', '#7c3aed', '#be123c', '#1d4ed8', '#4d7c0f', '#0e7490'];
const m9Docs = () => PL9D();
const m9Col = n => { const i = m9Docs().indexOf(n); return M9C[(i < 0 ? 6 : i) % M9C.length] };
const m9Ini = n => (String(n || '').replace(/^(دکتر|د\.)\s*/, '').trim()[0] || '?');
const m9On = id => !!(SURG && !SURG.arc && !SOLO.includes(id) && SEC[id]);
const m9A1 = id => td1Surg(); /* td1 (owner, 2026-12-14): a unit without a doctor mark is the surgeon's (session pv 2), whoever assisted */
const m9Who = (id, k) => (((SURG.pl9st || {})[id] || {})[k]) || m9A1(id);
/* the doctor a tap on this card's chart marks: the card's «پزشک انجام‌دهنده» menu (SURG.sa[id]); empty = the surgeon */
const surgerySectionPen = id => ((SURG && SURG.sa) || {})[id] || m9A1(id);
function setSurgerySectionDoctor(id, k, who) { const a1 = m9A1(id); SURG.pl9st = SURG.pl9st || {}; const m = SURG.pl9st[id] = SURG.pl9st[id] || {}; if (!who || who === a1) delete m[k]; else m[k] = who; SURG.st = SURG.st || {}; SURG.st[id] = m }
const m9Sel = (id, k) => { const s = SURG && SURG.s && SURG.s[id]; return !!(s && ((s.sel && s.sel[k]) || (s.isel && s.isel[k]))) };
/* the card's doctor menu: renderSurgerySectionAssistantSelect (surgery/plan-form-render.js); the short legend «کدام پزشک کدام دندان» inside the card: renderSurgeryDoctorSplit (surgery/assistant-per-tooth.js) */
/* badge on every chosen tooth / area */
{ const _s = sectionHTML; sectionHTML = function (x) { let h = _s.apply(this, arguments); try { if (!x || !m9On(x.id)) return h;
  h = h.replace(/(<button\b[^>]*>)([\s\S]*?)(<\/button>)/g, (m, o, inner, c) => { const sid = /data-(?:sid|isid)="([^"]+)"/.exec(o), k = /data-(?:k|ik)="([^"]+)"/.exec(o); if (!sid || !k || sid[1] !== x.id || !/aria-pressed="true"/.test(o) || / disabled[\s>=]/.test(o)) return m;
    const n = m9Who(x.id, k[1]); if (!n) return m; const col = m9Col(n); return o.replace(/class="/, 'class="m9w ').replace(/^<button\b/, `<button style="--c:${col}"`).replace(/title="[^"]*"/, '') .replace(/>$/, ` title="${esc(n)}">`) + inner + `<i class="m9d">${esc(m9Ini(n))}</i>` + c }) } catch (e) { } return h } }
__onReady(()=>{document.addEventListener('click', e => { if (!SURG) return; const t = e.target.closest && e.target.closest('button'); if (!t) return;
  if (!t.closest('#surgSecs') || t.disabled) return; const id = t.dataset.sid || t.dataset.isid, k = t.dataset.k || t.dataset.ik; if (!id || !k || !m9On(id)) return; const pen = surgerySectionPen(id);
  if (m9Sel(id, k) && m9Who(id, k) !== pen) { e.preventDefault(); e.stopImmediatePropagation(); setSurgerySectionDoctor(id, k, pen); SURG.dirty = true; reSec(id); return }
  setTimeout(() => { try { if (!SURG) return; if (m9Sel(id, k)) setSurgerySectionDoctor(id, k, pen); else setSurgerySectionDoctor(id, k, ''); reSec(id) } catch (x) { } }, 0) }, true);});
