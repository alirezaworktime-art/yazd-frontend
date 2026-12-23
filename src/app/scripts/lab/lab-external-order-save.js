/* ===== label 90 × 15 mm ===== */


/* ===== «ایجاد کار جدید» ===== */
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-m36pk]'); if (!t || !newLabOrder) return; newLabOrder.m36pk = t.dataset.m36pk; document.querySelectorAll('[data-m36pk]').forEach(b => b.setAttribute('aria-pressed', b === t)) });});
async function saveLabExternalOrderBase(b) { const m = $('l4nMsg'), err = t => { m.className = 'msg err'; m.textContent = t; m.scrollIntoView({ block: 'center' }) };
  if (typeof voiceRecording !== 'undefined' && voiceRecording && voiceRecording.on) return err('اول ضبط صدا را تمام کنید.');
  readNewLabOrderInputs(); try { readWorkOrderFields(); applyWorkOrderTeeth() } catch (e) { } const H = labOrderDraft.h9, N = newLabOrder; try { const s = $('l5nac'); if (s) N.acct = s.value } catch (e) { }
  if (!LAB_ORDER_PURPOSES[labOrderDraft.for] || !getLabStageLabel(labOrderDraft.for)) labOrderDraft.for = 'tryin';
  b.disabled = true; if (!b.dataset.sid) b.dataset.sid = uuid(); if (!b.dataset.lid) b.dataset.lid = uuid(); const lid = b.dataset.lid, f0 = labOrderDraft.for;
  let files = labOrderDraftFiles.slice(); try { if ((labOrderDraft.teeth || []).length || H.draw || String(H.name || '').trim()) { const sh = await drawWorkOrderSheetImage(); sh.m36sheet = 1; files.unshift(sh) } } catch (e) { } try { files = files.concat(listVoiceNoteFiles()) } catch (e) { }
  m.className = 'msg'; m.textContent = 'در حال ثبت…';
  try { const r = await api('lab4New', { id: '', name: H.name || '', clinic: N.clinic || '', lid, sendId: b.dataset.sid,
      order: { for: labOrderDraft.for, meth: labOrderDraft.meth, teeth: labOrderDraft.teeth || [], pon: (labOrderDraft.pon || []).filter(k => (labOrderDraft.teeth || []).includes(k)), type: labOrderDraft.type, mat: labOrderDraft.mat, abut: labOrderDraft.abut, ret: labOrderDraft.ret, shade: labOrderDraft.shade, sys: labOrderDraft.sys, doc: labOrderDraft.doc || H.doc, note: labOrderDraft.note, by: currentUserName || 'لابراتوار' } });
    let bad = ''; const pk = N.m36pk || 'ophoto';
    for (let i = 0; i < files.length; i++) { const f = files[i], img = /\.(jpe?g|jfif|png|webp|heic|heif|gif|bmp|tiff?)$/i.test(f.name); try { await uploadLabOrderFile(lid, f, f.m36sheet ? 'ophoto' : img ? pk : 'scan', q => { m.textContent = `بارگذاری فایل ${formatNumber(i + 1)} از ${formatNumber(files.length)}: ${f.name} — ${formatNumber(Math.round(q * 100))}٪` }) } catch (e) { bad = f.name + ': ' + e.message; break } }
    $('l4nSheet').hidden = true; newLabOrder = null; labOrderDraft = null; labOrderDraftFiles = []; labBoard.seg = 's_' + f0; activeTile = 's_' + f0;
    if (bad) alertMsg('کار ثبت شد ولی بارگذاری فایل کامل نشد (' + bad + '). از «برگه و فایل‌ها» دوباره بگذارید.');
    toast(`کار #${formatLabOrderNumber(r.no)} ثبت شد.`); pollLab(true) }
  catch (e) { err(e.message); b.disabled = false } }
/* saveLabExternalOrder layer 1 (was app/scripts/lab/file-boxes.js) */
async function saveLabExternalOrder() { takeNewLabOrderFiles(); return saveLabExternalOrderBase.apply(this, arguments) }

/* ===== «برگه و فایل‌ها»: the step table follows the same rules as the workbench ===== */
