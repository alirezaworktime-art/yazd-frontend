/* ---- joint settlement with another file ---- */
let jointPayment = null;
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#rcmJoin'); if (!t || !patientBalanceState.j) return; e.preventDefault(); openJointPaymentSheet(patientBalanceState.j) });});
function openJointPaymentSheet(j) { jointPayment = { a: { id: j.id, name: ((j.data || {}).h || {}).name || '' }, b: null, files: null, rows: [], pros: [0, 0], via: '', acct: '', payee: '', bank: getRememberedBank(), jid: uuid().replace(/-/g, '').slice(0, 20) };
  const s = createSheet('rcmJSheet', `<h3>پرداخت مشترک دو پرونده</h3><p class="note">پرونده‌ی اول: <b>${esc(jointPayment.a.name)}</b>. پرونده‌ی دوم را پیدا و انتخاب کنید.</p>
    <div class="fields"><label class="f full">جستجوی پرونده‌ی دوم<input id="rjQ" placeholder="${esc(getPatientSearchHint())}" autocomplete="off"></label></div><div class="list rjfound" id="rjFound"></div>
    <div id="rjBody"></div><div class="msg" id="rjMsg"></div>
    <div class="btns"><button class="btn" type="button" id="rjSave" hidden>ثبت دریافت‌ها در هر دو پرونده</button><button class="btn ghost" type="button" id="rjClose">بستن</button></div>`);
  s.hidden = false; try { ensurePos() } catch (e) { } setTimeout(() => { try { $('rjQ').focus() } catch (e) { } }, 60) }
let jointPaymentSearchTimer = 0;
__onReady(()=>{document.addEventListener('input', e => { const t = e.target; if (!t || !jointPayment) return;
  if (t.id === 'rjQ') { clearTimeout(jointPaymentSearchTimer); jointPaymentSearchTimer = setTimeout(() => findJointPaymentFile(t.value), 250); return }
  const d = t.dataset || {};
  if (d.rjam !== undefined) { const r = jointPayment.rows[+d.rjam]; if (r) { r.amount = parseAmountText(t.value); splitJointPaymentShares(); updateJointPaymentShares() } return }
  if (d.rjdue !== undefined) { const r = jointPayment.rows[+d.rjdue]; if (r) r.due = t.value; return }
  if (d.rjpros !== undefined) { jointPayment.pros[+d.rjpros] = parseAmountText(t.value); updateJointPaymentShares(); return }
  if (d.rjno !== undefined) { const r = jointPayment.rows[+d.rjno]; if (r) r.no = t.value; return }
  if (t.id === 'rjPeO') jointPayment.peo = t.value });
document.addEventListener('change', e => { const t = e.target; if (!t || !jointPayment) return; const d = t.dataset || {};
  if (d.rjct !== undefined) { const r = jointPayment.rows[+d.rjct]; if (r) r.ctype = t.value; return }
  if (d.rjbk !== undefined) { const r = jointPayment.rows[+d.rjbk]; if (r) { r.bank = t.value; jointPayment.bank = t.value; try { chequePrintSettings.set('bank', t.value) } catch (x) { } } return } });});
/* the patients found for the second file (joint payment and credit transfer): one who cannot be chosen is shown with the reason, not as a button */
function buildSecondFileListHtml(L, q, pick, pickName) {
  if (!L.length) { const hint = getWholeNumberHint(q); return `<div class="empty">${hint || !/^[\d\s]+$/.test(toEnglishDigits(q)) ? 'بیماری با این مشخصات نیست.' + hint : 'این شماره برای هیچ بیماری ثبت نشده است؛ با نام بیمار جست‌وجو کنید.'}</div>` }
  return L.map(x => { const meta = [x.file ? 'پرونده ' + x.file : 'بدون شماره پرونده', x.phone, x.note].filter(Boolean).map(t => `<span>${esc(toPersianDigits(t))}</span>`).join(' · '), tx = `<span class="nm">${esc(x.name || '—')}</span><span class="meta">${meta}${x.no ? `<b class="rjwhy">${esc(x.no)}</b>` : ''}</span>`;
    return x.no ? `<div class="item rjpick rjoff">${tx}</div>` : `<button type="button" class="item rjpick" data-${pick}="${esc(x.id)}" data-${pickName}="${esc(x.name)}">${tx}</button>` }).join('') }
