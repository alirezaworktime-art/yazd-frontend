/* ---------- owner, 2026-12-10: reception money requests — «تعیین تکلیف مالی» and reception cards
   1 joint payment with another file (rcmJoint: every payment split between the two files — owner 2026-12-20: the first file's surgery part first, never typed; one cheque = two shares)
   2 «بدهکار» / «بستانکار» badge on every reception card (server: queue rcmBal, >= 100,000 toman); discharge with a debt asks its reason as before
   3 the surgery sheet prices uncovery, guide and global discount like the plan (server); older files: a warning here
   4 the patient's money history and the extra work of every surgery session, inside «تعیین تکلیف مالی»
   5 all cash: no cheque kind / «در وجه» / bank / first date asked (and not shown) while there is no cheque
   6 the surgery-part total set at the consultation, at the top of the sheet
   7 card readers right under «نقد دریافتی امروز»; «تاریخ اولین چک» and «بانک چک» beside the cheques
   8 re-implant tariff per tooth (default free) changed by reception on the surgery day (rcmRedo)
   9 «تسویه‌ی اختلاف هزینه» is not on the discharge card but inside «تعیین تکلیف مالی» with what it is for
  10 صیادی / دیجیتال per cheque ---------- */
const patientBalanceState = { j: null, id: '', bal: {}, seq: 0 };
const parseAmountText = v => Math.max(0, Math.round(Number(toEnglishDigits(String(v == null ? '' : v)).replace(/[^\d]/g, '')) || 0));
const getTehranDay = iso => { const t = Date.parse(iso || ''); return isFinite(t) ? getTehranDayIso(new Date(t)) : '' };
const getCurrentUserLabel = () => { try { return (typeof currentUserName !== 'undefined' && currentUserName) || ROLE_LBL[currentRole] || '' } catch (e) { return '' } };
const CHEQUE_TYPE_LABELS = { sayad: 'صیادی', digi: 'دیجیتال' };
const PAYMENT_STATUS_LABELS = { ok: 'وصول‌شده', wait: 'در انتظار', bounce: 'برگشتی', del: 'حذف‌شده' };
/* ---- the sheet: 5, 7, 10 layout ---- */
function arrangePaymentSheet() { const s = $('pcSheet'); if (!s || s.hidden || !paymentSheet) return; const cash = $('pc_cash'); if (!cash) return; const fl = cash.closest('.fields'); if (!fl) return;
  const pos = $('pcPos'), pw = pos && pos.closest('.f'); if (pw && fl.nextElementSibling !== pw) fl.after(pw);
  const ac = s.querySelector('[data-fin1w="pcacct"]'); if (ac && pw && pw.nextElementSibling !== ac) pw.after(ac);
  let R = []; try { R = listSheetCheques() } catch (e) { } const has = R.length > 0 && !paymentSheet.dep, list = $('pcList'); if (!list) return;
  let cq = $('rcmCq'); if (!cq) { cq = document.createElement('div'); cq.id = 'rcmCq'; cq.className = 'rcmcq'; cq.innerHTML = '<div class="grp"><span>چک‌ها</span></div><div class="fields rcmcqf"></div>' }
  const fc = $('fin1PcChq'), at = fc || list; if (cq.nextElementSibling !== at) at.before(cq);
  const f2 = cq.querySelector('.rcmcqf'); ['pc_first', 'pc_bank'].forEach(id => { const e = $(id), l = e && e.closest('label'); if (l) { if (l.parentNode !== f2) f2.appendChild(l); l.hidden = !has } });
  const bl = $('pc_bank') && $('pc_bank').closest('label'); if (bl && !/بانک چک/.test(bl.firstChild && bl.firstChild.textContent || '')) { if (bl.firstChild && bl.firstChild.nodeType === 3) bl.firstChild.textContent = 'بانک چک' }
  cq.hidden = !has; if (fc && currentRole !== 'consultant') fc.hidden = !has;
  if (fc) { const ks = fc.querySelector('[data-pcct]'), sp = ks && ks.closest('.fin1w') && ks.closest('.fin1w').querySelector('span'); if (sp) sp.textContent = 'نوع همه‌ی چک‌ها (هر چک را در جدول هم می‌شود جدا انتخاب کرد)' }
  /* 10: صیادی / دیجیتال per cheque */
  const tb = list.querySelector('table.cqt'); if (tb) { paymentSheet.cts = paymentSheet.cts || {}; const hr = tb.querySelector('thead tr'); if (hr && !hr.querySelector('.rcmct')) { const th = document.createElement('th'); th.className = 'rcmct'; th.textContent = 'نوع چک *'; const ref = hr.children[4]; ref ? ref.after(th) : hr.appendChild(th) }
    tb.querySelectorAll('tbody tr').forEach((tr, i) => { if (tr.querySelector('[data-rcmct]')) { const sel = tr.querySelector('[data-rcmct]'); const v = paymentSheet.cts[i] || paymentSheet.ctype || ''; if (sel.value !== v) sel.value = v; return }
      const td = document.createElement('td'); td.className = 'rcmctd'; const v = paymentSheet.cts[i] || paymentSheet.ctype || ''; td.innerHTML = `<select class="rcmcts" data-rcmct="${i}" aria-label="نوع چک ${formatNumber(i + 1)}"><option value=""${v ? '' : ' selected'}>انتخاب</option>${Object.keys(CHEQUE_TYPE_LABELS).map(k => `<option value="${k}"${v === k ? ' selected' : ''}>${CHEQUE_TYPE_LABELS[k]}</option>`).join('')}</select>`;
      const ref = tr.children[4]; ref ? ref.after(td) : tr.appendChild(td) }) }
  showSheetSurplus() }
