/* ---------- m33 (owner, 2026-11-16): (1) paper files: clearer «بیمار مشابه» question (who was found, file no., last digits of mobile, what matched);
   (2) manager archive: «حذف کامل پرونده» (30-day trash, «پرونده‌های حذف‌شده» with «بازگردانی»). ---------- */

let M33T = null, M33L = [];
/* fa1 I: one plain line of the permanent delete record — when, file number and initials, who, the money rows that went with it (received payments apart from cheques that never became money; a record built later from the trash does not know the kind of login) */
const m33LogLine = x => { const I = x.info || {}, t = new Date(Date.parse(x.at) + 3.5 * 36e5).toISOString(), m = [], rw = (lb, o) => { if (o && o.n) m.push(lb + ' ' + fa(o.n) + ' (' + fa(o.sum || 0) + ' تومان)') };
  rw('پرداخت', I.pays); const P = I.pays || {}; rw('چک وصول‌نشده', { n: P.wait, sum: P.waitSum }); rw('چک برگشتی', { n: P.bounce, sum: P.bounceSum }); rw('پرداخت بدون وضعیت', { n: P.other, sum: P.otherSum }); rw('بازپرداخت', I.refunds); if (I.refunds && I.refunds.open) m.push('بازپرداخت پرداخت‌نشده ' + fa(I.refunds.open) + ' (' + fa(I.refunds.openSum || 0) + ' تومان)'); rw('صورتحساب', I.inv); rw('سند حسابداری', I.docs);
  const w = []; if (I.closed) w.push(fa(I.closed) + ' ردیف در روز صندوق بسته‌شده'); if (I.locked) w.push(fa(I.locked) + ' ردیف در دوره‌ی بسته‌شده‌ی حسابداری');
  return `<div class="m33lg"><b>${esc(jDay(t.slice(0, 10)))} ساعت ${esc(faD(t.slice(11, 16)))}</b> · ${x.file ? 'پرونده ' + esc(faD(x.file)) : 'بدون شماره پرونده'}${x.ini ? ' (' + esc(x.ini) + ')' : ''} · حذف با ${esc(x.by || 'مدیر')}${x.user || I.late ? '' : ' (ورود مشترک)'} · ${m.length ? esc(m.join('، ')) : 'بدون ردیف مالی'}${w.length ? ' · <span class="m33lw">' + esc(w.join('، ')) + '</span>' : ''}</div>` };
