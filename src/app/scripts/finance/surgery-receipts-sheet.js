/* ---------- the receipts of the surgery, from the account row of the discharge card (owner, 2026-12-26) ----------
   What the surgery part costs, what was received for it, and every receipt of the file: how (cash, card reader, card-to-card, cheque …), when, who took it, for what.
   The rows have no button: one «اصلاح» beside «بستن» opens all of them at once (finance/surgery-receipts-edit.js; owner, 2026-12-29); after a change the sheet and the card are read again. */
let surgeryReceipts = null; /* { id, name, j, edit } */
const getOpenSurgeryReceipts = () => { const s = $('srcSheet'); return surgeryReceipts && surgeryReceipts.j && s && !s.hidden ? surgeryReceipts : null };
async function openSurgeryReceipts(id, name) {
  surgeryReceipts = { id, name, j: null }; drawSurgeryReceipts('<p class="note">در حال خواندن دریافتی‌ها…</p>'); $('srcSheet').hidden = false; try { $('srcClose').focus({ preventScroll: true }) } catch (e) { }
  await loadSurgeryReceipts() }
async function loadSurgeryReceipts() { const X = surgeryReceipts; if (!X) return;
  try { const [j] = await Promise.all([api('get', { id: X.id }, { timeout: 12000 }), ensurePos().catch(() => { })]); if (surgeryReceipts !== X) return; if (X.edit) { const E = await openReceiptEditors(X, j); if (!E) return; if (X.edit) X.edit = E } X.j = j; redrawSurgeryReceipts() }
  catch (e) { if (surgeryReceipts !== X) return; if (X.edit) { toast(e.message, true); return } /* what is typed stays */ X.j = null; drawSurgeryReceipts(`<div class="msg err" role="alert">${esc(e.message)}</div><div class="btns"><button class="btn sm" type="button" data-srcagain="1">دوباره</button></div>`) } }
/* after a correction, a void or a new receipt of this file */
function refreshSurgeryReceipts(id) { const X = getOpenSurgeryReceipts(); return X && (!id || id === X.id) ? loadSurgeryReceipts() : null }
/* the queue is asked last: the reads of the open sheets go first and would abort it (core/server-request-queue.js) */
async function refreshReceiptsThenQueue(id) { await refreshSurgeryReceipts(id); return pollQueueAfterChange() }
function closeSurgeryReceipts() { const s = $('srcSheet'), id = surgeryReceipts && surgeryReceipts.id; if (s) s.hidden = true; surgeryReceipts = null;
  const b = id && document.querySelector(`#sdList [data-sdacc="${CSS.escape(id)}"]`); if (b) b.focus({ preventScroll: true }) }
/* drawn from what was read last; the fields of the edit mode are read first */
function redrawSurgeryReceipts() { readReceiptEditors(); drawSurgeryReceipts(surgeryReceipts.edit ? buildReceiptEditHtml(surgeryReceipts.j) : buildSurgeryReceiptsHtml(surgeryReceipts.j)); showReceiptEdits() }
/* drawn again in place: where the reader is, and the lists that are open, stay */
function drawSurgeryReceipts(inner) { const old = $('srcSheet'), at = old && old.firstElementChild ? old.firstElementChild.scrollTop : 0, open = old ? [...old.querySelectorAll('details')].map(d => d.open) : [], hadFocus = !!old && old.contains(document.activeElement), X = surgeryReceipts, owes = X.j && X.j.owe && Number(X.j.owe.d) > 0;
  const s = createSheet('srcSheet', `<h3 id="srcT">دریافتی‌های بیمار${X.name ? ` — ${esc(X.name)}` : ''}</h3><div id="srcBody">${inner}</div><div class="btns">${X.edit ? buildReceiptEditFooterHtml() : `${owes ? `<button class="btn" type="button" data-srcpay="${esc(X.id)}">تعیین تکلیف مالی</button>` : ''}${X.j && canEditReceipts(X.j) ? '<button class="btn ghost" type="button" id="srcEdit">اصلاح</button>' : ''}<button class="btn ghost" type="button" id="srcClose">بستن</button>`}</div>`);
  s.dataset.asks = '1' /* Escape and a click outside press «بستن» */; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-labelledby', 'srcT');
  s.querySelectorAll('details').forEach((d, i) => { if (open[i]) d.open = true }); s.firstElementChild.scrollTop = at; if (hadFocus) try { ($('srcClose') || $('srcEditClose')).focus({ preventScroll: true }) } catch (e) { } }
