/* ---------- card-to-card receipts (owner, 2026-12-29: «توضیحات برای کارت به کارت هم داشته باشیم که بتونیم چک کنیم به حسابمون نشسته یا نه») ----------
   1 «توضیحات کارت‌به‌کارت»: the field under the account choice of every form (buildTransferAccountHtml), kept in the state of that form
   2 the note and its state («به حساب نشست» / «هنوز بررسی نشده») on the payments of the file and on the receipts at the discharge
   3 the list «کارت‌به‌کارت‌ها» of the accounting («دریافت‌ها و چک‌ها») with the tick of the accountant and the manager; it changes no amount and stops nothing ---------- */
/* the open form behind each note field; an added amount that was sent already keeps what was sent */
const TRANSFER_NOTE_FORMS = { pyacct: () => paymentFormState, pcacct: () => paymentSheet, m50acct: () => surgeryDifferenceSettlement, stacct: () => settlementState, pcxacct: () => paymentCorrection,
  rjacct: t => jointPayment && jointCashMethod(jointPayment.rows[+t.closest('[data-rji]').dataset.rji]),
  xcacct: t => { const form = EXTRA_CASH_FORMS[t.closest('#pcMore,#m50More').id.slice(0, -4)].form(), x = ((form && form.more) || []).find(y => y.n === Number(t.closest('[data-xcrow]').dataset.xcrow)); return x && !x.sent ? x : null } };
/* the account a card-to-card receipt went to, '' = another kind of receipt (the same rule as the server's) */
const getTransferAccount = p => !['card', 'arc'].includes(p.kind) ? '' : p.meth === 'xfer' ? String(p.acct || p.bank || 'نامشخص') : p.kind === 'card' && !p.pos && TRANSFER_ACCOUNTS.includes(p.bank) ? p.bank : '';
function buildTransferStateHtml(p) { if (p.st === 'del' || !getTransferAccount(p)) return '';
  return `<div class="meta xfst">${p.xnote ? `<span class="xfsn">توضیحات کارت‌به‌کارت: ${esc(p.xnote)}</span>` : ''}${p.xok ? `<span class="xfsok">✓ به حساب نشست</span><span>${esc([formatJalaliDateTime(p.xok), p.xokby].filter(Boolean).join(' · '))}</span>` : '<span class="xfsno">هنوز بررسی نشده که به حساب نشسته یا نه</span>'}</div>` }

/* the list: the days are asked from the server, state and account are chosen on the page */
let transferChecks = null; /* { from, to, state: '' (not checked) | 'ok' | 'all', acct, items, accounts, before, kept: ticked a moment ago, still shown } */
const TRANSFER_CHECK_STATES = [['', 'هنوز بررسی نشده'], ['ok', 'نشسته'], ['all', 'همه']], TRANSFER_CHECK_PERIODS = [['30', '۳۰ روز اخیر'], ['90', 'سه ماه اخیر'], ['a', 'همه']];
async function loadTransferChecks() { const box = $('xfrCard'); if (!box) return; const td = getTehranDayIso(); if (!transferChecks) transferChecks = { from: addDays(td, -30), to: td, state: '', acct: '' }; const X = transferChecks;
  if (!X.items) box.innerHTML = '<h3>کارت‌به‌کارت‌ها</h3><p class="note">در حال خواندن…</p>';
  try { const r = await api('xferCheck', { op: 'list', from: X.from, to: X.to }); if (transferChecks !== X || !$('xfrCard')) return; Object.assign(X, { items: r.items || [], accounts: r.accounts || TRANSFER_ACCOUNTS, before: r.before || { n: 0 }, kept: {} }); drawTransferChecks() }
  catch (e) { const b = $('xfrCard'); if (b) b.innerHTML = `<h3>کارت‌به‌کارت‌ها</h3><div class="msg err" role="alert">${esc(e.message)}</div><div class="btns"><button class="btn sm" type="button" data-xfrgo="1">دوباره</button></div>` } }
const listShownTransfers = X => X.items.filter(p => (!X.acct || p.acct === X.acct) && (X.state === 'all' || X.kept[p.id] || !!p.xok === (X.state === 'ok')));
function drawTransferChecks() { const box = $('xfrCard'), X = transferChecks; if (!box || !X || !X.items) return; const L = listShownTransfers(X), chips = (attr, A, sel) => `<span class="chips">${A.map(([v, l]) => `<button type="button" class="chip" data-${attr}="${esc(v)}" aria-pressed="${sel === v}">${esc(l)}</button>`).join('')}</span>`;
  const accounts = [...new Set(X.accounts.concat(X.items.map(p => p.acct)))];
  box.innerHTML = `<h3>کارت‌به‌کارت‌ها</h3><p class="note">هر واریز را با حساب بانک مقایسه کنید و اگر نشسته است تیک بزنید. تیک هیچ مبلغی را عوض نمی‌کند.</p>
    <div class="fper"><label class="f">از<input id="xfrFrom" inputmode="numeric" placeholder="ابتدا" value="${X.from > '2000-01-02' ? esc(formatJalaliDay(X.from)) : ''}"></label><label class="f">تا<input id="xfrTo" inputmode="numeric" value="${esc(formatJalaliDay(X.to))}"></label><button type="button" class="btn sm" data-xfrgo="1">نمایش</button>${chips('xfrper', TRANSFER_CHECK_PERIODS, X.from <= '2000-01-02' ? 'a' : X.to !== getTehranDayIso() ? '' : X.from === addDays(X.to, -30) ? '30' : X.from === addDays(X.to, -90) ? '90' : '')}</div>
    <div class="xfrf"><b>وضعیت</b>${chips('xfrst', TRANSFER_CHECK_STATES, X.state)}</div><div class="xfrf"><b>حساب</b>${chips('xfracct', [['', 'همه‌ی حساب‌ها'], ...accounts.map(a => [a, a])], X.acct)}</div>
    ${X.before.n ? `<p class="note xfrold">${formatNumber(X.before.n)} کارت‌به‌کارت قدیمی‌تر (جمع ${formatToman(X.before.amount)}) هم هنوز بررسی نشده است؛ برای دیدن، «همه» را در بازه‌ی تاریخ بزنید.</p>` : ''}
    <div class="msg" id="xfrMsg" role="status"></div>
    <div class="xfrsum"><span>${formatNumber(L.length)} مورد</span><b id="xfrSum">جمع: ${formatToman(L.reduce((s, p) => s + p.amount, 0))}</b></div>
    ${L.length ? `<div class="xfrl">${L.map(buildTransferCheckRowHtml).join('')}</div>` : `<div class="empty">${X.state === '' ? 'کارت‌به‌کارت بررسی‌نشده‌ای در این بازه نیست.' : 'موردی نیست.'}</div>`}` }