const getSheetChequeType = i => (paymentSheet && paymentSheet.cts && paymentSheet.cts[i]) || (paymentSheet && paymentSheet.ctype) || '';

__onReady(()=>{document.addEventListener('change', e => { const t = e.target; if (!t || !paymentSheet || !t.dataset || t.dataset.rcmct === undefined) return; paymentSheet.cts = paymentSheet.cts || {}; paymentSheet.cts[+t.dataset.rcmct] = t.value });
/* the kind chips set every cheque; a cheque removed / added keeps the others' kinds */
window.addEventListener('click', e => { const t = e.target.closest && e.target.closest('button'); if (!t || !paymentSheet) return;
  if (t.dataset.pcct !== undefined) { paymentSheet.cts = {}; setTimeout(() => { try { arrangePaymentSheet() } catch (x) { } }, 0) }
  if (t.dataset.m12x !== undefined) { const k = +t.dataset.m12x, o = paymentSheet.cts || {}, n = {}; Object.keys(o).forEach(i => { const j = +i; if (j < k) n[j] = o[i]; else if (j > k) n[j - 1] = o[i] }); paymentSheet.cts = n }
  if (t.dataset.pcpos !== undefined || t.dataset.m12add !== undefined) setTimeout(() => { try { arrangePaymentSheet() } catch (x) { } }, 0) }, true);});
function addChequeTypeToPayment(action, payload) { try { if (action === 'payAdd' && paymentSheet && payload && payload.id === paymentSheet.id && payload.pay && payload.pay.kind === 'chq' && /^cq-/.test(payload.pid || '')) { const i = Number(String(payload.pid).replace(/^.*-[sp](\d+)$/, '$1')); if (Number.isFinite(i)) { const v = getSheetChequeType(i); if (v) payload.pay.ctype = v } } } catch (e) { } }

/* ---- the sheet: 6, 4, 9, 8 and the joint button (reception) ---- */

async function loadPaymentSheetFile(id) { const q = ++patientBalanceState.seq; let j = null; try { j = (typeof fetchedPlansById !== 'undefined' && fetchedPlansById[id]) || await api('get', { id }); if (!j.bal) j = await api('get', { id }) } catch (e) { return } if (q !== patientBalanceState.seq || !paymentSheet || paymentSheet.id !== id) return; patientBalanceState.j = j; patientBalanceState.id = id; renderPaymentSheetSummary() }
function splitPlanTotalByPart(j) { const T = Number(j.total) || 0, d = j.data || {}, pt = d.parts && typeof d.parts === 'object' ? d.parts : null; let S = T, P = 0;
  if (pt && (Number(pt.S) || 0) + (Number(pt.P) || 0) > 0 && T) { S = Math.round((Number(pt.S) || 0) * T / ((Number(pt.S) || 0) + (Number(pt.P) || 0))); P = T - S }
  else { try { const r = fromDoc(j.id, d); S = getSurgeryPartTotal(r); P = getProsthesisPartTotal(r) } catch (e) { } } return { T, S, P } }
