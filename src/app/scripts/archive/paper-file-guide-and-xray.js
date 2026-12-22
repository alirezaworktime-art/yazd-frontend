/* ---------- arc9: پرونده‌های جا مانده (درخواست مالک ۱۷ آبان) — (۱) پزشک پیش‌فرض پونتیک/آنکاوری = «پزشک کلینیک»؛ (۲) عکس گرافی OPG/CBCT در فرم،
   پرونده و روز جراحی با نمایشگر زوم؛ (۳) سرجیکال گاید با نمودار دندان و اسکن فک بالا/پایین/هر دو (مبلغ = تعداد فک × تعرفه)؛ (۴) مرحله‌ی بعدی «منتظر کاشت ایمپلنت»
   → صف نوبت‌دهی جراحی منشی؛ (۵) بخیه در انتهای فرم (دارد/ندارد → جذبی/غیرجذبی)؛ (۶) تخفیف کلی سهم کلینیک (درصد/تومان) روی مانده‌ی بعد از تخفیف هر درمان؛
   (۷) جدول هزینه‌ها: تاریخ، شرح درمان، نام پزشک، تعداد × تعرفه، مبلغ کل (فرم و PDF). ---------- */
const A9 = { pend: [], scan: { U: 'فک بالا', L: 'فک پایین', B: 'هر دو فک' }, xr: ['opg', 'cbct'] };
/* (3) surgical guide as a treatment */
(function () { if (A6C.sgd) return; const i = A6CAT.findIndex(x => x.k === 'pon'); const e = { k: 'sgd', t: 'سرجیکال گاید', s: 'R', m: 't', p: () => A6P('arc_sgd') }; A6CAT.splice(i >= 0 ? i + 1 : A6CAT.length, 0, e); A6C.sgd = e; })();
const a9Jaws = l => l.scan === 'B' ? 2 : 1;
function a6Line__3(l) { let h = a6Line__2.apply(this, arguments); if (!l || l.k !== 'sgd') return h;
  try { h = h.replace(/<p class="note a6tn">[\s\S]*?<\/p>/, m => `<p class="note a6tn">${l.teeth.length ? 'محل ایمپلنت‌ها روی گاید: ' + esc(toothTxt(l.teeth)) : 'دندان‌های محل ایمپلنت را بزنید (اختیاری)'} · مبلغ برای ${fa(a9Jaws(l))} فک</p><div class="grp a9scan"><span>اسکن کدام فک انجام شد</span><div class="chips" role="group">${['U', 'L', 'B'].map(s => `<button type="button" class="chip" data-a9scan="${s}" data-l="${l.id}" aria-pressed="${(l.scan || 'U') === s}">${A9.scan[s]}</button>`).join('')}</div></div>`) } catch (e) { } return h }

__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-a9scan]'); if (!t || !A6) return; e.preventDefault(); e.stopPropagation(); const l = A6.lines.find(x => x.id === t.dataset.l); if (!l) return; l.scan = t.dataset.a9scan; l.n = a9Jaws(l); A6.dirty = true; const sc = window.scrollY; a6Render(); window.scrollTo(0, sc) }, true);});
/* (4) next stage: waiting for the (rest of the) implant surgery */
if (!A7_ST.some(x => x[0] === 'impw')) A7_ST.splice(A7_ST.findIndex(x => x[0] === 'unc') + 1, 0, ['impw', 'منتظر کاشت ایمپلنت (ادامه‌ی جراحی ناتمام)']);
/* (5) suture at the end: has / has not, then absorbable / not */

