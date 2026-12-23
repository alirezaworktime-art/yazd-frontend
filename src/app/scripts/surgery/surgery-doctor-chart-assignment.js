/* ---------- surgery day «پزشک انجام‌دهنده» (td4, owner 2026-12-21; was m9's «قلم پزشک» row on top): every treatment card has its own doctor menu; pick a doctor, then tap the teeth/areas he/she did on that card's chart → those units are his/hers (badge with the initial, colour per doctor); switch the menu to mark another doctor's units. Unmarked units = the surgeon. Implants / All on X / overdenture / subperiosteal stay with the surgeon. Also: VIP/GBR/CGF quadrants and sinus «راست/چپ» in the chart's view: patient's right on the LEFT of the screen ---------- */
const DOCTOR_COLORS = ['#0f766e', '#b45309', '#7c3aed', '#be123c', '#1d4ed8', '#4d7c0f', '#0e7490'];
const listChartDoctors = () => listSurgeryDoctors();
const getDoctorColor = n => { const i = listChartDoctors().indexOf(n); return DOCTOR_COLORS[(i < 0 ? 6 : i) % DOCTOR_COLORS.length] };
const getDoctorInitial = n => (String(n || '').replace(/^(دکتر|د\.)\s*/, '').trim()[0] || '?');
const canAssignSectionDoctor = id => !!(surgeryDay && !surgeryDay.arc && !SURGEON_ONLY_SECTIONS.includes(id) && PLAN_SECTION_BY_ID[id]);
const getDefaultUnitDoctor = id => getSurgerySheetSurgeon(); /* td1 (owner, 2026-12-14): a unit without a doctor mark is the surgeon's (session pv 2), whoever assisted */
const getUnitDoctor = (id, k) => (((surgeryDay.pl9st || {})[id] || {})[k]) || getDefaultUnitDoctor(id);
/* the doctor a tap on this card's chart marks: the card's «پزشک انجام‌دهنده» menu (SURG.sa[id]); empty = the surgeon */
const surgerySectionPen = id => ((surgeryDay && surgeryDay.sa) || {})[id] || getDefaultUnitDoctor(id);
function setSurgerySectionDoctor(id, k, who) { const a1 = getDefaultUnitDoctor(id); surgeryDay.pl9st = surgeryDay.pl9st || {}; const m = surgeryDay.pl9st[id] = surgeryDay.pl9st[id] || {}; if (!who || who === a1) delete m[k]; else m[k] = who; surgeryDay.st = surgeryDay.st || {}; surgeryDay.st[id] = m }
const isUnitSelected = (id, k) => { const s = surgeryDay && surgeryDay.s && surgeryDay.s[id]; return !!(s && ((s.sel && s.sel[k]) || (s.isel && s.isel[k]))) };
/* the card's doctor menu: renderSurgerySectionAssistantSelect (surgery/plan-form-render.js); the short legend «کدام پزشک کدام دندان» inside the card: renderSurgeryDoctorSplit (surgery/assistant-per-tooth.js) */
/* badge on every chosen tooth / area */
function addDoctorBadges(x, h) { try { if (!x || !canAssignSectionDoctor(x.id)) return h;
  h = h.replace(/(<button\b[^>]*>)([\s\S]*?)(<\/button>)/g, (m, o, inner, c) => { const sid = /data-(?:sid|isid)="([^"]+)"/.exec(o), k = /data-(?:k|ik)="([^"]+)"/.exec(o); if (!sid || !k || sid[1] !== x.id || !/aria-pressed="true"/.test(o) || / disabled[\s>=]/.test(o)) return m;
    const n = getUnitDoctor(x.id, k[1]); if (!n) return m; const col = getDoctorColor(n); return o.replace(/class="/, 'class="m9w ').replace(/^<button\b/, `<button style="--c:${col}"`).replace(/title="[^"]*"/, '') .replace(/>$/, ` title="${esc(n)}">`) + inner + `<i class="m9d">${esc(getDoctorInitial(n))}</i>` + c }) } catch (e) { } return h }

__onReady(()=>{document.addEventListener('click', e => { if (!surgeryDay) return; const t = e.target.closest && e.target.closest('button'); if (!t) return;
  if (!t.closest('#surgSecs') || t.disabled) return; const id = t.dataset.sid || t.dataset.isid, k = t.dataset.k || t.dataset.ik; if (!id || !k || !canAssignSectionDoctor(id)) return; const pen = surgerySectionPen(id);
  if (isUnitSelected(id, k) && getUnitDoctor(id, k) !== pen) { e.preventDefault(); e.stopImmediatePropagation(); setSurgerySectionDoctor(id, k, pen); surgeryDay.dirty = true; rerenderPlanSection(id); return }
  setTimeout(() => { try { if (!surgeryDay) return; if (isUnitSelected(id, k)) setSurgerySectionDoctor(id, k, pen); else setSurgerySectionDoctor(id, k, ''); rerenderPlanSection(id) } catch (x) { } }, 0) }, true);});
