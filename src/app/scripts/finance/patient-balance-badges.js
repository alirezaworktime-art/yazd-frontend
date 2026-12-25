/* owed now with what it is for (the session(s) done while the surgery goes on), what waits (not today), or a credit */
const hasDischargeBalanceRow = x => x.owe > 0 || x.cred > 0 || !!(x.oweL || []).length; /* this row has its own «تعیین تکلیف مالی»; the buttons of the card then do not repeat it */
function markSurgeryDoneOwing() { if (currentRole !== 'staff') return; document.querySelectorAll('#sdList .item.sdone[data-sd]').forEach(c => { const x = queueItems.find(v => v.id === c.dataset.sd); if (!x || !hasDischargeBalanceRow(x) || c.querySelector('.m50owe')) return; const sdc = c.querySelector('.sdc'); if (!sdc) return;
  const L = (x.oweL || []).map(l => `<span class="owel1">${esc(l.t)}: <b class="td2n">${formatNumber(l.a)} تومان</b> <small>(بدهی امروز نیست)</small></span>`).join('');
  const tx = x.owe > 0 ? `مانده‌ی حساب بیمار برای امروز: <b>${formatNumber(x.owe)}</b> تومان${x.oweW ? ` <span class="owew">(بابت ${esc(x.oweW)})</span>` : ''}<small>اگر بیمار بعد از جراحی پرداخت می‌کند، از همین‌جا نقد و چک‌ها را ثبت کنید.</small>` : x.cred > 0 ? `بیمار بستانکار است: <b>${formatNumber(x.cred)}</b> تومان` : 'امروز بدهی ندارد';
  sdc.insertAdjacentHTML('beforeend', `<div class="sdr m50owe${x.owe > 0 ? '' : ' ok'}"><span class="ck">${x.owe > 0 ? '' : '✓'}</span><div class="tx">${tx}${L ? `<span class="owel">${L}</span>` : ''}</div><button class="btn sm${x.owe > 0 ? ' main' : ' ghost'}" type="button" data-p4rest="${esc(x.id)}">تعیین تکلیف مالی</button></div>`) }) }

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
    const b = pid && B[pid], key = b ? (b.d ? 'd' + b.d : b.c ? 'c' + b.c : '') + (b.l ? 'l' + b.l : '') : '', olds = it.querySelectorAll('.rcmb'), old = olds[0];
    if (old && old.dataset.k === key) return; olds.forEach(x => x.remove()); if (!b) return;
    /* «بدهکار» says what for (title); an amount owed later (next surgery session, option 3's remaining %) is its own soft badge, never «بدهکار» */
    const h = (b.d || b.c ? `<span class="rcmb ${b.d ? 'd' : 'c'}" data-k="${key}" title="${esc(b.d ? 'بابت ' + (b.w || 'مانده‌ی پرداخت بیمار') : 'بیمار بستانکار است')}">${b.d ? 'بدهکار' : 'بستانکار'} ${formatNumber(b.d || b.c)}</span>` : '')
      + (b.l ? `<span class="rcmb l" data-k="${b.d || b.c ? 'x' : key}" title="${esc((b.lw || '') + ' — بدهی امروز نیست')}">بعداً ${formatNumber(b.l)}</span>` : '');
    nm.insertAdjacentHTML(nm.tagName === 'DIV' ? 'beforeend' : 'afterend', h) }) }

let balanceBadgeObserver = null;
const on_receptionMoneyRequests = () => { if (balanceBadgeObserver || typeof MutationObserver === 'undefined') return; const v = currentRole === 'staff' ? $('viewRecep') : document.querySelector('main') || document.body; if (!v) return; balanceBadgeObserver = new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && !(n.classList && n.classList.contains('rcmb'))))) scheduleBalanceBadges() }); balanceBadgeObserver.observe(v, { childList: true, subtree: true }) };

/* ---- 9 + 2. discharge card: no settlement row, discharge not held by an open difference (it is in the balance) ---- */
function tidyDischargeCards() { document.querySelectorAll('#sdList .item.sdone').forEach(c => { const id = c.dataset.sd, x = (queueItems || []).find(v => v.id === id); if (!x) return;
    const sb = c.querySelector('.sdc [data-settle]'), row = sb && sb.closest('.sdr'); if (row) row.remove();
    const care = !!((dischargeDrafts[id] || {}).care); c.querySelectorAll('[data-sdgo],[data-sdall]').forEach(b => { b.disabled = !(care && x.fno) }) });
  const L = $('setlList'), sec = L && L.closest('.rsec'); if (sec) sec.classList.add('rcmoff') }
