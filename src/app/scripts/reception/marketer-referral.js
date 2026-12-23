/* ---------- td1 (owner, 2026-12-14): «ارجاع توسط بازاریاب» at admission. The manager keeps the marketers' names in settings (one per line);
   reception ticks «ارجاع توسط بازاریاب» beside «معرف» and picks the name; «معرف» becomes «بازاریاب: <name>» (reports by referrer group it;
   the marketer's share comes later). ---------- */
const marketerReferral = { list: null, P: 'بازاریاب: ' };
async function loadMarketerList(force) { if (marketerReferral.list && !force) return marketerReferral.list; try { const j = await api('mktList', { op: 'get' }, { prio: 'bg', timeout: 10000 }); marketerReferral.list = Array.isArray(j.v) ? j.v : [] } catch (e) { if (!marketerReferral.list) marketerReferral.list = [] } return marketerReferral.list }
/* reception */
function mountMarketerSelect() { const r = $('rc_ref'); if (!r || $('rc_mkt')) return;
  r.insertAdjacentHTML('afterend', '<select id="rc_mktn" hidden aria-label="نام بازاریاب"></select><label class="chk id1np td1mk"><input type="checkbox" id="rc_mkt"> ارجاع توسط بازاریاب</label>') }
function fillMarketerOptions(sel) { const s = $('rc_mktn'); if (!s) return; const L = (marketerReferral.list || []).slice(); if (sel && !L.includes(sel)) L.unshift(sel);
  s.innerHTML = '<option value="">' + (L.length ? '— نام بازاریاب —' : 'فهرست بازاریاب‌ها خالی است (مدیر در تنظیمات اضافه کند)') + '</option>' + L.map(n => `<option value="${esc(n)}"${n === sel ? ' selected' : ''}>${esc(n)}</option>`).join('') }
/* the box follows «معرف»: «بازاریاب: X» → ticked with X */
function syncMarketerReferral() { mountMarketerSelect(); const r = $('rc_ref'), c = $('rc_mkt'), s = $('rc_mktn'); if (!r || !c || !s) return; const v = r.value.trim(), on = v.startsWith(marketerReferral.P);
  c.checked = on; s.hidden = !on; r.hidden = on; fillMarketerOptions(on ? v.slice(marketerReferral.P.length).trim() : '') }
__onReady(()=>{document.addEventListener('change', e => { const t = e.target; if (!t) return;
  if (t.id === 'rc_mkt') { const r = $('rc_ref'), s = $('rc_mktn'); if (!r || !s) return; if (t.checked) { r.value = ''; loadMarketerList(true).then(() => { fillMarketerOptions(''); s.hidden = false; r.hidden = true; try { s.focus() } catch (x) { } }) } else { r.value = ''; r.hidden = false; s.hidden = true } }
  if (t.id === 'rc_mktn') { const r = $('rc_ref'); if (r) r.value = t.value ? marketerReferral.P + t.value : '' } });});


function marketerNameIsMissing() { const c = $('rc_mkt'), s = $('rc_mktn');
  if (!(c && c.checked && !(s && s.value))) return false;
  const m = $('rcMsg'); if (m) { m.className = 'msg err'; m.textContent = 'نام بازاریاب را انتخاب کنید (یا تیک «ارجاع توسط بازاریاب» را بردارید).' } try { s && s.focus() } catch (e) { } return true }

__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#tabRecep,#tabNewRc,[data-rcnew]'); if (!t) return; setTimeout(() => { try { loadMarketerList().then(syncMarketerReferral) } catch (x) { } }, 60) });
try { if (typeof currentRole !== 'undefined' && currentRole === 'staff') loadMarketerList().then(syncMarketerReferral) } catch (e) { }});
/* manager settings */
function mountMarketerSettings() { const p = $('m57sms') || $('set_phone'); if (!p || $('td1mkt')) return; const l = p.closest('label');
  (l || p).insertAdjacentHTML('afterend', '<label class="f full">بازاریاب‌ها (هر خط یک نام؛ در پذیرش «ارجاع توسط بازاریاب»)<textarea id="td1mkt" rows="3" placeholder="مثلاً: آقای ..."></textarea></label>') }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#tabSet'); if (!t || currentRole !== 'manager') return; setTimeout(async () => { try { mountMarketerSettings(); const i = $('td1mkt'); if (!i) return; const L = await loadMarketerList(true); i.dataset.v = L.join('\n'); i.value = i.dataset.v } catch (x) { } }, 80) });});
async function saveMarketerListWithSettings(action, payload, opt, next) { const r = await next(action, payload, opt);
  try { if (action === 'settings' && currentRole === 'manager') { const i = $('td1mkt'); if (i && i.value.trim() !== (i.dataset.v || '').trim()) { const j = await next('mktList', { op: 'set', v: i.value.split('\n') }); marketerReferral.list = j.v || []; i.dataset.v = marketerReferral.list.join('\n'); i.value = i.dataset.v } } } catch (e) { toast('فهرست بازاریاب‌ها ذخیره نشد: ' + e.message, 1) }
  return r }
