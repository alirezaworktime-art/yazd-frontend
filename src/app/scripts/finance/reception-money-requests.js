/* ---------- rcm1 (owner, 2026-12-10): reception money requests — «تعیین تکلیف مالی» and reception cards
   1 joint payment with another file (rcmJoint: every payment split between the two files — owner 2026-12-20: the first file's surgery part first, never typed; one cheque = two shares)
   2 «بدهکار» / «بستانکار» badge on every reception card (server: queue rcmBal, >= 100,000 toman); discharge with a debt asks its reason as before
   3 (server) the surgery sheet prices uncovery, guide and global discount like the plan — no false credit at discharge; old files: a warning here
   4 the patient's money history and the extra work of every surgery session, inside «تعیین تکلیف مالی»
   5 all cash: no cheque kind / «در وجه» / bank / first date asked (and not shown) while there is no cheque
   6 the surgery-part total set at the consultation, at the top of the sheet
   7 card readers right under «نقد دریافتی امروز»; «تاریخ اولین چک» and «بانک چک» beside the cheques
   8 re-implant tariff per tooth (default free) changed by reception on the surgery day (rcmRedo)
   9 «تسویه‌ی اختلاف هزینه» leaves the discharge card and comes inside «تعیین تکلیف مالی» with what it is for
  10 صیادی / دیجیتال per cheque ---------- */
const RCM = { j: null, id: '', bal: {}, seq: 0 };
const rcmN = v => Math.max(0, Math.round(Number(toEn(String(v == null ? '' : v)).replace(/[^\d]/g, '')) || 0));
const rcmTDay = iso => { const t = Date.parse(iso || ''); return isFinite(t) ? tDay(new Date(t)) : '' };
const rcmWho = () => { try { return (typeof USERNAME !== 'undefined' && USERNAME) || ROLE_LBL[ROLE] || '' } catch (e) { return '' } };
const RCM_CT = { sayad: 'صیادی', digi: 'دیجیتال' };
const RCM_ST = { ok: 'وصول‌شده', wait: 'در انتظار', bounce: 'برگشتی', del: 'حذف‌شده' };

/* ---- 2. badges on reception cards (td2 #9, owner 2026-12-17: also on the cartables of the consultant and the manager; the server sends rcmBal to
   those roles too — never to the surgery / doctor logins) ---- */
const RCM_BR = { staff: 1, consultant: 1, manager: 1, accountant: 1 }; /* td3 #9: the accountant's cartable too */
{ const _a = applyQueue; applyQueue = function (j) { try { if (j && !j.same && j.items && RCM_BR[ROLE]) RCM.bal = j.rcmBal || {} } catch (e) { } const r = _a.apply(this, arguments); try { rcmBadgeSoon() } catch (e) { } return r } }
let RCM_BT = 0;
function rcmBadgeSoon() { if (!RCM_BR[ROLE]) return; clearTimeout(RCM_BT); RCM_BT = setTimeout(rcmBadges, 120) }
function rcmBadgeIdx() { const I = {}; Object.keys(RCM.bal || {}).forEach(id => I[id] = id);
  try { (TASKS || []).forEach(t => { if (t && t.id && t.plan && RCM.bal[t.plan]) I[t.id] = t.plan }) } catch (e) { }
  try { (QAPPT || []).forEach(a => { if (a && a.id && a.plan && RCM.bal[a.plan]) I[a.id] = a.plan }) } catch (e) { }
  return I }
function rcmBadges__0() { if (!RCM_BR[ROLE]) return; const B = RCM.bal || {}, I = rcmBadgeIdx(), root = (ROLE === 'staff' && $('viewRecep')) || document.body; if (!root) return;
  root.querySelectorAll(ROLE === 'staff' ? '.item, .mqi' : '.item, .qitem, .mqi').forEach(it => { const nm = it.querySelector('.nm'); if (!nm) return; let pid = '';
    const look = el => { const A = el.attributes; for (let i = 0; i < A.length; i++) { const p = I[A[i].value]; if (p && A[i].name.startsWith('data-')) { pid = p; return true } } return false }; /* every attribute of every card: the value first, it hardly ever matches */
    if (!look(it)) { for (const el of it.querySelectorAll('*')) { if (look(el)) break } }
    const b = pid && B[pid], key = b ? (b.d ? 'd' + b.d : b.c ? 'c' + b.c : '') + (b.l ? 'l' + b.l : '') : '', olds = it.querySelectorAll('.rcmb'), old = olds[0];
    if (old && old.dataset.k === key) return; olds.forEach(x => x.remove()); if (!b) return;
    /* td3 #14: «بدهکار» says what for (title); an amount owed later (next surgery session, option 3's remaining %) is its own soft badge, never «بدهکار» */
    const h = (b.d || b.c ? `<span class="rcmb ${b.d ? 'd' : 'c'}" data-k="${key}" title="${esc(b.d ? 'بابت ' + (b.w || 'مانده‌ی پرداخت بیمار') : 'بیمار بستانکار است')}">${b.d ? 'بدهکار' : 'بستانکار'} ${fa(b.d || b.c)}</span>` : '')
      + (b.l ? `<span class="rcmb l" data-k="${b.d || b.c ? 'x' : key}" title="${esc((b.lw || '') + ' — بدهی امروز نیست')}">بعداً ${fa(b.l)}</span>` : '');
    nm.insertAdjacentHTML(nm.tagName === 'DIV' ? 'beforeend' : 'afterend', h) }) }
