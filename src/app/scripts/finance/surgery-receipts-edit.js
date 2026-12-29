/* ---------- «اصلاح» of the receipts sheet (owner, 2026-12-29): one button under the list opens every receipt for correction at once ----------
   Each receipt that may be corrected is a block with the fields of the correction sheet (finance/payment-corrections.js; a share of a joint payment has the whole payment and both
   shares), «باطل» beside it, one reason for all. «ثبت همه» sends only the changed ones in one request (payEdit, op 'many'): the server checks every one and writes all or nothing; a
   refused one shows its reason in its block. «باطل» is recorded at once, as before, and what is typed in the other blocks stays.
   surgeryReceipts.edit = { rows: [{ pid, n: the end of its field ids, X: the correction, v: the row as it was read, from: its first signature, err, off: why it cannot be opened }], reason, busy, sent } */
let receiptEditorCount = 0;
const getReceiptEdit = () => { const X = getOpenSurgeryReceipts(); return X ? X.edit || null : null };
const isReceiptCorrectable = p => ['cash', 'card', 'chq'].includes(p.kind) && p.st !== 'del';
/* «اصلاح» is there when a receipt can be corrected, or voided (a payment of a paper file) */
const canEditReceipts = j => canCorrectPayments() && (j.pays || []).some(p => p.st !== 'del' && p.kind !== 'tr' && !(isProsthesisPay(p) && isProsthesisMoneyHidden(j)));
/* the editor a field or button of the sheet belongs to */
function findReceiptEditor(t) { const E = getReceiptEdit(), b = E && t.closest('#srcSheet [data-srced]'); return b ? E.rows.find(R => R.pid === b.dataset.srced) || null : null }
async function buildReceiptEditor(p, plan) { const R = { pid: p.id, n: '_r' + (++receiptEditorCount), v: [p.st || '', p.upd || '', Number(p.ed) || 0].join(':'), err: '', off: '', X: null };
  try { R.X = isJointShare(p) ? await readJointPaymentCorrection(p, plan) : buildPaymentCorrection(p, plan); R.from = signCorrection(R.X) } catch (e) { R.off = e.message } return R }
/* the values of a correction that are sent; the same text = nothing changed */
const signCorrection = X => JSON.stringify([X.kind, X.joint ? '' : X.part, parseAmountText(X.amount), parseJalaliDate(X.day || '') || X.day, X.kind === 'card' ? [X.via].concat(X.via === 'xfer' ? [X.acct, String(X.xnote || '').trim()] : []) : 0,
  X.kind === 'chq' ? [parseJalaliDate(X.due || '') || X.due, toEnglishDigits(String(X.no || '')).trim(), X.bank, X.ctype, X.payee] : 0, String(X.note || '').trim(), X.joint ? X.joint.shares.map(x => x.to) : 0]);
const isReceiptChanged = R => !!R.X && signCorrection(R.X) !== R.from;
function readReceiptEditors() { const E = getReceiptEdit(); if (!E) return; E.rows.forEach(R => { if (R.X) readCorrectionFields(R.X, R.n) }); const e = $('srcReason'); if (e) E.reason = e.value }
const hasReceiptEdits = () => { const E = getReceiptEdit(); if (!E) return false; readReceiptEditors(); return E.rows.some(isReceiptChanged) };
/* the blocks of the receipts that are on the sheet; a block with typed changes stays as it is when the list is read again (a receipt was voided) */
async function openReceiptEditors(X, j) { const seen = (j.pays || []).filter(p => isReceiptCorrectable(p) && !(isProsthesisPay(p) && isProsthesisMoneyHidden(j))), fresh = await Promise.all(seen.map(p => buildReceiptEditor(p, X.id)));
  if (surgeryReceipts !== X) return null; readReceiptEditors(); const was = X.edit ? X.edit.rows : [];
  return { reason: '', busy: false, sent: null, ...X.edit, rows: fresh.map(R => { const o = was.find(x => x.pid === R.pid); return o && isReceiptChanged(o) ? o : R }) } }
async function startReceiptEdit(btn) { const X = getOpenSurgeryReceipts(); if (!X) return; btn.disabled = true; let j, E;
  try { j = await api('get', { id: X.id }, { timeout: 12000 }); /* the sheet may have been open for long */ E = await openReceiptEditors(X, j) } catch (e) { btn.disabled = false; alertMsg(e.message); return }
  if (!E || getOpenSurgeryReceipts() !== X) return; X.j = j; X.edit = E; redrawSurgeryReceipts();
  $('srcSheet').firstElementChild.scrollTop = 0; try { $('srcEditClose').focus({ preventScroll: true }) } catch (e) { } }
