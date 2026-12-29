/* ---------- payment corrections (owner, 2026-12-20), patient file «پرداخت‌ها»
   1 «اصلاح» beside every payment (reception, accountant, manager): amount, day, cash / card reader / card-to-card / cheque, part, note + a reason (payEdit);
     a share of a joint payment opens the whole payment of both files (finance/joint-payment-correction.js);
     «باطل» asks its reason; the history of every correction and void is listed under the payments; voided payments stay visible
   2 «انتقال بستانکاری» (creditMove): part of this file's credit to another file (two linked rows, not new money), listed with «برگرداندن»
   3 joint payments of this file (rcmJoint): the share of each file and the re-split question when the first file's surgery cost changed ---------- */
const PCX_ROLES = ['staff', 'accountant', 'manager'];
const canCorrectPayments = () => PCX_ROLES.includes(currentRole);
const CORRECTION_KIND_LABELS = { cash: 'نقد', card: 'کارت / واریز', chq: 'چک' };
const extractTypedPaymentNote = n => String(n || '').split(' · ').filter(x => !/^(کارت‌به‌کارت به حساب |در وجه )/.test(x) && !Object.values(CHEQUE_TYPE_LABELS).some(l => x === 'چک ' + l)).join(' · ');
const getPaymentKindLabel = p => p.kind === 'tr' ? (Number(p.amount) < 0 ? 'انتقال به پرونده‌ی دیگر' : 'انتقال از پرونده‌ی دیگر') : (PAYMENT_KIND_NAMES[p.kind] || p.kind);
/* a transfer that is a part of a cheque has the state of that cheque */
const getTransferStatusLabel = p => p.st === 'wait' ? 'انتقال (چک در جریان)' : p.st === 'bounce' ? 'انتقال (چک برگشتی)' : 'انتقال';
const formatUnsignedAmount = v => formatNumber(Math.abs(Number(v) || 0)); /* the direction of a transfer is in its label */
/* the buttons of one payment row */
function buildCorrectPaymentButtonHtml(p) { if (!canCorrectPayments() || p.st === 'del' || !['cash', 'card', 'chq'].includes(p.kind)) return '';
  return `<button class="btn sm ghost" type="button" data-pcxed="${esc(p.id)}">اصلاح</button>` }
function buildCorrectedMarkHtml(p) { return Number(p.ed) > 0 ? ' · <span class="pcxmk">اصلاح‌شده</span>' : '' }
/* the section under the payments: joint payments, credit transfer, corrections history, voided payments */
function buildPaymentCorrectionsHtml(j, r) { let h = '';
  const J = j.joint || [];
  if (J.length) h += `<div class="pcxbox"><b>پرداخت مشترک با پرونده‌ی دیگر</b>${J.map(x => buildJointPaymentHtml(x, j.id)).join('')}</div>`;
  const T = (j.pays || []).filter(p => p.kind === 'tr' && p.st !== 'del' && /^cm-/.test(String(p.grp || '')));
  const cr = j.bal && Number(j.bal.credit) > 0 ? Number(j.bal.credit) : 0;
  const cw = (j.bal && Number(j.bal.creditW)) || 0;
  if (canCorrectPayments() && (cr || cw || T.length)) h += `<div class="pcxbox"><b>انتقال بستانکاری</b>${cr ? `<p class="note">این پرونده ${formatToman(cr)} بستانکار است؛ می‌شود آن را از پرونده‌ی دیگری (مثلاً برادر بیمار) کم کرد.</p><div class="btns"><button class="btn sm" type="button" data-pcxmv="${esc(j.id)}">انتقال بستانکاری به پرونده‌ی دیگر…</button></div>` : ''}${cw ? `<p class="note">${formatToman(cw)}${cr ? ' دیگر' : ''} از بستانکاری این پرونده بعد از وصول چک‌ها قابل استرداد یا انتقال است.</p>` : ''}
    ${T.map(p => `<div class="prow"><div><span class="amt">${formatUnsignedAmount(p.amount)}</span> <span class="note">${esc(getPaymentKindLabel(p))}</span><div class="meta">${esc(formatJalaliDate(p.at))} · ${esc(p.note || '')}</div></div><div class="acts"><button class="btn sm ghost" type="button" data-pcxundo="${esc(p.grp)}">برگرداندن انتقال</button></div></div>`).join('')}</div>`;
  /* a correction that took the money out of the surgery part, or into it, is also of the surgery */ const closed = isProsthesisMoneyHidden(j), ofPros = x => (x || {}).part === 'p', H = (j.payHist || []).filter(x => !closed || !ofPros(x.old) || (x.nw && !ofPros(x.nw))), V = (j.pays || []).filter(p => p.st === 'del' && !(closed && isProsthesisPay(p)));
  if (H.length) h += `<details class="pcxh"><summary>سابقه‌ی اصلاح و باطل کردن پرداخت‌ها (${formatNumber(H.length)})</summary><div class="tblw"><table class="pcxt"><thead><tr><th>زمان</th><th>چه کسی</th><th>کار</th><th>قبل</th><th>بعد</th><th>دلیل</th></tr></thead><tbody>${H.slice().reverse().map(x => `<tr><td data-l="زمان">${esc(formatJalaliDateTime(x.at))}</td><td data-l="چه کسی">${esc(x.by || ROLE_LBL[x.role] || '')}</td><td data-l="کار">${esc(PCX_ACT[x.act] || x.act)}</td><td data-l="قبل">${buildPaymentSnapshotText(x.old)}</td><td data-l="بعد">${x.act === 'edit' ? buildPaymentSnapshotText(x.nw) : '—'}</td><td data-l="دلیل">${esc(x.reason || '')}</td></tr>`).join('')}</tbody></table></div></details>`;
  if (V.length) h += `<details class="pcxh"><summary>پرداخت‌های باطل‌شده (${formatNumber(V.length)})</summary>${V.map(p => `<div class="prow void"><div><span class="amt">${formatNumber(p.amount)}</span> <span class="note">${esc([getPaymentKindLabel(p), p.kind === 'tr' ? '' : paymentPartLabel(p.part)].filter(Boolean).join(' · '))}</span><div class="meta">${esc(formatJalaliDate(p.at))}${p.note ? ' · ' + esc(p.note) : ''}</div></div><div class="acts"><span class="pill">باطل‌شده</span></div></div>`).join('')}</details>`;
  return h }