/* rcmBadges layer 1 (was app/scripts/finance/cheque-alarm.js) */
function rcmBadges() { const r = rcmBadges__0.apply(this, arguments); try { if (typeof renderReceptionChequeBadges === 'function') renderReceptionChequeBadges() /* finance/cheque-alarm.js loads later */ } catch (e) { } return r }
{ let mo = null; const on = () => { if (mo || typeof MutationObserver === 'undefined') return; const v = ROLE === 'staff' ? $('viewRecep') : document.querySelector('main') || document.body; if (!v) return; mo = new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && !(n.classList && n.classList.contains('rcmb'))))) rcmBadgeSoon() }); mo.observe(v, { childList: true, subtree: true }) };
  const _r = applyRole; applyRole = function () { const r = _r.apply(this, arguments); try { if (RCM_BR[ROLE]) on() } catch (e) { } return r } }

/* ---- 9 + 2. discharge card: no settlement row, discharge not held by an open difference (it is in the balance) ---- */
__fl_renderSd_3=true; /* renderSd layer 3 (folded into archive/ui.js) is live from here */
function rcmSd() { document.querySelectorAll('#sdList .item.sdone').forEach(c => { const id = c.dataset.sd, x = (QITEMS || []).find(v => v.id === id); if (!x) return;
    const sb = c.querySelector('.sdc [data-settle]'), row = sb && sb.closest('.sdr'); if (row) row.remove();
    const care = !!((SDC[id] || {}).care); c.querySelectorAll('[data-sdgo],[data-sdall]').forEach(b => { b.disabled = !(care && x.fno) }) });
  const L = $('setlList'), sec = L && L.closest('.rsec'); if (sec) sec.classList.add('rcmoff') }

/* ---- the sheet: 5, 7, 10 layout ---- */
function rcmLayout() { const s = $('pcSheet'); if (!s || s.hidden || !PC) return; const cash = $('pc_cash'); if (!cash) return; const fl = cash.closest('.fields'); if (!fl) return;
  const pos = $('pcPos'), pw = pos && pos.closest('.f'); if (pw && fl.nextElementSibling !== pw) fl.after(pw);
  const ac = s.querySelector('[data-fin1w="pcacct"]'); if (ac && pw && pw.nextElementSibling !== ac) pw.after(ac);
  let R = []; try { R = pcRows() } catch (e) { } const has = R.length > 0 && !PC.dep, list = $('pcList'); if (!list) return;
  let cq = $('rcmCq'); if (!cq) { cq = document.createElement('div'); cq.id = 'rcmCq'; cq.className = 'rcmcq'; cq.innerHTML = '<div class="grp"><span>چک‌ها</span></div><div class="fields rcmcqf"></div>' }
  const fc = $('fin1PcChq'), at = fc || list; if (cq.nextElementSibling !== at) at.before(cq);
  const f2 = cq.querySelector('.rcmcqf'); ['pc_first', 'pc_bank'].forEach(id => { const e = $(id), l = e && e.closest('label'); if (l) { if (l.parentNode !== f2) f2.appendChild(l); l.hidden = !has } });
  const bl = $('pc_bank') && $('pc_bank').closest('label'); if (bl && !/بانک چک/.test(bl.firstChild && bl.firstChild.textContent || '')) { if (bl.firstChild && bl.firstChild.nodeType === 3) bl.firstChild.textContent = 'بانک چک' }
  cq.hidden = !has; if (fc && ROLE !== 'consultant') fc.hidden = !has;
  if (fc) { const ks = fc.querySelector('[data-pcct]'), sp = ks && ks.closest('.fin1w') && ks.closest('.fin1w').querySelector('span'); if (sp) sp.textContent = 'نوع همه‌ی چک‌ها (هر چک را در جدول هم می‌شود جدا انتخاب کرد)' }
  /* 10: صیادی / دیجیتال per cheque */
  const tb = list.querySelector('table.cqt'); if (tb) { PC.cts = PC.cts || {}; const hr = tb.querySelector('thead tr'); if (hr && !hr.querySelector('.rcmct')) { const th = document.createElement('th'); th.className = 'rcmct'; th.textContent = 'نوع چک *'; const ref = hr.children[4]; ref ? ref.after(th) : hr.appendChild(th) }
    tb.querySelectorAll('tbody tr').forEach((tr, i) => { if (tr.querySelector('[data-rcmct]')) { const sel = tr.querySelector('[data-rcmct]'); const v = PC.cts[i] || PC.ctype || ''; if (sel.value !== v) sel.value = v; return }
      const td = document.createElement('td'); td.className = 'rcmctd'; const v = PC.cts[i] || PC.ctype || ''; td.innerHTML = `<select class="rcmcts" data-rcmct="${i}" aria-label="نوع چک ${fa(i + 1)}"><option value=""${v ? '' : ' selected'}>انتخاب</option>${Object.keys(RCM_CT).map(k => `<option value="${k}"${v === k ? ' selected' : ''}>${RCM_CT[k]}</option>`).join('')}</select>`;
      const ref = tr.children[4]; ref ? ref.after(td) : tr.appendChild(td) }) } }
const rcmCt = i => (PC && PC.cts && PC.cts[i]) || (PC && PC.ctype) || '';


__onReady(()=>{document.addEventListener('change', e => { const t = e.target; if (!t || !PC || !t.dataset || t.dataset.rcmct === undefined) return; PC.cts = PC.cts || {}; PC.cts[+t.dataset.rcmct] = t.value });
/* the kind chips set every cheque; a cheque removed / added keeps the others' kinds */
window.addEventListener('click', e => { const t = e.target.closest && e.target.closest('button'); if (!t || !PC) return;
  if (t.dataset.pcct !== undefined) { PC.cts = {}; setTimeout(() => { try { rcmLayout() } catch (x) { } }, 0) }
  if (t.dataset.m12x !== undefined) { const k = +t.dataset.m12x, o = PC.cts || {}, n = {}; Object.keys(o).forEach(i => { const j = +i; if (j < k) n[j] = o[i]; else if (j > k) n[j - 1] = o[i] }); PC.cts = n }
  if (t.dataset.pcpos !== undefined || t.dataset.m12add !== undefined) setTimeout(() => { try { rcmLayout() } catch (x) { } }, 0) }, true);});
{ const _a = api; api = function (action, payload, opt) { try { if (action === 'payAdd' && PC && payload && payload.id === PC.id && payload.pay && payload.pay.kind === 'chq' && /^cq-/.test(payload.pid || '')) { const i = Number(String(payload.pid).replace(/^.*-[sp](\d+)$/, '$1')); if (Number.isFinite(i)) { const v = rcmCt(i); if (v) payload.pay.ctype = v } } } catch (e) { } return _a.apply(this, arguments) } }

