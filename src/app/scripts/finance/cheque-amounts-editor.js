/* ---------- «تعیین تکلیف مالی» — cheque amounts and due dates are editable, cheques can be added or removed; a total different from the cheque part warns but is saved, and the patient card shows «مغایرت» until the file is settled (owner, 2026-11-11) ---------- */
const getChequeEditorState = () => { if (!paymentSheet) return null; if (!paymentSheet.m12 || paymentSheet.m12.src !== paymentSheet.chq) paymentSheet.m12 = { src: paymentSheet.chq, E: (paymentSheet.chq || []).reduce((a, x) => a + (Number(x.amount) || 0), 0), C: Number(paymentSheet.rcash) || 0, L: null }; return paymentSheet.m12 };
/* what is really owed of the parts in the sheet: the chosen part and the parts of its cheque rows, before the impression the surgery part only (null when the server did not say) */
const listSheetParts = () => { const st = getChequeEditorState(), P = new Set(((st && st.L) || []).map(x => x.part)); if (paymentSheet.part === 'b') { P.add('s'); P.add('p') } else P.add(paymentSheet.part === 'p' ? 'p' : 's'); return ['s', 'p'].filter(k => P.has(k)) };
const calcSheetPartsOwed = () => { if (!paymentSheet || paymentSheet.dep) return null; const A = (isSheetProsthesisDue() ? listSheetParts() : ['s']).map(partStillOwed); return A.some(a => a === null) ? null : A.reduce((t, a) => t + a, 0) };
const SHEET_PART_NAMES = { s: 'جراحی', p: 'پروتز' };
/* the edited cheque rows come out of listSheetCheques */
const calcChequeEditorTotals = () => { const st = getChequeEditorState(); if (!st || !st.L) return { s: 0, E: 0, d: 0 }; const s = (isSheetProsthesisDue() ? st.L : st.L.filter(x => x.part !== 'p')) /* money ahead for the prosthesis is no matter of the surgery part */.reduce((a, x) => a + (Number(x.amount) || 0), 0); const c = paymentSheet.dep ? 0 : (Number(paymentSheet.rcash) || 0) + extraCashTotal(paymentSheet), C = paymentSheet.dep ? 0 : (st.C || 0); const own = calcSheetPartsOwed(), lo = own === null ? st.E + C : Math.min(st.E + C, own), hi = own === null ? lo : Math.max(st.E + C, own); /* between what is due today and all that is owed of the parts nothing is wrong */
  return { s, E: st.E, c, C, own, d: s + c > hi ? s + c - hi : s + c < lo ? s + c - lo : 0 } }; /* owner, 2026-12-14: the measure is the total received (cash + cheques) against what was left — moving money between cheques and cash is no mismatch */
/* owner, 2026-12-24: cash and cheques above the cost of the whole file are the patient's credit, said by the notice of the sheet (finance/payment-surplus-notice.js): no «مغایرت» then */
const getChequeMismatch = () => { const d = calcChequeEditorTotals().d; return d > 0 && calcSheetSurplus() > 0 ? 0 : d };
function renderChequeAmountsSum() { renderProsthesisAdvance(); showAgreedRestNote(); const el = $('m12Sum'); if (!el) return; const { s } = calcChequeEditorTotals(), d = getChequeMismatch(), h = listSheetAccountParts().map(buildSheetAccountHtml).join(''); el.className = 'm12sum' + (d && !h ? ' warn' : '');
  el.innerHTML = (h || `جمع چک‌ها: <b>${formatNumber(s)}</b> تومان`) + (d ? '<p class="note m12mis">⚠ این برگه ثبت می‌شود، ولی تا تسویه روی کارت بیمار «مغایرت» نشان داده می‌شود.</p>' : '') }
__onReady(()=>{document.addEventListener('input', e => { const t = e.target, st = paymentSheet && getChequeEditorState(); if (!t || !st || !st.L || !t.dataset) return;
  if (t.dataset.m12a !== undefined) { const x = st.L[+t.dataset.m12a]; if (x) { x.amount = parseNumber(t.value); renderChequeAmountsSum() } }
  else if (t.dataset.m12d !== undefined) { const x = st.L[+t.dataset.m12d]; if (x) { x.dt = t.value; x.man = !!String(t.value).trim() } } }, true);
document.addEventListener('focusout', e => { const t = e.target; if (t && t.dataset && t.dataset.m12a !== undefined && paymentSheet) { try { t.value = formatNumber(parseNumber(t.value)) } catch (x) { } } }, true);
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-m12x],[data-m12add]'); if (!t || !paymentSheet) return; const st = getChequeEditorState(); if (!st || !st.L) return; e.preventDefault(); e.stopImmediatePropagation();
  if (t.dataset.m12x !== undefined) { const i = +t.dataset.m12x; st.L.splice(i, 1); if (paymentSheet.nos) { const n = {}; Object.keys(paymentSheet.nos).forEach(k => { const j = +k; if (j < i) n[j] = paymentSheet.nos[k]; else if (j > i) n[j - 1] = paymentSheet.nos[k] }); paymentSheet.nos = n } }
  else { const p = t.dataset.m12add, last = [...st.L].reverse().find(x => x.part === p) || st.L[st.L.length - 1]; let amount = last ? last.amount : 0; const own = calcSheetPartsOwed();
    /* the new cheque is for what is left; the first one takes the proposed cash over */
    if (p === 'p' && getSheetSplit() && !isSheetProsthesisDue()) amount = Math.max(0, getSheetSplit().pRest - sheetProsthesisAdvance() - sheetChequeSum('p')); /* ahead for the prosthesis */
    else if (own !== null && (paymentSheet.after || !last)) { const more = extraCashTotal(paymentSheet), c = (Number(paymentSheet.rcash) || 0) + more; amount = Math.max(0, own - c - st.L.reduce((a, x) => a + (Number(x.amount) || 0), 0));
      if (!amount && paymentSheet.after && !st.L.length && c > 0 && !more) { amount = c; paymentSheet.rcash = 0; const ci = $('pc_cash'); if (ci) { ci.value = '۰'; try { showMoneyWordsHint(ci) } catch (x) { } } } }
    st.L.push({ o: last ? last.o : { part: p }, part: p, amount, dt: '', man: false, add: 1 }) }
  renderPaymentSheet() }, true);
