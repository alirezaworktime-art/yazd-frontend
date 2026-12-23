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
