/* ---------- owner, 2026-12-12: healing for patients who only have the implants placed here («فقط پایه ایمپلنت», h.iOnly) ----------
   The prosthesis part of such a plan is 0, so the healing abutments must be charged in the surgery part:
   number of implants (implant row + All on X + overdenture bases) × the tariff «هیلینگ · هر واحد» (settings: prices.io_heal).
   The tariff is kept in the plan (imp.ip.ioh) the first time it is priced, so a later change of the settings does not move a confirmed plan;
   the consultant may change the count (imp.ip.iohn) and the amount per unit in the form. The surgery day charges the implants placed, same tariff. */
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
/* the default of a plan not agreed with the patient yet: «هزینه هیلینگ» ticked, as a cost — a deposit for «فقط پایه ایمپلنت» plans and plans with overdenture
   bases. The type follows the plan until someone picks it (imp.ip.hlmh). An agreed plan is never changed here. Set before the form is drawn and
   priced, because the healing is in the plan's total. */
const defaultHealingMode = S => (planForm.h && planForm.h.iOnly) || planOverdentureBases(S) ? 'd' : 'c';
function setPlanHealingDefaults() { if (!planForm || !planForm.h || surgeryDay || ['confirmed', 'modified'].includes(planForm.status || '')) return;
  [planForm.s].concat(planForm.sx || []).forEach(S => { if (!S || !S.imp || !planImplantCount(S)) return; const ip = S.imp.ip = S.imp.ip || {};
    if (!planHealingMode(S)) { ip.hlc = '1'; ip.hlm = defaultHealingMode(S) } else if (ip.hlmh !== '1') ip.hlm = defaultHealingMode(S);
    if (String(ip.ioh == null ? '' : ip.ioh).trim() === '' && getHealingTariff()) ip.ioh = String(getHealingTariff()) }) }
/* a plan never agreed with the patient is counted to the toman from now on (pay.exact, roundPlanAmount); set before the form is drawn and priced, saved with
   the plan. An agreed plan is never changed here. A paper file (r.paperOnly) is stored as confirmed, but no plan was agreed on this site yet: its first plan is a new one */
function markPlanExactAmounts() { if (!planForm || !planForm.pay || surgeryDay || (['confirmed', 'modified'].includes(planForm.status || '') && !planForm.paperOnly)) return; planForm.pay.exact = 1 }
/* a surgery session is recorded for the plan (planForm.surg): the healing price is fixed, and with a healing in it the tick and the type too (server: healingMarkGuard) */
function getHealingLocks(S) { const L = (((planForm && planForm.surg) || {}).sessions || []).filter(x => x && !x.arc), typed = x => x.hl != null && x.hl !== '';
  return S !== planForm.s ? {} : { mark: L.some(x => typed(x) && parseNumber(x.hl) > 0), price: planHealingMark(S) !== '0' && L.some(x => typed(x) || (planForm.h.iOnly && planImplantCount(restorePlanSections(x.s || {})) > 0)) } }
/* where the healing line goes: under the «فقط ...» tag, else inside the card of the plan's implants */
function findHealingFormPlace(S) { const t = $('pl11Tag'); if (t) return { el: t, at: 'afterend' };
  const el = ['imp', 'aox', 'ovd'].filter(k => S[k] && PLAN_SECTION_BY_ID[k] && getSectionQuantity(S[k], PLAN_SECTION_BY_ID[k])).map(k => document.querySelector('#viewForm [data-sec="' + k + '"]')).find(x => x && !x.hidden); return el ? { el, at: 'beforeend' } : null }
