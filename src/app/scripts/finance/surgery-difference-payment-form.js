/* (C) */
let M50 = null;
function renderSettlementChequeRow(c, i) { return `<div class="m50cq" data-m50i="${i}"><label class="f">مبلغ چک ${fa(i + 1)} (تومان)<input class="price" inputmode="numeric" data-m50ca="${i}" value="${c.amount ? fmtInput(String(c.amount)) : ''}"></label><label class="f">سررسید<input inputmode="numeric" data-m50cd="${i}" placeholder="۱۴۰۵/۰۹/۰۱" value="${esc(c.due || '')}"></label><label class="f">شماره چک *<input inputmode="numeric" data-m50cn="${i}" value="${esc(c.no || '')}"></label><label class="f">نوع چک *<select data-m50ck="${i}"><option value=""${(c.ct || M50.ctype) ? '' : ' selected'}>انتخاب</option><option value="sayad"${(c.ct || M50.ctype) === 'sayad' ? ' selected' : ''}>صیادی</option><option value="digi"${(c.ct || M50.ctype) === 'digi' ? ' selected' : ''}>دیجیتال</option></select></label><button type="button" class="btn sm ghost danger" data-m50cx="${i}" aria-label="حذف چک ${fa(i + 1)}">×</button></div>` }
function drawSettlementCheques() { const w = $('m50Chq'); if (!w || !M50) return; w.innerHTML = M50.chq.map(renderSettlementChequeRow).join(''); const x = $('m50ChqX'); if (x) x.hidden = !M50.chq.length; m50Sum() }
function m50Sum() { const s = $('m50Sum'); if (!s || !M50) return; const a = num(($('m50Cash') || {}).value), b = M50.chq.reduce((t, c) => t + (Number(c.amount) || 0), 0), tot = a + b, rest = M50.d - tot;
  s.className = tot > M50.d ? 'msg err' : 'note'; s.textContent = `نقد ${fa(a)} + چک ${fa(b)} = ${fa(tot)} تومان از ${fa(M50.d)} تومان اختلاف` + (tot > M50.d ? ' — از اختلاف بیشتر است.' : rest > 0 ? ` · ${fa(rest)} تومان به مانده‌ی پرونده اضافه می‌شود.` : ' · کامل.');
  const b2 = $('sdSettle'); if (b2) b2.textContent = tot > 0 ? 'ثبت تسویه و دریافت' : 'ثبت تسویه بدون دریافت (به مانده اضافه شود)' }
function mountSettlementPaymentForm() { const f = $('stForm'); if (!f || !ST || !(ST.d > 0)) return; try { ensurePos() } catch (e) { } M50 = { d: ST.d, via: '', acct: '', ctype: '', payee: '', bank: (typeof CPS !== 'undefined' && CPS.get('bank', '')) || '', chq: [] };
  f.outerHTML = `<div class="payform" id="m50F"><b>دریافت اختلاف حساب: ${fa(M50.d)} تومان</b><p class="note">مثل «تعیین تکلیف مالی»: نقد و چک را با هم می‌شود ثبت کرد. هرچه امروز دریافت نشود به مانده‌ی پرونده اضافه می‌شود.</p>
    <div class="fields"><label class="f">نقد دریافتی امروز (تومان)<input id="m50Cash" class="price" inputmode="numeric" value="${fmtInput(String(M50.d))}"></label></div>
    <div class="f" style="margin-top:8px"><span>مبلغ نقد با کدام کارتخوان دریافت شد؟</span><div id="m50Pos">${posChips('m50pos', '', { cash: 1 })}</div></div>${fin1AcctHTML('m50acct', false, '')}
    <div class="grp" style="margin-top:10px"><span>چک‌ها</span></div><div id="m50Chq"></div><div class="btns"><button type="button" class="btn sm ghost" id="m50AddC">+ چک</button></div>
    <div id="m50ChqX" hidden><div class="fields"><label class="f">بانک *<select id="m50Bank">${BANKS.map(b => `<option${b === M50.bank ? ' selected' : ''}>${b}</option>`).join('')}</select></label></div>${fin1ChqHTML('m50', M50)}<label class="f" id="m50PeW" hidden>نام گیرنده‌ی چک *<input id="m50PeO" maxlength="60"></label></div>
    <p class="note" id="m50Sum"></p></div>`;
  if (!M50.bank) M50.bank = ($('m50Bank') || {}).value || ''; drawSettlementCheques(); try { showMoneyWordsHint($('m50Cash')) } catch (e) { }
  ensurePos().then(() => { if (M50 && $('m50Pos')) $('m50Pos').innerHTML = posChips('m50pos', M50.via, { cash: 1 }) }).catch(() => { }) }
