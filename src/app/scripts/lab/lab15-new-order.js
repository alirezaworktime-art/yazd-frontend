/* ---------- lab15 #4 (owner, 2026-12-13): «ایجاد کار جدید» in two steps — ۱. the clinic (centers of «تعاریف › طرف حساب»), ۲. a doctor of that
   clinic only (its doctors under it). «پزشک تازه» adds a doctor under the chosen clinic. Billing stays as before (the center, lab/035 l5AcctOf). ---------- */
function l15DocSel() { const N = L4N, s = $('l5nac'); if (!N || !s) return; const a = l5Acct(N.acct), K = a ? l8KidsOf(a.id) : [], cur = ((LO && LO.h9 && LO.h9.doc) || '').trim();
  let g = $('l15docG'); if (!g) { const g1 = s.closest('.grp'); if (!g1) return; g1.insertAdjacentHTML('afterend', '<div class="grp" id="l15docG"><span>۲. پزشک</span><div class="l15row"><select id="l15doc" aria-label="پزشک"></select><button type="button" class="btn sm ghost" id="l15docAdd">＋ پزشک تازه</button></div><small class="note" id="l15docH"></small></div>'); g = $('l15docG') }
  const sel = $('l15doc'), h = $('l15docH'), add = $('l15docAdd');
  if (!a) { sel.innerHTML = '<option value="">— اول کلینیک را انتخاب کنید —</option>'; sel.disabled = true; add.hidden = true; h.textContent = ''; return }
  sel.disabled = false; add.hidden = a.kind !== 'clinic';
  if (a.kind !== 'clinic') { sel.innerHTML = `<option value="${esc(a.name)}">${esc(a.name)}</option>`; sel.value = a.name; h.textContent = 'این طرف حساب خودش پزشک است.'; return }
  const names = K.map(k => k.name); if (cur && !names.includes(cur)) names.push(cur);
  sel.innerHTML = `<option value="">— پزشک «${esc(a.name)}» —</option>` + names.map(n => `<option value="${esc(n)}"${n === cur ? ' selected' : ''}>${esc(n)}</option>`).join('');
  h.textContent = K.length ? fa(K.length) + ' پزشک برای این کلینیک تعریف شده است.' : 'برای این کلینیک پزشکی تعریف نشده؛ با «پزشک تازه» اضافه کنید.' }
{ const _n = l8L4n; l8L4n = function () { const r = _n.apply(this, arguments); try { const s = $('l5nac'), N = L4N; if (s && N) {
    const sp = s.closest('.grp') && s.closest('.grp').querySelector(':scope>span'); if (sp) sp.textContent = '۱. کلینیک';
    const cur = N.acct || '', C = l8Centers(cur), cl = C.filter(a => a.kind === 'clinic'), dr = C.filter(a => a.kind !== 'clinic');
    s.innerHTML = `<option value="">${N.mode === 'site' ? '— کلینیک خودمان —' : '— انتخاب کلینیک —'}</option>` + cl.map(a => `<option value="${esc(a.id)}"${a.id === cur ? ' selected' : ''}>${esc(a.name)}</option>`).join('') + (dr.length ? `<optgroup label="پزشک بدون کلینیک">${dr.map(a => `<option value="${esc(a.id)}"${a.id === cur ? ' selected' : ''}>${esc(a.name)}</option>`).join('')}</optgroup>` : ''); s.value = cur;
    const old = s.onchange; s.onchange = function () { const x = old ? old.apply(this, arguments) : undefined; l15DocSel(); return x };
    const h = $('l8acH'); if (h) h.hidden = true; l15DocSel() } } catch (e) { console.error('lab15 new order', e) } return r } }
{ const _u = l8DocUI; l8DocUI = function () { const r = _u.apply(this, arguments); try { l15DocSel() } catch (e) { } return r } }
__onReady(()=>{document.addEventListener('change', e => { if (!e.target || e.target.id !== 'l15doc' || !LO || !LO.h9) return; const v = e.target.value, i = l8DocInp(); LO.h9.doc = v; if (i) i.value = v; if (L4N) L4N.autoDoc = '' });
document.addEventListener('click', async e => { if (!e.target || e.target.id !== 'l15docAdd') return; const N = L4N, a = N && l5Acct(N.acct); if (!a) return;
  const name = await uxPrompt('نام پزشک', '', 'text', 'افزودن', 'پزشک تازه برای «' + a.name + '»'); if (!name || String(name).trim().length < 2) return;
  try { await api('lab5', { op: 'acctSave', x: { name: String(name).trim(), kind: 'doctor', clinic: a.name, parent: a.id, active: 1 } }); await l5Boot(true) } catch (er) { toast(er.message || 'ثبت نشد'); return }
  if (LO && LO.h9) LO.h9.doc = String(name).trim(); const i = l8DocInp(); if (i) i.value = LO.h9.doc; l15DocSel() });});
