/* ---------- lab15 (owner, 2026-12-13): lab cartable requests.
   #8 one drop box per file kind (عکس دستورکار، عکس بیمار، اسکن، طراحی، سایر): drag and drop or click, with the count of each kind.
   #3 the department's own kind (اسکن → scan, طراحی → design; flags.fk overrides) is the file «پایان کار بخش» needs. ---------- */
const LAB_FILE_BOX_KINDS = [['ophoto', 'عکس دستورکار'], ['pphoto', 'عکس بیمار'], ['scan', 'اسکن'], ['design', 'طراحی'], ['other', 'سایر']];
const LAB_FILE_BOX_LABELS = Object.fromEntries(LAB_FILE_BOX_KINDS.concat([['photo', 'عکس']]));
const pendingLabFiles = {}; /* box id → File[] waiting to be uploaded */
function getDepartmentFileKind(dp) { const f = (dp && dp.flags) || {}; if (f.fk && LAB_FILE_BOX_LABELS[f.fk]) return f.fk; const n = String((dp && (dp.name || dp.dname)) || ''); return /اسکن|scan/i.test(n) ? 'scan' : /طراح|design|cad/i.test(n) ? 'design' : ''; }
/* a drop box; have = files of that kind already on the order (counted apart) */
function buildLabFileBoxHtml(id, kind, label, have, need) { pendingLabFiles[id] = pendingLabFiles[id] || [];
  return `<div class="l15drop${need ? ' l15need' : ''}" data-l15drop="${esc(id)}" data-kind="${esc(kind)}" tabindex="0" role="button" aria-label="${esc(label)}: فایل را بکشید و رها کنید یا بزنید">
    <input type="file" multiple hidden data-l15in="${esc(id)}"><b>${esc(label)}</b>${need ? ' <span class="late">(لازم است)</span>' : ''}
    <span class="l15c tnum" data-l15c="${esc(id)}">${buildLabFileCountText(id, have)}</span><small>فایل را این‌جا بکشید و رها کنید یا بزنید</small><div class="l15list" data-l15l="${esc(id)}">${buildPendingLabFilesHtml(id)}</div></div>` }
function buildLabFileCountText(id, have) { const n = (pendingLabFiles[id] || []).length, h = Number(have) || 0; return (h ? formatNumber(h) + ' فایل' : 'بدون فایل') + (n ? ' · ' + formatNumber(n) + ' تازه' : '') }
function buildPendingLabFilesHtml(id) { return (pendingLabFiles[id] || []).map((f, i) => `<span class="pill">${esc(f.name)} <button type="button" class="l15x" data-l15x="${esc(id)}" data-i="${i}" aria-label="برداشتن">×</button></span>`).join('') }
function addLabBoxFiles(box, files) { const id = box.dataset.l15drop; pendingLabFiles[id] = (pendingLabFiles[id] || []).concat([...files]); paintLabFileBox(box) }
function paintLabFileBox(box) { const id = box.dataset.l15drop, c = box.querySelector('[data-l15c]'), l = box.querySelector('[data-l15l]'); if (c) c.textContent = buildLabFileCountText(id, box.dataset.have); if (l) l.innerHTML = buildPendingLabFilesHtml(id); box.dispatchEvent(new CustomEvent('l15change', { bubbles: true })) }
function takeLabBoxFiles(id) { const a = pendingLabFiles[id] || []; pendingLabFiles[id] = []; return a }
function resetLabFileBoxes(prefix) { Object.keys(pendingLabFiles).forEach(k => { if (!prefix || k.startsWith(prefix)) pendingLabFiles[k] = [] }) }
/* upload every waiting file of the boxes inside root, each with its box's kind */
async function uploadAllLabBoxFiles(root, lid, onP) { const boxes = [...(root || document).querySelectorAll('[data-l15drop]')]; let n = 0;
  for (const b of boxes) { const k = b.dataset.kind || 'other'; for (const f of takeLabBoxFiles(b.dataset.l15drop)) { await uploadLabOrderFile(lid, f, k, q => { try { onP && onP(f.name, q) } catch (e) { } }); n++ } } return n }
