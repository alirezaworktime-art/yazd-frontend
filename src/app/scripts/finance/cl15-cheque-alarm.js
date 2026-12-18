/* ---------- cl15 #1 (owner, 2026-12-12): cheques «ثبت‌نشده» / «برگشتی» and an alarm when the patient comes ----------
   Server: yazd-backend finance/191. A waiting cheque can be marked «ثبت‌نشده» in the patient file (and unmarked when registered); «برگشت خورد» is
   the existing state. Until cleared: a red badge on every reception card of that patient, a banner at the top of the patient file, and a warning
   when the patient comes (appointment «انجام شد», send to the doctor, a new treatment period). */
let CL15CQ = {};
const cl15CqTxt = x => [x.b ? `${fa(x.b)} چک برگشتی (${fa(x.bs)} تومان)` : '', x.u ? `${fa(x.u)} چک ثبت‌نشده (${fa(x.us)} تومان)` : ''].filter(Boolean).join(' و ');
{ const _a = applyQueue; applyQueue = function (j) { try { if (j && !j.same && j.items) { CL15CQ = j.cl15Chq || {}; setTimeout(cl15CqBadges, 150) } } catch (e) { } return _a.apply(this, arguments) } }
/* reception cards: the same way rcm1 finds the patient of a card (data-* = the plan / its task / its appointment) */
function cl15CqBadges() { if (ROLE !== 'staff') return; const root = $('viewRecep'); if (!root) return; const I = {};
  Object.keys(CL15CQ).forEach(id => I[id] = id);
  try { (TASKS || []).forEach(t => { if (t && t.id && t.plan && CL15CQ[t.plan]) I[t.id] = t.plan }) } catch (e) { }
  try { (QAPPT || []).forEach(a => { if (a && a.id && a.plan && CL15CQ[a.plan]) I[a.id] = a.plan }) } catch (e) { }
  root.querySelectorAll('.item').forEach(it => { const nm = it.querySelector('.nm'); if (!nm) return; let pid = '';
    const look = el => { for (const a of el.attributes || []) { if (!/^data-/.test(a.name)) continue; if (I[a.value]) { pid = I[a.value]; return true } } return false };
    if (!look(it)) { for (const el of it.querySelectorAll('*')) { if (look(el)) break } }
    const x = pid && CL15CQ[pid], key = x ? x.b + '|' + x.u : '', old = it.querySelector('.cl15cb');
    if (old && old.dataset.k === key) return; if (old) old.remove(); if (!x || !(x.b || x.u)) return;
    nm.insertAdjacentHTML('afterend', `<span class="cl15cb" data-k="${key}" title="${esc(cl15CqTxt(x))}">⚠ ${x.b ? 'چک برگشتی' : 'چک ثبت‌نشده'}${x.b && x.u ? ' + ثبت‌نشده' : ''}</span>`) }) }
{ const _b = rcmBadges; rcmBadges = function () { const r = _b.apply(this, arguments); try { cl15CqBadges() } catch (e) { } return r } }
/* patient file: «ثبت‌نشده» on every waiting cheque + the banner */
{ const _p = pfPays; pfPays = function (j, r) { let h = _p.apply(this, arguments); try { if (!(ROLE === 'consultant' || ROLE === 'accountant' || ROLE === 'staff' || ROLE === 'manager')) return h;
    h = h.replace(/(<button class="btn sm ghost" type="button" data-pyst="bounce" data-pid="([^"]+)">[^<]*<\/button>)/g, (m, b, id) => b + `<button class="btn sm ghost cl15u" type="button" data-cl15u="${id}" aria-pressed="false">ثبت‌نشده</button>`);
    setTimeout(() => cl15CqFile(), 0) } catch (e) { } return h } }
async function cl15CqFile() { if (!PF || !PF.id) return; const id = PF.id; let j; try { j = await api('cl15ChqGet', { plan: id }, { prio: 'bg' }) } catch (e) { return } if (!PF || PF.id !== id) return;
  const on = new Set(j.ids || []); document.querySelectorAll('[data-cl15u]').forEach(b => { const v = on.has(b.dataset.cl15u); b.setAttribute('aria-pressed', String(v)); b.textContent = v ? 'ثبت شد (برداشتن هشدار)' : 'ثبت‌نشده';
    const row = b.closest('.prow'), pill = row && row.querySelector('.pill'); if (pill) { const o = row.querySelector('.cl15up'); if (v && !o) pill.insertAdjacentHTML('afterend', '<span class="pill bad cl15up">ثبت‌نشده</span>'); if (!v && o) o.remove() } });
  cl15CqBanner(j.alarm) }
function cl15CqBanner(x) { const body = $('pfBody'); if (!body) return; const old = $('cl15CqB'); if (old) old.remove(); if (!x || !(x.b || x.u)) return;
  body.insertAdjacentHTML('afterbegin', `<div class="banner cl15cqb" id="cl15CqB">⚠ این بیمار ${esc(cl15CqTxt(x))} دارد؛ تا تسویه یا ثبت آن پیگیری شود.</div>`) }
{ const _f = renderFile; renderFile = function () { const r = _f.apply(this, arguments); try { if (PF && PF.id) { const x = CL15CQ[PF.id]; if (x) cl15CqBanner(x); else if (ROLE !== 'staff' && ROLE !== 'consultant') cl15CqFile() } } catch (e) { } return r } }
__onReady(()=>{document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('[data-cl15u]'); if (!b) return; e.preventDefault(); const on = b.getAttribute('aria-pressed') !== 'true';
  b.disabled = true; try { await api('cl15ChqMark', { id: b.dataset.cl15u, on: on ? 1 : 0, by: typeof fxBy === 'function' ? fxBy() : '' }); toast(on ? 'چک «ثبت‌نشده» علامت خورد؛ هر بار که بیمار بیاید هشدار داده می‌شود.' : 'هشدار چک برداشته شد.'); await cl15CqFile(); try { pollQ(true) } catch (x) { } }
  catch (err) { toast(err.message || 'انجام نشد.', true) } finally { b.disabled = false } });});
/* the patient came: the server answers with cl15Chq */
{ const _q = rqCall; rqCall = async function () { const j = await _q.apply(this, arguments); try { if ((ROLE === 'staff' || ROLE === 'consultant') && j && j.ok !== false && j.cl15Chq && (j.cl15Chq.b || j.cl15Chq.u)) { const x = j.cl15Chq;
      setTimeout(() => { try { uxAsk({ title: 'هشدار چک بیمار', msg: 'این بیمار ' + cl15CqTxt(x) + ' دارد. همین حالا با بیمار پیگیری کنید.', ok: 'متوجه شدم', cancel: 'بستن' }) } catch (e) { alert('این بیمار ' + cl15CqTxt(x) + ' دارد.') } }, 50) } } catch (e) { } return j } }