/* ---- the sheet: 6, 4, 9, 8 and the joint button (reception) ---- */

async function rcmLoad(id) { const q = ++RCM.seq; let j = null; try { j = (typeof PL10_GET !== 'undefined' && PL10_GET[id]) || await api('get', { id }); if (!j.bal) j = await api('get', { id }) } catch (e) { return } if (q !== RCM.seq || !PC || PC.id !== id) return; RCM.j = j; RCM.id = id; rcmTop() }
function rcmParts(j) { const T = Number(j.total) || 0, d = j.data || {}, pt = d.parts && typeof d.parts === 'object' ? d.parts : null; let S = T, P = 0;
  if (pt && (Number(pt.S) || 0) + (Number(pt.P) || 0) > 0 && T) { S = Math.round((Number(pt.S) || 0) * T / ((Number(pt.S) || 0) + (Number(pt.P) || 0))); P = T - S }
  else { try { const r = fromDoc(j.id, d); S = partS(r); P = partP(r) } catch (e) { } } return { T, S, P } }
function rcmTop() { const s = $('pcSheet'), j = RCM.j; if (!s || !j || !PC || PC.id !== j.id) return; const old = $('rcmTop'); if (old) old.remove();
  const h3 = s.querySelector('h3'); if (!h3) return; const b = j.bal || {}, p = rcmParts(j), sg = j.surg || null;
  const debt = (b.rest || 0) > 0, cr = (b.credit || 0) > 0;
  let h = `<div id="rcmTop" class="rcmtop"><div class="rcmsum">
    <div><span>مبلغ کل پارت جراحی (تعیین‌شده در مشاوره)</span><b>${fa(p.S)}</b></div>
    ${p.P ? `<div><span>پارت پروتز</span><b>${fa(p.P)}</b></div>` : ''}
    <div><span>کل هزینه‌ی پرونده</span><b>${fa(b.total || 0)}</b></div>
    <div><span>دریافتی${b.wait ? ' (با چک در جریان)' : ''}</span><b>${fa((b.paid || 0) + (b.wait || 0))}</b></div>
    <div class="${cr ? 'c' : debt ? 'd' : ''}"><span>${cr ? 'بستانکار' : 'مانده'}</span><b>${fa(cr ? b.credit : Math.max(0, b.rest || 0))}</b></div></div>
    ${owedTodaySheetHtml(j.owe)}${rcmDepHTML(j)}<div class="btns rcmjb"><button type="button" class="btn sm ghost" id="rcmJoin">پرداخت مشترک با پرونده‌ی دیگر (مثلاً همسر)</button></div>${(j.joint || []).length ? `<div class="pcxbox"><b>پرداخت مشترک</b>${j.joint.map(x => pcxJointHTML(x, j.id)).join('')}</div>` : ''}`;
  h += rcmDiffHTML(j) + rcmRedoHTML(j) + rcmHistHTML(j) + '</div>';
  const pt = $('pl11Pt'), note = $('pl11Note'); (note || pt || h3).insertAdjacentHTML('afterend', h) }

/* td1 (owner, 2026-12-14): the deposit (بیعانه) paid at the consultation, said plainly at the top: amount, date, how */
const rcmIsDep = p => /^dep-/.test(String(p.id || p.pid || '')) || /بیعانه/.test(String(p.note || ''));
function rcmDepHTML(j) { const D = (j.pays || []).filter(p => p && p.st !== 'del' && rcmIsDep(p)); if (!D.length) return '';
  return '<div class="rcmdep">' + D.map(p => `این بیمار <b>${fa(Number(p.amount) || 0)}</b> تومان در تاریخ <b>${esc(jDay(rcmTDay(p.at)))}</b> به‌عنوان بیعانه پرداخت کرده است (${esc(rcmPayL(p))}${p.st === 'bounce' ? '، برگشتی' : ''}).`).join('<br>') + ' این مبلغ در «دریافتی» حساب شده است.</div>' }
/* 9: the surgery-cost difference and what it is for */
function rcmSessCost(rec, ses) { const out = {}; try { const b = effBrand(rec), P = rec.s; SECTIONS.forEach(x => { let t = 0, lg = false; (ses || []).forEach(ss => { const S = secFrom(ss.s || {}); S[x.id].price = sessionSecPrice(P, ss, x.id); S[x.id].bp = { ...P[x.id].bp }; S[x.id].ip = { ...P[x.id].ip }; lg = longAoxOnce(S, lg) /* as surgActual */; const o = rowTotals({ s: S, brand: b, pay: rec.pay }, x); t += (o.flat || 0) + (o.brand ? (o.brand[b] || 0) : 0) + (o.pros || 0) - uncoveryFreeBases(ss, S, x.id) * num((rec.pay || {}).unc) /* td4 #11: uncovery only for cover bases, as surgActual */; if (x.id === 'aox' && typeof td2AoxKo === 'function') t += td2AoxKo(rec, S, ss.imp, b) /* td2 #3: Korean fixtures of an All on X with «کره‌ای هم مجاز», as surgActual */ });
    const o0 = rowTotals(rec, x), pl = (o0.flat || 0) + (o0.brand ? (o0.brand[b] || 0) : 0) + (o0.pros || 0); if (Math.round(t) !== Math.round(pl)) out[x.id] = { t: x.t, plan: Math.round(pl), done: Math.round(t) } }) } catch (e) { } return out }
