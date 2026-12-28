/* ---------- «جدا کردن دندان‌ها» in the work order — teeth of different departments in groups; lab reception starts each group with its
   own work type and stages, all at the same time (the start sheet opens with these groups). Owner, 2026-12-27: every tooth by its number, and for each group
   the work type and the department it starts in; both may be left for the start of the work. ---------- */
/* the process of a work type (or the one chosen by hand) and its stages; the stages a work may start at leave out «ارسال کار نهایی», which closes itself */
function findLabWorkProcess(D, wt, proc) { const w = (D.wts || []).find(v => String(v.id) === String(wt || '')); return (D.procs || []).find(v => String(v.id) === String(proc || (w && w.proc) || '')) || null }
function listLabProcessStages(D, p) { return p ? (p.steps || []).map((s, i) => { const d = (D.depts || []).find(z => z.id === Number(s.d)); return { i, dept: Number(s.d), name: d ? d.name : '؟' } }) : [] }
function buildLabStartStageOptions(stages, start) { return stages.filter(s => s.i === 0 || !isFinalShippingStep({ dname: s.name })).map(s => `<option value="${s.i}"${s.i === Number(start || 0) ? ' selected' : ''}>${formatNumber(s.i + 1)}. ${esc(s.name)}</option>`).join('') }
const listSkippedLabStages = (stages, start) => stages.filter(s => s.i < Number(start || 0)).map(s => '«' + s.name + '»').join('، ');
function addLabSplitTeethButton() { const sh = $('l4nSheet'); if (!sh || sh.hidden || sh.querySelector('#l15split')) return; const at = sh.querySelector('.h9charts') || sh.querySelector('.l15nb'); if (!at) return;
  at.insertAdjacentHTML('afterend', '<div class="acts l15sp"><button type="button" class="btn sm ghost" id="l15split">جدا کردن دندان‌ها</button><span class="meta" id="l15splitT"></span></div>'); updateSplitTeethText() }