/* no second file any more: its balances and the payment form go; the typed payment rows stay for the next file */
function dropJointPaymentSecondFile() { jointPayment.b = null; jointPayment.pros[1] = 0; jointPayment.files = null; $('rjBody').innerHTML = ''; $('rjSave').hidden = true; $('rjMsg').className = 'msg'; $('rjMsg').textContent = '' }
async function findJointPaymentFile(q) { const box = $('rjFound'); if (!box || !jointPayment) return; q = String(q || '').trim(); if (jointPayment.b && jointPayment.b.name.trim() !== q) dropJointPaymentSecondFile(); if (q.length < 2) { box.innerHTML = ''; return }
  const late = () => !jointPayment || String(($('rjQ') || {}).value || '').trim() !== q; /* the answer of an older text */
  let L = []; try { L = (await api('rcmJoint', { op: 'find', q, ids: [jointPayment.a.id, jointPayment.a.id] })).items || [] } catch (e) { if (!late()) box.innerHTML = `<div class="empty">${esc(e.message)}</div>`; return }
  if (late()) return;
  box.innerHTML = buildSecondFileListHtml(L, q, 'rjpick', 'rjn') }
__onReady(()=>{document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('button'); if (!t || !jointPayment) return; const d = t.dataset;
  if (t.id === 'rjClose') { $('rcmJSheet').hidden = true; jointPayment = null; return }
  if (d.rjpick) { dropJointPaymentSecondFile(); jointPayment.b = { id: d.rjpick, name: d.rjn || '' }; $('rjFound').innerHTML = ''; $('rjQ').value = jointPayment.b.name; await loadJointPaymentBalances(); return }
  if (d.rjpos !== undefined) { jointPayment.via = pickCardReader(t, 'rjpos'); const w = document.querySelector('[data-fin1w="rjacct"]'); if (w) w.hidden = jointPayment.via !== 'xfer'; return }
  if (d.rjacct !== undefined) { jointPayment.acct = pickChoiceChip(t, 'rjacct'); return }
  if (d.rjpe !== undefined) { jointPayment.payee = pickChoiceChip(t, 'rjpe'); const w = $('rjPeW'); if (w) w.hidden = jointPayment.payee !== '*'; return }
  if (t.id === 'rjProsOn') { jointPayment.prosOpen = !jointPayment.prosOpen; if (!jointPayment.prosOpen) jointPayment.pros = [0, 0]; renderJointPaymentSheet(); return }
  if (d.rjadd !== undefined) { const last = jointPayment.rows.filter(r => r.kind === 'chq').pop(), iso = last && parseJalaliDate(last.due || ''); jointPayment.rows.push({ kind: 'chq', amount: 0, sa: 0, due: iso ? formatJalaliDay(addJalaliMonths(iso, 1)) : '', no: '', bank: (last && last.bank) || jointPayment.bank || BANK_NAMES[0], ctype: DEFAULT_CHEQUE_TYPE }); renderJointPaymentSheet(); return }
  if (d.rjx !== undefined) { jointPayment.rows.splice(+d.rjx, 1); splitJointPaymentShares(); renderJointPaymentSheet(); return }
  if (t.id === 'rjSave') { await saveJointPayment(t); return } });});
async function loadJointPaymentBalances() { const m = $('rjMsg'), second = jointPayment.b, late = () => !jointPayment || jointPayment.b !== second; /* another file was chosen or typed meanwhile */ try { const r = await api('rcmJoint', { op: 'bal', ids: [jointPayment.a.id, second.id] }); if (late()) return; jointPayment.files = r.files; if (r.files.some(f => f.split && f.split.due && f.split.pRest > 0)) jointPayment.prosOpen = true; if (!jointPayment.rows.length) jointPayment.rows.push({ kind: 'cash', amount: 0, sa: 0 }); renderJointPaymentSheet(); m.className = 'msg'; m.textContent = '' } catch (err) { if (late()) return; m.className = 'msg err'; m.textContent = err.message } }
/* owner 2026-12-20: the shares are not typed: every amount first fills what the first file still owes of its SURGERY part (sOwe), the rest goes to the
   second file (beyond its surgery part it is its credit); the prosthesis part is not in the split. The server computes the same split and refuses another one. */
