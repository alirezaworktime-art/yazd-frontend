/* ---------- owner, 2026-11-18:
   (1) reception «تعیین تکلیف مالی»: the patient may change the way of payment there — «نقدی کامل پارت جراحی با ۵٪ تخفیف» or back to «طبق طرح مشاور».
       The plan total, the two parts and the terms are stored again (server action m50PayMode); the consultant's terms are kept (pay.m50o) so that they can come back. Owner, 2026-12-27: only the surgery part;
       the prosthesis part is settled later: not touched and not mentioned here;
   (2) surgery day: «پزشک کلینیک» is in the list of assistant doctors (page anchor in listAssistantDoctors); the server already counts it without a doctor share;
   (3) plan form: «ارجاع به پزشک دیگر» with the name of the doctor typed (h.rdoc, h.rdocN) in the card of the general-dentist visit; banner in the form and in the patient file;
       reception gets the same kind of task as for the general-dentist visit (server). ---------- */
const CASH_DISCOUNT_PAY_FIELDS = ['cs', 'cp', 'cash', 'n1', 'n3', 'disc', 'opt', 'mode'];
const buildFullCashPayment = r => { const p = Object.assign({}, r.pay || {}); p.m50o = Object.assign({}, p) /* the prosthesis part stays on the consultant's terms (prosthesisTerms) */; p.cs = '100'; p.cash = ''; p.n1 = ''; if (!(parseNumber(p.disc) > 0)) p.disc = String(DISC_DEF); if (String(p.opt) === '3') p.opt = '2'; if (Number(p.exact) !== 1) p.discExact = 1; /* a discount given now is exact, in an earlier plan too */ return p };
const copyPlanWithPayment = (r, pay) => Object.assign({}, r, { pay });
const calcPlanPartTotals = r => { const T = calcPlanTotals(getPlanView(r, 1)), b = getEffectiveBrand(r); return { total: planTotal(r), S: T.surg[b] || 0, P: T.pros || 0 } };
/* after the surgery day the whole-plan cash discount is refused (server m50PayMode; then «نقد جراحی با تخفیف»). The same rule as the server:
   any surgery session, except — on a paper file with a new confirmed plan (data.fx4c) — the paper course's sessions (s.arc). null = not known yet. */
function patientHasSurgery(id) { const j = fetchedPlansById[id]; if (!j || !j.data) return null; const fx = !!j.data.fx4c; return ((j.surg && j.surg.sessions) || []).some(s => s && !(fx && s.arc)) }
const CASH_DISCOUNT_AFTER_SURGERY_NOTE = 'بعد از روز جراحی تخفیف نقدی فقط روی پارت جراحی است.';
/* what the surgery part costs in cash: its cost less the discount less what was received for it, next to what is left of it now (rec: the plan with the terms of the cash choice) */
function surgeryCashText(rec) { const D = surgeryCashDiscountParts(getPlanView(rec, 1)); if (!D) return ''; const j = fetchedPlansById[rec.id] || {}, got = Math.max(0, (Number(((j.bal || {}).split || {}).sGot) || 0) - paperCoursePaid(j, j.pays || []).s /* paid for the old paper course, not for this plan */);
  return `${formatNumber(D.gross)} − ${formatNumber(D.pct)}٪ تخفیف (${formatNumber(D.disc)})${got ? ` − دریافتی قبلی ${formatNumber(got)}` : ''} = ${formatNumber(Math.max(0, D.net - got))} تومان${rec === paymentSheet.m50r ? '' : ` به‌جای ${formatNumber(Math.max(0, D.gross - got))} تومان`}` }
function cashDiscountNote(snap, cashOn, afterSurgery, own) { try { if (cashOn) return `پارت جراحی نقدی کامل: ${surgeryCashText(snap)}.`; if (afterSurgery) return CASH_DISCOUNT_AFTER_SURGERY_NOTE; if (own) return 'پارت جراحی در طرح مشاور خودش ۱۰۰٪ نقد با تخفیف است.';
  return `اگر بیمار پارت جراحی را نقد بدهد: ${surgeryCashText(copyPlanWithPayment(snap, buildFullCashPayment(snap)))}.` } catch (e) { return '' } }
