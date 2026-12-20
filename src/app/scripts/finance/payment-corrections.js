/* ---------- payment corrections (owner, 2026-12-20), patient file «پرداخت‌ها»
   1 «اصلاح» beside every payment (reception, accountant, manager): amount, day, cash / card reader / card-to-card / cheque, part, note + a reason (payEdit);
     «باطل» asks its reason; the history of every correction and void is listed under the payments; voided payments stay visible
   2 «انتقال بستانکاری» (creditMove): part of this file's credit to another file (two linked rows, not new money), listed with «برگرداندن»
   3 joint payments of this file (rcmJoint): the share of each file and the re-split question when the first file's surgery cost changed ---------- */
const PCX_ROLES = ['staff', 'accountant', 'manager'];
const pcxCan = () => PCX_ROLES.includes(ROLE);
const PCX_K = { cash: 'نقد', card: 'کارت / واریز', chq: 'چک' };
const pcxTyped = n => String(n || '').split(' · ').filter(x => !/^(کارت‌به‌کارت به حساب |چک صیادی$|چک دیجیتال$|در وجه )/.test(x)).join(' · ');
const pcxKindL = p => p.kind === 'tr' ? (Number(p.amount) < 0 ? 'انتقال به پرونده‌ی دیگر' : 'انتقال از پرونده‌ی دیگر') : (PAY_K[p.kind] || p.kind);
const pcxAmt = v => fa(Math.abs(Number(v) || 0)); /* the direction of a transfer is in its label */
/* the buttons of one payment row */
function pcxRowBtns(p) { if (!pcxCan() || p.st === 'del' || !['cash', 'card', 'chq'].includes(p.kind) || p.grp || /^jt-/.test(String(p.id))) return '';
  return `<button class="btn sm ghost" type="button" data-pcxed="${esc(p.id)}">اصلاح</button>` }
function pcxRowMark(p) { return Number(p.ed) > 0 ? ' · <span class="pcxmk">اصلاح‌شده</span>' : '' }
/* the section under the payments: joint payments, credit transfer, corrections history, voided payments */
function pcxSection(j, r) { let h = '';
  const J = j.joint || [];
  if (J.length) h += `<div class="pcxbox"><b>پرداخت مشترک با پرونده‌ی دیگر</b>${J.map(x => pcxJointHTML(x, j.id)).join('')}</div>`;
  const T = (j.pays || []).filter(p => p.kind === 'tr' && p.st !== 'del' && /^cm-/.test(String(p.grp || '')));
  const cr = j.bal && Number(j.bal.credit) > 0 ? Number(j.bal.credit) : 0;
  if (pcxCan() && (cr || T.length)) h += `<div class="pcxbox"><b>انتقال بستانکاری</b>${cr ? `<p class="note">این پرونده ${money(cr)} بستانکار است؛ می‌شود آن را از پرونده‌ی دیگری (مثلاً برادر بیمار) کم کرد.</p><div class="btns"><button class="btn sm" type="button" data-pcxmv="${esc(j.id)}">انتقال بستانکاری به پرونده‌ی دیگر…</button></div>` : ''}
    ${T.map(p => `<div class="prow"><div><span class="amt">${pcxAmt(p.amount)}</span> <span class="note">${esc(pcxKindL(p))}</span><div class="meta">${esc(jd(p.at))} · ${esc(p.note || '')}</div></div><div class="acts"><button class="btn sm ghost" type="button" data-pcxundo="${esc(p.grp)}">برگرداندن انتقال</button></div></div>`).join('')}</div>`;
  const H = j.payHist || [], V = (j.pays || []).filter(p => p.st === 'del');
  if (H.length) h += `<details class="pcxh"><summary>سابقه‌ی اصلاح و باطل کردن پرداخت‌ها (${fa(H.length)})</summary><div class="tblw"><table class="pcxt"><thead><tr><th>زمان</th><th>چه کسی</th><th>کار</th><th>قبل</th><th>بعد</th><th>دلیل</th></tr></thead><tbody>${H.slice().reverse().map(x => `<tr><td data-l="زمان">${esc(jt(x.at))}</td><td data-l="چه کسی">${esc(x.by || ROLE_LBL[x.role] || '')}</td><td data-l="کار">${esc(PCX_ACT[x.act] || x.act)}</td><td data-l="قبل">${pcxSnap(x.old)}</td><td data-l="بعد">${x.act === 'edit' ? pcxSnap(x.nw) : '—'}</td><td data-l="دلیل">${esc(x.reason || '')}</td></tr>`).join('')}</tbody></table></div></details>`;
  if (V.length) h += `<details class="pcxh"><summary>پرداخت‌های باطل‌شده (${fa(V.length)})</summary>${V.map(p => `<div class="prow void"><div><span class="amt">${fa(p.amount)}</span> <span class="note">${esc(pcxKindL(p))}</span><div class="meta">${esc(jd(p.at))}${p.note ? ' · ' + esc(p.note) : ''}</div></div><div class="acts"><span class="pill">باطل‌شده</span></div></div>`).join('')}</details>`;
  return h }