function renderPaymentSheetSummary() { const s = $('pcSheet'), j = patientBalanceState.j; if (!s || !j || !paymentSheet || paymentSheet.id !== j.id) return; const old = $('rcmTop'); if (old) old.remove();
  const h3 = s.querySelector('h3'); if (!h3) return; const b = j.bal || {}, p = splitPlanTotalByPart(j), x = b.split || { S: Number(b.total) || 0, sGot: (Number(b.paid) || 0) + (Number(b.wait) || 0), sRest: Number(b.rest) || 0, P: 0 }, two = x.P > 0;
  const cr = (b.credit || 0) + (b.creditW || 0), wt = b.wait ? ' (با چک در جریان)' : '', box = (l, v, c = '') => `<div class="${c}"><span>${l}</span><b>${v < 0 ? '− ' : ''}${formatNumber(Math.abs(v))}</b></div>`;
  const D = fileCashDiscountParts(j, fromDoc(j.id, j.data || {})), heal = Number(b.healOpen) || 0 /* healing of an open surgery, not in the plan */, other = x.S - (D ? D.net : p.S) - heal, more = heal > 0 || Math.abs(other) > 1;
  /* the main figures are of the surgery part; the prosthesis part from the impression on, with its own figures (before it: «علی‌الحساب پارت پروتز») */
  let h = `<div id="rcmTop" class="rcmtop"><div class="rcmsum" id="rcmSurg">${box(`${SURGERY_COST_LABEL} (${D && D.done ? SURGERY_WORK_DONE_LABEL : 'تعیین‌شده در مشاوره'})`, D ? D.gross : p.S)}
    ${D ? box(cashDiscountLabel(D.pct), -D.disc) + box(SURGERY_PAYABLE_LABEL, D.net) : ''}${heal ? box('هزینه‌ی هیلینگ', heal) : ''}${Math.abs(other) > 1 ? box(OTHER_COST_CHANGES_LABEL, other) : ''}${more ? box('جمع پارت جراحی', x.S) : ''}
    ${box((two ? 'دریافتی پارت جراحی' : 'دریافتی') + wt, x.sGot)}${cr ? box('بستانکار', cr, 'c') : box(two ? 'مانده‌ی پارت جراحی' : 'مانده', Math.max(0, x.sRest), x.sRest > 0 ? 'd' : '')}</div>
    ${two && x.due ? `<div class="rcmsum" id="rcmPros">${box('هزینه‌ی پارت پروتز', x.P)}${box('دریافتی پارت پروتز' + wt, x.pGot)}${box('مانده‌ی پارت پروتز', Math.max(0, x.pRest), x.pRest > 0 ? 'd' : '')}</div>` : ''}${b.creditW > 0 ? `<p class="note">بستانکاری بیمار${b.credit > 0 ? ":" : ""} ${waitingCreditText(b.credit, b.creditW)}.</p>` : ''}
    ${owedTodaySheetHtml(j.owe, x.due ? '' : 'pros')}${buildDepositNoticeHtml(j)}<div class="btns rcmjb">${(j.pays || []).some(q => q.st !== 'del') ? '<button type="button" class="btn sm" id="rcmReceipts">دیدن، اصلاح و باطل کردن دریافتی‌ها</button>' : ''}<button type="button" class="btn sm ghost" id="rcmJoin">پرداخت مشترک با پرونده‌ی دیگر (مثلاً همسر)</button></div>${(j.joint || []).length ? `<div class="pcxbox"><b>پرداخت مشترک</b>${j.joint.map(q => buildJointPaymentHtml(q, j.id)).join('')}</div>` : ''}`;
  h += buildSurgeryDifferenceHtml(j) + buildReimplantListHtml(j) + buildMoneyHistoryHtml(j) + '</div>';
  const pt = $('pl11Pt'), note = $('pl11Note'); (note || pt || h3).insertAdjacentHTML('afterend', h); showSheetSurplus() }