const m33Day = s => { try { return jDay(String(s || '').slice(0, 10)) } catch (e) { return '' } };
function addDeleteFileButton() {
  if (ROLE === 'manager' && PF && PF.id && !(PF.sess)) { const A = $('pfActs'); if (A && !A.querySelector('[data-m33del]')) { const c = A.querySelector('#pfClose'); const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm ghost danger'; b.dataset.m33del = PF.id; b.textContent = 'حذف کامل پرونده'; A.insertBefore(b, c || null) } } }

async function deleteArchivePatientBase(id, btn) {
  if (btn) btn.disabled = true;
  try { const j = await api('m1Rep', { op: 'ptInfo', id }); const I = j.info || {};
    if (j.stop) { await uxAsk({ title: 'این پرونده فعلاً حذف نمی‌شود', ok: 'متوجه شدم', cancel: 'بستن', msg: faD(j.stop) }); return } /* money of another file hangs on it */
    const y = await uxAsk({ title: 'حذف کامل پرونده', danger: true, ok: 'حذف کامل', cancel: 'انصراف',
      msg: `پرونده‌ی «${j.name || ''}»${j.file ? ' (پرونده ' + faD(j.file) + ')' : ''} با همه‌ی اطلاعاتش از همه‌ی کارتابل‌ها برداشته می‌شود${(I.txt || []).length ? ' (' + I.txt.map(t => faD(t)).join('، ') + ')' : ''}${I.pays ? '؛ جمع پرداخت‌ها ' + fa(I.pays) + ' تومان از گزارش‌های مالی هم کم می‌شود' : ''}. ${j.warn ? faD(j.warn) + ' ' : ''}تا ${fa(30)} روز در «پرونده‌های حذف‌شده» می‌ماند و می‌شود برگرداند.` });
    if (!y) return;
    const r = await api('m1Rep', { op: 'ptDel', id, by: fxBy() });
    toast('پرونده‌ی «' + (r.name || '') + '» حذف شد. برای برگرداندن: بایگانی ← پرونده‌های حذف‌شده.');
    try { $('pfSheet').hidden = true; PF = null } catch (e) {}
    try { ARCHIVE = ARCHIVE.filter(d => d.id !== id); renderList() } catch (e) {}
    try { loadList() } catch (e) {} try { pollQ(true) } catch (e) {} m33Bar(true) }
  catch (e) { toast(e.message || 'حذف انجام نشد.', true) } finally { if (btn && btn.isConnected) btn.disabled = false } }
/* deleteArchivePatient layer 1 (was app/scripts/core/deleted-file-cleanup.js) */
async function deleteArchivePatient(id) { const r = await deleteArchivePatientBase.apply(this, arguments); try { if (!(ARCHIVE || []).some(d => d.id === id)) dropDeletedFileLocally(id) } catch (e) { } return r }
async function m33Bar(force) { if (ROLE !== 'manager') return; const bar = $('fxArcBar'); if (!bar) return;
  try { if (force || !M33T) { const j = await api('m1Rep', { op: 'ptTrash' }); M33T = j.items || []; M33L = j.log || [] } } catch (e) { return }
  let el = $('m33Bar'); if (!el) { el = document.createElement('div'); el.id = 'm33Bar'; el.className = 'm33bar'; bar.insertAdjacentElement('afterend', el) }
  /* fa1 I: after the 30 days the trash is empty but the permanent record must stay reachable */
  el.hidden = !M33T.length && !M33L.length; el.innerHTML = M33T.length ? `<button type="button" class="btn sm ghost" data-m33trash="1">پرونده‌های حذف‌شده (${fa(M33T.length)})</button>` : M33L.length ? '<button type="button" class="btn sm ghost" data-m33trash="1">سابقه‌ی حذف پرونده‌ها</button>' : '' }
function showDeletedPatientsSheet() { const L = M33T || [];
  const s = mkSheet('m33Sh', `<h3>پرونده‌های حذف‌شده</h3><p class="note">هر پرونده ${fa(30)} روز بعد از حذف برای همیشه پاک می‌شود.</p>
    <div class="m33list">${L.length ? L.map(x => `<div class="m33row"><div><b>${esc(x.name || 'بی‌نام')}</b>${x.file ? ' · پرونده ' + esc(faD(x.file)) : ''}<small>حذف ${esc(m33Day(x.at))} · ${esc(x.by || '')}${(x.info && x.info.txt || []).length ? ' · ' + esc(x.info.txt.map(t => faD(t)).join('، ')) : ''}</small></div><button type="button" class="btn sm" data-m33rest="${esc(x.id)}">بازگردانی</button></div>`).join('') : '<p class="empty">' + (M33L.length ? 'پرونده‌ای برای بازگردانی نیست.' : 'پرونده‌ی حذف‌شده‌ای نیست.') + '</p>'}</div>
    ${M33L.length ? `<div class="m33logh">سابقه‌ی حذف کامل (همیشه می‌ماند)</div><div class="m33log">${M33L.map(m33LogLine).join('')}</div>` : ''}
    <div class="msg" id="m33Msg"></div><div class="btns"><button type="button" class="btn ghost" data-m33x="1">بستن</button></div>`);
  s.hidden = false }
async function restoreDeletedPatient(tid, btn) { const x = (M33T || []).find(r => r.id === tid); if (!x) return;
  const y = await uxAsk({ title: 'بازگردانی پرونده', ok: 'بازگردانی', cancel: 'انصراف', msg: `پرونده‌ی «${x.name || ''}» با همه‌ی اطلاعاتش به بایگانی و کارتابل‌ها برمی‌گردد${x.info && x.info.stock ? ' و ' + fa(x.info.stock) + ' فیکسچر دوباره از انبار کم می‌شود' : ''}.` });
  if (!y) return; if (btn) btn.disabled = true; const m = $('m33Msg');
  try { const r = await api('m1Rep', { op: 'ptRest', tid, by: fxBy() }); { const RN = { labs: 'کار لابراتوار', fin_inv: 'صورتحساب', fin_doc: 'سند حسابداری', lab_inv: 'ردیف معین لابراتوار' }, rn = (r.renum || []).map(x => (RN[x.t] || x.t) + ' ' + faD(String(x.old)) + ' شد ' + faD(String(x.no)));
    toast('پرونده‌ی «' + (r.name || '') + '» برگردانده شد.' + (rn.length ? ' شماره‌ی قبلی این‌ها به کار دیگری رسیده بود و شماره‌ی تازه گرفتند: ' + rn.join('، ') : '')); } /* audit2 #13 */
    await m33Bar(true); showDeletedPatientsSheet(); try { loadList() } catch (e) {} try { pollQ(true) } catch (e) {} }
  catch (e) { if (m) { m.className = 'msg err'; m.textContent = e.message } } finally { if (btn && btn.isConnected) btn.disabled = false } }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target && e.target.closest && e.target.closest('[data-m33del],[data-m33trash],[data-m33rest],[data-m33x]'); if (!t) return; e.preventDefault(); e.stopPropagation(); const d = t.dataset;
  if (d.m33del) deleteArchivePatient(d.m33del, t); else if (d.m33trash) m33Bar(true).then(showDeletedPatientsSheet); else if (d.m33rest) restoreDeletedPatient(d.m33rest, t); else if (d.m33x) { const s = $('m33Sh'); if (s) s.hidden = true } }, true);});