__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-a9has],[data-a6sutf]'); if (!t || !A6 || !t.closest('.a6sutf')) return; if (t.dataset.a9has) { e.preventDefault(); e.stopPropagation(); A6.sut = A6.sut === 'non' ? 'non' : 'abs'; A6.lines.forEach(l => { l.sut = A6.sut }); A6.dirty = true } setTimeout(() => { const w = document.querySelector('#a6Root .a6sutf'); if (w && A6) w.outerHTML = UX7_SUT(A6) }, 0) }, true);});
/* (6) one more discount for the whole file, taken from the clinic share, on what is left after the per-treatment discounts */
function a9GdAmt() { if (!A6 || !A6.gd) return 0; const g = A6.gd, v = Number(toEn(String(g.v == null ? '' : g.v)).replace(/[^\d.]/g, '')) || 0; if (!v) return 0; let c = 0, d = 0; A6.lines.forEach(l => { const r = a8Line(l); c += r.c; d += r.d }); const cost = A6.lines.reduce((s, l) => s + a8Base(l), 0), base = Math.max(0, cost - c - d); return Math.min(base, g.m === 'p' ? Math.round(base * Math.min(100, v) / 100) : Math.round(v)) }
function archiveGlobalDiscountHtml() { if (!A6 || !a6Money0()) return ''; const g = A6.gd || { m: 'p', v: '' }, amt = a9GdAmt(); return `<div class="grp a9gd"><span>تخفیف کلی سهم کلینیک (روی مانده‌ی بعد از تخفیف هر درمان)</span><div class="a6dr"><div class="seg" role="group"><button type="button" data-a9gm="p" aria-pressed="${g.m === 'p'}">درصد</button><button type="button" data-a9gm="a" aria-pressed="${g.m !== 'p'}">تومان</button></div><input id="a9gd" inputmode="numeric" value="${esc(g.v === '' || g.v == null ? '' : g.m === 'p' ? faD(String(g.v)) : fmtInput(String(g.v)))}" placeholder="${g.m === 'p' ? '٪' : 'تومان'}" aria-label="تخفیف کلی سهم کلینیک"><b id="a9gdo">${fa(amt)}</b></div></div>` }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-a9gm]'); if (!t || !A6) return; e.preventDefault(); e.stopPropagation(); A6.gd = { m: t.dataset.a9gm, v: '' }; A6.dirty = true; t.closest('.seg').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === t))); const i = $('a9gd'); if (i) { i.value = ''; i.placeholder = t.dataset.a9gm === 'p' ? '٪' : 'تومان'; i.focus() } $('a9gdo').textContent = fa(0); try { a6MoneyUpd() } catch (x) { } }, true);
document.addEventListener('input', e => { const i = e.target; if (!i || i.id !== 'a9gd' || !A6) return; A6.gd = A6.gd || { m: 'p', v: '' }; if (A6.gd.m === 'a') { const v = toEn(i.value).replace(/[^\d]/g, ''); i.value = v ? fmtInput(v) : ''; A6.gd.v = v } else A6.gd.v = toEn(i.value).replace(/[^\d.]/g, ''); A6.dirty = true; $('a9gdo').textContent = fa(a9GdAmt()); try { a6MoneyUpd() } catch (x) { } }, true);});
function a6From__4(j) { const S = a6From__3.apply(this, arguments); try { const a = ((j || {}).data || {}).arc || {}; if (a.gd && typeof a.gd === 'object') S.gd = { m: a.gd.m === 'p' ? 'p' : 'a', v: a.gd.v == null ? '' : String(a.gd.v) }; S.lines.forEach(l => { if (l.k === 'sgd') { l.scan = ['U', 'L', 'B'].includes(l.scan) ? l.scan : 'U'; l.n = a9Jaws(l) } }) } catch (e) { } return S }

