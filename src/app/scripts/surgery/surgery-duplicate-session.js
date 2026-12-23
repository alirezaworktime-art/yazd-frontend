/* ---------- td1 (owner, 2026-12-14): a surgery session recorded twice by mistake.
   (1) surgery day: the server refuses a second session like the last one on the same day (same implant teeth) until it is confirmed here;
   (2) patient file, manager: «حذف جلسه‌ی تکراری» removes the last session with a reason — fixtures back to the store, follow-ups and the surgery
       amount as before that session; payments are not touched. ---------- */
const TD1_DUPRE = /احتمالاً دوباره ثبت می‌شود/;
/* also asked by the device queue for a session saved offline (surgery-offline-session-queue.js) */
function askDuplicateSession(m) { return uxConfirm((m || '') + ' اگر واقعاً جلسه‌ی تازه‌ای است ثبت کنید؛ اگر همان جلسه است «انصراف» را بزنید.', 'جلسه‌ی تازه است، ثبت شود', false, 'جلسه‌ی تکراری؟') }
{ const _a = api; api = async function (action, payload, opt) {
  if (action !== 'surgSave' || !payload || payload.dupOk) return _a.apply(this, arguments);
  try { return await _a.apply(this, arguments) } catch (e) {
    if (!TD1_DUPRE.test((e && e.message) || '')) throw e;
    const ok = await askDuplicateSession(e.message);
    if (!ok) throw new Error('ثبت نشد: همین جلسه امروز ثبت شده بود.');
    return _a.call(this, action, Object.assign({}, payload, { dupOk: 1, sendId: uuid() }), opt) } } }
/* manager: the button in the patient file (beside «اصلاح جلسه‌ی جراحی») */
{ const _r = renderFile; renderFile = function () { const out = _r.apply(this, arguments); try { if (ROLE === 'manager' && PF && PF.j) { const sg = PF.j.surg || {}, S = sg.sessions || [], a = $('pfActs');
  if (S.length >= 2 && !sg.arc && a && !a.querySelector('[data-td1drop]')) { const f = a.querySelector('[data-m43bfix]') || a.querySelector('#pfClose'), h = `<button class="btn sm ghost danger" type="button" data-td1drop="${esc(PF.id)}" data-n="${S.length}">حذف جلسه‌ی تکراری</button>`;
    if (f) f.insertAdjacentHTML(f.id === 'pfClose' ? 'beforebegin' : 'afterend', h); else a.insertAdjacentHTML('beforeend', h) } } } catch (e) { console.error('td1 drop btn', e) } return out } }
__onReady(()=>{document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('[data-td1drop]'); if (!t || t.disabled) return; e.preventDefault();
  const id = t.dataset.td1drop, n = Number(t.dataset.n) || 0, S = ((PF && PF.j && PF.j.surg) || {}).sessions || [], L = S[n - 1] || {}, P = S[n - 2] || {};
  const day = x => { try { return x.jalali || jt(x.at) } catch (er) { return '' } };
  const why = await uxPrompt(`دلیل حذف جلسه‌ی ${fa(n)} (آخرین جلسه، ${day(L)}؛ جلسه‌ی قبل: ${day(P)}):`, '', 'text', 'ادامه', 'حذف جلسه‌ی تکراری'); if (why === null) return;
  if (!String(why).trim()) { alertMsg('دلیل حذف را بنویسید.'); return }
  if (!(await uxConfirm(`جلسه‌ی ${fa(n)} جراحی حذف شود؟ فیکسچرها و مواد آن به انبار برمی‌گردد و پیگیری‌ها و مبلغ جراحی مثل قبل از این جلسه می‌شود. پرداخت‌ها دست نمی‌خورد.`, 'حذف جلسه', true))) return;
  t.disabled = true; try { const r = await api('surgDrop', { id, n, why: String(why).trim(), by: (typeof USERNAME !== 'undefined' && USERNAME) || 'مدیر', sendId: uuid() }); toast('جلسه‌ی ' + fa(n) + ' جراحی حذف شد.'); try { await openFile(id) } catch (er) { } if (r.warn) uxAsk({title:'حسابداری تغییر نکرد',msg:r.warn,ok:'متوجه شدم',cancel:'بستن'}) }
  catch (er) { alertMsg('حذف نشد: ' + er.message) } finally { t.disabled = false } });});
try { if (typeof ACT_L === 'object') Object.assign(ACT_L, { surgDrop: 'حذف جلسه‌ی تکراری جراحی (مدیر)' }) } catch (e) { }
/* (3) item 8: a doctor picked in a card's «پزشک انجام‌دهنده» but with no tooth / area of theirs marked: that work is booked to the surgeon in
   accounting — said in the review before recording it (implants, All on X, overdenture and subperiosteal always stay with the surgeon) */