function rcmDiffHTML(j) { const sg = j.surg; if (!sg || !sg.finished || j.settle !== 'pending' || sg.arc) return ''; const d = (Number(sg.diff) || 0) - (Number(sg.settledDiff) || 0); if (!d) return '';
  const ses = sg.sessions || [], L = []; let rec = null; try { rec = fromDoc(j.id, j.data || {}) } catch (e) { }
  if (rec) { const C = rcmSessCost(rec, ses); Object.keys(C).forEach(k => { const c = C[k], dd = c.done - c.plan; L.push(`<li>${esc(c.t)}: طبق طرح ${fa(c.plan)} · انجام‌شده ${fa(c.done)} <b>(${dd > 0 ? '+' : '−'}${fa(Math.abs(dd))})</b></li>`) }) }
  ses.forEach(ss => { const day = ss.jalali || jDay(rcmTDay(ss.at || ss.savedAt)); (ss.oth || []).forEach((o, i) => { if (o && (o.t || o.amt)) L.push(`<li>سایر درمان‌ها · ${esc(day)}: ${esc(o.t || '')} <b>+${esc(otherServiceAmountText(o, (ss.othx || [])[i]) || fa(0))}</b></li>`) });
    Object.keys(ss.imp || {}).forEach(k => { const m = ss.imp[k]; if (m && m.rs === 'redo') L.push(`<li>کاشت مجدد دندان ${esc(k)} · ${esc(day)}: فیکسچر رایگان${rcmN(m.rp) ? ` · تعرفه‌ی کاشت مجدد <b>+${fa(rcmN(m.rp))}</b>` : ''}</li>`) }) });
  let warn = ''; if (rec && !sg.m43b) { try { const a0 = surgActual(rec, ses), a = surgeryNetAfterCashDiscount(rec, a0), rd = Math.round(a) - Math.round(Number(sg.actual) || 0);
    if (Math.abs(rd) >= 1000) warn = `<p class="msg warn rcmwarn">⚠ مبلغ ثبت‌شده‌ی روز جراحی (${fa(Number(sg.actual) || 0)}) با محاسبه‌ی درست امروز (${fa(Math.round(a))}) ${fa(Math.abs(rd))} تومان فرق دارد؛ احتمالاً خطای قدیمی انکاوری / گاید / تخفیف کلی در برگه‌ی جراحی. پیش از برگرداندن یا دریافت پول با مدیر هماهنگ کنید (مدیر جلسه را اصلاح می‌کند).</p>` } catch (e) { } }
  return `<div class="rcmdiff ${d > 0 ? 'd' : 'c'}"><b>اختلاف هزینه‌ی جراحی: ${d > 0 ? 'بیمار ' + fa(d) + ' تومان بیشتر بدهکار است' : fa(-d) + ' تومان کمتر از طرح (بیمار بستانکار)'}</b>
    <p class="note">طبق طرح ${fa(Number(sg.planned) || 0)} · ثبت‌شده در روز جراحی ${fa(Number(sg.actual) || 0)}${Number(sg.settledDiff) ? ` · قبلاً تسویه‌شده ${fa(Number(sg.settledDiff))}` : ''}</p>
    ${L.length ? `<span class="note">بابت:</span><ul class="rcmwhy">${L.join('')}</ul>` : ''}${warn}
    <div class="btns"><button type="button" class="btn sm" data-settle="${esc(j.id)}" data-rcmset="1">${d > 0 ? 'تسویه‌ی اختلاف (دریافت نقد / چک یا بخشش)' : 'تسویه‌ی اختلاف (از مانده کم شود یا برگشت پول)'}</button></div></div>` }
__onReady(()=>{window.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-rcmset]'); if (!t) return; const s = $('pcSheet'); if (s) s.hidden = true; PC = null }, true);});

/* 8: re-implant tariff per tooth */
function rcmRedoL(j) { const sg = j.surg, L = []; if (!sg || sg.arc) return L; (sg.sessions || []).forEach(ss => { const im = ss.imp || {}, sel = ((ss.s || {}).imp || {}).sel, has = k => Array.isArray(sel) ? sel.includes(k) : !!(sel && sel[k]);
  Object.keys(im).forEach(k => { const m = im[k]; if (m && m.rs === 'redo' && has(k)) L.push({ n: Number(ss.n), k, rp: rcmN(m.rp), ri: Number(m.ri) === 2 ? 2 : 1, day: rcmTDay(ss.savedAt || ss.at), jal: ss.jalali || '' }) }) }); return L }
function rcmRedoHTML(j) { const L = rcmRedoL(j); if (!L.length) return ''; const td = tDay();
  return `<div class="rcmredo"><b>کاشت مجدد (فیکسچر جایگزین بعد از فیل — طبق قاعده‌ی کلینیک رایگان)</b>${L.map(x => { const ed = x.day === td;
    return `<div class="rcmrr" data-rcmr="${x.n}|${esc(x.k)}"><span class="rcmrt">دندان <b>${esc(x.k)}</b> · ${x.ri === 2 ? 'کاشت مجدد دوم' : 'کاشت مجدد اول'} · ${esc(x.jal || jDay(x.day))}</span>
      <div class="seg" role="group" aria-label="رایگان یا دریافت"><button type="button" data-rcmrf="0" aria-pressed="${!x.rp}"${ed ? '' : ' disabled'}>رایگان</button><button type="button" data-rcmrf="1" aria-pressed="${!!x.rp}"${ed ? '' : ' disabled'}>دریافت شود</button></div>
      <label class="f">مبلغ (تومان)<input class="price" inputmode="numeric" data-rcmrp value="${x.rp ? fmtInput(String(x.rp)) : '0'}"${ed && x.rp ? '' : ' disabled'}></label>
      ${ed ? '<button type="button" class="btn sm" data-rcmrs>ثبت مبلغ</button>' : '<small class="note">فقط همان روز جراحی؛ بعد از آن با مدیر.</small>'}</div>` }).join('')}<div class="msg" id="rcmRMsg"></div></div>` }
__onReady(()=>{window.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('button'); if (!t) return; const row = t.closest('[data-rcmr]'); if (!row) return;
  if (t.dataset.rcmrf !== undefined) { e.preventDefault(); row.querySelectorAll('[data-rcmrf]').forEach(b => b.setAttribute('aria-pressed', String(b === t))); const i = row.querySelector('[data-rcmrp]'); if (i) { i.disabled = t.dataset.rcmrf === '0'; if (i.disabled) i.value = '0'; else { if (!rcmN(i.value)) i.value = ''; i.focus() } } return }
  if (t.dataset.rcmrs !== undefined) { e.preventDefault(); const [n, k] = row.dataset.rcmr.split('|'), m = $('rcmRMsg'), free = row.querySelector('[data-rcmrf="0"]').getAttribute('aria-pressed') === 'true', rp = free ? 0 : rcmN(row.querySelector('[data-rcmrp]').value);
    if (!free && !rp) { m.className = 'msg err'; m.textContent = 'مبلغ را بنویسید یا «رایگان» را بزنید.'; return }
    const id = RCM.id, delta = rcmRedoDelta(Number(n), k, rp); if (delta === null) { m.className = 'msg err'; m.textContent = 'هزینه‌ی جراحی این بیمار حساب نشد؛ صفحه را دوباره باز کنید.'; return }
    t.disabled = true; try { const r = await api('rcmRedo', { id, n: Number(n), k, rp, delta, by: rcmWho(), sendId: uuid() }); m.className = 'msg ok'; m.textContent = r.same ? 'مبلغ همان بود؛ تغییری نکرد.' : `مبلغ کاشت مجدد دندان ${k}: ${rp ? fa(rp) + ' تومان' : 'رایگان'} — در هزینه‌ی پرونده نشست.`; toast(m.textContent);
      try { delete PL10_GET[id] } catch (x) { } pollQ(true); setTimeout(() => rcmReopen(id), 400) } catch (err) { m.className = 'msg err'; m.textContent = err.message; t.disabled = false } } }, true);});