const buildAmountLineHtml = (label, amount, cls = '') => `<div class="srcl${cls ? ' ' + cls : ''}"><span>${label}</span><b>${amount < 0 ? '−' : ''}${formatNumber(Math.abs(amount))} <small>تومان</small></b></div>`;
/* two accounts, each with its receipts and its sum; for reception the prosthesis one is behind «علی‌الحساب پارت پروتز» until the impression, for the other roles it is always there */
function splitReceiptsByPart(j) { const all = (j.pays || []).filter(p => p.st !== 'del'), closed = isProsthesisMoneyHidden(j), apart = !closed && !!getProsthesisMoneyState(j); return { closed, apart, P: closed || apart ? all.filter(p => !isProsthesisPay(p)) : all, Q: apart ? all.filter(isProsthesisPay) : [] } }
/* the edit mode: the same receipts as blocks of fields, and the reason */
function buildReceiptEditHtml(j) { const { closed, apart, P, Q } = splitReceiptsByPart(j);
  return `<h4 class="srch">اصلاح دریافتی‌ها${closed || apart ? 'ی پارت جراحی' : ''} (${formatNumber(P.length)})</h4>${P.map(p => buildReceiptEditorHtml(p, j)).join('')}${Q.length ? `<h4 class="srch">اصلاح دریافتی‌های پارت پروتز (${formatNumber(Q.length)})</h4>${Q.map(p => buildReceiptEditorHtml(p, j)).join('')}` : ''}${buildReceiptReasonHtml()}` }
function buildSurgeryReceiptsHtml(j) { const r = fromDoc(j.id, j.data || {}), td = getTehranDayIso(), { closed, apart, P, Q } = splitReceiptsByPart(j), x = (j.bal || {}).split;
  return `<div class="kv srcowe">${patientBalanceSummaryHtml(j, true)}</div>${buildSurgeryPartAccountHtml(j, r)}
    <h4 class="srch">دریافتی‌ها${closed || apart ? 'ی پارت جراحی' : ''} (${formatNumber(P.length)})</h4>${P.length ? P.map(p => buildReceiptRowHtml(p, td)).join('') : '<div class="empty">هنوز پرداختی ثبت نشده.</div>'}
    ${buildReceiptTotalsHtml(j, P, closed || apart)}${buildProsthesisMoneyOptionHtml(j)}${apart ? `<section class="prosbox" id="srcPros" aria-label="پارت پروتز"><div class="srcbox">${buildAmountLineHtml('هزینه‌ی پارت پروتز', x.P)}${buildAmountLineHtml('دریافتی پارت پروتز', x.pGot)}${buildAmountLineHtml('مانده‌ی پارت پروتز', Math.max(0, x.pRest), 'sum')}</div><h4 class="srch">دریافتی‌های پارت پروتز (${formatNumber(Q.length)})</h4>${Q.map(p => buildReceiptRowHtml(p, td)).join('')}</section>` : ''}${buildPaymentCorrectionsHtml(j, r)}` }
