/* ---------- owner, 2026-12-28: a patient may pay with several cards on several card readers: «+ کارتخوان دیگر» adds an amount with its own reader (or cash / card-to-card) under the first one.
   Every amount is recorded as a payment of its own. Used by «تعیین تکلیف مالی» (its deposit too: pc) and the surgery difference (m50); the joint payment has its own rows. ---------- */
let extraCashSeq = 0;
/* the open form that holds the added amounts (form.more: { n, amount, via, acct, xnote }) and what follows when one of them changes */
const EXTRA_CASH_FORMS = { pc: { form: () => paymentSheet, changed: () => showSheetSurplus() }, m50: { form: () => surgeryDifferenceSettlement, changed: () => updateSettlementSum() } };
const extraCashTotal = form => ((form && form.more) || []).reduce((s, x) => s + (Number(x.amount) || 0), 0);
/* every amount received now, the first one (typed in the form's own box) included */
const listCashReceipts = (form, first) => [{ n: 0, amount: Number(first) || 0, via: form.via, acct: form.acct, xnote: form.xnote }, ...(form.more || [])];
const getReceiptMethod = x => ({ kind: getPaymentKindOfReader(x.via), pos: getCardReaderId(x.via), acct: x.via === 'xfer' ? x.acct || '' : '', xnote: x.via === 'xfer' ? String(x.xnote || '').trim() : '' });
/* the first thing missing among the added amounts, or '' */
function extraCashError(form) { const L = (form && form.more) || []; for (let i = 0; i < L.length; i++) { const x = L[i], nm = 'پرداخت ' + formatNumber(i + 2); if (x.bad) return nm + ': ' + INVALID_AMOUNT_MESSAGE; if (!(x.amount > 0)) return `مبلغ ${nm} را بنویسید (یا آن را حذف کنید).`; if (!x.via) return `مشخص کنید ${nm} با کدام کارتخوان، اسکناس یا کارت‌به‌کارت دریافت شد.`; if (x.via === 'xfer' && !x.acct) return `حساب مقصد کارت‌به‌کارت ${nm} را انتخاب کنید.` } return '' }
/* a row that was sent to the server once (x.sent) may be in the file already, also when no answer came: it keeps its id, amount and reader until the form is opened again, so that it is never recorded twice */
const hasSentExtraCash = form => !!(form && form.halfSent) /* the surgery half of an amount of both parts is in the file, its prosthesis half is not yet */ || ((form && form.more) || []).some(x => x.sent);
const SENT_CASH_NOTE = 'این مبلغ یک بار فرستاده شده است و دو بار ثبت نمی‌شود. برای تغییر آن، برگه را ببندید و دوباره باز کنید.';
function drawExtraCash(pre) { const box = $(pre + 'More'), F = EXTRA_CASH_FORMS[pre], form = F && F.form(); if (!box || !form) return; const L = form.more || [];
  box.innerHTML = L.map((x, i) => `<div class="cashrow" data-xcrow="${x.n}"><div class="cashrowh"><b>پرداخت ${formatNumber(i + 2)}</b>${x.sent ? '' : `<button type="button" class="btn sm ghost" data-xcdel="${x.n}" aria-label="حذف پرداخت ${formatNumber(i + 2)}">✕</button>`}</div>${x.sent ? `<p class="note">${SENT_CASH_NOTE}</p>` : ''}<div${x.sent ? ' inert class="cashsent"' : ''}><div class="fields"><label class="f">مبلغ (تومان)<input class="price" inputmode="numeric"${x.sent ? ' disabled' : ''} data-xcam="${x.n}" value="${x.amount ? formatNumber(x.amount) : ''}"></label></div>
    <div class="f"><span>با کدام کارتخوان دریافت شد؟</span>${buildCardReaderChipsHtml('xcpos', x.via, { cash: 1 })}</div>${buildTransferAccountHtml('xcacct', x.via === 'xfer', x.acct, x.xnote)}</div></div>`).join('') + `<div class="btns"><button type="button" class="btn sm ghost" data-xcadd="${pre}">+ کارتخوان دیگر</button></div><p class="note" data-xcsum="${pre}" aria-live="polite"></p>`; showExtraCashSum(pre) }
function showExtraCashSum(pre) { const p = document.querySelector(`[data-xcsum="${pre}"]`), form = EXTRA_CASH_FORMS[pre].form(), first = $(pre === 'pc' ? 'pc_cash' : 'm50Cash'); if (!p || !form) return; const L = form.more || []; p.hidden = !L.length; p.innerHTML = L.length ? `جمع ${formatNumber(L.length + 1)} پرداخت امروز: <b>${formatNumber(parseNumber((first || {}).value) + extraCashTotal(form))}</b> تومان. مبلغ هر کارتخوان را جدا بنویسید.` : '' }
/* the form proposes its amounts afresh: the added ones go, but for those sent already */
function clearExtraCash(pre) { const form = EXTRA_CASH_FORMS[pre].form(); if (!form || !(form.more || []).length) return; form.more = form.more.filter(x => x.sent); drawExtraCash(pre) }
__onReady(() => {
  const find = t => { const box = t.closest('#pcMore,#m50More'), row = t.closest('[data-xcrow]'), pre = box && box.id.slice(0, -4), form = pre && EXTRA_CASH_FORMS[pre].form(); return form ? { pre, form, row, x: row && (form.more || []).find(y => y.n === Number(row.dataset.xcrow)) } : null };
  const changed = pre => { showExtraCashSum(pre); EXTRA_CASH_FORMS[pre].changed() };
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('button'); if (!t) return; const d = t.dataset; if (d.xcadd === undefined && d.xcdel === undefined && d.xcpos === undefined && d.xcacct === undefined) return; const h = find(t); if (!h) return; const { pre, form, row, x } = h;
    if (d.xcadd !== undefined) { form.more = (form.more || []).concat({ n: ++extraCashSeq, amount: 0, via: '', acct: '' }); drawExtraCash(pre); changed(pre); const i = document.querySelector(`[data-xcam="${extraCashSeq}"]`); if (i) i.focus(); return }
    if (!x || x.sent) return;
    if (d.xcdel !== undefined) { form.more = form.more.filter(y => y !== x); drawExtraCash(pre); changed(pre) }
    else if (d.xcpos !== undefined) { x.via = pickCardReader(t, 'xcpos'); row.querySelector('[data-fin1w]').hidden = x.via !== 'xfer' }
    else x.acct = pickChoiceChip(t, 'xcacct') });
  document.addEventListener('input', e => { const t = e.target; if (!t || !t.dataset) return; if (t.id === 'pc_cash' || t.id === 'm50Cash') { setTimeout(() => showExtraCashSum(t.id === 'pc_cash' ? 'pc' : 'm50'), 0); return } if (t.dataset.xcam === undefined) return; const h = find(t); if (h && h.x) { h.x.amount = parseNumber(t.value); h.x.bad = isInvalidAmountText(t.value) /* the row may be drawn again from the number alone */; changed(h.pre) } });
});
