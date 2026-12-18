/* ---------- td1 (owner, 2026-12-14): «ارجاع توسط بازاریاب» at admission. The manager keeps the marketers' names in settings (one per line);
   reception ticks «ارجاع توسط بازاریاب» beside «معرف» and picks the name; «معرف» becomes «بازاریاب: <name>» (reports by referrer group it;
   the marketer's share comes later). ---------- */
const TD1M = { list: null, P: 'بازاریاب: ' };
async function td1MktLoad(force) { if (TD1M.list && !force) return TD1M.list; try { const j = await api('mktList', { op: 'get' }, { prio: 'bg', timeout: 10000 }); TD1M.list = Array.isArray(j.v) ? j.v : [] } catch (e) { if (!TD1M.list) TD1M.list = [] } return TD1M.list }
/* reception */
function td1MktMount() { const r = $('rc_ref'); if (!r || $('rc_mkt')) return;
  r.insertAdjacentHTML('afterend', '<select id="rc_mktn" hidden aria-label="نام بازاریاب"></select><label class="chk id1np td1mk"><input type="checkbox" id="rc_mkt"> ارجاع توسط بازاریاب</label>') }
function td1MktOpts(sel) { const s = $('rc_mktn'); if (!s) return; const L = (TD1M.list || []).slice(); if (sel && !L.includes(sel)) L.unshift(sel);
  s.innerHTML = '<option value="">' + (L.length ? '— نام بازاریاب —' : 'فهرست بازاریاب‌ها خالی است (مدیر در تنظیمات اضافه کند)') + '</option>' + L.map(n => `<option value="${esc(n)}"${n === sel ? ' selected' : ''}>${esc(n)}</option>`).join('') }
/* the box follows «معرف»: «بازاریاب: X» → ticked with X */
function td1MktSync() { td1MktMount(); const r = $('rc_ref'), c = $('rc_mkt'), s = $('rc_mktn'); if (!r || !c || !s) return; const v = r.value.trim(), on = v.startsWith(TD1M.P);
  c.checked = on; s.hidden = !on; r.hidden = on; td1MktOpts(on ? v.slice(TD1M.P.length).trim() : '') }
__onReady(()=>{document.addEventListener('change', e => { const t = e.target; if (!t) return;
  if (t.id === 'rc_mkt') { const r = $('rc_ref'), s = $('rc_mktn'); if (!r || !s) return; if (t.checked) { r.value = ''; td1MktLoad(true).then(() => { td1MktOpts(''); s.hidden = false; r.hidden = true; try { s.focus() } catch (x) { } }) } else { r.value = ''; r.hidden = false; s.hidden = true } }
  if (t.id === 'rc_mktn') { const r = $('rc_ref'); if (r) r.value = t.value ? TD1M.P + t.value : '' } });});
{ const _r = rcReset; rcReset = function () { const o = _r.apply(this, arguments); try { td1MktSync() } catch (e) { } return o } }
{ const _e = rcEdit; rcEdit = function () { const o = _e.apply(this, arguments); try { td1MktSync() } catch (e) { } return o } }
{ const _s = rcSend; rcSend = async function (t) { const c = $('rc_mkt'), s = $('rc_mktn');
  if (c && c.checked && !(s && s.value)) { const m = $('rcMsg'); if (m) { m.className = 'msg err'; m.textContent = 'نام بازاریاب را انتخاب کنید (یا تیک «ارجاع توسط بازاریاب» را بردارید).' } try { s && s.focus() } catch (e) { } return }
  return _s.apply(this, arguments) } }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#tabRecep,#tabNewRc,[data-rcnew]'); if (!t) return; setTimeout(() => { try { td1MktLoad().then(td1MktSync) } catch (x) { } }, 60) });
try { if (typeof ROLE !== 'undefined' && ROLE === 'staff') td1MktLoad().then(td1MktSync) } catch (e) { }});
/* manager settings */
function td1MktSetMount() { const p = $('m57sms') || $('set_phone'); if (!p || $('td1mkt')) return; const l = p.closest('label');
  (l || p).insertAdjacentHTML('afterend', '<label class="f full">بازاریاب‌ها (هر خط یک نام؛ در پذیرش «ارجاع توسط بازاریاب»)<textarea id="td1mkt" rows="3" placeholder="مثلاً: آقای ..."></textarea></label>') }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#tabSet'); if (!t || ROLE !== 'manager') return; setTimeout(async () => { try { td1MktSetMount(); const i = $('td1mkt'); if (!i) return; const L = await td1MktLoad(true); i.dataset.v = L.join('\n'); i.value = i.dataset.v } catch (x) { } }, 80) });});
{ const _a = api; api = async function (action) { const r = await _a.apply(this, arguments);
  try { if (action === 'settings' && ROLE === 'manager') { const i = $('td1mkt'); if (i && i.value.trim() !== (i.dataset.v || '').trim()) { const j = await _a('mktList', { op: 'set', v: i.value.split('\n') }); TD1M.list = j.v || []; i.dataset.v = TD1M.list.join('\n'); i.value = i.dataset.v } } } catch (e) { toast('فهرست بازاریاب‌ها ذخیره نشد: ' + e.message, 1) }
  return r } }