/* (2) radiographs: in the form (new: uploaded right after the save; edit: at once), listed with a zoomable viewer */
const a9Kind = k => k === 'cbct' ? 'CBCT' : 'OPG';
function archiveXrayFilesHtml() { if (!A6) return ''; const F = ((A6.j || {}).files || []).filter(f => A9.xr.includes(f.kind)), P = A9.pend; return `<div class="grp a9xr" id="a9Xr"><span>عکس گرافی (OPG / CBCT)</span>
  <div class="a9xrl">${F.map(f => `<button type="button" class="a9th" data-a9v="${esc(f.id)}" title="${esc(f.name || '')}">${f.thumb ? `<img src="${esc(f.thumb)}" alt="">` : '<i>PDF</i>'}<small>${a9Kind(f.kind)} · ${esc(jd(f.at))}</small></button>`).join('')}${P.map((p, i) => `<span class="a9th pend">${p.thumb ? `<img src="${esc(p.thumb)}" alt="">` : '<i>PDF</i>'}<small>${a9Kind(p.kind)} · بعد از ثبت ارسال می‌شود</small><button type="button" class="x" data-a9px="${i}" aria-label="حذف">×</button></span>`).join('')}</div>
  <div class="chips" role="group"><button type="button" class="chip" data-a9k="opg" aria-pressed="${(A9.kind || 'opg') === 'opg'}">OPG</button><button type="button" class="chip" data-a9k="cbct" aria-pressed="${A9.kind === 'cbct'}">CBCT</button></div>
  <div class="btns"><label class="btn ghost sm">🖼 افزودن عکس گرافی<input type="file" id="a9In" accept="image/*,application/pdf" multiple hidden></label><span class="note" id="a9Msg">عکس یا PDF؛ عکس تا ۳۰۰۰ پیکسل نگه داشته می‌شود تا زوم واضح بماند.</span></div></div>` }
async function a9Prep(file) { if (file.type === 'application/pdf' || !/^image\//.test(file.type || '')) return imgPrep(file);
  let bmp; try { bmp = await createImageBitmap(file) } catch (e) { throw new Error((file.name || 'عکس') + ': این نوع عکس خوانده نشد؛ JPG بفرستید.') }
  const draw = (max, q) => { const s = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(bmp.width * s)); c.height = Math.max(1, Math.round(bmp.height * s)); const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q) };
  let d = draw(3000, 0.88); if (d.length > 1.85e6) d = draw(2400, 0.82); if (d.length > 1.85e6) d = draw(2000, 0.78); if (d.length > 1.85e6) d = draw(1600, 0.72);
  return { mime: 'image/jpeg', data: d.split(',')[1], thumb: draw(260, 0.7) } }
/* a9Add: arc9 base + arc10 (every PDF becomes images first; a failed conversion stops here) */
async function a9Add(files) { { const m = $('a9Msg'); try { files = await a10Expand(files, 3000, (i, n) => { if (m) m.textContent = `تبدیل PDF: صفحه‌ی ${fa(i)} از ${fa(n)}…` }, true) } catch (e) { alertMsg(e.message); if (m) m.textContent = ''; return } }
  const m = $('a9Msg'); for (let i = 0; i < files.length; i++) { try { if (m) m.textContent = `در حال آماده‌سازی ${fa(i + 1)} از ${fa(files.length)}…`; const p = await a9Prep(files[i]); const it = { kind: A9.kind || 'opg', name: files[i].name || '', mime: p.mime, data: p.data, thumb: p.thumb };
      if (A6 && A6.id) { await api('fileAdd', { id: A6.id, sendId: uuid(), file: it }, { timeout: 90000 }); const j = await api('get', { id: A6.id }); if (A6 && A6.j) A6.j.files = j.files || [] } else A9.pend.push(it) } catch (e) { alertMsg(e.message) } }
  if (A6) { const w = $('a9Xr'); if (w) w.outerHTML = archiveXrayFilesHtml() } }
__onReady(()=>{document.addEventListener('change', e => { const t = e.target; if (t && t.id === 'a9In' && t.files && t.files.length) { e.stopPropagation(); const F = [...t.files]; t.value = ''; a9Add(F) } }, true);
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-a9k],[data-a9px],[data-a9v]'); if (!t) return; e.preventDefault(); e.stopPropagation();
  if (t.dataset.a9k) { A9.kind = t.dataset.a9k; document.querySelectorAll('[data-a9k]').forEach(b => b.setAttribute('aria-pressed', String(b === t))); return }
  if (t.dataset.a9px) { A9.pend.splice(Number(t.dataset.a9px), 1); const w = $('a9Xr'); if (w) w.outerHTML = archiveXrayFilesHtml(); return }
  if (t.dataset.a9v) a9View(t.dataset.a9v) }, true);});