/* the change of the surgery-day cost when one re-implant tariff changes: the same formula as the surgery day (surgActual, 5% cash discount) */
function rcmRedoDelta(n, k, rp) { try { const j = RCM.j, rec = fromDoc(j.id, j.data || {}), S0 = (j.surg || {}).sessions || [], S1 = JSON.parse(JSON.stringify(S0)), x = S1.find(s => Number(s.n) === n); if (!x || !x.imp || !x.imp[k]) return null; x.imp[k].rp = String(rp);
  const c = S => { const a0 = surgActual(rec, S); return Math.round(surgeryNetAfterCashDiscount(rec, a0)) }; const d = c(S1) - c(S0); return Number.isFinite(d) ? d : null } catch (e) { return null } }
function rcmReopen(id) { try { const s = $('pcSheet'); if (s) s.hidden = true; PC = null; const b = document.createElement('button'); b.type = 'button'; b.dataset.p4rest = id; b.hidden = true; document.body.appendChild(b); b.click(); b.remove() } catch (e) { } }

/* 4: money history + the surgery sessions' extra work */
function rcmPayL(p) { if (p.kind === 'tr') return pcxKindL(p); const k = p.kind === 'chq' ? 'چک' + (RCM_CT[p.ctype] ? ' ' + RCM_CT[p.ctype] : '') : p.kind === 'card' ? (p.meth === 'xfer' ? 'کارت‌به‌کارت' + (p.acct ? ' (' + p.acct + ')' : '') : 'کارتخوان' + (p.pos && posName(p.pos) ? ' ' + posName(p.pos) : '')) : p.kind === 'arc' ? 'پرداخت پرونده‌ی کاغذی' : 'نقد';
  return k + (p.kind === 'chq' ? (p.no ? ' · ش ' + faD(String(p.no)) : '') + (p.due ? ' · سررسید ' + jDay(p.due) : '') + ' · ' + (RCM_ST[p.st] || p.st) : '') }
function rcmHistHTML(j) { const P = (j.pays || []).filter(p => p.st !== 'del'), R = j.refunds || [], sg = j.surg || {}, ses = sg.sessions || [];
  const rows = P.map(p => `<tr${p.st === 'bounce' ? ' class="bad"' : ''}><td>${esc(jDay(rcmTDay(p.at)))}</td><td>${esc(rcmPayL(p))}${p.grp && p.kind !== 'tr' ? ' <span class="rcmg">مشترک</span>' : ''}</td><td>${p.part === 'p' ? 'پروتز' : 'جراحی'}</td><td class="tnum">${fa(Number(p.amount) || 0)}</td><td class="rcmnt">${esc(p.note || '')}</td></tr>`)
    .concat(R.map(r => `<tr class="rf"><td>${esc(jDay(rcmTDay(r.at)))}</td><td>برگشت پول ${r.st === 'paid' ? '(پرداخت‌شده)' : '(باز)'}</td><td>—</td><td class="tnum">−${fa(Number(r.amount) || 0)}</td><td class="rcmnt">${esc(r.note || r.why || '')}</td></tr>`));
  const S = ses.map(ss => { const day = ss.jalali || jDay(rcmTDay(ss.at || ss.savedAt)), X = [];
    (ss.oth || []).forEach((o, i) => { if (o && (o.t || o.amt)) X.push(`${esc(o.t || 'سایر')}: <b>${esc(otherServiceAmountText(o, (ss.othx || [])[i]) || fa(0))}</b>`) });
    Object.keys(ss.imp || {}).forEach(k => { const m = ss.imp[k]; if (!m) return; if (m.rs === 'redo') X.push(`کاشت مجدد ${esc(k)}: ${rcmN(m.rp) ? '<b>' + fa(rcmN(m.rp)) + '</b>' : 'رایگان'}`); else if (m.rs === 'fail') X.push(`فیل ایمپلنت ${esc(k)}`) });
    return `<li><b>جلسه‌ی ${fa(ss.n || 0)} · ${esc(day)}</b>${ss.by ? ' · ' + esc(ss.by) : ''}${X.length ? ' — ' + X.join(' · ') : ' — کار اضافه‌ای ثبت نشده'}</li>` });
  return `<details class="rcmh"><summary>تاریخچه‌ی مالی و کارهای روز جراحی</summary>
    ${rows.length ? `<div class="tblw"><table class="rcmht"><thead><tr><th>تاریخ</th><th>نوع</th><th>بخش</th><th>مبلغ</th><th>توضیح</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>` : '<p class="note">هنوز پرداختی ثبت نشده.</p>'}
    ${S.length ? `<b class="rcmhs">جلسه‌های جراحی</b><ul class="rcmses">${S.join('')}</ul>${Number.isFinite(Number(sg.actual)) ? `<p class="note">هزینه‌ی ثبت‌شده‌ی روز جراحی ${fa(Number(sg.actual) || 0)} · طبق طرح ${fa(Number(sg.planned) || 0)}</p>` : ''}` : ''}</details>` }