/* ---------- cl15 #8 (owner, 2026-12-12): a file the manager deleted completely is dropped from this device too ----------
   The server refuses any write for a deleted file with gone: 1 (yazd-backend archive/190). This device then removes that file from the
   unsent outbox, the lists, the cached cartables (implantQ:<role>) and every saved draft that names it, so it can never come back. */
function dropDeletedFileLocally(id) { id = String(id || ''); if (!id) return;
  try { const n0 = OUTBOX.length; OUTBOX = OUTBOX.filter(o => !(o.id === id || o.pid === id || (o.payload && (o.payload.id === id || (o.payload.record && o.payload.record.id === id))))); if (OUTBOX.length !== n0) { SENDING.delete(id); saveOutbox(); try { obBar() } catch (e) { } } } catch (e) { }
  try { ARCHIVE = ARCHIVE.filter(d => d.id !== id) } catch (e) { }
  try { QITEMS = QITEMS.filter(x => x.id !== id) } catch (e) { }
  try { for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (!k || k === 'implantOutbox' || k === 'implantAuth') continue; const v = localStorage.getItem(k) || '';
      if (k.indexOf(id) >= 0) { localStorage.removeItem(k); continue }
      if (/^implantQ:/.test(k) && v.indexOf(id) >= 0) { try { const q = JSON.parse(v); if (q && Array.isArray(q.items)) { q.items = q.items.filter(x => x && x.id !== id); localStorage.setItem(k, JSON.stringify(q)) } else localStorage.removeItem(k) } catch (e) { localStorage.removeItem(k) } } } } catch (e) { }
  try { if (typeof renderList === 'function' && !$('viewList').hidden) renderList() } catch (e) { } }
function dropFileDeletedOnServer(j) { try { if (j && j.gone && j.id) { dropDeletedFileLocally(j.id); if (!j.error) j.error = 'این پرونده حذف شده است.' } } catch (e) { } }
/* the manager's own device: drop it at once after «حذف کامل» */