/* the cost of the surgery part: before the cash discount, the discount, what is forgiven of this part or given back, what is left to pay */
function buildSurgeryPartAccountHtml(j, r) { const b = j.bal || {}, sg = j.surg || {}, A = (b.part || {}).acc; if (!A) return '';
  const D = fileCashDiscountParts(j, r), free = Number(A.free) || 0, back = Number(b.hlBack) || 0, other = D ? A.cost - (D.net - free - back) : 0, why = String(sg.waiveNote || '').trim();
  const L = []; if (D) L.push(buildAmountLineHtml(SURGERY_COST_LABEL + (D.done ? ` (${SURGERY_WORK_DONE_LABEL})` : ''), D.gross), buildAmountLineHtml(cashDiscountLabel(D.pct), -D.disc)); else if (free || back) L.push(buildAmountLineHtml(SURGERY_COST_LABEL, A.cost + free + back));
  if (free) L.push(buildAmountLineHtml('رایگان / بخشیده‌شده' + (why ? ` <small class="note">${esc(why)}</small>` : ''), -free)); if (back) L.push(buildAmountLineHtml('هیلینگ عودت‌شده', -back)); if (Math.abs(other) > 1) L.push(buildAmountLineHtml(OTHER_COST_CHANGES_LABEL, other));
  L.push(buildAmountLineHtml(L.length ? SURGERY_PAYABLE_LABEL : SURGERY_COST_LABEL, A.cost, 'sum'), buildAmountLineHtml('دریافت‌شده بابت جراحی' + (Number(b.wait) > 0 ? ' (با چک‌های در جریان)' : ''), A.got));
  const rest = A.cost - A.got; L.push(rest >= 0 ? buildAmountLineHtml('مانده‌ی پارت جراحی', rest, rest > 0 ? 'warn' : 'ok') : buildAmountLineHtml('دریافت بیشتر از هزینه‌ی جراحی', -rest, 'ok'));
  return `<div class="srcbox" id="srcCost">${L.join('')}</div>` }
/* one receipt with everything that was recorded about it */
const describeReceiptMethod = p => p.kind === 'card' ? (p.meth === 'xfer' ? 'کارت‌به‌کارت' : p.pos ? 'کارتخوان ' + (getCardReaderName(p.pos) || '؟') : PAYMENT_KIND_NAMES.card) : getPaymentKindLabel(p);
const isJointShare = p => p.kind !== 'tr' && (!!p.grp || /^jt-/.test(String(p.id)));
const isLateCheque = (p, td) => p.kind === 'chq' && p.st === 'wait' && !!p.due && p.due < td;
function buildReceiptStatusHtml(p, td) { const st = p.kind === 'tr' ? ['', getTransferStatusLabel(p)] : p.kind === 'chq' && p.st === 'ok' ? ['done', 'وصول شد' + (p.cday ? ' ' + formatJalaliDay(p.cday) : '')] : PAYMENT_STATUS_PILLS[p.st] || ['', p.st]; return `<span class="pill ${st[0]}">${esc(st[1])}${isLateCheque(p, td) ? ' (گذشته)' : ''}</span>` }
/* act, why: only in the edit mode, for a receipt that has no fields there: its button and the reason */
function buildReceiptRowHtml(p, td, act = '', why = '') { const chq = p.kind === 'chq', tr = p.kind === 'tr', late = isLateCheque(p, td), who = formatPerformerWithRecorder(p.by, p.wrec);
  return `<div class="prow srcr" data-srcrow="${esc(p.id)}"><div class="srci"><span class="amt">${tr ? formatUnsignedAmount(p.amount) : formatNumber(p.amount)}</span> <span class="srck">${esc(describeReceiptMethod(p))}</span>${isJointShare(p) ? ' <span class="srcj">سهم پرداخت مشترک</span>' : ''}${buildCorrectedMarkHtml(p)}
    ${chq ? `<div class="meta">${[p.no ? 'شماره ' + esc(toPersianDigits(p.no)) : 'بدون شماره', p.bank ? 'بانک ' + esc(String(p.bank).replace(/^بانک\s+/, '')) : '', p.due ? `سررسید <span class="${late ? 'late' : ''}">${esc(formatJalaliDay(p.due))}</span>` : ''].filter(Boolean).join(' · ')}</div>` : ''}
    <div class="meta">بابت ${tr ? (/^cm-/.test(String(p.grp || '')) ? 'بستانکاری' : 'تقسیم دوباره‌ی پرداخت مشترک') : p.part === 's' ? 'پارت جراحی' : p.part === 'p' ? 'پارت پروتز' : 'سایر'} · ${esc(formatJalaliDateTime(p.at))}${who ? ' · ' + esc(who) : ''}</div>${p.note ? `<div class="meta">${esc(p.note)}</div>` : ''}${buildTransferStateHtml(p)}${why ? `<div class="msg err">${esc(why)}</div>` : ''}</div>
    <div class="acts">${buildReceiptStatusHtml(p, td)}${act}</div></div>` }
