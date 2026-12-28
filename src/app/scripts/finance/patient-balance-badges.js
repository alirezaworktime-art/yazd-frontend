/* an amount that waits (server owe.later / oweL). The rest of the surgery part comes with what was really received, so that nobody reads the plan's percent as money to take today (owner, 2026-12-28) */
const receivedText = g => [g.c > 0 ? 'نقد و کارت ' + formatNumber(g.c) : '', g.n > 0 ? `${formatNumber(g.n)} چک ${formatNumber(g.q)}` : ''].filter(Boolean).join(' و ');
const laterOwedNote = x => x.k === 'o3' ? '(امروز گرفته نمی‌شود)' : '(بدهی امروز نیست)';
/* the rest after reception's «۷۰٪ نقد، بقیه روز قالب‌گیری» (x.i) is said as a debt with its day (owner, 2026-12-28) */
const laterOwedHtml = x => x.i ? `<span class="owel1">${x.got ? `دریافت‌شده: ${receivedText(x.got)} تومان. ` : ''}${esc(x.t.split(' — ')[0])}: <b class="td2n">${formatNumber(x.a)} تومان</b> <small>${esc(x.t.split(' — ').pop())}</small></span>` : `<span class="owel1">${x.got ? `دریافت‌شده: ${receivedText(x.got)} تومان. ` : ''}${esc(x.t)}: <b class="td2n">${formatNumber(x.a)} تومان</b> <small>${laterOwedNote(x)}</small></span>`;
/* owed now with what it is for (the session(s) done while the surgery goes on), what waits (not today), or a credit */
const hasDischargeBalanceRow = x => x.owe > 0 || x.oweP > 0 || x.cred > 0 || !!(x.oweL || []).length; /* this row has its own «تعیین تکلیف مالی»; the buttons of the card then do not repeat it */
/* the account row of a discharge card: settled or not, one button over the whole row opens the receipts of the surgery (finance/surgery-receipts-sheet.js, owner, 2026-12-26) */
function buildDischargeAccountRowHtml(x) {
  /* from the day of the impression on the prosthesis part is owed too: a line of its own (oweP), never inside the amount of the surgery */
  const own = hasDischargeBalanceRow(x), owes = x.owe > 0, LP = x.oweP > 0 ? `<span class="owel1">مانده‌ی پارت پروتز برای امروز: <b class="td2n">${formatNumber(x.oweP)} تومان</b></span>` : '', L = LP + (x.oweL || []).map(laterOwedHtml).join('');
  const tx = owes ? `<b>حساب جراحی تسویه نیست</b><span class="sdowe">مانده‌ی حساب بیمار برای امروز: <b class="td2n">${formatNumber(x.owe)} تومان</b>${x.oweW ? ` <span class="owew">(بابت ${esc(x.oweW)})</span>` : ''}</span>`
    : x.cred > 0 ? `حساب جراحی تسویه است<span class="sdowe">بیمار بستانکار است: <b class="td2n">${formatNumber(x.cred)} تومان</b></span>` : LP ? 'حساب جراحی امروز بدهی ندارد' : L || x.settle === 'pending' ? 'امروز بدهی ندارد' : 'حساب جراحی تسویه است';
  return `<div class="sdr sdacc${owes || LP ? ' m50owe' : ' ok'}"><span class="ck">${owes || LP ? '' : '✓'}</span><div class="tx"><button class="sdaccb" type="button" data-sdacc="${esc(x.id)}" data-sdn="${esc(x.name)}" aria-haspopup="dialog"><span>${tx}</span>${L ? `<span class="owel">${L}</span>` : ''}<small>دیدن و اصلاح دریافتی‌ها: نقد، کارت و چک</small></button></div>${own ? `<button class="btn sm${owes || LP ? ' main' : ' ghost'}" type="button" data-p4rest="${esc(x.id)}">تعیین تکلیف مالی</button>` : ''}</div>` }

const datedDebtText = b => `بدهی ${formatNumber(b.i)} · ${esc(b.iw || '')}`;
/* ---- badges on reception cards (owner 2026-12-17: also on the cartables of the consultant and the manager; the server sends rcmBal to
   those roles too — never to the surgery / doctor logins) ---- */
const BALANCE_BADGE_ROLES = { staff: 1, consultant: 1, manager: 1, accountant: 1 }; /* the accountant's cartable too */
function readReceptionBalances(j) { try { if (j && !j.same && j.items && BALANCE_BADGE_ROLES[currentRole]) patientBalanceState.bal = j.rcmBal || {} } catch (e) { } }