/* the surgical guide and the kind of scan of each line go with the save */
function addPaperFileGuideAndScans(action, payload) {
  if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) { try { payload.arc.gd = A6.gd ? { m: A6.gd.m, v: A6.gd.v } : null; const by = {}; A6.lines.forEach(l => by[l.id] = l.scan); (payload.arc.lines || []).forEach(x => { if (by[x.id]) x.scan = by[x.id] }) } catch (e) { } } }
/* new file: the pending radiographs go up right after the save, before the file opens */
function uploadPaperFileRadiographs(action, payload, opt, next) {
  const p = next(action, payload, opt);
  if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) { const pend = A9.pend.slice(); if (!pend.length) return p;
    return Promise.resolve(p).then(async r => { if (r && r.ok && r.id) { for (const it of pend) { try { await next('fileAdd', { id: r.id, sendId: uuid(), file: it }, { timeout: 90000 }) } catch (e) { toast('عکس گرافی ارسال نشد: ' + e.message, 1) } } A9.pend = [] } return r }) }
  return p }

/* zoomable viewer: wheel / pinch to zoom, drag to pan, double-tap to reset; PDF opens in the usual sheet */
let A9V = null;
function a9View(fid) { const s = mkSheet('a9vSh', `<div class="a9vt"><b id="a9vT">در حال باز کردن…</b><div class="btns"><button type="button" class="btn sm ghost" id="a9vReset">اندازه‌ی اصلی</button><a class="btn sm ghost" id="a9vDl" href="#" download>دانلود</a><button type="button" class="btn sm" id="a9vX">بستن</button></div></div><div class="a9vb" id="a9vB"><div class="empty">در حال بارگذاری…</div></div>`); s.hidden = false; s.classList.add('a9v');
  A9V = { fid, z: 1, x: 0, y: 0 };
  api('fileGet', { fid }, { timeout: 90000 }).then(j => { const f = j.file; if (!A9V || A9V.fid !== fid) return; $('a9vT').textContent = (a9Kind(f.kind)) + ' · ' + jd(f.at) + (f.by ? ' · ' + f.by : '');
    if (f.mime === 'application/pdf') { s.hidden = true; imgView(fid); return }
    const u = 'data:' + f.mime + ';base64,' + f.data; $('a9vDl').href = u; $('a9vDl').download = (f.name || 'xray').replace(/\.[a-z0-9]+$/i, '') + '.jpg';
    $('a9vB').innerHTML = `<img id="a9vI" src="${u}" alt="" draggable="false">`; a9Apply() }).catch(e => { $('a9vB').innerHTML = `<div class="empty">${esc(e.message)}</div>` }) }