function updateSplitTeethText() { const t = $('l15splitT'), S = newLabOrder && newLabOrder.split; if (t) t.innerHTML = S && S.length > 1 ? S.map(g => `<span class="splitline">${esc(g.label)}: ${formatNumber(g.teeth.length)} دندان (${esc(formatFdiTeeth(g.teeth))})${g.wtName ? ' — ' + esc(g.wtName) + (g.stage ? '، از «' + esc(g.stage) + '»' : '') : ''}</span>`).join('') : 'همه‌ی دندان‌ها یک کار' }
__onReady(()=>{document.addEventListener('click', e => { if (!e.target || e.target.id !== 'l15split' || !newLabOrder) return; try { readWorkOrderFields() } catch (x) { } try { applyWorkOrderTeeth() } catch (x) { }
  const T = ((labOrderDraft && labOrderDraft.teeth) || []).slice().sort((a, b) => convertToothKeyToFdi(a).localeCompare(convertToothKeyToFdi(b))); if (T.length < 2) { alertMsg('برای جدا کردن، دست‌کم دو دندان در دستور کار انتخاب کنید.'); return }
  const G = {}, C = { 1: {}, 2: {}, 3: {}, 4: {} }; (newLabOrder.split || []).forEach((g, i) => { C[i + 1] = { wt: g.wt || '', start: g.start || 0, saved: g.wt ? { wt: g.wt, start: g.start || 0, wtName: g.wtName, stage: g.stage } : null }; g.teeth.forEach(k => { G[k] = i + 1 }) }); T.forEach(k => { if (!G[k]) G[k] = 1 });
  let D = null, defsError = false;
  const sh = createSheet('l15SpSh', `<h3>جدا کردن دندان‌ها</h3><p class="note">هر دندان را بزنید تا به گروه بعد برود. هر گروه نوع کار و مراحل خودش را می‌گیرد و گروه‌ها هم‌زمان جلو می‌روند.</p><div class="splitteeth" id="l15SpG"></div><div id="l15SpC"></div><div class="msg" id="l15SpM"></div>
    <div class="btns"><button type="button" class="btn main" id="l15SpOk">ثبت گروه‌ها</button><button type="button" class="btn ghost" id="l15SpOne">همه یک کار</button><button type="button" class="btn ghost" id="l15SpNo">انصراف</button></div>`);
  sh.style.zIndex = 68; sh.hidden = false;
  const used = () => [1, 2, 3, 4].filter(n => T.some(k => G[k] === n));
  const drawGroup = n => { const c = C[n], W = D ? D.wts.filter(w => w.active) : [], teeth = T.filter(k => G[k] === n); if (D && !W.some(w => String(w.id) === String(c.wt))) c.wt = '';
    const stages = D && c.wt ? listLabProcessStages(D, findLabWorkProcess(D, c.wt)) : [], skip = listSkippedLabStages(stages, c.start);
    return `<div class="splitgroup" data-group="${n}"><div class="splithead"><b>گروه ${formatNumber(n)}</b><span class="splitnums">${teeth.map(k => `<b>${formatNumber(convertToothKeyToFdi(k))}</b>`).join('')}</span></div>${D ? `<div class="fields">
      <label class="f">نوع کار<select data-split-wt="${n}"><option value="">— هنگام شروع —</option>${W.map(w => `<option value="${w.id}"${String(w.id) === String(c.wt) ? ' selected' : ''}>${esc(w.name)}</option>`).join('')}</select></label>
      <label class="f">شروع از دپارتمان<select data-split-start="${n}"${stages.length ? '' : ' disabled'}>${stages.length ? buildLabStartStageOptions(stages, c.start) : `<option value="">${c.wt ? '— هنگام شروع —' : '— اول نوع کار —'}</option>`}</select></label></div>
      ${skip ? `<p class="note splitskip">انجام نمی‌شود: ${esc(skip)}</p>` : ''}` : ''}</div>` };
  const draw = () => { $('l15SpG').innerHTML = T.map(k => `<button type="button" class="splittooth" data-group="${G[k]}" data-l15sg="${esc(k)}"><b>${formatNumber(convertToothKeyToFdi(k))}</b><small>گروه ${formatNumber(G[k])}</small></button>`).join('');
    $('l15SpC').innerHTML = used().map(drawGroup).join('') + (D ? '' : `<p class="note">${defsError ? 'نوع کارها بارگذاری نشد؛ نوع کار و دپارتمان هر گروه را هنگام شروع کار انتخاب کنید.' : 'در حال آوردن نوع کارها…'}</p>`) };
  sh.onclick = ev => { const b = ev.target.closest && ev.target.closest('[data-l15sg]'); if (!b) return; const k = b.dataset.l15sg; G[k] = G[k] >= 4 ? 1 : G[k] + 1; draw(); const f = sh.querySelector(`[data-l15sg="${k}"]`); if (f) f.focus({ preventScroll: true }) };
  sh.onchange = ev => { const wt = ev.target.dataset.splitWt, st = ev.target.dataset.splitStart, n = wt || st; if (!n) return; if (wt) C[n] = { wt: ev.target.value, start: 0 }; else C[n].start = Number(ev.target.value) || 0;
    sh.querySelector(`.splitgroup[data-group="${n}"]`).outerHTML = drawGroup(Number(n)); const f = sh.querySelector(wt ? `[data-split-wt="${n}"]` : `[data-split-start="${n}"]`); if (f) f.focus({ preventScroll: true }) };
  $('l15SpNo').onclick = () => sh.hidden = true;
  $('l15SpOne').onclick = () => { newLabOrder.split = null; sh.hidden = true; updateSplitTeethText() };
  $('l15SpOk').onclick = () => { const g = used().map(n => { const c = C[n], x = { label: 'گروه ' + formatNumber(n), teeth: T.filter(k => G[k] === n) }, w = D && c.wt ? D.wts.find(v => String(v.id) === String(c.wt)) : null;
      if (!D && c.saved) Object.assign(x, c.saved); /* the definitions did not load: the earlier choice stays */
      if (w) { const s = listLabProcessStages(D, findLabWorkProcess(D, w.id))[c.start || 0]; Object.assign(x, { wt: w.id, start: c.start || 0, wtName: w.name, stage: s ? s.name : '' }) } return x });
    if (g.length < 2) { const m = $('l15SpM'); m.className = 'msg err'; m.textContent = 'دست‌کم دو گروه لازم است؛ یا «همه یک کار» را بزنید.'; return }
    newLabOrder.split = g; sh.hidden = true; updateSplitTeethText() };
  draw(); loadLabDefinitions().then(j => { D = j }).catch(() => { defsError = true }).then(() => { if (!sh.hidden && $('l15SpC')) draw() }) });});

/* the groups go with the order; a tooth added to the order after the groups were chosen belongs to the first group, as in the sheet above */
function addLabOrderTeethGroups(action, body) { try { if (action === 'lab4New' && body && body.order && typeof newLabOrder !== 'undefined' && newLabOrder && Array.isArray(newLabOrder.split) && newLabOrder.split.length > 1) { const T = body.order.teeth || [], S = newLabOrder.split, added = T.filter(k => !S.some(x => x.teeth.includes(k)));
  const g = S.map((x, i) => Object.assign({ label: x.label, teeth: x.teeth.filter(k => T.includes(k)).concat(i ? [] : added) }, x.wt ? { wt: x.wt, start: x.start || 0 } : {})).filter(x => x.teeth.length); if (g.length > 1) body.order.split = g } } catch (e) { } }
