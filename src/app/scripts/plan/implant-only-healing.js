/* ---------- cl15 #14 (owner, 2026-12-12): healing for patients who only have the implants placed here («فقط پایه ایمپلنت», h.iOnly) ----------
   The prosthesis part of such a plan is 0 (pl11), so the healing abutments must be charged in the surgery part:
   number of implants (implant row + All on X + overdenture bases) × the tariff «هیلینگ · هر واحد» (settings: prices.io_heal).
   The tariff is kept in the plan (imp.ip.ioh) the first time it is priced, so a later change of the settings does not move a confirmed plan;
   the consultant may change the count (imp.ip.iohn) and the amount per unit in the form. The surgery day charges the implants placed, same tariff. */
const CL15_HP = () => num(((SET && SET.prices) || {}).io_heal && SET.prices.io_heal.price);
function planImplantCount(S) { try { return ['imp', 'aox', 'ovd'].reduce((a, k) => a + (S && S[k] && SEC[k] ? qty(S[k], SEC[k]) : 0), 0) } catch (e) { return 0 } }
/* the healing line of a plan view {s} (only on «فقط پایه ایمپلنت» plans): { n, p, amt } or null */
/* td3 #5 (owner, 2026-12-20): overdenture healings are a deposit too — a plan with overdenture bases shows the estimate by the number of those bases */
function planOverdentureBases(S) { try { return S && S.ovd && SEC.ovd ? qty(S.ovd, SEC.ovd) : 0 } catch (e) { return 0 } }
/* td4 #4 (owner, 2026-12-21): a tick «هزینه هیلینگ» in the plan (doctor and consultant), kept as imp.ip.hlc: '1' = ticked — healing tariff × bases is in
   the plan's surgery part (totals, PDF, down payment) and the surgery day charges the healings actually closed (still a returnable deposit); '0' = not
   ticked — no healing is charged, in the plan or on the surgery day. A plan saved before td4 has no mark: it keeps td3 (estimate outside the plan, the
   surgery day charges the closed healings). */
const planHealingMark = S => { const v = S && S.imp && S.imp.ip && S.imp.ip.hlc; return v === '1' || v === '0' ? v : '' };
function cl15Heal(r) { const S = r && r.s; if (!S || !S.imp || !(S._io || planOverdentureBases(S))) return null; const ip = S.imp.ip || {};
  const n0 = S._io ? planImplantCount(S) : planOverdentureBases(S), n = String(ip.iohn == null ? '' : ip.iohn).trim() !== '' ? num(ip.iohn) : n0, p = String(ip.ioh == null ? '' : ip.ioh).trim() !== '' ? num(ip.ioh) : CL15_HP();
  return n ? { n, n0, p, amt: n * p, on: planHealingMark(S) } : null }
function implantOnlyHealingAmount(r) { const h = cl15Heal(r); return h ? h.amt : 0 }
/* the healing amount inside the plan's surgery part (totals): only a ticked plan */
function planHealingInTotal(r) { const h = cl15Heal(r); return h && h.on === '1' ? h.amt : 0 }
/* surgery day: implants placed in the sessions × the plan's healing tariff */
/* td3: a session that recorded its healings (ses.hl, any patient: «فقط پایه» or overdenture bases) is charged that count; an older «فقط پایه» session
   without it, its implants */
function surgeryHealingDepositAmount(rec, sessions) { const S = rec && rec.s; if (!S || !S.imp || !(S._io || (sessions || []).some(ss => ss && ss.hl != null && ss.hl !== ''))) return 0; const ip = S.imp.ip || {}, p = String(ip.ioh == null ? '' : ip.ioh).trim() !== '' ? num(ip.ioh) : CL15_HP(); if (!p) return 0;
  let n = 0; (sessions || []).forEach(ss => { try { n += ss && ss.hl != null && ss.hl !== '' ? num(ss.hl) : planImplantCount(secFrom(ss.s || {})) * (S._io ? 1 : 0) } catch (e) { } }); return n * p } /* td1 #16: the healings closed that day (ses.hl); a session saved before it: its implants */