/* ---- 1. joint settlement with another file ---- */
let RJ = null;
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#rcmJoin'); if (!t || !RCM.j) return; e.preventDefault(); rcmJOpen(RCM.j) });});
function rcmJOpen(j) { RJ = { a: { id: j.id, name: ((j.data || {}).h || {}).name || '' }, b: null, files: null, rows: [], via: '', acct: '', payee: '', ctype: '', bank: (typeof CPS !== 'undefined' && CPS.get('bank', '')) || '', jid: uuid().replace(/-/g, '').slice(0, 20) };
  const s = mkSheet('rcmJSheet', `<h3>پرداخت مشترک دو پرونده</h3><p class="note">پرونده‌ی اول: <b>${esc(RJ.a.name)}</b>. پرونده‌ی دوم را با نام، شماره‌ی پرونده یا موبایل پیدا کنید.</p>
    <div class="fields"><label class="f">جستجوی پرونده‌ی دوم<input id="rjQ" placeholder="نام، شماره‌ی پرونده یا موبایل" autocomplete="off"></label></div><div class="list rjfound" id="rjFound"></div>
    <div id="rjBody"></div><div class="msg" id="rjMsg"></div>
    <div class="btns"><button class="btn" type="button" id="rjSave" hidden>ثبت دریافت‌ها در هر دو پرونده</button><button class="btn ghost" type="button" id="rjClose">بستن</button></div>`);
  s.hidden = false; try { ensurePos() } catch (e) { } setTimeout(() => { try { $('rjQ').focus() } catch (e) { } }, 60) }
let RJ_T = 0;
__onReady(()=>{document.addEventListener('input', e => { const t = e.target; if (!t || !RJ) return;
  if (t.id === 'rjQ') { clearTimeout(RJ_T); RJ_T = setTimeout(() => rcmJFind(t.value), 250); return }
  const d = t.dataset || {};
  if (d.rjam !== undefined) { const r = RJ.rows[+d.rjam]; if (r) { r.amount = rcmN(t.value); rcmJAuto(); rcmJShares() } return }
  if (d.rjdue !== undefined) { const r = RJ.rows[+d.rjdue]; if (r) r.due = t.value; return }
  if (d.rjno !== undefined) { const r = RJ.rows[+d.rjno]; if (r) r.no = t.value; return }
  if (t.id === 'rjPeO') RJ.peo = t.value });
document.addEventListener('change', e => { const t = e.target; if (!t || !RJ) return; const d = t.dataset || {};
  if (d.rjct !== undefined) { const r = RJ.rows[+d.rjct]; if (r) r.ctype = t.value; return }
  if (d.rjbk !== undefined) { const r = RJ.rows[+d.rjbk]; if (r) { r.bank = t.value; RJ.bank = t.value; try { CPS.set('bank', t.value) } catch (x) { } } return } });});
async function rcmJFind(q) { const box = $('rjFound'); if (!box || !RJ) return; q = String(q || '').trim(); if (q.length < 2) { box.innerHTML = ''; return }
  let L = []; try { L = (await api('rcmJoint', { op: 'find', q, ids: [RJ.a.id, RJ.a.id] })).items || [] } catch (e) { box.innerHTML = `<div class="empty">${esc(e.message)}</div>`; return }
  box.innerHTML = L.length ? L.map(x => `<button type="button" class="item rjpick" data-rjpick="${esc(x.id)}" data-rjn="${esc(x.name)}"><span class="nm">${esc(x.name || '—')}</span><span class="meta">${x.file ? 'پرونده ' + esc(faD(x.file)) : ''}${x.phone ? ' · ' + esc(faD(x.phone)) : ''}</span></button>`).join('') : '<div class="empty">پرونده‌ی تأییدشده‌ای با این مشخصات نیست.</div>' }
__onReady(()=>{document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('button'); if (!t || !RJ) return; const d = t.dataset;
  if (t.id === 'rjClose') { $('rcmJSheet').hidden = true; RJ = null; return }
  if (d.rjpick) { RJ.b = { id: d.rjpick, name: d.rjn || '' }; $('rjFound').innerHTML = ''; $('rjQ').value = RJ.b.name; await rcmJBal(); return }
  if (d.rjpos !== undefined) { RJ.via = posPick(t, 'rjpos'); const w = document.querySelector('[data-fin1w="rjacct"]'); if (w) w.hidden = RJ.via !== 'xfer'; return }
  if (d.rjacct !== undefined) { RJ.acct = fin1Pick(t, 'rjacct'); return }
  if (d.rjpe !== undefined) { RJ.payee = fin1Pick(t, 'rjpe'); const w = $('rjPeW'); if (w) w.hidden = RJ.payee !== '*'; return }
  if (d.rjadd !== undefined) { const last = RJ.rows.filter(r => r.kind === 'chq').pop(), iso = last && parseJ(last.due || ''); RJ.rows.push({ kind: 'chq', amount: 0, sa: 0, due: iso ? jDay(jAddM(iso, 1)) : '', no: '', bank: (last && last.bank) || RJ.bank || BANKS[0], ctype: (last && last.ctype) || '' }); rcmJDraw(); return }
  if (d.rjx !== undefined) { RJ.rows.splice(+d.rjx, 1); rcmJAuto(); rcmJDraw(); return }
  if (t.id === 'rjSave') { await rcmJSave(t); return } });});