function buildTransferCheckRowHtml(p) { const j = p.joint, who = formatPerformerWithRecorder(p.by, p.wrec);
  return `<div class="xfrrow${p.xok ? ' on' : ''}" data-xfrrow="${esc(p.id)}"><div class="xfri"><div class="xfrh"><b class="xfra">${formatNumber(p.amount)} <small>تومان</small></b><span class="xfrn">${esc(p.name || 'بیمار')}${p.file ? ` <small>پرونده ${esc(toPersianDigits(p.file))}</small>` : ''}</span></div>
    <div class="meta">${esc(formatJalaliDay(p.day))} · به حساب <b>${esc(p.acct)}</b>${p.part ? ' · ' + paymentPartLabel(p.part) : ''}${p.paper ? ' · پرونده‌ی کاغذی' : ''}${who ? ' · گیرنده: ' + esc(who) : ''}</div>
    ${j ? `<div class="meta xfrj">بخشی از یک واریز ${formatToman(j.whole)}؛ ${formatToman(j.amount)} دیگر ${j.same ? 'بابت ' + (paymentPartLabel(j.part) || 'سایر') + ' همین بیمار' : `سهم «${esc(j.name || 'بیمار')}»${j.file ? ` (پرونده ${esc(toPersianDigits(j.file))})` : ''}`} است. تیک برای هر دو با هم است.</div>` : ''}
    ${p.xnote ? `<div class="meta xfrnote">${esc(p.xnote)}</div>` : ''}${p.note ? `<div class="meta">${esc(p.note)}</div>` : ''}</div>
    <div class="xfrt"><button type="button" class="xfrtick" role="checkbox" aria-checked="${!!p.xok}" data-xfrtick="${esc(p.id)}"><i aria-hidden="true">${p.xok ? '✓' : ''}</i>به حساب نشست</button><small>${p.xok ? esc([formatJalaliDateTime(p.xok), p.xokby].filter(Boolean).join(' · ')) : 'هنوز بررسی نشده'}</small></div></div>` }
async function toggleTransferCheck(t) { const X = transferChecks, p = X && (X.items || []).find(x => x.id === t.dataset.xfrtick); if (!p) return; t.disabled = true;
  try { const r = await api('xferCheck', { op: 'set', pid: p.id, on: p.xok ? 0 : 1, v: p.v, by: getCurrentUserLabel() }); if (transferChecks !== X) return;
    X.items.forEach(x => { if (x.id === p.id || (r.ids || []).includes(x.id)) { x.xok = r.xok; x.xokby = r.xokby; X.kept[x.id] = 1 /* stays in view, so that a slip can be taken back */ } }); try { delete fetchedPlansById[p.plan] } catch (e) { } drawTransferChecks(); const b = document.querySelector(`[data-xfrtick="${CSS.escape(p.id)}"]`); if (b) b.focus({ preventScroll: true }) }
  catch (e) { t.disabled = false; const m = $('xfrMsg'); if (m) { m.className = 'msg err'; m.textContent = e.message; m.scrollIntoView({ block: 'center' }) } } }
__onReady(() => {
  document.addEventListener('input', e => { const t = e.target, k = t && t.dataset && t.dataset.xfnote, f = k && TRANSFER_NOTE_FORMS[k] && TRANSFER_NOTE_FORMS[k](t); if (f) f.xnote = t.value });
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#xfrCard button'); if (!t || !transferChecks) return; const d = t.dataset, X = transferChecks, td = getTehranDayIso();
    if (d.xfrtick) { toggleTransferCheck(t); return }
    if (d.xfrst !== undefined || d.xfracct !== undefined) { if (d.xfrst !== undefined) X.state = d.xfrst; else X.acct = d.xfracct; X.kept = {}; drawTransferChecks(); return }
    if (d.xfrper) { X.to = td; X.from = d.xfrper === 'a' ? '2000-01-01' : addDays(td, -Number(d.xfrper)); loadTransferChecks(); return }
    if (d.xfrgo) { const f = $('xfrFrom'), to = $('xfrTo'), m = $('xfrMsg'); if (f && to) { const a = f.value.trim() ? parseJalaliDate(f.value.trim()) : '2000-01-01', b = to.value.trim() ? parseJalaliDate(to.value.trim()) : td; if (!a || !b || a > b) { m.className = 'msg err'; m.textContent = a && b ? 'تاریخ «از» بعد از تاریخ «تا» است.' : 'تاریخ را درست بنویسید (مثلاً ' + formatJalaliDay(td) + ').'; return } X.from = a; X.to = b } loadTransferChecks() } });
});
