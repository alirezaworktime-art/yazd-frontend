/* ---------- owner, 2026-12-12: healing for patients who only have the implants placed here («فقط پایه ایمپلنت», h.iOnly) ----------
   The prosthesis part of such a plan is 0, so the healing abutments must be charged in the surgery part:
   number of implants (implant row + All on X + overdenture bases) × the tariff «هیلینگ · هر واحد» (settings: prices.io_heal).
   Since 2026-12-26 the surgery day charges it, not the plan; the tariff is fixed in the file (imp.ip.ioh) with the first surgery session. */
/* surgery day: implants placed in the sessions × the plan's healing tariff */
/* a session that recorded its healings (ses.hl, any patient: «فقط پایه» or overdenture bases) is charged that count; an older «فقط پایه» session
   without it, its implants */
function surgeryHealingDepositAmount(rec, sessions) { const S = rec && rec.s; if (!S || !S.imp || !(S._io || (sessions || []).some(ss => ss && ss.hl != null && ss.hl !== ''))) return 0;
  const p = planHealingPrice(S); let a = 0; (sessions || []).forEach(ss => { try { if (ss && (Number(ss.hlr) || (Number(ss.rh) > 1 && Array.isArray(ss.hlk)))) { a += healingCountAmount(ss, p); return } a += p * (ss && ss.hl != null && ss.hl !== '' ? parseNumber(ss.hl) : planImplantCount(restorePlanSections(ss.s || {})) * (S._io ? 1 : 0)) } catch (e) { } }); return a } /* the healings closed that day (ses.hl); a session saved before it: its implants */
/* the healing price of the file, one for all its sessions: the plan's (0 too), else the settings; the server fixes it in the plan with the first surgery session */
const planHealingPrice = S => { const ip = (S.imp && S.imp.ip) || {}; return String(ip.ioh == null ? '' : ip.ioh).trim() !== '' ? parseNumber(ip.ioh) : getHealingTariff() };
/* the healings of a session at the price p: ses.hl of them, those of its re-implanted teeth at half, in any section (implant, All on X, overdenture), as the
   invoice counts them; charged by count (ses.hlr): as many as it has re-implanted teeth, else the ticked ones (ses.hlk) */
function healingCountAmount(ss, p) { const n = parseNumber(ss.hl), im = ss.imp || {}, h = Number(ss.rh) ? Math.min(n, Object.keys(im).filter(k => im[k] && im[k].rs === 'redo' && isTooth(k) && (Number(ss.hlr) || ss.hlk.includes(k))).length) : 0; return (n - h) * p + h * Math.round(p / 2) }
/* how the healing of a patient starts on the surgery day: the type of a plan agreed with healing in it (the type left in a plan with the tick off was never used), else a
   cost — a deposit for «فقط پایه ایمپلنت» patients and plans with overdenture bases */
const defaultHealingMode = (S, iOnly) => planHealingByCount(S) ? planHealingMode(S) : iOnly || planOverdentureBases(S) ? 'd' : 'c';
/* owner, 2026-12-26: healing is not part of the treatment plan any more, only the surgery day charges it (surgery/surgery-healing-deposit.js). A plan not agreed with
   the patient yet, written while the plan still had the tick, loses its healing here, before the form is drawn and priced. A plan agreed with healing in its total
   keeps it, amount for amount. */
const isPlanHealingKept = r => (['confirmed', 'modified'].includes(r.status || '') && !r.paperOnly) || ((r.surg || {}).sessions || []).some(x => x && !x.arc);
function takeHealingOutOfPlans() { if (!planForm || !planForm.h || surgeryDay || isPlanHealingKept(planForm)) return; const paper = ((planForm.surg || {}).sessions || []).length > 0;
  [planForm.s, planForm.s2].concat(planForm.sx || []).forEach(S => { const ip = S && S.imp && S.imp.ip; if (!ip) return; ['hlc', 'hlm', 'hlmh', 'iohn'].concat(paper ? [] : ['ioh']).forEach(k => { delete ip[k] }) }) } /* the price of a paper file's own sessions stays */
/* a plan never agreed with the patient is counted to the toman from now on (pay.exact, roundPlanAmount); set before the form is drawn and priced, saved with
   the plan. An agreed plan keeps its rules, but for the cash discount: exact from its next save on when the server says so (_discountTurnsExact). A paper file (r.paperOnly) is stored as confirmed, but no plan was agreed on this site yet: its first plan is a new one */
function markPlanExactAmounts() { if (!planForm || !planForm.pay || surgeryDay) return; if (!['confirmed', 'modified'].includes(planForm.status || '') || planForm.paperOnly) planForm.pay.exact = 1; else if (planForm._discountTurnsExact && Number(planForm.pay.exact) !== 1) planForm.pay.discExact = 1 }
/* where the healing line goes: under the «فقط ...» tag, else inside the card of the plan's implants */
function findHealingFormPlace(S) { const t = $('pl11Tag'); if (t) return { el: t, at: 'afterend' };
  const el = ['imp', 'aox', 'ovd'].filter(k => S[k] && PLAN_SECTION_BY_ID[k] && getSectionQuantity(S[k], PLAN_SECTION_BY_ID[k])).map(k => document.querySelector('#viewForm [data-sec="' + k + '"]')).find(x => x && !x.hidden); return el ? { el, at: 'beforeend' } : null }
/* an agreed plan with healing in its total says so, nothing to change: the plan on screen (getActiveSections(): plan 1 or a second plan) */
function renderPlanHealingLine() { const old = $('planHealLine'); if (old) old.remove(); const S = planForm && planForm.h && !surgeryDay ? getActiveSections() : null, h = S && planHealingInTotal({ s: S }) ? calcPlanHealing({ s: S }) : null, P = h && findHealingFormPlace(S); if (!P) return;
  P.el.insertAdjacentHTML(P.at, `<div class="banner info" id="planHealLine"><b>هزینه هیلینگ</b>: ${formatNumber(h.n)} عدد × ${formatNumber(h.p)} = <b>${formatNumber(h.amt)}</b> تومان<span class="planheal-note">در مبلغ این طرح تأییدشده هست و روز جراحی دوباره گرفته نمی‌شود.</span></div>`) }
/* the plan PDF / views: one line of the healing in the total of a plan agreed with it */
function implantOnlyHealingLine(r) { const h = calcPlanHealing(r); if (!h || h.on !== '1' || !h.amt) return ''; if (h.mode) return `هزینه هیلینگ: ${formatNumber(h.n)} عدد × ${formatNumber(h.p)} = ${formatNumber(h.amt)} تومان — جزو هزینه‌ی درمان (پارت جراحی)${h.mode === 'd' ? '؛ امانی: با برگرداندن هیلینگ پس داده می‌شود' : ''}`;
  return `هزینه هیلینگ: ${formatNumber(h.n)} عدد × ${formatNumber(h.p)} = ${formatNumber(h.amt)} تومان — جزو هزینه‌ی درمان (پارت جراحی)؛ امانی: روز جراحی به تعداد هیلینگ بسته‌شده حساب و با برگرداندن هیلینگ پس داده می‌شود`; }