__onReady(()=>{document.addEventListener('click', e => { const x = e.target.closest && e.target.closest('[data-l15x]'); if (x) { e.preventDefault(); e.stopPropagation(); const id = x.dataset.l15x; (pendingLabFiles[id] || []).splice(Number(x.dataset.i), 1); const b = x.closest('[data-l15drop]'); if (b) paintLabFileBox(b); return }
  const b = e.target.closest && e.target.closest('[data-l15drop]'); if (b && !e.target.closest('input')) { const i = b.querySelector('[data-l15in]'); if (i) i.click() } });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.matches && e.target.matches('[data-l15drop]')) { e.preventDefault(); const i = e.target.querySelector('[data-l15in]'); if (i) i.click() } });
document.addEventListener('change', e => { const i = e.target; if (!i || !i.matches || !i.matches('[data-l15in]')) return; const b = i.closest('[data-l15drop]'); if (b && i.files && i.files.length) addLabBoxFiles(b, i.files); i.value = '' });
['dragenter', 'dragover'].forEach(t => document.addEventListener(t, e => { const b = e.target.closest && e.target.closest('[data-l15drop]'); if (!b) return; e.preventDefault(); e.stopPropagation(); b.classList.add('l15on') }, true)); /* capture: before the order form's own drop area */
document.addEventListener('dragleave', e => { const b = e.target.closest && e.target.closest('[data-l15drop]'); if (b && !b.contains(e.relatedTarget)) b.classList.remove('l15on') });
document.addEventListener('drop', e => { const b = e.target.closest && e.target.closest('[data-l15drop]'); if (!b) return; e.preventDefault(); e.stopPropagation(); b.classList.remove('l15on'); if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) addLabBoxFiles(b, e.dataTransfer.files) }, true);});
/* order sheet: the kind dropdown + «افزودن فایل» become one box per kind with the count of the order's files of that kind; a file dropped is uploaded at once */
const countLabFilesOfKind = (F, k) => (F || []).filter(f => f.done !== 0 && (f.kind === k || (k === 'ophoto' && f.kind === 'photo'))).length;

__onReady(()=>{document.addEventListener('l15change', async e => { const root = e.target.closest && e.target.closest('[data-l15auto]'); if (!root || root.dataset.busy) return; const lid = root.dataset.l15auto, m = $('l2upM');
  root.dataset.busy = '1'; try { const n = await uploadAllLabBoxFiles(root, lid, (nm, q) => { if (m) m.textContent = 'بارگذاری «' + nm + '» — ' + formatNumber(Math.round(q * 100)) + '٪' }); if (n) { toast(formatNumber(n) + ' فایل بارگذاری شد.'); openLabOrderSheet(lid) } }
  catch (er) { if (m) m.textContent = er.message; alertMsg('بارگذاری کامل نشد: ' + er.message) } finally { delete root.dataset.busy } });});
/* new work: boxes for the work-order photo, the patient photo, scan and others (the old «عکس‌ها چه هستند؟» choice is not needed); their files join
   the form's files with their kind (file.l15k, used by uploadLabOrderFile) when the work is saved */
function addNewLabOrderFileBoxes() { const body = $('l4nSheet'); if (!body || body.hidden || body.querySelector('.l15boxes')) return; const at = body.querySelector('#m36pk') || body.querySelector('.l3files'); if (!at) return;
  const K = LAB_FILE_BOX_KINDS.filter(([k]) => k !== 'design'); at.insertAdjacentHTML('afterend', `<div class="grp l15nb"><span>فایل‌ها — هر فایل را در کادر خودش بکشید و رها کنید</span><div class="l15boxes">${K.map(([k, l]) => buildLabFileBoxHtml('l4n:' + k, k, l, 0)).join('')}</div></div>`);
  const pk = $('m36pk'); if (pk) pk.hidden = true }
function takeNewLabOrderFiles() { if (typeof labOrderDraftFiles === 'undefined') return 0; let n = 0; LAB_FILE_BOX_KINDS.forEach(([k]) => { takeLabBoxFiles('l4n:' + k).forEach(f => { try { f.l15k = k } catch (e) { } labOrderDraftFiles.push(f); n++ }) }); return n }

