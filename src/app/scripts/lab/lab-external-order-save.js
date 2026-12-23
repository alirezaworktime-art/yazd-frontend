/* ===== label 90 × 15 mm ===== */


/* ===== «ایجاد کار جدید» ===== */
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-m36pk]'); if (!t || !L4N) return; L4N.m36pk = t.dataset.m36pk; document.querySelectorAll('[data-m36pk]').forEach(b => b.setAttribute('aria-pressed', b === t)) });});
async function saveLabExternalOrderBase(b) { const m = $('l4nMsg'), err = t => { m.className = 'msg err'; m.textContent = t; m.scrollIntoView({ block: 'center' }) };
  if (typeof V9 !== 'undefined' && V9 && V9.on) return err('اول ضبط صدا را تمام کنید.');
  readNewLabOrderInputs(); try { readWorkOrderFields(); applyWorkOrderTeeth() } catch (e) { } const H = LO.h9, N = L4N; try { const s = $('l5nac'); if (s) N.acct = s.value } catch (e) { }
  if (!LFOR[LO.for] || !l4Lbl(LO.for)) LO.for = 'tryin';
  b.disabled = true; if (!b.dataset.sid) b.dataset.sid = uuid(); if (!b.dataset.lid) b.dataset.lid = uuid(); const lid = b.dataset.lid, f0 = LO.for;
  let files = LOF.slice(); try { if ((LO.teeth || []).length || H.draw || String(H.name || '').trim()) { const sh = await drawWorkOrderSheetImage(); sh.m36sheet = 1; files.unshift(sh) } } catch (e) { } try { files = files.concat(v9Files()) } catch (e) { }
  m.className = 'msg'; m.textContent = 'در حال ثبت…';
  try { const r = await api('lab4New', { id: '', name: H.name || '', clinic: N.clinic || '', lid, sendId: b.dataset.sid,
      order: { for: LO.for, meth: LO.meth, teeth: LO.teeth || [], pon: (LO.pon || []).filter(k => (LO.teeth || []).includes(k)), type: LO.type, mat: LO.mat, abut: LO.abut, ret: LO.ret, shade: LO.shade, sys: LO.sys, doc: LO.doc || H.doc, note: LO.note, by: USERNAME || 'لابراتوار' } });
    let bad = ''; const pk = N.m36pk || 'ophoto';
    for (let i = 0; i < files.length; i++) { const f = files[i], img = /\.(jpe?g|jfif|png|webp|heic|heif|gif|bmp|tiff?)$/i.test(f.name); try { await uploadLabOrderFile(lid, f, f.m36sheet ? 'ophoto' : img ? pk : 'scan', q => { m.textContent = `بارگذاری فایل ${fa(i + 1)} از ${fa(files.length)}: ${f.name} — ${fa(Math.round(q * 100))}٪` }) } catch (e) { bad = f.name + ': ' + e.message; break } }
    $('l4nSheet').hidden = true; L4N = null; LO = null; LOF = []; LB.seg = 's_' + f0; TILE = 's_' + f0;
    if (bad) alertMsg('کار ثبت شد ولی بارگذاری فایل کامل نشد (' + bad + '). از «برگه و فایل‌ها» دوباره بگذارید.');
    toast(`کار #${l2No(r.no)} ثبت شد.`); pollLab(true) }
  catch (e) { err(e.message); b.disabled = false } }
/* saveLabExternalOrder layer 1 (was app/scripts/lab/file-boxes.js) */
async function saveLabExternalOrder() { takeNewLabOrderFiles(); return saveLabExternalOrderBase.apply(this, arguments) }

/* ===== «برگه و فایل‌ها»: the step table follows the same rules as the workbench ===== */
