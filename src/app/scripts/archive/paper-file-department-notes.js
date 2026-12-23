const NOTE_RECIPIENT_LABELS = { surg: 'جراح', unc: 'پزشک آنکاوری', pros: 'پزشک پروتز', lab: 'لابراتوار', plan: 'پزشک طرح درمان', cons: 'مشاور', staff: 'منشی' }, FIXED_DOCTOR_LINE_KINDS = { pon: 1, unc: 1 }, MAX_PDF_IMPORT_PAGES = 30;
/* (5) notes for the next departments, at the end of the form */
/* cleanPaperFileNotes, buildPaperFileNotesFormHtml: defined in finance/nt2.js (the nt2 versions with date and writer) */
function mountPaperFileNotes() { const ta = document.querySelector('#a6Root [data-a6h="note"]'), sec = ta && ta.closest('section'); if (!sec) return; const o = $('a10Msg'); if (o) o.remove(); sec.insertAdjacentHTML('beforeend', buildPaperFileNotesFormHtml()) }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-a10to],[data-a10x],#a10Add'); if (!t || !paperFile) return; e.preventDefault(); e.stopPropagation(); paperFile.dirty = true;
  if (t.id === 'a10Add') { paperFile.msgs.push({ t: '', to: [] }); mountPaperFileNotes(); const n = document.querySelector(`[data-a10t="${paperFile.msgs.length - 1}"]`); if (n) n.focus(); return }
  if (t.dataset.a10x) { paperFile.msgs.splice(Number(t.dataset.a10x), 1); mountPaperFileNotes(); return }
  const m = paperFile.msgs[Number(t.dataset.a10i)]; if (!m) return; const k = t.dataset.a10to; m.to = (m.to || []).includes(k) ? m.to.filter(x => x !== k) : (m.to || []).concat(k); t.setAttribute('aria-pressed', String(m.to.includes(k))) }, true);
document.addEventListener('input', e => { const t = e.target; if (!t || !t.dataset || t.dataset.a10t == null || !paperFile) return; const m = paperFile.msgs[Number(t.dataset.a10t)]; if (m) { m.t = t.value; paperFile.dirty = true } }, true);});
function readDepartmentNotes(S, j) { try { const a = ((j || {}).data || {}).arc || {}; S.msgs = cleanPaperFileNotes(a.msgs); const hh = ((j || {}).data || {}).h || {}; if (!S.pfile && hh.file) S.pfile = String(hh.file); /* (8) the site file number shows (and is edited) in the paper-number box */ S.lines.forEach(l => { if (FIXED_DOCTOR_LINE_KINDS[l.k]) l.doc = ARC_DOC }) } catch (e) { } }

function addPaperFileNotes(action, payload) {
  if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && paperFile) { const bad = (paperFile.msgs || []).find(m => String(m.t || '').trim() && !(m.to || []).length);
    if (bad) { const n = document.querySelector(`[data-a10t="${paperFile.msgs.indexOf(bad)}"]`); if (n) n.scrollIntoView({ block: 'center' }); throw new Error('برای هر توضیح بزنید برای کدام بخش است (جراح، پزشک آنکاوری، پزشک پروتز یا لابراتوار).') }
    payload.arc.msgs = cleanPaperFileNotes(paperFile.msgs); (payload.arc.lines || []).forEach(x => { if (FIXED_DOCTOR_LINE_KINDS[x.k]) x.doc = ARC_DOC }) } }

/* where the notes show */
/* buildPaperFileNotesBoxHtml: defined in finance/nt2.js (the nt2 version with date and writer) */
const getPaperFileNotes = d => (((d || {}).arc || {}).msgs) || [];
function showPaperFileNotes() { if (!currentPatientFile || !currentPatientFile.j) return; const sh = $('pfSheet'); if (!sh) return; sh.querySelectorAll('.a10box').forEach(x => x.remove()); const M = getPaperFileNotes(currentPatientFile.j.data);
    const l5 = sh.querySelector('.l5work'); if (l5) { const b = buildPaperFileNotesBoxHtml(M, ['pros', 'lab']); if (b) l5.insertAdjacentHTML('beforebegin', b) } else { const hd = sh.querySelector('.pf-head'), b = buildPaperFileNotesBoxHtml(M, Object.keys(NOTE_RECIPIENT_LABELS)); if (hd && b) hd.insertAdjacentHTML('afterend', b) } }

function showSurgeryDepartmentNotes(x){try { const o = $('sgA10'); if (o) o.remove(); const put = d => { const b = buildPaperFileNotesBoxHtml(getPaperFileNotes(d), ['surg', 'unc']); if (b && surgeryDay && surgeryDay.id === x.id) $('sgMed').insertAdjacentHTML('beforebegin', b.replace('class="a10box ', 'id="sgA10" class="a10box ')) };
    const d = x.data || {}; if (d.arc) put(d); else if ((d.h || {}).arc) api('get', { id: x.id }, { prio: 'bg' }).then(j => put(j.data)).catch(() => { }) } catch (e) { }}