const paymentPartLabel = part => part === 's' ? 'پارت جراحی' : part === 'p' ? 'پارت پروتز' : '';
const PCX_ACT = { edit: 'اصلاح', del: 'باطل', ok: 'وصول', bounce: 'برگشت', wait: 'در انتظار' };
function buildPaymentSnapshotText(s) { if (!s) return '—'; return esc([formatNumber(s.amount || 0), CORRECTION_KIND_LABELS[s.kind] || s.kind, paymentPartLabel(s.part), s.day ? formatJalaliDay(s.day) : '', s.kind === 'chq' && s.due ? 'سررسید ' + formatJalaliDay(s.due) : '', s.kind === 'chq' && s.no ? 'ش ' + toPersianDigits(String(s.no)) : '', s.meth === 'xfer' && s.acct ? 'به حساب ' + s.acct : '', s.xnote || '', extractTypedPaymentNote(s.note)].filter(Boolean).join(' · ')) }
/* one joint payment with its shares and the re-split question */
function buildJointPaymentHtml(x, me) { const first = x.a === me, other = first ? x.bn : x.an, of = first ? x.bf : x.af;
  let h = `<div class="pcxj"><p>با <b>${esc(other || '')}</b>${of ? ' (پرونده ' + esc(toPersianDigits(of)) + ')' : ''} — ${esc(formatJalaliDateTime(x.at))}: کل ${formatToman(x.total)} · سهم پرونده‌ی اول (${esc(x.an)}) ${formatToman(x.sa)} · سهم پرونده‌ی دوم (${esc(x.bn)}) ${formatToman(x.sb)}</p>`;
  if (x.live !== x.total) h += `<p class="note">بخشی از این پرداخت باطل شده یا برگشت خورده؛ تقسیم دوباره پرسیده نمی‌شود.</p>`;
  if (x.ask && canManageJointPayments()) { const a = x.ask, mv = a.move;
    h += `<div class="banner warn pcxask">پارت جراحی «${esc(x.an)}» از ${formatToman(a.from)} به ${formatToman(a.to)} ${a.to > a.from ? 'رسید' : 'کم شد'}. تقسیم پرداخت مشترک دوباره انجام شود؟ ${formatToman(Math.abs(mv))} از سهم «${esc(mv > 0 ? x.bn : x.an)}» به «${esc(mv > 0 ? x.an : x.bn)}» منتقل می‌شود (سهم‌ها: ${formatToman(a.sa)} و ${formatToman(a.sb)}).
      <div class="btns"><button class="btn sm main" type="button" data-jsy="${esc(x.jid)}" data-jsm="${mv}">بله، دوباره تقسیم شود</button><button class="btn sm ghost" type="button" data-jsn="${esc(x.jid)}" data-jsm="${mv}">نه، همین تقسیم بماند</button></div><div class="msg" data-jsmsg="${esc(x.jid)}"></div></div>` }
  return h + '</div>' }
