/* ---------- owner, 2026-11-18:
   (1) reception «تعیین تکلیف مالی»: the patient may change the way of payment there — «نقدی کامل با ۵٪ تخفیف» or back to «طبق طرح مشاور».
       The plan total, the two parts and the terms are stored again (server action m50PayMode); the consultant's terms are kept (pay.m50o) so that they can come back;
   (2) surgery day: «پزشک کلینیک» is in the list of assistant doctors (page anchor in listAssistantDoctors); the server already counts it without a doctor share;
   (3) plan form: «ارجاع به پزشک دیگر» with the name of the doctor typed (h.rdoc, h.rdocN) in the card of the general-dentist visit; banner in the form and in the patient file;
       reception gets the same kind of task as for the general-dentist visit (server). ---------- */
const CASH_DISCOUNT_PAY_FIELDS = ['cs', 'cp', 'cash', 'n1', 'n3', 'disc', 'opt', 'mode'];
const buildFullCashPayment = r => { const p = Object.assign({}, r.pay || {}); p.cs = '100'; p.cp = '100'; p.cash = ''; p.n1 = ''; p.n3 = ''; p.mode = 'cash'; if (!(parseNumber(p.disc) > 0)) p.disc = String(DISC_DEF); if (String(p.opt) === '3') p.opt = '2'; if (Number(p.exact) !== 1) p.discExact = 1; /* a discount given now is exact, in an earlier plan too */ return p };
const copyPlanWithPayment = (r, pay) => Object.assign({}, r, { pay });
const calcPlanPartTotals = r => { const T = calcPlanTotals(getPlanView(r, 1)), b = getEffectiveBrand(r); return { total: planTotal(r), S: T.surg[b] || 0, P: T.pros || 0 } };
/* after the surgery day the whole-plan cash discount is refused (server m50PayMode; then «نقد جراحی با تخفیف»). The same rule as the server:
   any surgery session, except — on a paper file with a new confirmed plan (data.fx4c) — the paper course's sessions (s.arc). null = not known yet. */
function patientHasSurgery(id) { const j = fetchedPlansById[id]; if (!j || !j.data) return null; const fx = !!j.data.fx4c; return ((j.surg && j.surg.sessions) || []).some(s => s && !(fx && s.arc)) }
/* the surgery record sg is of the old course of a paper file alone (the server's isPaperCourseSurgery): a new plan confirmed on the file (data.fx4c) has its own surgery, the sessions recorded on the
   site since that confirm (arc.np) */
function isPaperCourseSurgery(data, sg) { const d = data || {}, np = (d.arc && d.arc.np) || ''; return !!(sg && sg.arc) && !(d.fx4c && (sg.sessions || []).some(s => s && !s.arc && !(String(s.savedAt || s.at || '') < np))) }
const CASH_DISCOUNT_AFTER_SURGERY_NOTE = 'بعد از روز جراحی تخفیف نقدی فقط روی پارت جراحی است.';
function syncCashDiscountButton() { const b = document.querySelector('#m50Pm [data-m50pm="cash"]'), r = paymentSheet && paymentSheet.m50r; if (!b || !r || r.pay.m50o || !patientHasSurgery(paymentSheet.id)) return; b.disabled = true; const n = $('m50PmN'); if (n) n.textContent = CASH_DISCOUNT_AFTER_SURGERY_NOTE }
function mountPaymentModeChips(snap) { if (currentRole !== 'staff' || !paymentSheet || !snap || !snap.pay) return; const sh = $('pcSheet'); if (!sh || $('m50Pm')) return; const h3 = sh.querySelector('h3'); if (!h3) return;
  paymentSheet.m50r = snap; const cashOn = !!snap.pay.m50o, sg = !cashOn && !!patientHasSurgery(paymentSheet.id), own = !cashOn && !sg && (() => { try { return discOn(snap) } catch (e) { return false } })();
  let note = ''; try { if (cashOn) note = `نقدی کامل با ${formatNumber(discPct(snap))}٪ تخفیف — جمع طرح ${formatNumber(planTotal(snap))} تومان.`; else if (sg) note = CASH_DISCOUNT_AFTER_SURGERY_NOTE; else if (own) note = 'طرح مشاور خودش ۱۰۰٪ نقد با تخفیف است.'; else { const n = calcPlanPartTotals(copyPlanWithPayment(snap, buildFullCashPayment(snap))); note = `اگر بیمار همه را نقد بدهد: ${formatNumber(n.total)} تومان به‌جای ${formatNumber(planTotal(snap))} تومان.` } } catch (e) { }
  h3.insertAdjacentHTML('afterend', `<div class="m50pm" id="m50Pm"><span>روش پرداخت بیمار</span><div class="chips"><button type="button" class="chip" data-m50pm="plan" aria-pressed="${!cashOn}">طبق طرح مشاور</button><button type="button" class="chip" data-m50pm="cash" aria-pressed="${cashOn}"${own || sg ? ' disabled' : ''}>نقدی کامل (۵٪ تخفیف پارت جراحی)</button></div><small id="m50PmN">${esc(note)}</small></div>`) }

/* the file read later (no fetchedPlansById at mount) */
__onReady(()=>{window.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('[data-m50pm]'); if (!t || !paymentSheet || !paymentSheet.m50r) return; e.preventDefault(); e.stopImmediatePropagation(); if (t.disabled) return;
  const r = paymentSheet.m50r, id = paymentSheet.id, mode = t.dataset.m50pm, cashOn = !!r.pay.m50o; if ((mode === 'cash') === cashOn) return;
  let r2; if (mode === 'cash') r2 = copyPlanWithPayment(r, buildFullCashPayment(r)); else { const p = Object.assign({}, r.pay), k0 = r.pay.m50o || {}; CASH_DISCOUNT_PAY_FIELDS.forEach(k => { if (k0[k] !== undefined) p[k] = k0[k]; else delete p[k] }); delete p.m50o; r2 = copyPlanWithPayment(r, p) }
  const n = calcPlanPartTotals(r2), old = planTotal(r);
  const y = await askDialog({ title: mode === 'cash' ? 'نقدی کامل با تخفیف' : 'برگشت به شرایط طرح مشاور', msg: mode === 'cash' ? `جمع طرح از ${formatNumber(old)} به ${formatNumber(n.total)} تومان می‌شود (${formatNumber(discPct(r2))}٪ تخفیف پرداخت نقدی) و چکی در کار نیست؛ بیمار باید همه را نقد بدهد.` : `تخفیف نقدی برداشته می‌شود و جمع طرح از ${formatNumber(old)} به ${formatNumber(n.total)} تومان برمی‌گردد؛ نقد و چک‌ها طبق شرایط مشاور.`, ok: 'ثبت', no: 'انصراف' });
  if (!y) return; t.disabled = true;
  try { await api('m50PayMode', { id, mode, total: n.total, parts: { S: n.S, P: n.P }, by: (($('rc_asst') || {}).value || ROLE_LBL[currentRole]) }); toast(mode === 'cash' ? 'روش پرداخت: نقدی کامل با تخفیف.' : 'روش پرداخت: طبق طرح مشاور.');
    try { delete fetchedPlansById[id] } catch (x) { } const j = await api('get', { id }); openPostConfirm(fromDoc(id, j.data || {})); if (currentPatientFile && currentPatientFile.id === id && !$('pfSheet').hidden) refreshFile(); pollQueue(true) }
  catch (err) { const m = $('pcMsg'); if (m) { m.className = 'msg err'; m.textContent = err.message } else toast(err.message, 1); t.disabled = false } }, true);});