function leaveReceiptEdit() { const X = getOpenSurgeryReceipts(); if (!X) return; X.edit = null; redrawSurgeryReceipts(); $('srcSheet').firstElementChild.scrollTop = 0; try { ($('srcEdit') || $('srcClose')).focus({ preventScroll: true }) } catch (e) { } }
/* «انصراف», Escape and a click outside: with changes the question of the other forms */
async function closeReceiptEdit() { const E = getReceiptEdit(); if (!E || E.busy) return; if (!hasReceiptEdits()) return leaveReceiptEdit();
  const a = await askUnsavedDataAction({ what: 'اصلاح دریافتی‌ها', who: surgeryReceipts.name || '', save: saveReceiptEdits }); if (a === 'drop') leaveReceiptEdit() }

/* one receipt in the edit mode */
function buildReceiptEditorHtml(p, j) { const R = surgeryReceipts.edit.rows.find(x => x.pid === p.id), voidB = `<button class="btn sm ghost danger" type="button" data-pyst="del" data-pid="${esc(p.id)}">باطل</button>`;
  if (!R || !R.X) return buildReceiptRowHtml(p, getTehranDayIso(), p.kind === 'tr' ? '' : voidB, R && R.off); const X = R.X, who = formatPerformerWithRecorder(p.by, p.wrec);
  return `<section class="srced" data-srced="${esc(p.id)}" aria-label="${esc(describeReceiptMethod(p) + '، ' + formatToman(p.amount))}"><div class="srcedh"><div class="srci"><span class="amt">${formatNumber(p.amount)}</span> <span class="srck">${esc(describeReceiptMethod(p))}</span>${isJointShare(p) ? ' <span class="srcj">سهم پرداخت مشترک</span>' : ''} <span class="srcchg" hidden>تغییر کرده</span>
    <div class="meta">${esc(formatJalaliDateTime(p.at))}${who ? ' · ' + esc(who) : ''}</div></div><div class="acts">${buildReceiptStatusHtml(p, getTehranDayIso())}${voidB}</div></div><div class="msg err" role="alert" data-srcerr hidden></div>
    ${buildCorrectionFieldsHtml(X, R.n, X.part !== 'p' && X.was.part !== 'p' && isProsthesisMoneyHidden(j))}</section>` }
const buildReceiptReasonHtml = () => `<div class="srcwhy"><label class="f">دلیل اصلاح (برای همه‌ی ردیف‌های تغییرکرده) *<input id="srcReason" autocomplete="off" value="${esc(surgeryReceipts.edit.reason)}" placeholder="مثلاً مبلغ اشتباه تایپ شده بود"></label><p class="note">نسخه‌ی قبلی، نام شما، زمان و دلیل در سابقه‌ی پرونده می‌ماند. «باطل» همان لحظه ثبت می‌شود.</p></div>`;
const buildReceiptEditFooterHtml = () => `<div class="srclive" id="srcLive" role="status"></div><div class="msg err" id="srcMsg" role="alert" hidden></div><button class="btn" type="button" id="srcSave">ثبت همه</button><button class="btn ghost" type="button" id="srcEditClose">انصراف</button>`;
/* the money of the surgery part with what is typed now: a bounced cheque counts for nothing, a cheque in hand counts; prosthesis money pays the surgery only above its own cost (receivedForSurgeryPart of the server) */
function countReceiptEdits(j, E) { const b = j.bal || {}, A = (b.part || {}).acc, D = { s: 0, p: 0 }, live = st => st === 'ok' || st === 'wait', of = part => part === 'p' ? 'p' : 's';
  E.rows.forEach(R => { const p = R.X && (j.pays || []).find(x => x.id === R.pid); if (!p || !isReceiptChanged(R)) return; const X = R.X, mine = X.joint && X.joint.shares.find(x => x.plan === j.id), st = X.kind === p.kind ? p.st : X.kind === 'chq' ? 'wait' : 'ok';
    if (live(p.st)) D[of(p.part)] -= Number(p.amount) || 0; if (live(st)) D[of(X.joint ? p.part : X.part)] += X.joint ? (mine ? mine.to : 0) : parseAmountText(X.amount) });
  if (!A) { const all = (Number(b.paid) || 0) + (Number(b.wait) || 0); return { was: all, now: all + D.s + D.p } }
  const P = b.split ? Number(b.split.P) || 0 : 0, pros = (j.pays || []).filter(p => p.part === 'p' && live(p.st)).reduce((s, p) => s + (Number(p.amount) || 0), 0), over = v => b.split ? Math.max(0, v - P) : v;
  const now = A.got + D.s + over(pros + D.p) - over(pros); return { was: A.got, now, restWas: A.cost - A.got, rest: A.cost - now } }