const canManageJointPayments = () => ['staff', 'consultant', 'manager'].includes(currentRole);
function refreshAfterPaymentChange(id) { try { delete fetchedPlansById[id] } catch (x) { } if (currentPatientFile && currentPatientFile.id === id && !$('pfSheet').hidden) refreshFile(); try { if (paymentSheet && paymentSheet.id === id) reopenPaymentSheet(id) } catch (x) { } refreshReceiptsThenQueue(id) }

/* 1 the correction sheet. Its fields are also the row editor of the receipts sheet (finance/surgery-receipts-edit.js): the same builder, reading, checks and presses for both, so a field
   added here is there too. n: the end of the field ids, '' in this sheet */
let paymentCorrection = null;
/* the file whose payments are on the page: the receipts of the surgery (discharge list) when that sheet is open, else the patient file */
const getPaymentsFile = () => getOpenSurgeryReceipts() || currentPatientFile;
function openPaymentCorrection(pid) { const file = getPaymentsFile(), p = ((file && file.j && file.j.pays) || []).find(x => x.id === pid); if (!p) return; if (isJointShare(p)) return openJointPaymentCorrection(p, file.id);
  paymentCorrection = buildPaymentCorrection(p, file.id);
  ensurePos().then(() => renderPaymentCorrectionSheet()).catch(() => renderPaymentCorrectionSheet()) }
function buildPaymentCorrection(p, plan) { return { pid: p.id, plan, kind: p.kind, part: p.part || '', amount: String(p.amount || ''), day: formatJalaliDay(getTehranDay(p.at)), due: p.due ? formatJalaliDay(p.due) : '', no: p.no || '', bank: p.bank || '', ctype: p.ctype || '', payee: p.payee || '', via: p.kind === 'card' ? (p.meth === 'xfer' ? 'xfer' : (p.pos || '')) : p.kind === 'cash' ? 'cash' : '', acct: p.acct || '', xnote: p.xnote || '', note: extractTypedPaymentNote(p.note), reason: '', was: p } }
function readPaymentCorrectionForm() { if (!paymentCorrection) return; readCorrectionFields(paymentCorrection, ''); const e = $('pcx_reason'); if (e) paymentCorrection.reason = e.value }
function readCorrectionFields(X, n) { ['amount', 'day', 'due', 'no', 'note', 'bank', 'xnote'].forEach(k => { const e = $('pcx_' + k + n); if (e) X[k] = e.value }) }
/* noPros: the prosthesis part is not offered; more: what stands beside the note */
function buildCorrectionFieldsHtml(X, n, noPros, more = '') {
  return `<div class="seg" role="group" aria-label="نوع پرداخت">${Object.keys(CORRECTION_KIND_LABELS).map(k => `<button type="button" data-pcxk="${k}" aria-pressed="${X.kind === k}">${CORRECTION_KIND_LABELS[k]}</button>`).join('')}</div>
    ${X.kind === 'card' ? `<div class="f"><span>کدام کارتخوان؟</span>${buildCardReaderChipsHtml('pcxpos', X.via, {})}</div>` + buildTransferAccountHtml('pcxacct', X.via === 'xfer', X.acct, X.xnote, 'pcx_xnote' + n) : ''}${X.was.xok ? '<p class="note">این کارت‌به‌کارت تیک «به حساب نشست» دارد. اگر مبلغ، حساب یا روش آن عوض شود، تیک برداشته می‌شود تا دوباره بررسی شود.</p>' : ''}
    ${X.joint ? '' : `<div class="seg" role="group" aria-label="بابت">${[['s', 'پارت جراحی'], ['p', 'پارت پروتز'], ['', 'سایر']].filter(x => !noPros || x[0] !== 'p').map(([v, l]) => `<button type="button" data-pcxp="${v}" aria-pressed="${X.part === v}">${l}</button>`).join('')}</div>`}
    <div class="fields"><label class="f">${X.joint ? 'کل مبلغ (تومان)' : 'مبلغ (تومان)'}<input id="pcx_amount${n}" class="price" inputmode="numeric" value="${esc(fmtInput(String(parseAmountText(X.amount))))}"></label><label class="f">تاریخ پرداخت<input id="pcx_day${n}" data-jd="1" autocomplete="off" value="${esc(X.day)}"></label></div>${X.joint ? buildJointSharesHtml(X, n) : ''}
    ${X.kind === 'chq' ? `<div class="fields"><label class="f">سررسید چک<input id="pcx_due${n}" inputmode="numeric" placeholder="۱۴۰۵/۰۹/۱۵" value="${esc(X.due)}"></label><label class="f">شماره چک<input id="pcx_no${n}" inputmode="numeric" value="${esc(X.no)}"></label><label class="f">بانک${buildBankSelectHtml(`id="pcx_bank${n}"`, X.bank)}</label></div>${buildChequeTypeAndPayeeHtml('pcx', X)}` : ''}
    <div class="fields"><label class="f full">توضیح<input id="pcx_note${n}" value="${esc(X.note)}"></label>${more}</div>` }
