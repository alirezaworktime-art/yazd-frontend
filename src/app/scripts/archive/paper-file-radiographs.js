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
/* new file: the pending radiographs go up right after the save, before the file opens */
function uploadPaperFileRadiographs(action, payload, opt, next) {
  const p = next(action, payload, opt);
  if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) { const pend = A9.pend.slice(); if (!pend.length) return p;
    return Promise.resolve(p).then(async r => { if (r && r.ok && r.id) { for (const it of pend) { try { await next('fileAdd', { id: r.id, sendId: uuid(), file: it }, { timeout: 90000 }) } catch (e) { toast('عکس گرافی ارسال نشد: ' + e.message, 1) } } A9.pend = [] } return r }) }
  return p }

/* radiographs in the paper-file form: every PDF becomes images (zoom works); patient-file images: only PDFs too big to keep */
/* (a9Add: merged into finance/arc9-opg-cbct.js) */
/* imgUpload: the PDF → images step is now part of the single definition in pdf/p4-patient-images-radiographs.js */
/* (2) cost table: one row per implant brand group, at that group's tariff */
const a10Rows = l => { if (l.k !== 'imp') return [{ lab: a6Lab(l) + (l.k === 'sgd' ? ' (' + A9.scan[l.scan || 'U'] + ')' : '') + (l.teeth && l.teeth.length ? ' — ' + toothTxt(l.teeth) : ''), n: num(l.n), p: num(l.price), a: a8Base(l) }];
  const G = arbGroups(l), ks = Object.keys(G).sort((a, b) => (ARB_GO.indexOf(a) + 1 || 99) - (ARB_GO.indexOf(b) + 1 || 99));
  if (!ks.length) return [{ lab: a6Lab(l), n: 0, p: 0, a: 0 }];
  /* a «فیل اولیه» fixture is billed at the line's failed-fixture tariff (l.fp), as in arbAmt: its own row, so every row matches what is charged */
  const fp = l.fp != null && l.fp !== '' ? num(l.fp) : null, failed = k => fp !== null && !!((l.imp || {})[k] || {}).f;
  return ks.flatMap(g => { const all = G[g], br = [...new Set(all.map(k => ((l.imp || {})[k] || {}).b).filter(Boolean))], p = g ? arbPr(l, g) : 0, head = a6Lab(l) + ' — ' + (g ? (ARB_GL[g] || g) : 'بدون برند') + (br.length ? ' (' + br.join('، ') + ')' : '') + ' — ';
    const t = all.filter(k => !failed(k)), tf = all.filter(failed), out = [];
    if (t.length) out.push({ lab: head + toothTxt(t), n: t.length, p, a: t.length * p });
    if (tf.length) out.push({ lab: head + toothTxt(tf) + ' (فیل اولیه)', n: tf.length, p: fp, a: tf.length * fp });
    return out }) };