/* owner, 2026-12-14: the deposit (بیعانه) paid at the consultation, said plainly at the top: amount, date, how */
const isDepositPayment = p => /^dep-/.test(String(p.id || p.pid || '')) || /بیعانه/.test(String(p.note || ''));
function buildDepositNoticeHtml(j) { const D = (j.pays || []).filter(p => p && p.st !== 'del' && isDepositPayment(p)); if (!D.length) return '';
  return '<div class="rcmdep">' + D.map(p => `این بیمار <b>${formatNumber(Number(p.amount) || 0)}</b> تومان در تاریخ <b>${esc(formatJalaliDay(getTehranDay(p.at)))}</b> به‌عنوان بیعانه پرداخت کرده است (${esc(buildPaymentLabel(p))}${p.st === 'bounce' ? '، برگشتی' : ''}).`).join('<br>') + ' این مبلغ در «دریافتی» حساب شده است.</div>' }
/* 9: the surgery-cost difference and what it is for */
/* noPros: without the prosthesis work of the sections */
function calcSessionCostBySection(rec, ses, noPros) { const pros = o => noPros ? 0 : o.pros || 0, out = {}; try { const b = getEffectiveBrand(rec), P = rec.s; PLAN_SECTIONS.forEach(x => { let t = 0, lg = false; (ses || []).forEach(ss => { const S = restorePlanSections(ss.s || {}); S[x.id].price = sessionSecPrice(P, ss, x.id); S[x.id].bp = { ...P[x.id].bp }; S[x.id].ip = { ...P[x.id].ip }; lg = longAoxOnce(S, lg) /* as surgActual */; const o = calcSectionTotals({ s: S, brand: b, pay: rec.pay }, x); t += (o.flat || 0) + (o.brand ? (o.brand[b] || 0) : 0) + pros(o) - (uncoveryFreeBases(ss, S, x.id) + freeReimplantUncoveries(ss, S, x.id)) * parseNumber((rec.pay || {}).unc) /* uncovery only for cover bases, none for a re-implanted one, as surgActual */; if (x.id === 'aox' && typeof calcKoreanAllOnXDifference === 'function') t += calcKoreanAllOnXDifference(rec, S, ss.imp, b) /* Korean fixtures of an All on X with «کره‌ای هم مجاز», as surgActual */ });
    const o0 = calcSectionTotals(rec, x), pl = (o0.flat || 0) + (o0.brand ? (o0.brand[b] || 0) : 0) + pros(o0); if (Math.round(t) !== Math.round(pl)) out[x.id] = { t: x.t, plan: Math.round(pl), done: Math.round(t) } });
    /* healing: charged by the sessions; a plan agreed with it has it in the total */
    { const pl = Math.round(planHealingInTotal(rec)), done = surgeryHealingCharged(rec, ses), L = (ses || []).filter(x => x && parseNumber(x.hl) > 0).map(x => x.hlm || planHealingMode(P)); if (pl !== done) out.heal = { t: L.includes('c') || (!L.length && planHealingMode(P) === 'c') ? 'هیلینگ' : 'هیلینگ امانی', plan: pl, done } } } catch (e) { } return out }
/* the open surgery difference: due = what is still to be received for the surgery work, pros = the more the prosthesis costs (paid with its part) */
function splitSurgeryDifference(j) { const sg = j.surg || {}, b = j.bal || {}, c = b.part, open = (Number(sg.diff) || 0) - (Number(sg.settledDiff) || 0), pros = open > 0 && c ? Math.min(open, Math.max(0, Number(c.dP) || 0)) : 0;
  /* c.due: what the server still takes for the difference (what was paid for it already is off; the rest a 70% plan pays at the first prosthesis visit is not in it) */
  const due = !(open > 0) ? open : Math.min(open - pros, c && c.due !== undefined ? Math.max(0, Number(c.due) || 0) : Infinity); return { open, pros, due } }
/* the surgery work alone in a recorded difference: { planned, actual, diff, pros }, from the parts of the server (bal.part); pros = what the prosthesis costs more or less. null: it cannot be told
   apart (no parts, a part settled before, a surgery cheaper than the plan whose prosthesis changed too: that is one credit) */
