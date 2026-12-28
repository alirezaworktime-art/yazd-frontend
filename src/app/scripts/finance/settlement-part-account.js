/* ---------- owner, 2026-12-27: «تعیین تکلیف مالی» counts the surgery part only; until the impression the prosthesis part is not in its figures.
   The plain account under the cheques (cost, received before, received today, cheques of this sheet, what is left; it follows the typing), and «علی‌الحساب پارت پروتز»: its price to tell the patient and,
   when the patient wants to pay it already, its own amount (recorded as money of the prosthesis part). From the impression on (split.due) the prosthesis part is there with its own figures. ---------- */
/* the balance of the open sheet in two parts (server bal.split: S, sGot, sRest, P, pGot, pRest, over, due); null = not read yet */
const getSheetSplit = () => { const b = paymentSheet && getSheetBalance(); return (b && b.split) || null };
const isSheetProsthesisDue = () => { const x = getSheetSplit(); return !!x && !!x.due && x.P > 0 };
/* what the cash of the sheet is recorded for: with both parts open the surgery part first */
function splitSheetCash() { const c = Math.max(0, Number(paymentSheet.rcash) || 0) + extraCashTotal(paymentSheet); if (paymentSheet.part === 'p') return { s: 0, p: c }; const s = paymentSheet.cashP > 0 ? Math.min(c, Math.max(0, paymentSheet.cashS)) : c; return { s, p: c - s } }
const sheetChequeSum = k => { const st = getChequeEditorState(); return ((st && st.L) || []).filter(x => (x.part === 'p' ? 'p' : 's') === k).reduce((t, x) => t + (Number(x.amount) || 0), 0) };
const sheetProsthesisAdvance = () => paymentSheet && paymentSheet.prosOpen && !paymentSheet.dep ? Math.max(0, Number(paymentSheet.pros) || 0) : 0;
/* the account of one part: cost - received before - today - cheques = left */
function countSheetPartAccount(k) { const x = getSheetSplit(); if (!x) return null; const s = k !== 'p', c = splitSheetCash(), cost = s ? x.S : x.P, got = s ? x.sGot : x.pGot, today = s ? c.s : c.p + sheetProsthesisAdvance(), chq = sheetChequeSum(s ? 's' : 'p'); return { cost, got, today, chq, left: cost - got - today - chq } }
const listSheetAccountParts = () => { const x = getSheetSplit(), P = listSheetParts(); if (x && !(x.P > 0)) return ['s']; if (!isSheetProsthesisDue() && !P.includes('s')) P.unshift('s'); /* the prosthesis account is in the box of its own option */ return isProsthesisAdvanceOpen() ? P.filter(k => k !== 'p') : P };
/* false = the plan of the open sheet has no agreed cost yet (hasAgreedCost): only what is received is told */
const isSheetCostAgreed = () => { const j = paymentSheet && (patientBalanceState.id === paymentSheet.id ? patientBalanceState.j : paymentSheet._j); return !j || hasAgreedCost(j) };
function buildSheetAccountHtml(k) { const A = countSheetPartAccount(k), x = getSheetSplit(), nm = SHEET_PART_NAMES[k], wait = Number((getSheetBalance() || {}).wait) > 0; if (!A) return '';
  const L = [buildAmountLineHtml('هزینه‌ی پارت ' + nm, A.cost), buildAmountLineHtml('دریافتی قبلی' + (wait ? ' (با چک‌های ثبت‌شده)' : ''), -A.got), buildAmountLineHtml('دریافتی امروز', -A.today), buildAmountLineHtml('چک‌های این برگه', -A.chq)];
  if (!isSheetCostAgreed()) return `<div class="srcbox" data-account="${k}">${buildAmountLineHtml('دریافتی قبلی' + (wait ? ' (با چک‌های ثبت‌شده)' : ''), A.got)}${buildAmountLineHtml('دریافتی امروز', A.today)}${buildAmountLineHtml('چک‌های این برگه', A.chq)}</div>`;
  L.push(A.left > 0 ? buildAmountLineHtml('مانده‌ی پارت ' + nm, A.left, 'sum warn') : A.left < 0 ? buildAmountLineHtml('بیشتر از هزینه‌ی پارت ' + nm, -A.left, 'sum warn') : `<div class="srcl sum ok"><span>پارت ${nm}</span><b>تسویه می‌شود</b></div>`);
  if (A.left < 0 && k === 's' && x.P > 0 && !x.due) L.push('<p class="note">اگر این مبلغ بابت پروتز است، آن را در «علی‌الحساب پارت پروتز» بنویسید.</p>');
  return `<div class="srcbox" data-account="${k}">${L.join('')}</div>` }
