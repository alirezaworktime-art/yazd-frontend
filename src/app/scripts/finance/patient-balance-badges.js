/* (B) */
/* td3 #9 / #12 / #14: owed now with what it is for (the session(s) done while the surgery goes on), what waits (not today), or a credit */
function markSurgeryDoneOwing() { if (ROLE !== 'staff') return; document.querySelectorAll('#sdList .item.sdone[data-sd]').forEach(c => { const x = QITEMS.find(v => v.id === c.dataset.sd); if (!x || !(x.owe > 0 || x.cred > 0 || (x.oweL || []).length) || c.querySelector('.m50owe')) return; const sdc = c.querySelector('.sdc'); if (!sdc) return;
  const L = (x.oweL || []).map(l => `<span class="owel1">${esc(l.t)}: <b class="td2n">${fa(l.a)} تومان</b> <small>(بدهی امروز نیست)</small></span>`).join('');
  const tx = x.owe > 0 ? `مانده‌ی حساب بیمار برای امروز: <b>${fa(x.owe)}</b> تومان${x.oweW ? ` <span class="owew">(بابت ${esc(x.oweW)})</span>` : ''}<small>اگر بیمار بعد از جراحی پرداخت می‌کند، از همین‌جا نقد و چک‌ها را ثبت کنید.</small>` : x.cred > 0 ? `بیمار بستانکار است: <b>${fa(x.cred)}</b> تومان` : 'امروز بدهی ندارد';
  sdc.insertAdjacentHTML('beforeend', `<div class="sdr m50owe${x.owe > 0 ? '' : ' ok'}"><span class="ck">${x.owe > 0 ? '' : '✓'}</span><div class="tx">${tx}${L ? `<span class="owel">${L}</span>` : ''}</div><button class="btn sm${x.owe > 0 ? ' main' : ' ghost'}" type="button" data-p4rest="${esc(x.id)}">تعیین تکلیف مالی</button></div>`) }) }

/* ---- 2. badges on reception cards (td2 #9, owner 2026-12-17: also on the cartables of the consultant and the manager; the server sends rcmBal to
   those roles too — never to the surgery / doctor logins) ---- */
const RCM_BR = { staff: 1, consultant: 1, manager: 1, accountant: 1 }; /* td3 #9: the accountant's cartable too */
function readReceptionBalances(j) { try { if (j && !j.same && j.items && RCM_BR[ROLE]) RCM.bal = j.rcmBal || {} } catch (e) { } }

let RCM_BT = 0;
function rcmBadgeSoon() { if (!RCM_BR[ROLE]) return; clearTimeout(RCM_BT); RCM_BT = setTimeout(rcmBadges, 120) }
function rcmBadgeIdx() { const I = {}; Object.keys(RCM.bal || {}).forEach(id => I[id] = id);
  try { (TASKS || []).forEach(t => { if (t && t.id && t.plan && RCM.bal[t.plan]) I[t.id] = t.plan }) } catch (e) { }
  try { (QAPPT || []).forEach(a => { if (a && a.id && a.plan && RCM.bal[a.plan]) I[a.id] = a.plan }) } catch (e) { }
  return I }
function rcmBadges() { showBalanceBadges(); try { if (typeof renderReceptionChequeBadges === 'function') renderReceptionChequeBadges() /* finance/cheque-alarm.js loads later */ } catch (e) { } }
function showBalanceBadges() { if (!RCM_BR[ROLE]) return; const B = RCM.bal || {}, I = rcmBadgeIdx(), root = (ROLE === 'staff' && $('viewRecep')) || document.body; if (!root) return;
  root.querySelectorAll(ROLE === 'staff' ? '.item, .mqi' : '.item, .qitem, .mqi').forEach(it => { const nm = it.querySelector('.nm'); if (!nm) return; let pid = '';
    const look = el => { const A = el.attributes; for (let i = 0; i < A.length; i++) { const p = I[A[i].value]; if (p && A[i].name.startsWith('data-')) { pid = p; return true } } return false }; /* every attribute of every card: the value first, it hardly ever matches */
    if (!look(it)) { for (const el of it.querySelectorAll('*')) { if (look(el)) break } }
    const b = pid && B[pid], key = b ? (b.d ? 'd' + b.d : b.c ? 'c' + b.c : '') + (b.l ? 'l' + b.l : '') : '', olds = it.querySelectorAll('.rcmb'), old = olds[0];
    if (old && old.dataset.k === key) return; olds.forEach(x => x.remove()); if (!b) return;
    /* td3 #14: «بدهکار» says what for (title); an amount owed later (next surgery session, option 3's remaining %) is its own soft badge, never «بدهکار» */
    const h = (b.d || b.c ? `<span class="rcmb ${b.d ? 'd' : 'c'}" data-k="${key}" title="${esc(b.d ? 'بابت ' + (b.w || 'مانده‌ی پرداخت بیمار') : 'بیمار بستانکار است')}">${b.d ? 'بدهکار' : 'بستانکار'} ${fa(b.d || b.c)}</span>` : '')
      + (b.l ? `<span class="rcmb l" data-k="${b.d || b.c ? 'x' : key}" title="${esc((b.lw || '') + ' — بدهی امروز نیست')}">بعداً ${fa(b.l)}</span>` : '');
    nm.insertAdjacentHTML(nm.tagName === 'DIV' ? 'beforeend' : 'afterend', h) }) }

let mo_receptionMoneyRequests = null;
const on_receptionMoneyRequests = () => { if (mo_receptionMoneyRequests || typeof MutationObserver === 'undefined') return; const v = ROLE === 'staff' ? $('viewRecep') : document.querySelector('main') || document.body; if (!v) return; mo_receptionMoneyRequests = new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && !(n.classList && n.classList.contains('rcmb'))))) rcmBadgeSoon() }); mo_receptionMoneyRequests.observe(v, { childList: true, subtree: true }) };

/* ---- 9 + 2. discharge card: no settlement row, discharge not held by an open difference (it is in the balance) ---- */
function rcmSd() { document.querySelectorAll('#sdList .item.sdone').forEach(c => { const id = c.dataset.sd, x = (QITEMS || []).find(v => v.id === id); if (!x) return;
    const sb = c.querySelector('.sdc [data-settle]'), row = sb && sb.closest('.sdr'); if (row) row.remove();
    const care = !!((SDC[id] || {}).care); c.querySelectorAll('[data-sdgo],[data-sdall]').forEach(b => { b.disabled = !(care && x.fno) }) });
  const L = $('setlList'), sec = L && L.closest('.rsec'); if (sec) sec.classList.add('rcmoff') }