function surgeryShareOfDifference(j) { const sg = j.surg || {}, c = (j.bal || {}).part, d = Number(sg.diff) || 0, planned = Number(sg.planned) || 0, actual = Number(sg.actual) || 0; if (!c || !(c.P0 > 0) || actual - planned !== d || Math.abs(planned - c.S0 - c.P0) > 1) return null;
  const pros = (Number(c.dP) || 0) + (Number(c.wP) || 0); if (d < 0 && pros) return null; return { planned: planned - c.P0, actual: planned - c.P0 + d - pros, diff: d - pros, pros } }
function buildSurgeryDifferenceHtml(j) { const sg = j.surg; if (!sg || !sg.finished || j.settle !== 'pending' || sg.arc) return ''; const d = (Number(sg.diff) || 0) - (Number(sg.settledDiff) || 0); if (!d) return ''; const D = splitSurgeryDifference(j), closed = isProsthesisMoneyHidden(j, paymentSheet ? !!paymentSheet.prosOpen : undefined), own = currentRole === 'staff' ? surgeryShareOfDifference(j) : null;
  const ses = sg.sessions || [], L = []; let rec = null; try { rec = fromDoc(j.id, j.data || {}) } catch (e) { }
  if (rec) { const C = calcSessionCostBySection(rec, ses, closed && own); Object.keys(C).forEach(k => { const c = C[k], dd = c.done - c.plan; L.push(`<li>${esc(c.t)}: طبق طرح ${formatNumber(c.plan)} · انجام‌شده ${formatNumber(c.done)} <b>(${dd > 0 ? '+' : '−'}${formatNumber(Math.abs(dd))})</b></li>`) }) }
  ses.forEach(ss => { const day = ss.jalali || formatJalaliDay(getTehranDay(ss.at || ss.savedAt)); (ss.oth || []).forEach((o, i) => { if (o && (o.t || o.amt)) L.push(`<li>سایر درمان‌ها · ${esc(day)}: ${esc(o.t || '')} <b>+${esc(otherServiceAmountText(o, (ss.othx || [])[i]) || formatNumber(0))}</b></li>`) });
    Object.keys(ss.imp || {}).forEach(k => { const m = ss.imp[k]; if (m && m.rs === 'redo') L.push(`<li>کاشت مجدد دندان ${esc(k)} · ${esc(day)}: فیکسچر${Number(ss.rh) > 2 ? ' و آنکاوری' : ''} رایگان${parseAmountText(m.rp) ? ` · تعرفه‌ی کاشت مجدد <b>+${formatNumber(parseAmountText(m.rp))}</b>` : ''}</li>`) }) });
  let warn = ''; if (rec && !sg.m43b) { try { const a0 = surgActual(rec, ses), a = surgeryNetAfterCashDiscount(rec, a0), rd = Math.round(a) - Math.round(Number(sg.actual) || 0);
    if (Math.abs(rd) >= 1000) warn = `<p class="msg warn rcmwarn">⚠ مبلغ ثبت‌شده‌ی روز جراحی${closed ? '' : ` (${formatNumber(Number(sg.actual) || 0)})`} با محاسبه‌ی درست امروز ${closed ? '' : `(${formatNumber(Math.round(a))}) `}${formatNumber(Math.abs(rd))} تومان فرق دارد؛ احتمالاً خطای قدیمی انکاوری / گاید / تخفیف کلی در برگه‌ی جراحی. پیش از برگرداندن یا دریافت پول با مدیر هماهنگ کنید (مدیر جلسه را اصلاح می‌کند).</p>` } catch (e) { } }
  return `<div class="rcmdiff ${d > 0 ? 'd' : 'c'}"><b>اختلاف هزینه‌ی جراحی: ${d > 0 ? D.pros === d ? 'فقط بابت پروتز' : D.due ? 'بیمار ' + formatNumber(D.due) + ' تومان بیشتر بدهکار است' : formatNumber(d - D.pros) + ' تومان، پرداخت شده' : formatNumber(-d) + ' تومان کمتر از طرح (بیمار بستانکار)'}</b>
    <p class="note">${own || !closed ? `${own ? 'پارت جراحی: ' : ''}طبق طرح ${formatNumber((own || sg).planned || 0)} · ثبت‌شده در روز جراحی ${formatNumber((own || sg).actual || 0)}` : 'هزینه‌ی این جراحی با طرح فرق دارد'}${Number(sg.settledDiff) ? ` · قبلاً تسویه‌شده ${formatNumber(Number(sg.settledDiff))}` : ''}</p>
    ${L.length ? `<span class="note">بابت:</span><ul class="rcmwhy">${L.join('')}</ul>` : ''}${D.due > 0 && d - D.pros > D.due ? `<p class="note">از ${formatNumber(d - D.pros)} تومان کار جراحی بیشتر، ${formatNumber(d - D.pros - D.due)} تومان قبلاً پرداخت شده است.</p>` : ''}${D.pros ? closed ? '<p class="note">کار پروتز هم بیشتر شده است؛ بدهی جراحی نیست و همراه پارت پروتز دریافت می‌شود.</p>' : `<p class="note">کار پروتز بیشتر: <b>${formatNumber(D.pros)}</b> تومان — بدهی جراحی نیست؛ همراه پارت پروتز دریافت می‌شود.</p>` : ''}${warn}
    <div class="btns"><button type="button" class="btn sm" data-settle="${esc(j.id)}" data-rcmset="1">${d > 0 ? D.due ? 'تسویه‌ی اختلاف (دریافت نقد / چک یا بخشش)' : 'تأیید اختلاف (دریافتی لازم نیست)' : 'تسویه‌ی اختلاف (از مانده کم شود یا برگشت پول)'}</button></div></div>` }