const PCX_ACT = { edit: 'اصلاح', del: 'باطل', ok: 'وصول', bounce: 'برگشت', wait: 'در انتظار' };
function pcxSnap(s) { if (!s) return '—'; return esc([fa(s.amount || 0), PCX_K[s.kind] || s.kind, s.day ? jDay(s.day) : '', s.kind === 'chq' && s.due ? 'سررسید ' + jDay(s.due) : '', s.kind === 'chq' && s.no ? 'ش ' + faD(String(s.no)) : '', pcxTyped(s.note)].filter(Boolean).join(' · ')) }
/* one joint payment with its shares and the re-split question */
function pcxJointHTML(x, me) { const first = x.a === me, other = first ? x.bn : x.an, of = first ? x.bf : x.af;
  let h = `<div class="pcxj"><p>با <b>${esc(other || '')}</b>${of ? ' (پرونده ' + esc(faD(of)) + ')' : ''} — ${esc(jt(x.at))}: کل ${money(x.total)} · سهم پرونده‌ی اول (${esc(x.an)}) ${money(x.sa)} · سهم پرونده‌ی دوم (${esc(x.bn)}) ${money(x.sb)}</p>`;
  if (x.live !== x.total) h += `<p class="note">بخشی از این پرداخت باطل شده یا برگشت خورده؛ تقسیم دوباره پرسیده نمی‌شود.</p>`;
  if (x.ask && pcxCan2()) { const a = x.ask, mv = a.move;
    h += `<div class="banner warn pcxask">پارت جراحی «${esc(x.an)}» از ${money(a.from)} به ${money(a.to)} ${a.to > a.from ? 'رسید' : 'کم شد'}. تقسیم پرداخت مشترک دوباره انجام شود؟ ${money(Math.abs(mv))} از سهم «${esc(mv > 0 ? x.bn : x.an)}» به «${esc(mv > 0 ? x.an : x.bn)}» منتقل می‌شود (سهم‌ها: ${money(a.sa)} و ${money(a.sb)}).
      <div class="btns"><button class="btn sm main" type="button" data-jsy="${esc(x.jid)}" data-jsm="${mv}">بله، دوباره تقسیم شود</button><button class="btn sm ghost" type="button" data-jsn="${esc(x.jid)}" data-jsm="${mv}">نه، همین تقسیم بماند</button></div><div class="msg" data-jsmsg="${esc(x.jid)}"></div></div>` }
  return h + '</div>' }
const pcxCan2 = () => ['staff', 'consultant', 'manager'].includes(ROLE);
function pcxAfter(id) { try { delete PL10_GET[id] } catch (x) { } try { pollQ(true) } catch (x) { } if (PF && PF.id === id && !$('pfSheet').hidden) refreshFile(); try { if (PC && PC.id === id) rcmReopen(id) } catch (x) { } }

/* 1 the correction sheet */
let PCX = null;
function pcxOpen(pid) { const p = ((PF && PF.j && PF.j.pays) || []).find(x => x.id === pid); if (!p) return;
  PCX = { pid, plan: PF.id, kind: p.kind, part: p.part || '', amount: String(p.amount || ''), day: jDay(rcmTDay(p.at)), due: p.due ? jDay(p.due) : '', no: p.no || '', bank: p.bank || '', ctype: p.ctype || '', payee: p.payee || '', via: p.kind === 'card' ? (p.meth === 'xfer' ? 'xfer' : (p.pos || '')) : p.kind === 'cash' ? 'cash' : '', acct: p.acct || '', note: pcxTyped(p.note), reason: '', was: p };
  ensurePos().then(() => pcxDraw()).catch(() => pcxDraw()) }