/* the file was read: what was received before is in the note; after the surgery day the button is closed */
function syncCashDiscountButton() { const b = document.querySelector('#m50Pm [data-m50pm="cash"]'), r = paymentSheet && paymentSheet.m50r, n = $('m50PmN'); if (!b || !r) return; const cashOn = !!r.pay.m50o, sg = !cashOn && !!patientHasSurgery(paymentSheet.id); if (sg) b.disabled = true; if (n) n.textContent = cashDiscountNote(r, cashOn, sg, !cashOn && !sg && b.disabled) }
/* the box is of the surgery part: hidden while the prosthesis part is collected, and once nothing is left of the surgery part (a discount given here stays there, to be taken back) */
function showPaymentModeBox() { const b = $('m50Pm'), x = getSheetSplit(); if (!b || !paymentSheet) return; const given = !!((paymentSheet.m50r || {}).pay || {}).m50o || !!(paymentSheet.m52 || {}).on; b.hidden = !!x && ((isSheetProsthesisDue() && paymentSheet.part === 'p') || (!(x.sRest > 0) && !given)) }
function mountPaymentModeChips(snap) { if (currentRole !== 'staff' || !paymentSheet || !snap || !snap.pay) return; const sh = $('pcSheet'); if (!sh || $('m50Pm')) return; const h3 = sh.querySelector('h3'); if (!h3) return;
  if (!(calcPlanPartTotals(snap).S > 0) && !patientHasSurgery(paymentSheet.id)) return; /* a plan without a surgery part has no way of payment of it to choose */
  paymentSheet.m50r = snap; const cashOn = !!snap.pay.m50o, sg = !cashOn && !!patientHasSurgery(paymentSheet.id), own = !cashOn && !sg && (() => { try { return discOn(snap) } catch (e) { return false } })();
  const note = cashDiscountNote(snap, cashOn, sg, own);
  h3.insertAdjacentHTML('afterend', `<div class="m50pm" id="m50Pm"><span>روش پرداخت پارت جراحی</span><div class="chips"><button type="button" class="chip" data-m50pm="plan" aria-pressed="${!cashOn}">طبق طرح مشاور</button><button type="button" class="chip" data-m50pm="cash" aria-pressed="${cashOn}"${own || sg ? ' disabled' : ''}>نقدی کامل با ${formatNumber(cashOn ? discPct(snap) : discPct({ pay: buildFullCashPayment(snap) }))}٪ تخفیف</button></div><small id="m50PmN">${esc(note)}</small></div>`) }

/* the file read later (no fetchedPlansById at mount) */
__onReady(()=>{window.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('[data-m50pm]'); if (!t || !paymentSheet || !paymentSheet.m50r) return; e.preventDefault(); e.stopImmediatePropagation(); if (t.disabled) return;
  const r = paymentSheet.m50r, id = paymentSheet.id, mode = t.dataset.m50pm, cashOn = !!r.pay.m50o; if ((mode === 'cash') === cashOn) return;
  let r2; if (mode === 'cash') r2 = copyPlanWithPayment(r, buildFullCashPayment(r)); else r2 = copyPlanWithPayment(r, consultantPayTerms(r.pay));
  const n = calcPlanPartTotals(r2), D = surgeryCashDiscountParts(getPlanView(mode === 'cash' ? r2 : r, 1)) || {};
  const y = await askDialog({ title: mode === 'cash' ? 'پارت جراحی نقدی کامل با تخفیف' : 'برگشت به شرایط طرح مشاور', msg: mode === 'cash' ? `${SURGERY_COST_LABEL} از ${formatNumber(D.gross)} به ${formatNumber(D.net)} تومان می‌شود (${formatNumber(D.pct)}٪ تخفیف پرداخت نقدی: ${formatNumber(D.disc)} تومان) و چکی برای آن در کار نیست؛ بیمار باید پارت جراحی را نقد بدهد.` : `تخفیف نقدی برداشته می‌شود و ${SURGERY_COST_LABEL} از ${formatNumber(D.net)} به ${formatNumber(D.gross)} تومان برمی‌گردد؛ نقد و چک‌ها طبق شرایط مشاور.`, ok: 'ثبت', no: 'انصراف' });
  if (!y) return; t.disabled = true;
  try { await api('m50PayMode', { id, mode, total: n.total, parts: { S: n.S, P: n.P }, by: (($('rc_asst') || {}).value || ROLE_LBL[currentRole]) }); toast(mode === 'cash' ? 'پارت جراحی: نقدی کامل با تخفیف.' : 'پارت جراحی: طبق طرح مشاور.');
    try { delete fetchedPlansById[id] } catch (x) { } const j = await api('get', { id }); openPostConfirm(fromDoc(id, j.data || {})); if (currentPatientFile && currentPatientFile.id === id && !$('pfSheet').hidden) refreshFile(); pollQueue(true) }
  catch (err) { const m = $('pcMsg'); if (m) { m.className = 'msg err'; m.textContent = err.message } else toast(err.message, 1); t.disabled = false } }, true);});