/* the consultant's form: a line under the «فقط ایمپلنت» tag with the count and the amount per unit */
/* td4 #4 review: the tick belongs to the plan on screen (AS(): plan 1 or a second plan), each plan keeps its own mark */
function renderImplantOnlyHealingForm() { const old = $('cl15Heal'), S = F && !SURG ? AS() : null; if (!F || !F.h || !S || !(F.h.iOnly || planOverdentureBases(S)) || !S.imp || SURG) { if (old) old.remove(); return }
  const ip = S.imp.ip = S.imp.ip || {}; if (String(ip.ioh == null ? '' : ip.ioh).trim() === '' && CL15_HP()) ip.ioh = String(CL15_HP());
  /* td4 #4: a plan not agreed with the patient yet starts unticked; an agreed plan from before keeps no mark (td3) until someone ticks or unticks it */
  if (!planHealingMark(S) && !['confirmed', 'modified'].includes(F.status || '')) ip.hlc = '0';
  const h = cl15Heal({ s: S }) || { n: planImplantCount(S), p: num(ip.ioh), amt: 0, on: planHealingMark(S) }, ed = ROLE === 'consultant' || ROLE === 'manager', et = ed || ROLE === 'doctor', on = h.on === '1';
  const note = on ? 'جزو هزینه‌ی درمان (پارت جراحی)؛ امانی: روز جراحی به تعداد هیلینگ بسته‌شده حساب و با برگرداندن هیلینگ پس داده می‌شود' : h.on === '0' ? 'هیلینگ حساب نمی‌شود' : 'طرح قدیمی: برآورد، جدا از هزینه‌ی درمان؛ روز جراحی به تعداد هیلینگ بسته‌شده گرفته می‌شود';
  const html = `<div class="banner info cl15heal" id="cl15Heal"><label class="pwshow cl15on"><input type="checkbox" data-cl15h="on"${on ? ' checked' : ''}${et ? '' : ' disabled'}> <b>هزینه هیلینگ</b></label>${h.on === '0' ? '' : ` · تعداد <input class="cl15n" inputmode="numeric" data-cl15h="n" value="${esc(String(ip.iohn == null || ip.iohn === '' ? '' : ip.iohn))}" placeholder="${fa(h.n0 == null ? h.n : h.n0)}"${ed ? '' : ' disabled'}> × <input class="price cl15p" inputmode="numeric" data-cl15h="p" value="${esc(fmtInput(ip.ioh || ''))}" placeholder="تعرفه"${ed ? '' : ' disabled'}> <span class="cl15t">= <b>${fa(h.amt || 0)}</b> تومان</span>`}<span class="cl15m">${note}</span>${h.on === '0' || h.p ? '' : '<span class="cl15w">تعرفه‌ی هیلینگ در تنظیمات خالی است</span>'}</div>`;
  if (old) { if (!old.contains(document.activeElement) || document.activeElement.dataset.cl15h === 'on') old.outerHTML = html; else { const t = old.querySelector('.cl15t b'); if (t) t.textContent = fa(h.amt || 0) } return }
  const t = $('pl11Tag'), oc = !t && document.querySelector('#viewForm [data-sec="ovd"]'); if (t) t.insertAdjacentHTML('afterend', html); else if (oc) oc.insertAdjacentHTML('beforeend', html) } /* td3: an overdenture plan without the «فقط ...» tag: under the overdenture card */
__onReady(()=>{document.addEventListener('input', e => { const i = e.target.closest && e.target.closest('[data-cl15h]'); const S = i && F && !SURG ? AS() : null; if (!S || !S.imp) return; const ip = S.imp.ip = S.imp.ip || {};
  if (i.dataset.cl15h === 'on') ip.hlc = i.checked ? '1' : '0'; else if (i.dataset.cl15h === 'n') ip.iohn = String(i.value).trim() === '' ? '' : String(num(i.value)); else ip.ioh = String(num(i.value) || ''); touch(); recalc(); try { renderImplantOnlyHealingForm() } catch (x) { } });});
{ const _r = renderForm; renderForm = function () { const r = _r.apply(this, arguments); try { renderImplantOnlyHealingForm() } catch (e) { console.error('cl15 heal', e) } return r } }
{ const _r = recalc; recalc = function () { const r = _r.apply(this, arguments); try { renderImplantOnlyHealingForm() } catch (e) { } return r } }
/* the plan PDF / views: one line of what the healing amount is */
function implantOnlyHealingLine(r) { const h = cl15Heal(r); if (h && h.on === '0') return ''; if (h && h.amt && h.on === '1') return `هزینه هیلینگ: ${fa(h.n)} عدد × ${fa(h.p)} = ${fa(h.amt)} تومان — جزو هزینه‌ی درمان (پارت جراحی)؛ امانی: روز جراحی به تعداد هیلینگ بسته‌شده حساب و با برگرداندن هیلینگ پس داده می‌شود`;
  return h && h.amt ? `امانت هیلینگ (برآورد): ${fa(h.n)} عدد × ${fa(h.p)} = ${fa(h.amt)} تومان — جدا از هزینه‌ی درمان؛ روز جراحی به تعداد هیلینگ بسته‌شده گرفته و با برگرداندن هیلینگ پس داده می‌شود` : '' }