/* what is sent of a correction after the checks of the page: { day, pay, joint } or { error } */
function checkCorrectionFields(X) {
  const day = parseJalaliDate(X.day || ''); if (!day) return { error: 'تاریخ پرداخت را درست بنویسید (مثلاً ' + formatJalaliDay(getTehranDayIso()) + ').' };
  const pay = { kind: X.kind, part: X.part, amount: parseAmountText(X.amount), note: String(X.note || '').trim() };
  if (!pay.amount) return { error: 'مبلغ را بنویسید.' };
  if (X.joint) { const e = getJointSharesError(X); if (e) return { error: e } }
  if (X.kind === 'card') { if (!X.via || X.via === 'cash') return { error: 'کارتخوان یا کارت‌به‌کارت را انتخاب کنید.' }; if (X.via === 'xfer') { if (!X.acct) return { error: 'حساب مقصد کارت‌به‌کارت را انتخاب کنید.' }; pay.acct = X.acct; pay.pos = ''; pay.xnote = String(X.xnote || '').trim() } else pay.pos = X.via }
  if (X.kind === 'chq') { pay.due = parseJalaliDate(X.due || ''); if (!pay.due) return { error: 'سررسید چک را درست بنویسید.' }; pay.no = toEnglishDigits(String(X.no || '')).trim(); pay.bank = X.bank; if (!pay.bank && (X.was.kind !== 'chq' || X.was.bank)) return { error: 'بانک چک را انتخاب کنید یا نامش را بنویسید.' }; pay.ctype = X.ctype; pay.payee = X.payee === '*' ? '' : X.payee }
  return { day, pay, ...(X.joint ? { joint: { v: X.joint.v, shares: X.joint.shares.map(x => ({ plan: x.plan, amount: x.to })) } } : {}) } }
/* a press on a button of the fields; redraw: draws them again after another method. false: not a button of the fields */
function pressCorrectionField(t, X, n, redraw) { const d = t.dataset;
  if (d.pcxk) { readCorrectionFields(X, n); X.kind = d.pcxk; if (X.kind !== 'card') X.via = X.kind === 'cash' ? 'cash' : ''; else if (X.via === 'cash') X.via = ''; if (d.pcxk === 'chq' && X.was.kind !== 'chq' && !X.ctype) X.ctype = DEFAULT_CHEQUE_TYPE; redraw(); return true }
  if (d.pcxp !== undefined) { X.part = d.pcxp; t.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === t)); return true }
  if (d.pcxpos !== undefined) { X.via = pickCardReader(t, 'pcxpos'); const w = t.closest('.f').parentNode.querySelector('[data-fin1w="pcxacct"]'); if (w) w.hidden = X.via !== 'xfer'; return true }
  if (d.pcxacct !== undefined) { X.acct = pickChoiceChip(t, 'pcxacct'); return true }
  if (d.pcxct !== undefined) { X.ctype = pickChoiceChip(t, 'pcxct'); return true }
  if (d.pcxpe !== undefined) { X.payee = pickChoiceChip(t, 'pcxpe'); return true }
  return false }
function renderPaymentCorrectionSheet() { if (!paymentCorrection) return; const X = paymentCorrection, w = X.was, file = getPaymentsFile(), noPros = !!file && X.part !== 'p' && w.part !== 'p' && isProsthesisMoneyHidden(file.j);
  const s = createSheet('pcxSheet', `<h3>${X.joint ? 'اصلاح پرداخت مشترک دو پرونده' : 'اصلاح پرداخت'}</h3><p class="note">پرداخت فعلی${X.joint ? ' (کل)' : ''}: ${formatUnsignedAmount(w.amount)} تومان · ${esc(PAYMENT_KIND_NAMES[w.kind] || w.kind)} · ${esc(formatJalaliDate(w.at))}. نسخه‌ی قبلی، نام شما، زمان و دلیل در سابقه‌ی پرونده می‌ماند.</p>
    ${buildCorrectionFieldsHtml(X, '', noPros, `<label class="f full">دلیل اصلاح *<input id="pcx_reason" value="${esc(X.reason)}" placeholder="مثلاً مبلغ اشتباه تایپ شده بود"></label>`)}
    <div class="msg" id="pcxMsg"></div><div class="btns"><button class="btn" type="button" id="pcxSave">ثبت اصلاح</button><button class="btn ghost" type="button" id="pcxClose">بستن</button></div>`);
  s.hidden = false; if (X.joint) updateJointSharesSum(X, '') }