/* the receipts of the file with their correction and void: the sheet of the discharge card (surgery-receipts-sheet.js) */
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#rcmReceipts'); if (!t || !paymentSheet) return; if (paymentSheet.prosOpen) openedProsthesisMoney.add(paymentSheet.id); openSurgeryReceipts(paymentSheet.id, paymentSheet.name) });
window.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-rcmset]'); if (!t) return; const s = $('pcSheet'); if (s) s.hidden = true; paymentSheet = null }, true);});
function reopenPaymentSheet(id) { try { const s = $('pcSheet'); if (s) s.hidden = true; paymentSheet = null; const b = document.createElement('button'); b.type = 'button'; b.dataset.p4rest = id; b.hidden = true; document.body.appendChild(b); b.click(); b.remove() } catch (e) { } }

/* 4: money history + the surgery sessions' extra work */
function buildPaymentLabel(p) { if (p.kind === 'tr') return getPaymentKindLabel(p); const k = p.kind === 'chq' ? 'چک' + (CHEQUE_TYPE_LABELS[p.ctype] ? ' ' + CHEQUE_TYPE_LABELS[p.ctype] : '') : p.kind === 'card' ? (p.meth === 'xfer' ? 'کارت‌به‌کارت' + (p.acct ? ' (' + p.acct + ')' : '') : 'کارتخوان' + (p.pos && getCardReaderName(p.pos) ? ' ' + getCardReaderName(p.pos) : '')) : p.kind === 'arc' ? 'پرداخت پرونده‌ی کاغذی' : 'نقد';
  return k + (p.kind === 'chq' ? (p.no ? ' · ش ' + toPersianDigits(String(p.no)) : '') + (p.due ? ' · سررسید ' + formatJalaliDay(p.due) : '') + ' · ' + (PAYMENT_STATUS_LABELS[p.st] || p.st) : '') }