function pcxRead() { if (!PCX) return; [['amount', 'pcx_amount'], ['day', 'pcx_day'], ['due', 'pcx_due'], ['no', 'pcx_no'], ['note', 'pcx_note'], ['reason', 'pcx_reason']].forEach(([k, id]) => { const e = $(id); if (e) PCX[k] = e.value }); const b = $('pcx_bank'); if (b) PCX.bank = b.value }
function pcxDraw() { if (!PCX) return; const X = PCX, w = X.was;
  const s = mkSheet('pcxSheet', `<h3>اصلاح پرداخت</h3><p class="note">پرداخت فعلی: ${pcxAmt(w.amount)} تومان · ${esc(PAY_K[w.kind] || w.kind)} · ${esc(jd(w.at))}. نسخه‌ی قبلی، نام شما، زمان و دلیل در سابقه‌ی پرونده می‌ماند.</p>
    <div class="seg" role="group" aria-label="نوع پرداخت">${Object.keys(PCX_K).map(k => `<button type="button" data-pcxk="${k}" aria-pressed="${X.kind === k}">${PCX_K[k]}</button>`).join('')}</div>
    ${X.kind === 'card' ? `<div class="f"><span>کدام کارتخوان؟</span>${posChips('pcxpos', X.via, {})}</div>` + fin1AcctHTML('pcxacct', X.via === 'xfer', X.acct) : ''}
    <div class="seg" role="group" aria-label="بابت">${[['s', 'پارت جراحی'], ['p', 'پارت پروتز'], ['', 'سایر']].map(([v, l]) => `<button type="button" data-pcxp="${v}" aria-pressed="${X.part === v}">${l}</button>`).join('')}</div>
    <div class="fields"><label class="f">مبلغ (تومان)<input id="pcx_amount" class="price" inputmode="numeric" value="${esc(fmtInput(String(rcmN(X.amount))))}"></label><label class="f">تاریخ پرداخت<input id="pcx_day" data-jd="1" autocomplete="off" value="${esc(X.day)}"></label></div>
    ${X.kind === 'chq' ? `<div class="fields"><label class="f">سررسید چک<input id="pcx_due" inputmode="numeric" placeholder="۱۴۰۵/۰۹/۱۵" value="${esc(X.due)}"></label><label class="f">شماره چک<input id="pcx_no" inputmode="numeric" value="${esc(X.no)}"></label><label class="f">بانک<select id="pcx_bank">${(BANKS.includes(X.bank) || !X.bank ? BANKS : [X.bank].concat(BANKS)).map(b => `<option${b === X.bank ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></label></div>${fin1ChqHTML('pcx', X)}` : ''}
    <div class="fields"><label class="f full">توضیح<input id="pcx_note" value="${esc(X.note)}"></label><label class="f full">دلیل اصلاح *<input id="pcx_reason" value="${esc(X.reason)}" placeholder="مثلاً مبلغ اشتباه تایپ شده بود"></label></div>
    <div class="msg" id="pcxMsg"></div><div class="btns"><button class="btn" type="button" id="pcxSave">ثبت اصلاح</button><button class="btn ghost" type="button" id="pcxClose">بستن</button></div>`);
  s.hidden = false }
async function pcxSave(btn) { pcxRead(); const X = PCX, m = $('pcxMsg'), bad = t => { m.className = 'msg err'; m.textContent = t };
  if (String(X.reason || '').trim().length < 3) return bad('دلیل اصلاح را بنویسید.');
  const day = parseJ(X.day || ''); if (!day) return bad('تاریخ پرداخت را درست بنویسید (مثلاً ' + jDay(tDay()) + ').');
  const pay = { kind: X.kind, part: X.part, amount: rcmN(X.amount), note: String(X.note || '').trim() };
  if (!pay.amount) return bad('مبلغ را بنویسید.');
  if (X.kind === 'card') { if (!X.via || X.via === 'cash') return bad('کارتخوان یا کارت‌به‌کارت را انتخاب کنید.'); if (X.via === 'xfer') { if (!X.acct) return bad('حساب مقصد کارت‌به‌کارت را انتخاب کنید.'); pay.acct = X.acct; pay.pos = '' } else pay.pos = X.via }
  if (X.kind === 'chq') { pay.due = parseJ(X.due || ''); if (!pay.due) return bad('سررسید چک را درست بنویسید.'); pay.no = toEn(String(X.no || '')).trim(); pay.bank = X.bank; pay.ctype = X.ctype; pay.payee = X.payee === '*' ? '' : X.payee }
  btn.disabled = true; m.className = 'msg'; m.textContent = 'در حال ثبت…';
  try { const r = await api('payEdit', { pid: X.pid, day, pay, reason: X.reason.trim(), by: rcmWho(), sendId: uuid() }); toast(r.same ? 'چیزی عوض نشده بود.' : 'اصلاح پرداخت ثبت شد.'); $('pcxSheet').hidden = true; const id = X.plan; PCX = null; pcxAfter(id) }
  catch (err) { bad(err.message); btn.disabled = false } }

/* 2 the credit transfer sheet */
let PMV = null;
function pmvOpen(id) { const j = PF && PF.j; if (!j) return; const cr = j.bal && Number(j.bal.credit) > 0 ? Number(j.bal.credit) : 0; if (!cr) return;
  PMV = { from: id, to: null, credit: cr, mid: uuid().replace(/-/g, '').slice(0, 20) };
  const s = mkSheet('pmvSheet', `<h3>انتقال بستانکاری</h3><p class="note">بستانکاری این پرونده: <b>${money(cr)}</b>. مبلغ از این پرونده کم و به پرداخت‌های پرونده‌ی دیگر اضافه می‌شود (پول تازه نیست و در صندوق نمی‌آید).</p>
    <div class="fields"><label class="f">پرونده‌ی مقصد<input id="pmvQ" placeholder="نام، شماره‌ی پرونده یا موبایل" autocomplete="off"></label></div><div class="list rjfound" id="pmvFound"></div>
    <div class="fields"><label class="f">مبلغ انتقال (تومان)<input id="pmvAmt" class="price" inputmode="numeric" value="${esc(fmtInput(String(cr)))}"></label><label class="f">توضیح<input id="pmvNote" placeholder="مثلاً برای جراحی برادر بیمار"></label></div>
    <div class="msg" id="pmvMsg"></div><div class="btns"><button class="btn" type="button" id="pmvSave">ثبت انتقال</button><button class="btn ghost" type="button" id="pmvClose">بستن</button></div>`);
  s.hidden = false; setTimeout(() => { try { $('pmvQ').focus() } catch (e) { } }, 60) }
let PMV_T = 0;
async function pmvFind(q) { const box = $('pmvFound'); if (!box || !PMV) return; q = String(q || '').trim(); if (q.length < 2) { box.innerHTML = ''; return }
  let L = []; try { L = (await api('creditMove', { op: 'find', q, ids: [PMV.from] })).items || [] } catch (e) { box.innerHTML = `<div class="empty">${esc(e.message)}</div>`; return }
  box.innerHTML = L.length ? L.map(x => `<button type="button" class="item rjpick" data-pmvpick="${esc(x.id)}" data-pmvn="${esc(x.name)}"><span class="nm">${esc(x.name || '—')}</span><span class="meta">${x.file ? 'پرونده ' + esc(faD(x.file)) : ''}${x.phone ? ' · ' + esc(faD(x.phone)) : ''}</span></button>`).join('') : '<div class="empty">پرونده‌ی تأییدشده‌ای با این مشخصات نیست.</div>' }
async function pmvSave(btn) { const m = $('pmvMsg'), bad = t => { m.className = 'msg err'; m.textContent = t };
  if (!PMV || !PMV.to) return bad('پرونده‌ی مقصد را از فهرست انتخاب کنید.');
  const a = rcmN(($('pmvAmt') || {}).value); if (!a) return bad('مبلغ انتقال را بنویسید.'); if (a > PMV.credit) return bad('مبلغ از بستانکاری (' + fa(PMV.credit) + ' تومان) بیشتر است.');
  btn.disabled = true; m.className = 'msg'; m.textContent = 'در حال ثبت…';
  try { await api('creditMove', { from: PMV.from, to: PMV.to.id, amount: a, mid: PMV.mid, note: String(($('pmvNote') || {}).value || '').trim(), by: rcmWho(), sendId: uuid() }); toast(fa(a) + ' تومان به پرونده‌ی ' + PMV.to.name + ' منتقل شد.'); $('pmvSheet').hidden = true; const id = PMV.from, t = PMV.to.id; PMV = null; pcxAfter(id); try { delete PL10_GET[t] } catch (x) { } }
  catch (err) { bad(err.message); btn.disabled = false } }

__onReady(() => {
  document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('button'); if (!t) return; const d = t.dataset;
    if (d.pcxed) { pcxOpen(d.pcxed); return }
    if (PCX && t.closest('#pcxSheet')) {
      if (t.id === 'pcxClose') { $('pcxSheet').hidden = true; PCX = null; return }
      if (t.id === 'pcxSave') { await pcxSave(t); return }
      if (d.pcxk) { pcxRead(); PCX.kind = d.pcxk; if (PCX.kind !== 'card') PCX.via = PCX.kind === 'cash' ? 'cash' : ''; else if (PCX.via === 'cash') PCX.via = ''; pcxDraw(); return }
      if (d.pcxp !== undefined) { pcxRead(); PCX.part = d.pcxp; t.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === t)); return }
      if (d.pcxpos !== undefined) { PCX.via = posPick(t, 'pcxpos'); const w = document.querySelector('[data-fin1w="pcxacct"]'); if (w) w.hidden = PCX.via !== 'xfer'; return }
      if (d.pcxacct !== undefined) { PCX.acct = fin1Pick(t, 'pcxacct'); return }
      if (d.pcxct !== undefined) { PCX.ctype = fin1Pick(t, 'pcxct'); return }
      if (d.pcxpe !== undefined) { PCX.payee = fin1Pick(t, 'pcxpe'); return } }
    if (d.pcxmv) { pmvOpen(d.pcxmv); return }
    if (PMV && t.closest('#pmvSheet')) {
      if (t.id === 'pmvClose') { $('pmvSheet').hidden = true; PMV = null; return }
      if (t.id === 'pmvSave') { await pmvSave(t); return }
      if (d.pmvpick) { PMV.to = { id: d.pmvpick, name: d.pmvn || '' }; $('pmvFound').innerHTML = ''; $('pmvQ').value = PMV.to.name; return } }
    if (d.pcxundo) { const y = await uxAsk({ title: 'برگرداندن انتقال بستانکاری', msg: 'هر دو ردیف انتقال باطل می‌شوند و بستانکاری به این پرونده برمی‌گردد.', fields: [{ k: 'why', l: 'دلیل', req: 1, full: 1 }], ok: 'برگردانده شود', danger: true }); if (!y) return;
      t.disabled = true; try { await api('creditMove', { op: 'undo', grp: d.pcxundo, reason: y.why, by: rcmWho(), sendId: uuid() }); toast('انتقال برگردانده شد.'); pcxAfter(PF && PF.id) } catch (err) { alertMsg(err.message) } finally { t.disabled = false } return }
    if (d.jsy || d.jsn) { const jid = d.jsy || d.jsn, m = document.querySelector(`[data-jsmsg="${jid}"]`); t.disabled = true;
      try { const r = await api('rcmJoint', { op: 'resplit', jid, move: Number(d.jsm), yes: d.jsy ? 1 : 0, by: rcmWho(), sendId: uuid() }); toast(d.jsy ? 'پرداخت مشترک دوباره تقسیم شد' + (r.moved ? ': ' + fa(Math.abs(r.moved)) + ' تومان جابه‌جا شد.' : '.') : 'تقسیم پرداخت مشترک همان ماند.'); pcxAfter((PF && PF.id) || (PC && PC.id)) }
      catch (err) { if (m) { m.className = 'msg err'; m.textContent = err.message } t.disabled = false } return } });
  document.addEventListener('input', e => { const t = e.target; if (t && t.id === 'pmvQ' && PMV) { clearTimeout(PMV_T); PMV_T = setTimeout(() => pmvFind(t.value), 250) } });
});