function a9Apply() { const i = $('a9vI'); if (!i || !A9V) return; i.style.transform = `translate(${A9V.x}px,${A9V.y}px) scale(${A9V.z})` }
__onReady(()=>{(function () { let drag = null, pinch = null, last = 0;
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#a9vX,#a9vReset'); if (!t) return; if (t.id === 'a9vReset') { if (A9V) { A9V.z = 1; A9V.x = 0; A9V.y = 0; a9Apply() } return } const s = $('a9vSh'); if (s) s.hidden = true; A9V = null });
  document.addEventListener('wheel', e => { const b = e.target.closest && e.target.closest('#a9vB'); if (!b || !A9V) return; e.preventDefault(); const r = b.getBoundingClientRect(), cx = e.clientX - r.left - r.width / 2, cy = e.clientY - r.top - r.height / 2, k = e.deltaY < 0 ? 1.15 : 1 / 1.15, z = Math.min(12, Math.max(0.5, A9V.z * k)), f = z / A9V.z; A9V.x = cx - (cx - A9V.x) * f; A9V.y = cy - (cy - A9V.y) * f; A9V.z = z; a9Apply() }, { passive: false });
  document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('#a9vB'); if (!b || !A9V) return; e.preventDefault(); b.setPointerCapture(e.pointerId); const now = Date.now(); if (now - last < 300 && !pinch) { A9V.z = A9V.z > 1 ? 1 : 2.5; A9V.x = 0; A9V.y = 0; a9Apply(); last = 0; return } last = now; drag = drag || {}; drag[e.pointerId] = { x: e.clientX, y: e.clientY }; const ids = Object.keys(drag); if (ids.length === 2) { const a = drag[ids[0]], c = drag[ids[1]]; pinch = { d: Math.hypot(a.x - c.x, a.y - c.y), z: A9V.z } } });
  document.addEventListener('pointermove', e => { if (!drag || !drag[e.pointerId] || !A9V) return; const ids = Object.keys(drag); if (ids.length === 2 && pinch) { drag[e.pointerId] = { x: e.clientX, y: e.clientY }; const a = drag[ids[0]], c = drag[ids[1]]; const d = Math.hypot(a.x - c.x, a.y - c.y); A9V.z = Math.min(12, Math.max(0.5, pinch.z * d / pinch.d)); a9Apply(); return } const p = drag[e.pointerId]; A9V.x += e.clientX - p.x; A9V.y += e.clientY - p.y; drag[e.pointerId] = { x: e.clientX, y: e.clientY }; a9Apply() });
  ['pointerup', 'pointercancel'].forEach(ev => document.addEventListener(ev, e => { if (drag) { delete drag[e.pointerId]; if (!Object.keys(drag).length) drag = null; if (!drag || Object.keys(drag).length < 2) pinch = null } }));
})();});
/* in the patient file: an «OPG / CBCT» button in the head; the images tab opens radiographs in the zoom viewer */
const a9Btn = F => { const X = (F || []).filter(f => A9.xr.includes(f.kind)); return X.length ? `<button type="button" class="btn sm ghost a9b" data-a9pick="1">📷 OPG / CBCT (${fa(X.length)})</button>` : '' };
function renderFile__6() { const r = renderFile__5.apply(this, arguments); try { if (!PF || !PF.j) return r; const kv = document.querySelector('#pfSheet .pf-head .kv'); const b = a9Btn(PF.j.files); if (kv && b && !kv.querySelector('[data-a9pick]')) kv.insertAdjacentHTML('beforeend', `<span>گرافی</span><span>${b}</span>`) } catch (e) { } return r }

function a9Pick(F) { const X = (F || []).filter(f => A9.xr.includes(f.kind)); if (!X.length) return; if (X.length === 1) return a9View(X[0].id);
  const s = mkSheet('a9pSh', `<h3>عکس‌های گرافی</h3><div class="a9xrl">${X.map(f => `<button type="button" class="a9th" data-a9v="${esc(f.id)}">${f.thumb ? `<img src="${esc(f.thumb)}" alt="">` : '<i>PDF</i>'}<small>${a9Kind(f.kind)} · ${esc(jd(f.at))}</small></button>`).join('')}</div><div class="btns"><button type="button" class="btn ghost" id="a9pX">بستن</button></div>`); s.hidden = false }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-a9pick],#a9pX,[data-imv]'); if (!t) return;
  if (t.id === 'a9pX') { $('a9pSh').hidden = true; return }
  if (t.dataset.a9pick) { e.preventDefault(); e.stopPropagation(); const inPf = !!t.closest('#pfSheet'); a9Pick(inPf ? (PF && PF.j && PF.j.files) : (SURG && SURG.files)); return }
  if (t.dataset.imv && PF && PF.j) { const f = (PF.j.files || []).find(x => x.id === t.dataset.imv); if (f && A9.xr.includes(f.kind) && f.mime !== 'application/pdf') { e.preventDefault(); e.stopPropagation(); a9View(f.id) } } }, true);});
/* surgery day: the same button next to the patient's name */
function openSurg__1(x) { const r = openSurg__0.apply(this, arguments); try { const old = document.querySelector('#sgMeta ~ .a9b, #sgMed ~ .a9b'); if (old) old.remove(); api('get', { id: x.id }, { prio: 'bg' }).then(j => { if (!SURG || SURG.id !== x.id) return; SURG.files = j.files || []; const b = a9Btn(SURG.files); if (b) $('sgMed').insertAdjacentHTML('afterend', b) }).catch(() => { }) } catch (e) { } return r }