/* (openDone: M50 reset + mountSettlementPaymentForm merged into surgery/surgery-day.js) */
__onReady(()=>{window.addEventListener('click', e => { const t = e.target.closest && e.target.closest('button'); if (!t || !M50 || !$('m50F')) return; const d = t.dataset;
  if (d.m50pos !== undefined) { M50.via = posPick(t, 'm50pos'); fin1Show('m50acct', M50.via === 'xfer'); return }
  if (d.m50acct !== undefined) { M50.acct = fin1Pick(t, 'm50acct'); return }
  if (d.m50ct !== undefined) { M50.ctype = fin1Pick(t, 'm50ct'); M50.chq.forEach(c => { c.ct = M50.ctype }); document.querySelectorAll('[data-m50ck]').forEach(x => { x.value = M50.ctype }); return } /* rcm1: the chips set every cheque; each cheque can still be changed in its row */
  if (d.m50pe !== undefined) { M50.payee = fin1Pick(t, 'm50pe'); const w = $('m50PeW'); if (w) w.hidden = M50.payee !== '*'; return }
  if (t.id === 'm50AddC') { e.preventDefault(); const cash = num(($('m50Cash') || {}).value), used = M50.chq.reduce((a, c) => a + (Number(c.amount) || 0), 0); let amt = Math.max(0, M50.d - cash - used);
    if (!amt && !M50.chq.length && cash >= M50.d) { amt = M50.d; const ci = $('m50Cash'); if (ci) { ci.value = '0'; try { showMoneyWordsHint(ci) } catch (x) { } } }
    const last = M50.chq[M50.chq.length - 1], iso = last && parseJ(last.due || ''); M50.chq.push({ amount: amt, due: iso ? jDay(jAddM(iso, 1)) : '', no: '' }); drawSettlementCheques(); return }
  if (d.m50cx !== undefined) { e.preventDefault(); M50.chq.splice(+d.m50cx, 1); drawSettlementCheques(); return } }, true);
document.addEventListener('input', e => { const t = e.target; if (!t || !M50 || !$('m50F')) return; const d = t.dataset || {};
  if (d.m50ca !== undefined) { const c = M50.chq[+d.m50ca]; if (c) c.amount = num(t.value); m50Sum(); return }
  if (d.m50cd !== undefined) { const c = M50.chq[+d.m50cd]; if (c) c.due = t.value; return }
  if (d.m50cn !== undefined) { const c = M50.chq[+d.m50cn]; if (c) c.no = t.value; return }
  if (t.id === 'm50Cash') m50Sum() });
document.addEventListener('change', e => { const t = e.target; if (!t || !M50) return; if (t.id === 'm50Bank') { M50.bank = t.value; try { CPS.set('bank', t.value) } catch (x) { } } const d = t.dataset || {}; if (d.m50cd !== undefined) { const c = M50.chq[+d.m50cd]; if (c) c.due = t.value } });
window.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('#sdSettle'); if (!t || !M50 || !$('m50F') || !SD) return; e.preventDefault(); e.stopImmediatePropagation();
  const m = $('sdMsg'), bad = x => { m.className = 'msg err'; m.textContent = x; try { m.scrollIntoView({ block: 'center' }) } catch (z) { } };
  const cash = num(($('m50Cash') || {}).value), pays = [], NT = 'تسویه‌ی اختلاف جراحی';
  if (cash > 0) { if (!M50.via) return bad('مشخص کنید مبلغ نقد با کدام کارتخوان، اسکناس یا کارت‌به‌کارت دریافت شد.'); if (M50.via === 'xfer' && !M50.acct) return bad('حساب مقصد کارت‌به‌کارت را انتخاب کنید.');
    pays.push({ kind: posKind(M50.via), amount: cash, pos: posId(M50.via), acct: M50.via === 'xfer' ? M50.acct : '', note: NT }) }
  if (M50.chq.length) { const pe = M50.payee === '*' ? (($('m50PeO') || {}).value || '').trim() : M50.payee; const nk = M50.chq.findIndex(c => !(c.ct || M50.ctype)); if (nk >= 0) return bad('نوع چک ' + fa(nk + 1) + ' (صیادی / دیجیتال) را انتخاب کنید.'); if (!pe) return bad('«در وجه» چک‌ها را انتخاب کنید.'); if (!M50.bank) return bad('بانک چک را انتخاب کنید.');
    for (let i = 0; i < M50.chq.length; i++) { const c = M50.chq[i], due = parseJ(c.due || ''); if (!(Number(c.amount) > 0)) return bad('مبلغ چک ' + fa(i + 1) + ' را بنویسید.'); if (!due) return bad('سررسید چک ' + fa(i + 1) + ' را درست بنویسید (مثلاً ۱۴۰۵/۰۹/۰۱).'); if (!String(c.no || '').trim()) return bad('شماره‌ی چک ' + fa(i + 1) + ' را بنویسید.');
      pays.push({ kind: 'chq', amount: Number(c.amount), due, no: toEn(String(c.no)).trim(), bank: M50.bank, ctype: c.ct || M50.ctype, payee: pe, note: NT }) } }
  if (pays.reduce((a, p) => a + p.amount, 0) > M50.d) return bad('جمع مبلغ‌ها از اختلاف بیشتر است.');
  t.disabled = true; try { await api('settleDone', { id: SD.rec.id, refund: null, note: ($('sd_note') || {}).value ? $('sd_note').value.trim() : '', pays, by: (($('rc_asst') || {}).value || ROLE_LBL[ROLE]) });
    $('sgDone').hidden = true; M50 = null; toast('تسویه ثبت شد' + (pays.length ? ' و پرداخت در پرونده نشست.' : '؛ مبلغ به مانده‌ی پرونده اضافه شد.')); if (PF && !$('pfSheet').hidden) refreshFile(); pollQ(true); if (!$('viewList').hidden) loadList() }
  catch (err) { bad(err.message) } finally { t.disabled = false } }, true);});