function buildMoneyHistoryHtml(j) { const opened = !!(paymentSheet && paymentSheet.prosOpen), closed = isProsthesisMoneyHidden(j, opened), apart = showsProsthesisApart(j, opened), own = currentRole === 'staff' && getProsthesisMoneyState(j) ? surgeryShareOfDifference(j) || (closed ? null : j.surg) : j.surg, all = (j.pays || []).filter(p => p.st !== 'del'), P = closed || apart ? all.filter(p => !isProsthesisPay(p)) : all, Q = apart ? all.filter(isProsthesisPay) : [], R = j.refunds || [], sg = j.surg || {}, ses = sg.sessions || [];
  const row = p => `<tr${p.st === 'bounce' ? ' class="bad"' : ''}><td>${esc(formatJalaliDay(getTehranDay(p.at)))}</td><td>${esc(buildPaymentLabel(p))}${p.grp && p.kind !== 'tr' ? ' <span class="rcmg">مشترک</span>' : ''}</td><td>${p.part === 'p' ? 'پروتز' : 'جراحی'}</td><td class="tnum">${formatNumber(Number(p.amount) || 0)}</td><td class="rcmnt">${esc(p.note || '')}</td></tr>`, table = L => `<div class="tblw"><table class="rcmht"><thead><tr><th>تاریخ</th><th>نوع</th><th>بخش</th><th>مبلغ</th><th>توضیح</th></tr></thead><tbody>${L.join('')}</tbody></table></div>`;
  const rows = P.map(row).concat(R.map(r => `<tr class="rf"><td>${esc(formatJalaliDay(getTehranDay(r.at)))}</td><td>برگشت پول ${r.st === 'paid' ? '(پرداخت‌شده)' : '(باز)'}</td><td>—</td><td class="tnum">−${formatNumber(Number(r.amount) || 0)}</td><td class="rcmnt">${esc(r.note || r.why || '')}</td></tr>`));
  const S = ses.map(ss => { const day = ss.jalali || formatJalaliDay(getTehranDay(ss.at || ss.savedAt)), X = [];
    (ss.oth || []).forEach((o, i) => { if (o && (o.t || o.amt)) X.push(`${esc(o.t || 'سایر')}: <b>${esc(otherServiceAmountText(o, (ss.othx || [])[i]) || formatNumber(0))}</b>`) });
    Object.keys(ss.imp || {}).forEach(k => { const m = ss.imp[k]; if (!m) return; if (m.rs === 'redo') X.push(`کاشت مجدد ${esc(k)}: ${parseAmountText(m.rp) ? '<b>' + formatNumber(parseAmountText(m.rp)) + '</b>' : 'رایگان'}`); else if (m.rs === 'fail') X.push(`فیل ایمپلنت ${esc(k)}`) });
    return `<li><b>جلسه‌ی ${formatNumber(ss.n || 0)} · ${esc(day)}</b>${ss.by ? ' · ' + esc(ss.by) : ''}${X.length ? ' — ' + X.join(' · ') : ' — کار اضافه‌ای ثبت نشده'}</li>` });
  return `<details class="rcmh"><summary>تاریخچه‌ی مالی و کارهای روز جراحی</summary>
    ${rows.length ? table(rows) : `<p class="note">هنوز پرداختی ${closed || apart ? 'برای پارت جراحی ' : ''}ثبت نشده.</p>`}${Q.length ? '<b class="rcmhs">دریافتی‌های پارت پروتز</b>' + table(Q.map(row)) : ''}${closed ? buildProsthesisNoteHtml(j) : ''}
    ${S.length ? `<b class="rcmhs">جلسه‌های جراحی</b><ul class="rcmses">${S.join('')}</ul>${own && Number.isFinite(Number(sg.actual)) ? `<p class="note">هزینه‌ی ثبت‌شده‌ی روز جراحی${own === j.surg ? '' : ' (پارت جراحی)'} ${formatNumber(Number(own.actual) || 0)} · طبق طرح ${formatNumber(Number(own.planned) || 0)}</p>` : ''}` : ''}</details>` }
/* «علی‌الحساب پارت پروتز» of the sheet opened or closed: the difference and the history follow; everything typed in the sheet stays */
function redrawSheetProsthesisMoney() { const j = patientBalanceState.j, top = $('rcmTop'); if (!top || !j || !paymentSheet || paymentSheet.id !== j.id) return;
  [['.rcmdiff', buildSurgeryDifferenceHtml], ['details.rcmh', buildMoneyHistoryHtml]].forEach(([q, build]) => { const e = top.querySelector(q); if (!e) return; const open = e.open; e.outerHTML = build(j); const n = top.querySelector(q); if (n && open) n.open = true }) }
/* «تسویه‌ی اختلاف»: the kind of each cheque */
__onReady(()=>{document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || t.dataset.m50ck === undefined || typeof surgeryDifferenceSettlement === 'undefined' || !surgeryDifferenceSettlement) return; const c = surgeryDifferenceSettlement.chq[+t.dataset.m50ck]; if (c) c.ct = t.value });});
