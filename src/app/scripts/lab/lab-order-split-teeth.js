/* ---------- «جدا کردن دندان‌ها» in the work order — teeth of different departments in groups; lab reception starts each group with its
   own work type and stages, all at the same time (the start sheet opens with these groups). ---------- */
/* the process of a work type (or the one chosen by hand) and its stages; the stages a work may start at leave out «ارسال کار نهایی», which closes itself */
function findLabWorkProcess(D, wt, proc) { const w = (D.wts || []).find(v => String(v.id) === String(wt || '')); return (D.procs || []).find(v => String(v.id) === String(proc || (w && w.proc) || '')) || null }
function listLabProcessStages(D, p) { return p ? (p.steps || []).map((s, i) => { const d = (D.depts || []).find(z => z.id === Number(s.d)); return { i, dept: Number(s.d), name: d ? d.name : '؟' } }) : [] }
function addLabSplitTeethButton() { const sh = $('l4nSheet'); if (!sh || sh.hidden || sh.querySelector('#l15split')) return; const at = sh.querySelector('.h9charts') || sh.querySelector('.l15nb'); if (!at) return;
  at.insertAdjacentHTML('afterend', '<div class="acts l15sp"><button type="button" class="btn sm ghost" id="l15split">جدا کردن دندان‌ها</button><span class="meta" id="l15splitT"></span></div>'); updateSplitTeethText() }
function updateSplitTeethText() { const t = $('l15splitT'), S = newLabOrder && newLabOrder.split; if (t) t.textContent = S && S.length > 1 ? S.map(g => g.label + ': ' + formatNumber(g.teeth.length) + ' دندان').join(' · ') : 'همه‌ی دندان‌ها یک کار' }
__onReady(()=>{document.addEventListener('click', e => { if (!e.target || e.target.id !== 'l15split' || !newLabOrder) return; try { readWorkOrderFields() } catch (x) { } try { applyWorkOrderTeeth() } catch (x) { }
  const T = ((labOrderDraft && labOrderDraft.teeth) || []).slice(); if (T.length < 2) { alertMsg('برای جدا کردن، دست‌کم دو دندان در دستور کار انتخاب کنید.'); return }
  const G = {}; (newLabOrder.split || []).forEach((g, i) => g.teeth.forEach(k => { G[k] = i + 1 })); T.forEach(k => { if (!G[k]) G[k] = 1 });
  const sh = createSheet('l15SpSh', `<h3>جدا کردن دندان‌ها</h3><p class="note">هر دندان را بزنید تا به گروه بعد برود. هر گروه در لابراتوار نوع کار و مراحل خودش را می‌گیرد و گروه‌ها هم‌زمان جلو می‌روند.</p><div class="l15sg" id="l15SpG"></div><div class="msg" id="l15SpM"></div>
    <div class="btns"><button type="button" class="btn main" id="l15SpOk">ثبت گروه‌ها</button><button type="button" class="btn ghost" id="l15SpOne">همه یک کار</button><button type="button" class="btn ghost" id="l15SpNo">انصراف</button></div>`);
  sh.style.zIndex = 68; sh.hidden = false;
  const draw = () => { $('l15SpG').innerHTML = T.map(k => `<button type="button" class="l15t l15g${G[k]}" data-l15sg="${esc(k)}">${esc(typeof toothTxt === 'function' ? toothTxt([k]) : k)} <small>گروه ${formatNumber(G[k])}</small></button>`).join('') };
  sh.onclick = ev => { const b = ev.target.closest && ev.target.closest('[data-l15sg]'); if (!b) return; const k = b.dataset.l15sg; G[k] = G[k] >= 4 ? 1 : G[k] + 1; draw() };
  $('l15SpNo').onclick = () => sh.hidden = true;
  $('l15SpOne').onclick = () => { newLabOrder.split = null; sh.hidden = true; updateSplitTeethText() };
  $('l15SpOk').onclick = () => { const g = [1, 2, 3, 4].map(n => ({ label: 'گروه ' + formatNumber(n), teeth: T.filter(k => G[k] === n) })).filter(x => x.teeth.length); if (g.length < 2) { const m = $('l15SpM'); m.className = 'msg err'; m.textContent = 'دست‌کم دو گروه لازم است؛ یا «همه یک کار» را بزنید.'; return }
    newLabOrder.split = g; sh.hidden = true; updateSplitTeethText() };
  draw() });});

function addLabOrderTeethGroups(action, body) { try { if (action === 'lab4New' && body && body.order && typeof newLabOrder !== 'undefined' && newLabOrder && Array.isArray(newLabOrder.split) && newLabOrder.split.length > 1) { const T = body.order.teeth || []; const g = newLabOrder.split.map(x => ({ label: x.label, teeth: x.teeth.filter(k => T.includes(k)) })).filter(x => x.teeth.length); if (g.length > 1) body.order.split = g } } catch (e) { } }
