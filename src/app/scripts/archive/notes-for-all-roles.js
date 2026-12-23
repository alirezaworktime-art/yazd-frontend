/* ---------- nt3 (owner, 2026-12-10): «بخش توضیحات در تمام کارتابل‌ها برای تمام نقش‌ها»
   (1) every role writes notes (FXW): manager, storekeeper and lab too; each note shows its writer, time and the cartable it came from (noteCartableLabel);
       «ویرایش» only on the notes of this cartable (the manager: all) — the server checks the same.
   (2) personal account: the writer box holds that account's name and is locked (the server sets it anyway); shared role password: typed, as before.
   (3) every patient card with a «پرونده» button gets «📝 توضیحات (n)» (fileBtn in surgery/queue.js, plus any card .acts holding a [data-file] button):
       it opens the notes sheet of that patient — the list (writer, time, cartable) and «+ توضیح» (the note sheet; its text box has the stt1 microphone).
   (4) the storekeeper: a «توضیحات بیمار» tile — patient search (name or file number), then the same notes sheet.
   The lab keeps its own notes panel on the order (pk3); the server sends the lab only lab notes, a plain employee only for his own orders. ---------- */
const CARTABLE_NAMES = { staff: 'پذیرش', doctor: 'طرح درمان', consultant: 'مشاور', surgery: 'جراحی و پروتز', lab: 'لابراتوار', inventory: 'انبار', manager: 'مدیر', accountant: 'حسابدار' };
function noteCartableLabel(r) { return 'کارتابل ' + (CARTABLE_NAMES[r] || ROLE_LBL[r] || r) }
var patientNotesState = { n: {}, at: {}, busy: false, again: false };
/* (2) the writer box */

/* (3) the card button and its count */
function patientNotesButtonHtml(id, name) { return `<button class="btn sm ghost nt3b" type="button" data-nt3="${esc(id)}" data-ntn="${esc(name || '')}" title="توضیحات این بیمار (دیدن و نوشتن)" aria-label="توضیحات ${esc(name || 'بیمار')}">📝 توضیحات<span class="nt3c"></span></button>` }
function paintPatientNotesCount(b) { const n = patientNotesState.n[b.dataset.nt3], c = b.querySelector('.nt3c'); const v = n ? ' (' + formatNumber(n) + ')' : ''; if (c && c.textContent !== v) c.textContent = v; b.classList.toggle('has', !!n) }
async function loadPatientNoteCounts() { if (!currentRole || currentRole === 'lab') return; if (patientNotesState.busy) { patientNotesState.again = true; return }
  const now = Date.now(), ids = [...new Set([...document.querySelectorAll('[data-nt3]')].map(b => b.dataset.nt3).filter(id => id && !(patientNotesState.at[id] > now - 60000)))].slice(0, 400);
  document.querySelectorAll('[data-nt3]').forEach(paintPatientNotesCount); if (!ids.length) return;
  patientNotesState.busy = true; try { const r = await api('nt3', { op: 'counts', ids }, { prio: 'bg', timeout: 15000 }); ids.forEach(id => { patientNotesState.n[id] = (r.n || {})[id] || 0; patientNotesState.at[id] = Date.now() }); document.querySelectorAll('[data-nt3]').forEach(paintPatientNotesCount) }
  catch (e) { } finally { patientNotesState.busy = false; if (patientNotesState.again) { patientNotesState.again = false; setTimeout(loadPatientNoteCounts, 300) } } }
function addPatientNotesButtons() { if (!currentRole || !NOTE_WRITER_ROLES[currentRole]) return;
  document.querySelectorAll('.acts [data-file]').forEach(f => { const a = f.closest('.acts'); if (!a || a.closest('.sheet,button,#pfSheet') || a.querySelector('[data-nt3]')) return; const id = f.dataset.file; if (!id) return; a.insertAdjacentHTML('beforeend', patientNotesButtonHtml(id, f.dataset.fname || '')) });
  loadPatientNoteCounts() }
__onReady(()=>{{ let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(addPatientNotesButtons, 250) }).observe(document.body, { childList: true, subtree: true }) }});
/* the notes sheet */
function openPatientNotesSheet(plan, name) { if (!plan) return;
  openHtmlSheet('nt3Sheet', `<h3>توضیحات${name ? ' · ' + esc(name) : ''}</h3><p class="note">هر توضیح با نام نویسنده، زمان و کارتابلی که از آن نوشته شده. برای نوشتن «+ توضیح» را بزنید؛ کنار کادر متن، میکروفون برای گفتن هست.</p>
    ${stageNotesPanelHtml(plan, ROLE_NOTE_STAGE[currentRole] || '', { name: name || '' })}<div class="btns"><button class="btn ghost" type="button" data-fxclose="nt3Sheet" style="flex:1">بستن</button></div>`);
  const sh = $('nt3Sheet'); if (sh && sh.nextElementSibling) document.body.appendChild(sh);
  const sec = document.querySelector('#nt3Sheet .pk3n'); if (sec) { sec.dataset.pk3open = '1'; fillStageNotesPanel(sec, true) } }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-nt3]'); if (!t) return; e.preventDefault(); e.stopPropagation(); openPatientNotesSheet(t.dataset.nt3, t.dataset.ntn || '') }, true);});
/* the count follows a saved / edited / deleted note */
function refreshNoteCountAfterNoteSave(action, payload, opt, next) { const r = next(action, payload, opt);
  try { if (action === 'fxNote' && payload && ['add', 'edit', 'del'].includes(payload.op) && r && r.then) r.then(() => { delete patientNotesState.at[payload.id]; loadPatientNoteCounts() }).catch(() => { }) } catch (e) { } return r }

/* (4) the storekeeper */
function openPatientNotesSearch() { openHtmlSheet('nt3Find', `<h3>توضیحات بیمار</h3><label class="f">نام بیمار یا شماره پرونده<input id="nt3Q" autocomplete="off" maxlength="60" placeholder="دست‌کم دو حرف"></label><div class="nt3res" id="nt3Res"></div>
  <div class="btns"><button class="btn ghost" type="button" data-fxclose="nt3Find" style="flex:1">بستن</button></div>`); { const sh = $('nt3Find'); if (sh && sh.nextElementSibling) document.body.appendChild(sh) } setTimeout(() => { try { $('nt3Q').focus() } catch (e) { } }, 60) }
__onReady(()=>{{ let t = 0, seq = 0; document.addEventListener('input', e => { if (!e.target || e.target.id !== 'nt3Q') return; clearTimeout(t); const q = toEnglishDigits(e.target.value).trim(), my = ++seq;
  t = setTimeout(async () => { const box = $('nt3Res'); if (!box) return; if (q.length < 2) { box.innerHTML = ''; return } box.innerHTML = '<p class="note">در حال جستجو…</p>';
    try { const r = await api('nt3', { op: 'find', q }); if (my !== seq) return; const L = r.items || [];
      box.innerHTML = L.length ? L.map(x => `<button type="button" class="nt3row" data-nt3="${esc(x.id)}" data-ntn="${esc(x.name)}"><b>${esc(x.name || '—')}</b><small>${x.file ? 'پرونده ' + esc(toPersianDigits(x.file)) : 'بدون شماره پرونده'}</small></button>`).join('') : '<p class="note">بیماری با این مشخصات پیدا نشد.</p>' }
    catch (err) { if (my === seq) box.innerHTML = `<p class="msg err">${esc(err.message)}</p>` } }, 300) }) }
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('.htile[data-tile="nt3"]'); if (!t) return; e.preventDefault(); e.stopPropagation(); openPatientNotesSearch() }, true);});