function splitJointPaymentShares() { if (!jointPayment || !jointPayment.files) return; let left = Math.max(0, Number((jointPayment.files[0] || {}).sOwe) || 0); jointPayment.rows.forEach(r => { r.sa = Math.min(r.amount, left); left = Math.max(0, left - r.sa) }) }
/* the figures of the surgery part of each file, and their sums (owner, 2026-12-27) */
function buildJointPaymentSummaryHtml() { const F = [0, 1].map(i => { const f = (jointPayment.files || [])[i] || {}, x = f.split || {}; return { nm: f.name || (i ? jointPayment.b : jointPayment.a).name, file: f.file, S: Number(x.S) || 0, got: Number(x.sGot) || 0, left: Math.max(0, Number(x.sRest) || 0), cr: (Number(f.credit) || 0) + (Number(f.creditW) || 0) } }), sum = k => F[0][k] + F[1][k];
  const row = f => `<tr><td>${esc(f.nm)}${f.file ? ` <small>پ ${esc(toPersianDigits(f.file))}</small>` : ''}</td><td class="tnum">${formatNumber(f.S)}</td><td class="tnum">${formatNumber(f.got)}</td><td class="tnum ${f.cr > 0 ? 'c' : f.left > 0 ? 'd' : ''}">${f.cr > 0 ? 'بستانکار ' + formatNumber(f.cr) : formatNumber(f.left)}</td></tr>`;
  return `<div class="tblw"><table class="rcmjt"><thead><tr><th>پارت جراحی</th><th>هزینه</th><th>دریافتی</th><th>مانده</th></tr></thead><tbody>${F.map(row).join('')}<tr class="rcmjsum"><td>جمع دو پرونده</td><td class="tnum">${formatNumber(sum('S'))}</td><td class="tnum">${formatNumber(sum('got'))}</td><td class="tnum">${formatNumber(sum('left'))}</td></tr></tbody></table></div>` }
/* «علی‌الحساب پارت پروتز» of either file: its price and, when it is paid today too, its own amount (never in the split of the surgery money) */
function buildJointProsthesisHtml() { const F = jointPayment.files || []; if (!F.some(f => f.split && f.split.P > 0)) return '';
  return `<div class="btns"><button type="button" class="btn sm ghost" id="rjProsOn" aria-expanded="${!!jointPayment.prosOpen}">علی‌الحساب پارت پروتز</button></div>` + (jointPayment.prosOpen ? `<div class="rjpros" id="rjPros">${F.map((f, i) => { const x = f.split || {}; return !(x.P > 0) ? '' : `<div class="srcbox"><b>${esc(f.name || '')}</b>${buildAmountLineHtml('هزینه‌ی پارت پروتز', x.P)}${x.pGot ? buildAmountLineHtml('دریافتی قبلی', -x.pGot) : ''}${buildAmountLineHtml('مانده‌ی پارت پروتز', x.pRest, 'sum')}<label class="f">امروز برای پروتز (تومان)<input class="price" inputmode="numeric" data-rjpros="${i}" value="${jointPayment.pros[i] ? fmtInput(String(jointPayment.pros[i])) : ''}"></label></div>` }).join('')}<p class="note">جدا از پارت جراحی و با همان کارتخوان / روش نقد بالا ثبت می‌شود.</p></div>` : '') }