/* the line of the form: the tick, cost or deposit, the count and the amount per unit */
/* the tick belongs to the plan on screen (getActiveSections(): plan 1 or a second plan), each plan keeps its own mark */
function renderImplantOnlyHealingForm() { const old = $('cl15Heal'), S = planForm && !surgeryDay ? getActiveSections() : null; if (!planForm || !planForm.h || !S || !S.imp || surgeryDay || !(planForm.h.iOnly || planImplantCount(S))) { if (old) old.remove(); return }
  const ip = S.imp.ip = S.imp.ip || {}, mode = planHealingMode(S), before = !mode && !planForm.h.iOnly && !planOverdentureBases(S); /* before: an agreed plan from before this rule, without healing */
  if (!before && String(ip.ioh == null ? '' : ip.ioh).trim() === '' && getHealingTariff()) ip.ioh = String(getHealingTariff());
  const h = calcPlanHealing({ s: S }) || { n: planImplantCount(S), p: parseNumber(ip.ioh), amt: 0, on: planHealingMark(S) }, ed = currentRole === 'consultant' || currentRole === 'manager', et = ed || currentRole === 'doctor', lock = getHealingLocks(S), on = h.on === '1', off = before || h.on === '0';
  const note = off ? (before ? 'در این طرح تأییدشده هیلینگ حساب نشده است' : 'هیلینگ حساب نمی‌شود') : mode ? 'جزو هزینه‌ی درمان (پارت جراحی)' + (mode === 'd' ? '؛ امانی: با برگرداندن هیلینگ پس داده می‌شود' : '؛ برگشت‌پذیر نیست') : on ? 'جزو هزینه‌ی درمان (پارت جراحی)؛ امانی: روز جراحی به تعداد هیلینگ بسته‌شده حساب و با برگرداندن هیلینگ پس داده می‌شود' : 'طرح قدیمی: برآورد، جدا از هزینه‌ی درمان؛ روز جراحی به تعداد هیلینگ بسته‌شده گرفته می‌شود';
  const kind = (v, l) => `<label class="cl15k"><input type="radio" name="cl15mode" data-cl15h="mode" value="${v}"${mode === v ? ' checked' : ''}${et && !lock.mark ? '' : ' disabled'}> ${l}</label>`;
  const html = `<div class="banner info cl15heal" id="cl15Heal"><label class="pwshow cl15on"><input type="checkbox" data-cl15h="on"${on ? ' checked' : ''}${et && !lock.mark ? '' : ' disabled'}> <b>هزینه هیلینگ</b></label>${off || !mode ? '' : ` <span class="cl15ks" role="radiogroup" aria-label="نوع هیلینگ">${kind('c', 'هزینه')}${kind('d', 'امانی')}</span>`}${off ? '' : ` <span class="cl15c">تعداد <input class="cl15n" inputmode="numeric" data-cl15h="n" value="${esc(String(ip.iohn == null || ip.iohn === '' ? '' : ip.iohn))}" placeholder="${formatNumber(h.n0 == null ? planImplantCount(S) : h.n0)}"${ed ? '' : ' disabled'}></span> × <input class="price cl15p" inputmode="numeric" data-cl15h="p" value="${esc(lock.price ? parseNumber(planHealingPrice(S)).toLocaleString('en-US') : fmtInput(ip.ioh || ''))}" placeholder="تعرفه"${ed && !lock.price ? '' : ' disabled'}> <span class="cl15t">= <b>${formatNumber(h.amt || 0)}</b> تومان</span>`}<span class="cl15m">${note}${lock.price && !off ? '؛ تعرفه با ثبت جراحی ثابت شده است' : ''}</span>${off || h.p || lock.price ? '' : '<span class="cl15w">تعرفه‌ی هیلینگ در تنظیمات خالی است</span>'}</div>`;
  const P = findHealingFormPlace(S), A = document.activeElement; if (!P) { if (old) old.remove(); return }
  const there = old && (P.at === 'afterend' ? old.previousElementSibling === P.el : old.parentElement === P.el); if (old && !there) old.remove();
  if (there) { if (!old.contains(A) || ['on', 'mode'].includes(A.dataset.cl15h)) { const k = old.contains(A) ? A.dataset.cl15h : ''; old.outerHTML = html; if (k) { const x = document.querySelector('#cl15Heal [data-cl15h="' + k + '"]' + (k === 'mode' ? ':checked' : '')); if (x) x.focus({ preventScroll: true }) } }
    else { const t = old.querySelector('.cl15t b'); if (t) t.textContent = formatNumber(h.amt || 0) } return }
  P.el.insertAdjacentHTML(P.at, html) }
__onReady(()=>{document.addEventListener('input', e => { const i = e.target.closest && e.target.closest('[data-cl15h]'); const S = i && planForm && !surgeryDay ? getActiveSections() : null; if (!S || !S.imp) return; const ip = S.imp.ip = S.imp.ip || {}, k = i.dataset.cl15h;
  if (k === 'on') { ip.hlc = i.checked ? '1' : '0'; if (!planHealingMode(S)) ip.hlm = defaultHealingMode(S) } else if (k === 'mode') { ip.hlm = i.value === 'd' ? 'd' : 'c'; ip.hlmh = '1' } else if (k === 'n') ip.iohn = String(i.value).trim() === '' ? '' : String(parseNumber(i.value)); else ip.ioh = String(parseNumber(i.value) || ''); markPlanChanged(); recalcPlanForm(); try { renderImplantOnlyHealingForm() } catch (x) { } });});
/* the plan PDF / views: one line of what the healing amount is */
function implantOnlyHealingLine(r) { const h = calcPlanHealing(r); if (h && h.on === '0') return ''; if (h && h.amt && h.mode) return `هزینه هیلینگ: ${formatNumber(h.n)} عدد × ${formatNumber(h.p)} = ${formatNumber(h.amt)} تومان — جزو هزینه‌ی درمان (پارت جراحی)${h.mode === 'd' ? '؛ امانی: با برگرداندن هیلینگ پس داده می‌شود' : ''}`;
  if (h && h.amt && h.on === '1') return `هزینه هیلینگ: ${formatNumber(h.n)} عدد × ${formatNumber(h.p)} = ${formatNumber(h.amt)} تومان — جزو هزینه‌ی درمان (پارت جراحی)؛ امانی: روز جراحی به تعداد هیلینگ بسته‌شده حساب و با برگرداندن هیلینگ پس داده می‌شود`;
  return h && h.amt ? `امانت هیلینگ (برآورد): ${formatNumber(h.n)} عدد × ${formatNumber(h.p)} = ${formatNumber(h.amt)} تومان — جدا از هزینه‌ی درمان؛ روز جراحی به تعداد هیلینگ بسته‌شده گرفته و با برگرداندن هیلینگ پس داده می‌شود` : '' }