/* ---------- lab15 #9: «جدا کردن دندان‌ها» in the work order — teeth of different departments in groups; lab reception starts each group with its
   own work type and stages, all at the same time (lab/036 parts; the start sheet opens with these groups). ---------- */
function l15SplitBtn() { const sh = $('l4nSheet'); if (!sh || sh.hidden || sh.querySelector('#l15split')) return; const at = sh.querySelector('.h9charts') || sh.querySelector('.l15nb'); if (!at) return;
  at.insertAdjacentHTML('afterend', '<div class="acts l15sp"><button type="button" class="btn sm ghost" id="l15split">جدا کردن دندان‌ها</button><span class="meta" id="l15splitT"></span></div>'); l15SplitTxt() }
function l15SplitTxt() { const t = $('l15splitT'), S = L4N && L4N.split; if (t) t.textContent = S && S.length > 1 ? S.map(g => g.label + ': ' + fa(g.teeth.length) + ' دندان').join(' · ') : 'همه‌ی دندان‌ها یک کار' }
__onReady(()=>{document.addEventListener('click', e => { if (!e.target || e.target.id !== 'l15split' || !L4N) return; try { h9Read() } catch (x) { } try { h9Apply() } catch (x) { }
  const T = ((LO && LO.teeth) || []).slice(); if (T.length < 2) { alertMsg('برای جدا کردن، دست‌کم دو دندان در دستور کار انتخاب کنید.'); return }
  const G = {}; (L4N.split || []).forEach((g, i) => g.teeth.forEach(k => { G[k] = i + 1 })); T.forEach(k => { if (!G[k]) G[k] = 1 });
  const sh = mkSheet('l15SpSh', `<h3>جدا کردن دندان‌ها</h3><p class="note">هر دندان را بزنید تا به گروه بعد برود. هر گروه در لابراتوار نوع کار و مراحل خودش را می‌گیرد و گروه‌ها هم‌زمان جلو می‌روند.</p><div class="l15sg" id="l15SpG"></div><div class="msg" id="l15SpM"></div>
    <div class="btns"><button type="button" class="btn main" id="l15SpOk">ثبت گروه‌ها</button><button type="button" class="btn ghost" id="l15SpOne">همه یک کار</button><button type="button" class="btn ghost" id="l15SpNo">انصراف</button></div>`);
  sh.style.zIndex = 68; sh.hidden = false;
  const draw = () => { $('l15SpG').innerHTML = T.map(k => `<button type="button" class="l15t l15g${G[k]}" data-l15sg="${esc(k)}">${esc(typeof toothTxt === 'function' ? toothTxt([k]) : k)} <small>گروه ${fa(G[k])}</small></button>`).join('') };
  sh.onclick = ev => { const b = ev.target.closest && ev.target.closest('[data-l15sg]'); if (!b) return; const k = b.dataset.l15sg; G[k] = G[k] >= 4 ? 1 : G[k] + 1; draw() };
  $('l15SpNo').onclick = () => sh.hidden = true;
  $('l15SpOne').onclick = () => { L4N.split = null; sh.hidden = true; l15SplitTxt() };
  $('l15SpOk').onclick = () => { const g = [1, 2, 3, 4].map(n => ({ label: 'گروه ' + fa(n), teeth: T.filter(k => G[k] === n) })).filter(x => x.teeth.length); if (g.length < 2) { const m = $('l15SpM'); m.className = 'msg err'; m.textContent = 'دست‌کم دو گروه لازم است؛ یا «همه یک کار» را بزنید.'; return }
    L4N.split = g; sh.hidden = true; l15SplitTxt() };
  draw() });});
{ const _o = l4nRender; l4nRender = function () { const r = _o.apply(this, arguments); try { l15SplitBtn() } catch (e) { } return r } }
{ const _a = api; api = function (action, body) { try { if (action === 'lab4New' && body && body.order && typeof L4N !== 'undefined' && L4N && Array.isArray(L4N.split) && L4N.split.length > 1) { const T = body.order.teeth || []; const g = L4N.split.map(x => ({ label: x.label, teeth: x.teeth.filter(k => T.includes(k)) })).filter(x => x.teeth.length); if (g.length > 1) body.order.split = g } } catch (e) { } return _a.apply(this, arguments) } }