let balanceBadgeTimer = 0;
function scheduleBalanceBadges() { if (!BALANCE_BADGE_ROLES[currentRole]) return; clearTimeout(balanceBadgeTimer); balanceBadgeTimer = setTimeout(renderMoneyBadges, 120) }
function mapCardIdsToPlans() { const I = {}; Object.keys(patientBalanceState.bal || {}).forEach(id => I[id] = id);
  try { (receptionTasks || []).forEach(t => { if (t && t.id && t.plan && patientBalanceState.bal[t.plan]) I[t.id] = t.plan }) } catch (e) { }
  try { (queueAppointments || []).forEach(a => { if (a && a.id && a.plan && patientBalanceState.bal[a.plan]) I[a.id] = a.plan }) } catch (e) { }
  return I }
function renderMoneyBadges() { showBalanceBadges(); try { if (typeof renderReceptionChequeBadges === 'function') renderReceptionChequeBadges() /* finance/cheque-alarm.js loads later */ } catch (e) { } }
function showBalanceBadges() { if (!BALANCE_BADGE_ROLES[currentRole]) return; const B = patientBalanceState.bal || {}, I = mapCardIdsToPlans(), root = (currentRole === 'staff' && $('viewRecep')) || document.body; if (!root) return;
  root.querySelectorAll(currentRole === 'staff' ? '.item, .mqi' : '.item, .qitem, .mqi').forEach(it => { const nm = it.querySelector('.nm'); if (!nm) return; let pid = '';
    const look = el => { const A = el.attributes; for (let i = 0; i < A.length; i++) { const p = I[A[i].value]; if (p && A[i].name.startsWith('data-')) { pid = p; return true } } return false }; /* every attribute of every card: the value first, it hardly ever matches */
    if (!look(it)) { for (const el of it.querySelectorAll('*')) { if (look(el)) break } }
    const b = pid && B[pid], key = b ? (b.d ? 'd' + b.d + (b.p ? 'p' + b.p : '') : b.c ? 'c' + b.c : '') + (b.l ? 'l' + b.l : '') + (b.i ? 'i' + b.i : '') : '', olds = it.querySelectorAll('.rcmb'), old = olds[0];
    if (old && old.dataset.k === key) return; olds.forEach(x => x.remove()); if (!b) return;
    /* «بدهکار» says what for (title); an amount owed later (next surgery session, option 3's remaining %) is its own soft badge, never «بدهکار» */
    const h = (b.d || b.c ? `<span class="rcmb ${b.d ? 'd' : 'c'}" data-k="${key}" title="${esc(b.d ? 'بابت ' + (b.w || 'مانده‌ی پرداخت بیمار') : 'بیمار بستانکار است')}">${b.d ? 'بدهکار' : 'بستانکار'} ${b.p ? [b.d > b.p ? 'جراحی ' + formatNumber(b.d - b.p) : '', 'پروتز ' + formatNumber(b.p)].filter(Boolean).join(' · ') : formatNumber(b.d || b.c)}</span>` : '')
      + (b.i ? `<span class="rcmb i" data-k="${b.d || b.c ? 'x' : key}">${datedDebtText(b)}</span>` : '')
      + (b.l ? `<span class="rcmb l" data-k="${b.d || b.c ? 'x' : key}" title="${esc((b.lw || '') + ' — بدهی امروز نیست')}">بعداً ${formatNumber(b.l)}</span>` : '');
    nm.insertAdjacentHTML(nm.tagName === 'DIV' ? 'beforeend' : 'afterend', h) }) }

let balanceBadgeObserver = null;
const on_receptionMoneyRequests = () => { if (balanceBadgeObserver || typeof MutationObserver === 'undefined') return; const v = currentRole === 'staff' ? $('viewRecep') : document.querySelector('main') || document.body; if (!v) return; balanceBadgeObserver = new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && !(n.classList && n.classList.contains('rcmb'))))) scheduleBalanceBadges() }); balanceBadgeObserver.observe(v, { childList: true, subtree: true }) };

/* ---- 9 + 2. discharge is not held by an open difference (it is in the balance): reception has no separate list for it ---- */
function hideDifferenceList() { const L = $('setlList'), sec = L && L.closest('.rsec'); if (sec) sec.classList.add('rcmoff') }