async function rcmJBal() { const m = $('rjMsg'); try { const r = await api('rcmJoint', { op: 'bal', ids: [RJ.a.id, RJ.b.id] }); RJ.files = r.files; if (!RJ.rows.length) RJ.rows.push({ kind: 'cash', amount: 0, sa: 0 }); rcmJDraw(); m.className = 'msg'; m.textContent = '' } catch (err) { m.className = 'msg err'; m.textContent = err.message } }
const rcmJRest = f => Math.max(0, Number(f && f.rest) || 0);
/* owner 2026-12-20: the shares are not typed: every amount first fills what the first file still owes of its SURGERY part (sOwe), the rest goes to the
   second file (beyond its surgery part it is its credit); the prosthesis part is not in the split. The server computes the same split and refuses another one. */
function rcmJAuto() { if (!RJ || !RJ.files) return; let left = Math.max(0, Number((RJ.files[0] || {}).sOwe) || 0); RJ.rows.forEach(r => { r.sa = Math.min(r.amount, left); left = Math.max(0, left - r.sa) }) }
function rcmJSum() { const F = RJ.files || [], A = F[0] || {}, B = F[1] || {}, row = (f, nm) => `<tr><td>${esc(nm)}${f.file ? ` <small>پ ${esc(faD(f.file))}</small>` : ''}</td><td class="tnum">${fa(f.total || 0)}</td><td class="tnum">${fa((f.paid || 0) + (f.wait || 0))}</td><td class="tnum ${f.credit > 0 ? 'c' : f.rest > 0 ? 'd' : ''}">${f.credit > 0 ? 'بستانکار ' + fa(f.credit) : fa(Math.max(0, f.rest || 0))}</td><td class="tnum">${fa(Math.max(0, f.sOwe || 0))}</td></tr>`;
  const sum = k => (A[k] || 0) + (B[k] || 0);
  return `<div class="tblw"><table class="rcmjt"><thead><tr><th>پرونده</th><th>هزینه</th><th>دریافتی</th><th>مانده</th><th>مانده‌ی پارت جراحی</th></tr></thead><tbody>${row(A, A.name || RJ.a.name)}${row(B, B.name || RJ.b.name)}<tr class="tot"><td>جمع دو پرونده</td><td class="tnum">${fa(sum('total'))}</td><td class="tnum">${fa(sum('paid') + sum('wait'))}</td><td class="tnum">${fa(Math.max(0, A.rest || 0) + Math.max(0, B.rest || 0))}</td><td class="tnum">${fa(Math.max(0, A.sOwe || 0) + Math.max(0, B.sOwe || 0))}</td></tr></tbody></table></div>` }
function rcmJRowHTML(r, i) { const F = RJ.files || [], nA = (F[0] || {}).name || RJ.a.name, nB = (F[1] || {}).name || RJ.b.name, sb = Math.max(0, r.amount - r.sa);
  const share = `<div class="rjsh"><span class="rjshb">سهم ${esc(nA)}: <b data-rjsa="${i}">${fa(r.sa)}</b></span><span class="rjshb">سهم ${esc(nB)}: <b data-rjsb="${i}">${fa(sb)}</b></span></div>`;
  if (r.kind === 'cash') return `<div class="rjrow" data-rji="${i}"><div class="fields"><label class="f">نقد دریافتی امروز (تومان)<input class="price" inputmode="numeric" data-rjam="${i}" value="${r.amount ? fmtInput(String(r.amount)) : ''}"></label></div>
      <div class="f"><span>مبلغ نقد با کدام کارتخوان دریافت شد؟</span><div id="rjPos">${posChips('rjpos', RJ.via, { cash: 1 })}</div></div>${fin1AcctHTML('rjacct', RJ.via === 'xfer', RJ.acct)}${share}</div>`;
  return `<div class="rjrow rjchq" data-rji="${i}"><div class="rjh"><b>چک ${fa(RJ.rows.slice(0, i + 1).filter(x => x.kind === 'chq').length)}</b><button type="button" class="btn sm ghost" data-rjx="${i}" aria-label="حذف این چک">✕</button></div><div class="fields">
    <label class="f">مبلغ چک (تومان)<input class="price" inputmode="numeric" data-rjam="${i}" value="${r.amount ? fmtInput(String(r.amount)) : ''}"></label>
    <label class="f">سررسید<input inputmode="numeric" data-rjdue="${i}" placeholder="۱۴۰۵/۰۹/۰۱" value="${esc(r.due || '')}"></label>
    <label class="f">شماره چک *<input inputmode="numeric" data-rjno="${i}" value="${esc(r.no || '')}"></label>
    <label class="f">بانک چک *<select data-rjbk="${i}">${BANKS.map(b => `<option${b === r.bank ? ' selected' : ''}>${b}</option>`).join('')}</select></label>
    <label class="f">نوع چک *<select data-rjct="${i}"><option value=""${r.ctype ? '' : ' selected'}>انتخاب</option>${Object.keys(RCM_CT).map(k => `<option value="${k}"${r.ctype === k ? ' selected' : ''}>${RCM_CT[k]}</option>`).join('')}</select></label></div>${share}</div>` }