function buildJointPaymentRowHtml(r, i) { const F = jointPayment.files || [], nA = (F[0] || {}).name || jointPayment.a.name, nB = (F[1] || {}).name || jointPayment.b.name, sb = Math.max(0, r.amount - r.sa);
  const share = `<div class="rjsh"><span class="rjshb">سهم ${esc(nA)}: <b data-rjsa="${i}">${formatNumber(r.sa)}</b></span><span class="rjshb">سهم ${esc(nB)}: <b data-rjsb="${i}">${formatNumber(sb)}</b></span></div>`;
  if (r.kind === 'cash') return `<div class="rjrow" data-rji="${i}"><div class="fields"><label class="f">نقد دریافتی امروز (تومان)<input class="price" inputmode="numeric" data-rjam="${i}" value="${r.amount ? fmtInput(String(r.amount)) : ''}"></label></div>
      <div class="f"><span>مبلغ نقد با کدام کارتخوان دریافت شد؟</span><div id="rjPos">${buildCardReaderChipsHtml('rjpos', jointPayment.via, { cash: 1 })}</div></div>${buildTransferAccountHtml('rjacct', jointPayment.via === 'xfer', jointPayment.acct)}${share}</div>`;
  return `<div class="rjrow rjchq" data-rji="${i}"><div class="rjh"><b>چک ${formatNumber(jointPayment.rows.slice(0, i + 1).filter(x => x.kind === 'chq').length)}</b><button type="button" class="btn sm ghost" data-rjx="${i}" aria-label="حذف این چک">✕</button></div><div class="fields">
    <label class="f">مبلغ چک (تومان)<input class="price" inputmode="numeric" data-rjam="${i}" value="${r.amount ? fmtInput(String(r.amount)) : ''}"></label>
    <label class="f">سررسید<input inputmode="numeric" data-rjdue="${i}" placeholder="۱۴۰۵/۰۹/۰۱" value="${esc(r.due || '')}"></label>
    <label class="f">شماره چک *<input inputmode="numeric" data-rjno="${i}" value="${esc(r.no || '')}"></label>
    <label class="f">بانک چک *${buildBankSelectHtml(`data-rjbk="${i}"`, r.bank)}</label>
    <label class="f">نوع چک *<select data-rjct="${i}">${chequeTypeOptionsHtml(r.ctype)}</select></label></div>${share}</div>` }
function renderJointPaymentSheet() { const b = $('rjBody'); if (!b || !jointPayment || !jointPayment.files) return; splitJointPaymentShares(); const hasC = jointPayment.rows.some(r => r.kind === 'chq');
  b.innerHTML = buildJointPaymentSummaryHtml() + `<p class="note">پرداخت اول مانده‌ی پارت جراحی «${esc((jointPayment.files[0] || {}).name || jointPayment.a.name)}» (${formatNumber(Math.max(0, Number((jointPayment.files[0] || {}).sOwe) || 0))} تومان) را پر می‌کند و بقیه خودکار به پارت جراحی «${esc((jointPayment.files[1] || {}).name || (jointPayment.b || {}).name || '')}» می‌رود؛ اضافه بر آن در پرونده‌ی دوم می‌ماند.</p>`
    + jointPayment.rows.map(buildJointPaymentRowHtml).join('') + `<div class="btns"><button type="button" class="btn sm ghost" data-rjadd="1">+ افزودن چک</button></div>`
    + (hasC ? `<div class="f fin1w"><span>در وجه *</span>${buildChoiceChipsHtml('rjpe', CHEQUE_PAYEES, jointPayment.payee)}</div><label class="f" id="rjPeW"${jointPayment.payee === '*' ? '' : ' hidden'}>نام گیرنده‌ی چک *<input id="rjPeO" maxlength="60" value="${esc(jointPayment.peo || '')}"></label>` : '') + buildJointProsthesisHtml() + '<p class="note" id="rjTot"></p>';
  $('rjSave').hidden = false; updateJointPaymentShares(); ensurePos().then(() => { const p = $('rjPos'); if (p && jointPayment) p.innerHTML = buildCardReaderChipsHtml('rjpos', jointPayment.via, { cash: 1 }) }).catch(() => { }) }
function updateJointPaymentShares() { if (!jointPayment) return; jointPayment.rows.forEach((r, i) => { const a = document.querySelector(`[data-rjsa="${i}"]`), b = document.querySelector(`[data-rjsb="${i}"]`); if (a) a.textContent = formatNumber(r.sa); if (b) b.textContent = formatNumber(Math.max(0, r.amount - r.sa)) });
  const t = $('rjTot'); if (!t) return; const tot = jointPayment.rows.reduce((s, r) => s + r.amount, 0), sa = jointPayment.rows.reduce((s, r) => s + r.sa, 0); t.textContent = `جمع امروز ${formatNumber(tot)} تومان · سهم «${(jointPayment.files[0] || {}).name || ''}» ${formatNumber(sa)} · سهم «${(jointPayment.files[1] || {}).name || ''}» ${formatNumber(tot - sa)}` + jointPayment.pros.map((v, i) => v ? ` · پروتز «${(jointPayment.files[i] || {}).name || ''}» ${formatNumber(v)}` : '').join('') }
