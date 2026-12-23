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
function addChequeTypeToPayment(action, payload) { try { if (action === 'payAdd' && PC && payload && payload.id === PC.id && payload.pay && payload.pay.kind === 'chq' && /^cq-/.test(payload.pid || '')) { const i = Number(String(payload.pid).replace(/^.*-[sp](\d+)$/, '$1')); if (Number.isFinite(i)) { const v = rcmCt(i); if (v) payload.pay.ctype = v } } } catch (e) { } }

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
/* 10 in «تسویه‌ی اختلاف» (m50a): the kind of each cheque */
__onReady(()=>{document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || t.dataset.m50ck === undefined || typeof M50 === 'undefined' || !M50) return; const c = M50.chq[+t.dataset.m50ck]; if (c) c.ct = t.value });});