const canTakeProsthesisAdvance = () => { const x = getSheetSplit(); return currentRole === 'staff' && !paymentSheet.dep && !!x && x.P > 0 && !x.due };
const isProsthesisAdvanceOpen = () => canTakeProsthesisAdvance() && !!paymentSheet.prosOpen;
/* «علی‌الحساب پارت پروتز»: only before the impression; from then on the part is chosen above, as before */
function renderProsthesisAdvance() { const box = $('pcPros'); if (!box || !paymentSheet) return; const x = getSheetSplit(), on = canTakeProsthesisAdvance(); box.hidden = !on; if (!on) { paymentSheet.pros = 0; return }
  const key = [x.P, x.pGot, x.pRest, paymentSheet.prosOpen ? 1 : 0].join('|'), account = () => { const e = $('pcProsAccount'); if (e) e.innerHTML = buildSheetAccountHtml('p') }; if (box.dataset.k === key) return account(); box.dataset.k = key; /* the typed amount is not drawn over; the account follows it */
  box.innerHTML = buildProsthesisMoneyButtonHtml('id="pcProsOn"', paymentSheet.prosOpen) + (paymentSheet.prosOpen ? `<div id="pcProsAccount"></div>
    <div class="fields"><label class="f full">اگر بیمار امروز برای پروتز هم پرداخت می‌کند (تومان)<input id="pc_pros" class="price" inputmode="numeric" value="${paymentSheet.pros ? formatNumber(paymentSheet.pros) : ''}"></label></div><p class="note">جدا از پارت جراحی و با روش دریافت اول بالا ثبت می‌شود. روز قالب‌گیری از هزینه‌ی پروتز کم می‌شود.</p>` : buildProsthesisNoteHtml(patientBalanceState.id === paymentSheet.id ? patientBalanceState.j : paymentSheet._j)); account() }
function openProsthesisAdvance(on) { if (!paymentSheet) return; paymentSheet.prosOpen = on; if (!on) { paymentSheet.pros = 0; const st = getChequeEditorState(); if (st && st.L) st.L = st.L.filter(x => x.part !== 'p' || paymentSheet.part !== 's') } renderPaymentSheet(); redrawSheetProsthesisMoney(); if (on) { const i = $('pc_pros'); if (i) i.focus({ preventScroll: true }) } }
/* nothing is recorded while the prosthesis money is more than what is left of that part */
function prosthesisAdvanceError() { const x = getSheetSplit(), a = sheetProsthesisAdvance(), q = sheetChequeSum('p'); if (!x || x.due || !(a + q > 0) || a + q <= x.pRest) return ''; return `مبلغ علی‌الحساب پروتز بیشتر از مانده‌ی پارت پروتز (${formatNumber(Math.max(0, x.pRest))} تومان) است.` }
__onReady(() => {
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#pcProsOn'); if (t && paymentSheet) openProsthesisAdvance(!paymentSheet.prosOpen) });
  document.addEventListener('input', e => { if (e.target && e.target.id === 'pc_pros' && paymentSheet) { paymentSheet.pros = parseNumber(e.target.value); showSheetSurplus() } });
  document.addEventListener('focusout', e => { if (e.target && e.target.id === 'pc_pros' && paymentSheet) e.target.value = paymentSheet.pros ? formatNumber(paymentSheet.pros) : '' });
});
