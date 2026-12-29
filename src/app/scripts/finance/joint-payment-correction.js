/* ---------- «اصلاح» of a joint payment (owner, 2026-12-27) ----------
   One cheque or payment of two files is one paper: its share in either file opens the whole payment in the correction sheet (finance/payment-corrections.js), read
   again from the server. The cheque fields, method, day and note belong to both files; the whole amount and the share of each file can be changed, and the
   shares must add up to the whole. In the receipts sheet the same fields stand in the row of the share (finance/surgery-receipts-edit.js; n: the end of their ids). A typed share leaves the rest of the whole amount to the other file. The server writes both files or nothing. */
async function readJointPaymentCorrection(p, plan) { const r = await api('payEdit', { op: 'joint', pid: p.id });
  return Object.assign(buildPaymentCorrection(Object.assign({}, r.pay, { note: '' }), plan), { pid: p.id, note: r.pay.note || '', joint: { v: r.v, shares: r.shares.map(x => Object.assign({ to: x.amount }, x)) } }) }
async function openJointPaymentCorrection(p, plan) {
  try { const [X] = await Promise.all([readJointPaymentCorrection(p, plan), ensurePos().catch(() => { })]); paymentCorrection = X;
    renderPaymentCorrectionSheet() }
  catch (err) { alertMsg(err.message) } }
const describeJointFile = x => `${x.name || 'بیمار'}${x.file ? ` (پرونده ${toPersianDigits(x.file)})` : ''}`;
function buildJointSharesHtml(X, n) { const S = X.joint.shares;
  return `<div class="pcxbox pcxsh"><b>سهم هر پرونده از کل مبلغ</b><div class="fields">${S.map((x, i) => `<label class="f">سهم ${esc(describeJointFile(x))}<input id="pcx_share${i}${n}" data-pcxshare="${i}" class="price" inputmode="numeric" value="${esc(fmtInput(String(x.to)) || '0')}"></label>`).join('')}</div>
    <p class="note" id="pcxSum${n}" role="status"></p>${S.filter(x => x.moved < 0).map(x => `<p class="note">${formatToman(-x.moved)} از سهم «${esc(x.name || '')}» بعداً با «تقسیم دوباره» به پرونده‌ی دیگر رفته و همان‌جا می‌ماند؛ سهم‌ها را پیش از آن جابه‌جایی بنویسید.</p>`).join('')}
    <p class="note">نوع، مشخصات چک، تاریخ و توضیح در هر دو پرونده با هم عوض می‌شوند. سهم صفر یعنی این پرداخت در آن پرونده باطل می‌شود.</p></div>` }
const sumJointShares = X => X.joint.shares.reduce((s, x) => s + x.to, 0);
function getJointSharesError(X) { const total = parseAmountText(X.amount), sum = sumJointShares(X); return sum === total ? '' : `جمع سهم‌ها ${formatToman(sum)} است و با کل مبلغ (${formatToman(total)}) یکی نیست؛ سهم‌ها را درست کنید.` }
function updateJointSharesSum(X, n) { const e = $('pcxSum' + n), t = $('pcx_amount' + n); if (!X || !X.joint || !e || !t) return; const d = parseAmountText(t.value) - sumJointShares(X);
  e.className = 'note' + (d ? ' pcxoff' : ''); e.textContent = d ? `جمع سهم‌ها ${formatToman(Math.abs(d))} ${d > 0 ? 'کمتر' : 'بیشتر'} از کل مبلغ است.` : 'جمع سهم‌ها با کل مبلغ برابر است.' }
__onReady(() => {
  document.addEventListener('input', e => { const t = e.target; if (!t || !t.closest) return; const R = findReceiptEditor(t), X = R ? R.X : t.closest('#pcxSheet') ? paymentCorrection : null, n = R ? R.n : ''; if (!X || !X.joint) return;
    if (t.dataset.pcxshare !== undefined) { const S = X.joint.shares, i = Number(t.dataset.pcxshare); S[i].to = parseAmountText(t.value);
      if (S.length === 2) { const o = 1 - i, rest = parseAmountText($('pcx_amount' + n).value) - S[i].to; if (rest >= 0) { S[o].to = rest; $('pcx_share' + o + n).value = fmtInput(String(rest)) || '0' } } }
    updateJointSharesSum(X, n) });
});