document.addEventListener('change', e => { const t = e.target, st = paymentSheet && getChequeEditorState(); if (!t || !st || !st.L || !t.dataset || t.dataset.chequepart === undefined) return; const x = st.L[+t.dataset.chequepart]; if (x) { x.part = t.value === 'p' ? 'p' : 's'; renderPaymentSheet() } });
/* save: every cheque needs an amount; a mismatch is saved with a mark */
window.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#pcSave'); if (!t || !paymentSheet) return; const st = getChequeEditorState(); if (!st || !st.L) return; const m = $('pcMsg');
  const bad = listSheetCheques().findIndex(x => !(Number(x.amount) > 0)); if (bad >= 0) { e.preventDefault(); e.stopImmediatePropagation(); if (m) { m.className = 'msg err'; m.textContent = `مبلغ چک ${formatNumber(bad + 1)} را بنویسید (یا آن چک را حذف کنید).` } return }
  const d = getChequeMismatch(); paymentSheet.m12d = d; if (d) toast('جمع نقد و چک‌ها با مانده یکی نیست؛ ثبت می‌شود و روی کارت بیمار «مغایرت» نمایش داده می‌شود.', true) }, true);});
function markDiscrepancyCheque(action, payload) { try { if (action === 'payAdd' && paymentSheet && paymentSheet.m12d && payload && payload.id === paymentSheet.id && payload.pay && payload.pay.kind === 'chq' && !/مغایرت/.test(payload.pay.note || '')) payload.pay.note = (payload.pay.note || '') + ' (مغایرت)' } catch (e) { } }


/* every reception card of that patient (tasks, appointments, lists) and the patient file */
let chequeMismatchByPlan = {}, chequeMismatchParts = {}; /* parts: file → { s, p }, the same difference by its two parts */
function readChequeDiscrepancies(j) { try { if (j && Array.isArray(j.items)) { chequeMismatchByPlan = j.m12 || {}; chequeMismatchParts = j.m12p || {} } } catch (e) { } }

const mismatchAmountText = v => `${v > 0 ? 'مانده' : 'اضافه'} ${formatNumber(Math.abs(v))}`;
const buildChequeMismatchPillHtml = (v, x) => `<span class="pill m12p" title="جمع چک‌ها و پرداخت‌ها با مبلغ پارت جراحی (از روز قالب‌گیری: با مبلغ طرح) یکی نیست">⚠ مغایرت ${x ? [x.s ? 'جراحی: ' + mismatchAmountText(x.s) : '', x.p ? 'پروتز: ' + mismatchAmountText(x.p) : ''].filter(Boolean).join(' · ') : mismatchAmountText(v)}</span>`;
let chequeMismatchTimer = 0;
function decorateChequeAmountItems() { clearTimeout(chequeMismatchTimer); chequeMismatchTimer = setTimeout(() => { try { const K = Object.keys(chequeMismatchByPlan || {}); if (!K.length) return; const S = new Set(K);
  document.querySelectorAll('.item, .qitem').forEach(it => { if (it.querySelector('.m12p')) return; let id = '';
    for (const el of [it, ...it.querySelectorAll('*')]) { for (const a of el.attributes) { if (a.name.startsWith('data-') && S.has(a.value)) { id = a.value; break } } if (id) break }
    if (!id) return; const r1 = it.querySelector('.row1') || it; r1.insertAdjacentHTML('beforeend', buildChequeMismatchPillHtml(chequeMismatchByPlan[id], chequeMismatchParts[id])) }) } catch (e) { } }, 30) }

/* typing the cash amount updates the sum line at once */
__onReady(()=>{document.addEventListener('input', e => { if (e.target && e.target.id === 'pc_cash' && paymentSheet && paymentSheet.m12 && paymentSheet.m12.L) setTimeout(() => { try { renderChequeAmountsSum() } catch (x) { } }, 0) });});