function showReceiptEdits() { const X = getOpenSurgeryReceipts(), E = X && X.edit, box = $('srcLive'); if (!E || !box) return; readReceiptEditors();
  E.rows.forEach(R => { const s = document.querySelector(`#srcSheet [data-srced="${CSS.escape(R.pid)}"]`); if (!s) return; const on = isReceiptChanged(R); s.classList.toggle('chg', on); s.classList.toggle('bad', !!R.err); s.querySelector('.srcchg').hidden = !on; const e = s.querySelector('[data-srcerr]'); e.hidden = !R.err; e.textContent = R.err });
  const C = countReceiptEdits(X.j, E), n = v => formatNumber(Math.abs(v)), line = (l, a, z) => `<div class="srcl"><span>${l}</span><b>${a === z ? '' : `<s>${n(a)}</s> ← `}${n(z)} <small>تومان</small></b></div>`;
  box.innerHTML = line(C.rest === undefined ? 'جمع دریافتی' : 'دریافتی پارت جراحی', C.was, C.now) + (C.rest === undefined ? '' : line(C.rest < 0 ? 'دریافت بیشتر از هزینه‌ی جراحی' : 'مانده‌ی پارت جراحی', C.rest < 0 ? Math.min(0, C.restWas) : Math.max(0, C.restWas), C.rest)) }
/* the message under the blocks; false: nothing was saved */
function refuseReceiptEdits(text, R) { const m = $('srcMsg'); if (m) { m.hidden = !text; m.textContent = text } showReceiptEdits();
  const e = R ? document.querySelector(`#srcSheet [data-srced="${CSS.escape(R.pid)}"]`) : null; if (e) e.scrollIntoView({ block: 'start' }); return false }
/* typing answers the message and the refusal of its own block */
function clearReceiptRefusal(t) { const m = $('srcMsg'), R = findReceiptEditor(t); if (m) m.hidden = true; if (R) R.err = '' }
async function saveReceiptEdits() { const X = getOpenSurgeryReceipts(), E = X && X.edit; if (!E || E.busy) return false; readReceiptEditors(); E.rows.forEach(R => { R.err = '' });
  const L = E.rows.filter(isReceiptChanged); if (!L.length) return refuseReceiptEdits('چیزی عوض نشده است.');
  const rows = L.map(R => { const c = checkCorrectionFields(R.X); if (c.error) R.err = c.error; return { pid: R.pid, v: R.v, ...c } }), bad = L.filter(R => R.err);
  if (bad.length) return refuseReceiptEdits('چیزی ثبت نشد؛ ردیف‌های قرمز را درست کنید.', bad[0]);
  const reason = String(E.reason || '').trim(); if (reason.length < 3) { refuseReceiptEdits('دلیل اصلاح را بنویسید.'); const e = $('srcReason'); e.scrollIntoView({ block: 'center' }); e.focus({ preventScroll: true }); return false }
  /* the same changes sent again keep their id, so an answer that was lost is not recorded twice */
  const body = JSON.stringify([rows, reason]); if (!E.sent || E.sent.body !== body) E.sent = { body, id: uuid() };
  const lock = on => { E.busy = on; if (surgeryReceipts !== X || !$('srcSave')) return; $('srcBody').inert = on; $('srcSave').disabled = $('srcEditClose').disabled = on; $('srcSave').textContent = on ? 'در حال ثبت…' : 'ثبت همه' }; lock(true); refuseReceiptEdits('');
  try { const r = await api('payEdit', { op: 'many', id: X.id, rows, reason, by: getCurrentUserLabel(), sendId: E.sent.id }); toast(r.same ? 'چیزی عوض نشده بود.' : r.n > 1 ? `اصلاح ${formatNumber(r.n)} دریافتی ثبت شد.` : 'اصلاح دریافتی ثبت شد.');
    L.forEach(R => { if (R.X.joint) R.X.joint.shares.forEach(x => { try { delete fetchedPlansById[x.plan] } catch (e) { } }) }); lock(false); X.edit = null; if (getOpenSurgeryReceipts() === X) leaveReceiptEdit(); refreshAfterPaymentChange(X.id); return true }
  catch (err) { lock(false); const F = err.refused || []; E.rows.forEach(R => { const f = F.find(x => x.pid === R.pid); if (f) R.err = f.error }); return refuseReceiptEdits(F.length ? 'هیچ اصلاحی ثبت نشد؛ ردیف‌های قرمز را درست کنید.' : err.message, E.rows.find(R => R.err)) } }
__onReady(() => {
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#srcSheet button'); if (!t) return;
    if (t.id === 'srcEdit') { startReceiptEdit(t); return } if (t.id === 'srcSave') { saveReceiptEdits(); return } if (t.id === 'srcEditClose') { closeReceiptEdit(); return }
    const R = findReceiptEditor(t); if (!R || !R.X || surgeryReceipts.edit.busy) return; const k = t.dataset.pcxk;
    if (pressCorrectionField(t, R.X, R.n, () => { redrawSurgeryReceipts(); const b = document.querySelector(`#srcSheet [data-srced="${CSS.escape(R.pid)}"] [data-pcxk="${k}"]`); if (b) b.focus({ preventScroll: true }) })) { clearReceiptRefusal(t); showReceiptEdits() } });
  for (const ev of ['input', 'change']) document.addEventListener(ev, e => { if (getReceiptEdit() && e.target.closest && e.target.closest('#srcSheet') && !surgeryReceipts.edit.busy) { if (ev === 'input') clearReceiptRefusal(e.target); showReceiptEdits() } });
});