/* the received money by kind: its sum is «دریافت‌شده» of the file; cheques not cashed yet are apart */
const RECEIPT_KIND_TOTALS = [['cash', 'نقد'], ['card', 'کارت / واریز'], ['chq', 'چک وصول‌شده'], ['tr', 'انتقال بین دو پرونده'], ['arc', PAYMENT_KIND_NAMES.arc]];
function sumReceiptsByKind(j, P) { const sum = f => P.filter(f).reduce((s, p) => s + (Number(p.amount) || 0), 0), L = RECEIPT_KIND_TOTALS.map(([k, l]) => [k, l, sum(p => p.kind === k && p.st === 'ok')]).filter(x => x[2]);
  const back = (j.refunds || []).filter(x => x.st === 'paid').reduce((s, x) => s + (Number(x.amount) || 0), 0); if (back) L.push(['refund', 'پس داده‌شده به بیمار', -back]); return L }
/* surgery: P holds the receipts of the surgery part only; a bounced cheque of the prosthesis part is named all the same */
function buildReceiptTotalsHtml(j, P, surgery) { const b = j.bal || {}, L = sumReceiptsByKind(j, P), bP = countProsthesisCheques(j, 'bounce').a, wait = (Number(b.wait) || 0) - (surgery ? countProsthesisCheques(j, 'wait').a : 0), bounce = (Number(b.bounce) || 0) - bP; if (!L.length && !wait && !bounce && !bP) return '';
  return `<h4 class="srch">جمع دریافتی‌ها${surgery ? 'ی پارت جراحی' : ' (همه‌ی پارت‌ها)'}</h4><div class="srcbox" id="srcTotals">${L.map(x => buildAmountLineHtml(x[1], x[2])).join('')}${buildAmountLineHtml('جمع دریافت‌شده', L.reduce((s, x) => s + x[2], 0), 'sum')}${wait ? buildAmountLineHtml('چک در جریان (هنوز وصول نشده)', wait) : ''}${surgery ? (b.split.over > 0 ? buildAmountLineHtml('از این مبلغ، به حساب پارت پروتز', b.split.over) : '') : b.split && b.split.pGot > 0 ? buildAmountLineHtml('بابت پارت جراحی', b.split.sGot) + buildAmountLineHtml('بابت پارت پروتز', b.split.pGot) : ''}${bounce ? buildAmountLineHtml('چک برگشتی' + (bP ? ' پارت جراحی' : ''), bounce, 'warn') : ''}${bP ? buildAmountLineHtml('چک برگشتی پارت پروتز', bP, 'warn') : ''}</div>` }
__onReady(() => {
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('button'); if (!t) return;
    if (t.dataset.sdacc) { openedProsthesisMoney.delete(t.dataset.sdacc); openSurgeryReceipts(t.dataset.sdacc, t.dataset.sdn); return }
    if (t.id === 'srcClose') { closeSurgeryReceipts(); return }
    if (t.dataset.srcagain) { loadSurgeryReceipts(); return }
    if (t.dataset.srcpay) { const id = t.dataset.srcpay; closeSurgeryReceipts(); reopenPaymentSheet(id) } });
});
