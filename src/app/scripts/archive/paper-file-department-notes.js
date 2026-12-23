const A10T = { surg: 'جراح', unc: 'پزشک آنکاوری', pros: 'پزشک پروتز', lab: 'لابراتوار', plan: 'پزشک طرح درمان', cons: 'مشاور', staff: 'منشی' }, A10_LOCK = { pon: 1, unc: 1 }, A10_MAXP = 30;
/* (5) notes for the next departments, at the end of the form */
/* a10Clean, ARC10_MSG: defined in finance/nt2.js (the nt2 versions with date and writer) */
function a10Mount() { const ta = document.querySelector('#a6Root [data-a6h="note"]'), sec = ta && ta.closest('section'); if (!sec) return; const o = $('a10Msg'); if (o) o.remove(); sec.insertAdjacentHTML('beforeend', ARC10_MSG()) }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-a10to],[data-a10x],#a10Add'); if (!t || !A6) return; e.preventDefault(); e.stopPropagation(); A6.dirty = true;
  if (t.id === 'a10Add') { A6.msgs.push({ t: '', to: [] }); a10Mount(); const n = document.querySelector(`[data-a10t="${A6.msgs.length - 1}"]`); if (n) n.focus(); return }
  if (t.dataset.a10x) { A6.msgs.splice(Number(t.dataset.a10x), 1); a10Mount(); return }
  const m = A6.msgs[Number(t.dataset.a10i)]; if (!m) return; const k = t.dataset.a10to; m.to = (m.to || []).includes(k) ? m.to.filter(x => x !== k) : (m.to || []).concat(k); t.setAttribute('aria-pressed', String(m.to.includes(k))) }, true);
document.addEventListener('input', e => { const t = e.target; if (!t || !t.dataset || t.dataset.a10t == null || !A6) return; const m = A6.msgs[Number(t.dataset.a10t)]; if (m) { m.t = t.value; A6.dirty = true } }, true);});
function readDepartmentNotes(S, j) { try { const a = ((j || {}).data || {}).arc || {}; S.msgs = a10Clean(a.msgs); const hh = ((j || {}).data || {}).h || {}; if (!S.pfile && hh.file) S.pfile = String(hh.file); /* (8) the site file number shows (and is edited) in the paper-number box */ S.lines.forEach(l => { if (A10_LOCK[l.k]) l.doc = ARC_DOC }) } catch (e) { } }

function addPaperFileNotes(action, payload) {
  if (action === 'fxArc' && payload && payload.arc && payload.arc.v6 && A6) { const bad = (A6.msgs || []).find(m => String(m.t || '').trim() && !(m.to || []).length);
    if (bad) { const n = document.querySelector(`[data-a10t="${A6.msgs.indexOf(bad)}"]`); if (n) n.scrollIntoView({ block: 'center' }); throw new Error('برای هر توضیح بزنید برای کدام بخش است (جراح، پزشک آنکاوری، پزشک پروتز یا لابراتوار).') }
    payload.arc.msgs = a10Clean(A6.msgs); (payload.arc.lines || []).forEach(x => { if (A10_LOCK[x.k]) x.doc = ARC_DOC }) } }

/* where the notes show */
/* a10Box: defined in finance/nt2.js (the nt2 version with date and writer) */
const a10Of = d => (((d || {}).arc || {}).msgs) || [];
function showPaperFileNotes() { if (!PF || !PF.j) return; const sh = $('pfSheet'); if (!sh) return; sh.querySelectorAll('.a10box').forEach(x => x.remove()); const M = a10Of(PF.j.data);
    const l5 = sh.querySelector('.l5work'); if (l5) { const b = a10Box(M, ['pros', 'lab']); if (b) l5.insertAdjacentHTML('beforebegin', b) } else { const hd = sh.querySelector('.pf-head'), b = a10Box(M, Object.keys(A10T)); if (hd && b) hd.insertAdjacentHTML('afterend', b) } }

function showSurgeryDepartmentNotes(x){try { const o = $('sgA10'); if (o) o.remove(); const put = d => { const b = a10Box(a10Of(d), ['surg', 'unc']); if (b && SURG && SURG.id === x.id) $('sgMed').insertAdjacentHTML('beforebegin', b.replace('class="a10box ', 'id="sgA10" class="a10box ')) };
    const d = x.data || {}; if (d.arc) put(d); else if ((d.h || {}).arc) api('get', { id: x.id }, { prio: 'bg' }).then(j => put(j.data)).catch(() => { }) } catch (e) { }}