async function saveJointPayment(btn) { const m = $('rjMsg'), bad = x => { m.className = 'msg err'; m.textContent = x; try { m.scrollIntoView({ block: 'center' }) } catch (z) { } };
  if (!jointPayment || !jointPayment.b || !jointPayment.files) return bad('پرونده‌ی دوم را انتخاب کنید.');
  const rows = [], pe = jointPayment.payee === '*' ? String(jointPayment.peo || '').trim() : jointPayment.payee;
  for (let i = 0; i < jointPayment.rows.length; i++) { const r = jointPayment.rows[i], n = formatNumber(i + 1); if (!r.amount) { if (r.kind === 'cash') continue; return bad('مبلغ چک ردیف ' + n + ' را بنویسید.') }
    if (r.kind === 'cash') { if (!jointPayment.via) return bad('مشخص کنید نقد با کدام کارتخوان، اسکناس یا کارت‌به‌کارت دریافت شد.'); if (jointPayment.via === 'xfer' && !jointPayment.acct) return bad('حساب مقصد کارت‌به‌کارت را انتخاب کنید.');
      rows.push({ kind: getPaymentKindOfReader(jointPayment.via), pos: getCardReaderId(jointPayment.via), acct: jointPayment.via === 'xfer' ? jointPayment.acct : '', amount: r.amount, sh: [r.sa, r.amount - r.sa] }); continue }
    const due = parseJalaliDate(r.due || ''); if (!due) return bad('سررسید چک ردیف ' + n + ' را درست بنویسید (مثلاً ۱۴۰۵/۰۹/۰۱).'); if (!String(r.no || '').trim()) return bad('شماره‌ی چک ردیف ' + n + ' را بنویسید.'); if (!r.bank) return bad('بانک چک ردیف ' + n + ' را انتخاب کنید یا نامش را بنویسید.'); if (!pe) return bad('«در وجه» چک‌ها را انتخاب کنید.');
    rows.push({ kind: 'chq', amount: r.amount, due, no: toEnglishDigits(String(r.no)).trim(), bank: r.bank, ctype: r.ctype, payee: pe, sh: [r.sa, r.amount - r.sa] }) }
  const pros = jointPayment.pros.map((amount, f) => ({ f, amount })).filter(x => x.amount > 0); for (const x of pros) { const f = jointPayment.files[x.f], r = Math.max(0, f.split.pRest); if (x.amount > r) return bad(`مبلغ پروتز «${f.name}» بیشتر از مانده‌ی پارت پروتز (${formatNumber(r)} تومان) است.`) }
  if (pros.length) { if (!jointPayment.via) return bad('مشخص کنید نقد با کدام کارتخوان، اسکناس یا کارت‌به‌کارت دریافت شد.'); if (jointPayment.via === 'xfer' && !jointPayment.acct) return bad('حساب مقصد کارت‌به‌کارت را انتخاب کنید.'); pros.forEach(x => Object.assign(x, { kind: getPaymentKindOfReader(jointPayment.via), pos: getCardReaderId(jointPayment.via), acct: jointPayment.via === 'xfer' ? jointPayment.acct : '' })) }
  if (!rows.length && !pros.length) return bad('هیچ مبلغی برای ثبت نیست.');
  btn.disabled = true; m.className = 'msg'; m.textContent = 'در حال ثبت…';
  try { const r = await api('rcmJoint', { op: 'pay', ids: [jointPayment.a.id, jointPayment.b.id], jid: jointPayment.jid, rows, pros, by: getCurrentUserLabel(), sendId: uuid() }); jointPayment.files = r.files || jointPayment.files;
    const tx = `${formatNumber(r.n || 0)} ${rows.length ? 'سهم' : 'مبلغ'} در دو پرونده ثبت شد.` + (r.dup ? ` ${formatNumber(r.dup)} سهم قبلاً ثبت شده بود و تکرار نشد.` : ''); toast(tx); const ida = jointPayment.a.id; $('rcmJSheet').hidden = true; jointPayment = null; try { delete fetchedPlansById[ida] } catch (x) { } pollQueue(true); if (paymentSheet && paymentSheet.id === ida) reopenPaymentSheet(ida) }
  catch (err) { bad(err.message); btn.disabled = false } }