function _baseSurgeryAssistantMissing(ses) { try { if (!ses) return ''; const S = ses.s || {}, by = ses.by || '';
  const used = new Set(), skip = n => !n || n === by || n === 'پزشک کلینیک'; Object.values(ses.st || {}).forEach(m => Object.values(m || {}).forEach(v => used.add(v)));
  const A = new Set(); if (ses.asst && !skip(ses.asst) && !used.has(ses.asst)) A.add(ses.asst);
  /* td4: each card on its own — the doctor picked in a card with units must have some of that card's units marked */
  Object.entries(ses.sa || {}).forEach(([id, v]) => { const x = S[id]; if (skip(v) || !x || SOLO.includes(id) || !p5Units(x).length) return; if (!Object.values((ses.st || {})[id] || {}).includes(v)) A.add(v) });
  return [...A].join('، ') } catch (e) { return '' } }
/* surgeryAssistantMissingWork layer 1 (was app/scripts/surgery/surgery-day-gbr-totals.js) */
function surgeryAssistantMissingWork(ses) { let a = _baseSurgeryAssistantMissing.apply(this, arguments); try { const g = ses && ses.s && td2Gt(ses.s.gbr); if (g) { const f = normalizeGbrTotals(g, ses.by || ''), used = new Set(Object.keys(f.by).concat(Object.keys(f.sby)));
  const pen = new Set(); Object.values(ses.st || {}).forEach(m => Object.values(m || {}).forEach(n => pen.add(n)));
  const L = a ? String(a).split('، ') : [], v = (ses.sa || {}).gbr || ses.asst || ''; if (v && v !== ses.by && v !== 'پزشک کلینیک' && !used.has(v) && !pen.has(v) && !L.includes(v)) L.push(v); a = L.filter(n => n && !used.has(n)).join('، ') } } catch (e) { } return a }
function surgeryAssistantWarningHtml(ses) { const a = surgeryAssistantMissingWork(ses); return a ? `<p class="msg warn td1aw">⚠ برای «${esc(a)}» هیچ دندان یا ناحیه‌ای علامت نخورده است؛ کارهای بی‌علامت در حسابداری به نام جراح جلسه «${esc(ses.by || '')}» ثبت می‌شود. اگر او کاری انجام داده، «برگشت» را بزنید، در همان کارت او را در «پزشک انجام‌دهنده» انتخاب کنید و دندان‌ها/ناحیه‌هایش را روی نمودار بزنید.</p>` : '' } /* shown in «مرور جلسه» before «ثبت» — no extra click */
/* (4) item 8, the surgery days recorded before: the manager rebuilds their automatic invoices once (settings) — a dry count first */
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#tabSet'); if (!t || ROLE !== 'manager') return; setTimeout(() => { try { const i = $('td1mkt') || $('m57sms') || $('set_phone'); if (!i || $('td1Rs')) return; const l = i.closest('label') || i;
  l.insertAdjacentHTML('afterend', '<div class="f full td1rs"><span>سهم پزشکان جراحی‌های ثبت‌شده‌ی قبلی</span><button type="button" class="btn sm ghost" id="td1Rs">بازسازی سهم هر پزشک در فاکتورهای خودکار</button><small class="note">هر کار به نام پزشکی که در کارت آن درمان («پزشک انجام‌دهنده») برایش علامت خورده؛ اول فقط شمارش نشان داده می‌شود.</small></div>') } catch (x) { } }, 120) });
document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('#td1Rs'); if (!t || t.disabled) return; e.preventDefault(); t.disabled = true;
  try { const d = await api('td1Reshare', { op: 'dry' }, { timeout: 120000 });
    if (!d.change) { toast(`همه‌ی ${fa(d.days)} روز جراحی درست است؛ تغییری لازم نیست.` + (d.human ? ` ${fa(d.human)} روز فاکتور دستی دارد و باید حسابدار خودش بررسی کند.` : '')); return }
    if (!(await uxConfirm(`${fa(d.change)} روز جراحی (از ${fa(d.days)} روز) سهم پزشک دیگری می‌گیرد و فاکتور خودکارش دوباره ساخته می‌شود.` + (d.human ? ` ${fa(d.human)} روز فاکتور دستی دارد و دست نمی‌خورد (حسابدار بررسی کند).` : '') + ' انجام شود؟', 'بازسازی', false, 'سهم پزشکان'))) return;
    const r = await api('td1Reshare', { op: 'run', by: (typeof USERNAME !== 'undefined' && USERNAME) || 'مدیر' }, { timeout: 300000 });
    toast(`${fa(r.done)} روز بازسازی شد.` + (r.failed ? ` ${fa(r.failed)} روز انجام نشد.` : '') + (r.human ? ` ${fa(r.human)} روز فاکتور دستی دارد (حسابدار بررسی کند).` : ''), !!r.failed) }
  catch (er) { alertMsg('انجام نشد: ' + er.message) } finally { t.disabled = false } });});