async function savePaymentCorrection(btn) { readPaymentCorrectionForm(); const X = paymentCorrection, m = $('pcxMsg'), bad = t => { m.className = 'msg err'; m.textContent = t };
  if (String(X.reason || '').trim().length < 3) return bad('دلیل اصلاح را بنویسید.');
  const c = checkCorrectionFields(X); if (c.error) return bad(c.error);
  btn.disabled = true; m.className = 'msg'; m.textContent = 'در حال ثبت…';
  try { const r = await api('payEdit', { pid: X.pid, ...c, reason: X.reason.trim(), by: getCurrentUserLabel(), sendId: uuid() }); toast(r.same ? 'چیزی عوض نشده بود.' : 'اصلاح پرداخت ثبت شد.'); $('pcxSheet').hidden = true; const id = X.plan; if (X.joint) X.joint.shares.forEach(x => { try { delete fetchedPlansById[x.plan] } catch (e) { } }); paymentCorrection = null; refreshAfterPaymentChange(id) }
  catch (err) { bad(err.message); btn.disabled = false } }
__onReady(() => {
  document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('button'); if (!t) return; const d = t.dataset;
    if (d.pcxed) { openPaymentCorrection(d.pcxed); return }
    if (paymentCorrection && t.closest('#pcxSheet')) {
      if (t.id === 'pcxClose') { $('pcxSheet').hidden = true; paymentCorrection = null; return }
      if (t.id === 'pcxSave') { await savePaymentCorrection(t); return }
      if (d.pcxk) readPaymentCorrectionForm();
      if (pressCorrectionField(t, paymentCorrection, '', renderPaymentCorrectionSheet)) return }
    if (d.pcxmv) { openCreditTransferSheet(d.pcxmv); return }
    if (creditTransfer && t.closest('#pmvSheet')) {
      if (t.id === 'pmvClose') { $('pmvSheet').hidden = true; creditTransfer = null; return }
      if (t.id === 'pmvSave') { await saveCreditTransfer(t); return }
      if (d.pmvpick) { creditTransfer.to = { id: d.pmvpick, name: d.pmvn || '' }; $('pmvFound').innerHTML = ''; $('pmvQ').value = creditTransfer.to.name; return } }
    if (d.pcxundo) { const y = await askDialog({ title: 'برگرداندن انتقال بستانکاری', msg: 'هر دو ردیف انتقال باطل می‌شوند و بستانکاری به این پرونده برمی‌گردد.', fields: [{ k: 'why', l: 'دلیل', req: 1, full: 1 }], ok: 'برگردانده شود', danger: true }); if (!y) return;
      t.disabled = true; try { await api('creditMove', { op: 'undo', grp: d.pcxundo, reason: y.why, by: getCurrentUserLabel(), sendId: uuid() }); toast('انتقال برگردانده شد.'); refreshAfterPaymentChange((getPaymentsFile() || {}).id) } catch (err) { alertMsg(err.message) } finally { t.disabled = false } return }
    if (d.jsy || d.jsn) { const jid = d.jsy || d.jsn, m = document.querySelector(`[data-jsmsg="${jid}"]`); t.disabled = true;
      try { const r = await api('rcmJoint', { op: 'resplit', jid, move: Number(d.jsm), yes: d.jsy ? 1 : 0, by: getCurrentUserLabel(), sendId: uuid() }); toast(d.jsy ? 'پرداخت مشترک دوباره تقسیم شد' + (r.moved ? ': ' + formatNumber(Math.abs(r.moved)) + ' تومان جابه‌جا شد.' : '.') : 'تقسیم پرداخت مشترک همان ماند.'); refreshAfterPaymentChange((getPaymentsFile() || {}).id || (paymentSheet && paymentSheet.id)) }
      catch (err) { if (m) { m.className = 'msg err'; m.textContent = err.message } t.disabled = false } return } });
  document.addEventListener('input', e => { const t = e.target; if (t && t.id === 'pmvQ' && creditTransfer) { clearTimeout(creditTransferSearchTimer); creditTransferSearchTimer = setTimeout(() => findCreditTransferFile(t.value), 250) } });
});