function rcmJDraw() { const b = $('rjBody'); if (!b || !RJ || !RJ.files) return; rcmJAuto(); const hasC = RJ.rows.some(r => r.kind === 'chq');
  b.innerHTML = rcmJSum() + `<p class="note">پرداخت اول مانده‌ی پارت جراحی «${esc((RJ.files[0] || {}).name || RJ.a.name)}» (${fa(Math.max(0, Number((RJ.files[0] || {}).sOwe) || 0))} تومان) را پر می‌کند و بقیه خودکار به پارت جراحی «${esc((RJ.files[1] || {}).name || (RJ.b || {}).name || '')}» می‌رود؛ اضافه بر آن بستانکاری پرونده‌ی دوم می‌شود. پارت پروتز در این تقسیم نیست (روز خودش با قیمت همان روز گرفته می‌شود).</p>`
    + RJ.rows.map(rcmJRowHTML).join('') + `<div class="btns"><button type="button" class="btn sm ghost" data-rjadd="1">+ افزودن چک</button></div>`
    + (hasC ? `<div class="f fin1w"><span>در وجه *</span>${fin1Chips('rjpe', FIN1_PAYEE, RJ.payee)}</div><label class="f" id="rjPeW"${RJ.payee === '*' ? '' : ' hidden'}>نام گیرنده‌ی چک *<input id="rjPeO" maxlength="60" value="${esc(RJ.peo || '')}"></label>` : '') + '<p class="note" id="rjTot"></p>';
  $('rjSave').hidden = false; rcmJShares(); ensurePos().then(() => { const p = $('rjPos'); if (p && RJ) p.innerHTML = posChips('rjpos', RJ.via, { cash: 1 }) }).catch(() => { }) }
function rcmJShares() { if (!RJ) return; RJ.rows.forEach((r, i) => { const a = document.querySelector(`[data-rjsa="${i}"]`), b = document.querySelector(`[data-rjsb="${i}"]`); if (a) a.textContent = fa(r.sa); if (b) b.textContent = fa(Math.max(0, r.amount - r.sa)) });
  const t = $('rjTot'); if (!t) return; const tot = RJ.rows.reduce((s, r) => s + r.amount, 0), sa = RJ.rows.reduce((s, r) => s + r.sa, 0); t.textContent = `جمع امروز ${fa(tot)} تومان · سهم «${(RJ.files[0] || {}).name || ''}» ${fa(sa)} · سهم «${(RJ.files[1] || {}).name || ''}» ${fa(tot - sa)}` }
async function rcmJSave(btn) { const m = $('rjMsg'), bad = x => { m.className = 'msg err'; m.textContent = x; try { m.scrollIntoView({ block: 'center' }) } catch (z) { } };
  if (!RJ || !RJ.b || !RJ.files) return bad('پرونده‌ی دوم را انتخاب کنید.');
  const rows = [], pe = RJ.payee === '*' ? String(RJ.peo || '').trim() : RJ.payee;
  for (let i = 0; i < RJ.rows.length; i++) { const r = RJ.rows[i], n = fa(i + 1); if (!r.amount) { if (r.kind === 'cash') continue; return bad('مبلغ چک ردیف ' + n + ' را بنویسید.') }
    if (r.kind === 'cash') { if (!RJ.via) return bad('مشخص کنید نقد با کدام کارتخوان، اسکناس یا کارت‌به‌کارت دریافت شد.'); if (RJ.via === 'xfer' && !RJ.acct) return bad('حساب مقصد کارت‌به‌کارت را انتخاب کنید.');
      rows.push({ kind: posKind(RJ.via), pos: posId(RJ.via), acct: RJ.via === 'xfer' ? RJ.acct : '', amount: r.amount, sh: [r.sa, r.amount - r.sa] }); continue }
    const due = parseJ(r.due || ''); if (!due) return bad('سررسید چک ردیف ' + n + ' را درست بنویسید (مثلاً ۱۴۰۵/۰۹/۰۱).'); if (!String(r.no || '').trim()) return bad('شماره‌ی چک ردیف ' + n + ' را بنویسید.'); if (!r.bank) return bad('بانک چک ردیف ' + n + ' را انتخاب کنید.'); if (!r.ctype) return bad('نوع چک ردیف ' + n + ' (صیادی / دیجیتال) را انتخاب کنید.'); if (!pe) return bad('«در وجه» چک‌ها را انتخاب کنید.');
    rows.push({ kind: 'chq', amount: r.amount, due, no: toEn(String(r.no)).trim(), bank: r.bank, ctype: r.ctype, payee: pe, sh: [r.sa, r.amount - r.sa] }) }
  if (!rows.length) return bad('هیچ مبلغی برای ثبت نیست.');
  btn.disabled = true; m.className = 'msg'; m.textContent = 'در حال ثبت…';
  try { const r = await api('rcmJoint', { op: 'pay', ids: [RJ.a.id, RJ.b.id], jid: RJ.jid, rows, by: rcmWho(), sendId: uuid() }); RJ.files = r.files || RJ.files;
    const tx = `${fa(r.n || 0)} سهم در دو پرونده ثبت شد.` + (r.dup ? ` ${fa(r.dup)} سهم قبلاً ثبت شده بود و تکرار نشد.` : ''); toast(tx); const ida = RJ.a.id; $('rcmJSheet').hidden = true; RJ = null; try { delete PL10_GET[ida] } catch (x) { } pollQ(true); if (PC && PC.id === ida) rcmReopen(ida) }
  catch (err) { bad(err.message); btn.disabled = false } }
/* 10 in «تسویه‌ی اختلاف» (m50a): the kind of each cheque */
__onReady(()=>{document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || t.dataset.m50ck === undefined || typeof M50 === 'undefined' || !M50) return; const c = M50.chq[+t.dataset.m50ck]; if (c) c.ct = t.value });});
