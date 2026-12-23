/* in the patient file: an «OPG / CBCT» button in the head; the images tab opens radiographs in the zoom viewer */
const a9Btn = F => { const X = (F || []).filter(f => A9.xr.includes(f.kind)); return X.length ? `<button type="button" class="btn sm ghost a9b" data-a9pick="1">📷 OPG / CBCT (${fa(X.length)})</button>` : '' };
function addFileRadiographButton() { if (!PF || !PF.j) return; const kv = document.querySelector('#pfSheet .pf-head .kv'); const b = a9Btn(PF.j.files); if (kv && b && !kv.querySelector('[data-a9pick]')) kv.insertAdjacentHTML('beforeend', `<span>گرافی</span><span>${b}</span>`) }

function a9Pick(F) { const X = (F || []).filter(f => A9.xr.includes(f.kind)); if (!X.length) return; if (X.length === 1) return a9View(X[0].id);
  const s = mkSheet('a9pSh', `<h3>عکس‌های گرافی</h3><div class="a9xrl">${X.map(f => `<button type="button" class="a9th" data-a9v="${esc(f.id)}">${f.thumb ? `<img src="${esc(f.thumb)}" alt="">` : '<i>PDF</i>'}<small>${a9Kind(f.kind)} · ${esc(jd(f.at))}</small></button>`).join('')}</div><div class="btns"><button type="button" class="btn ghost" id="a9pX">بستن</button></div>`); s.hidden = false }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-a9pick],#a9pX,[data-imv]'); if (!t) return;
  if (t.id === 'a9pX') { $('a9pSh').hidden = true; return }
  if (t.dataset.a9pick) { e.preventDefault(); e.stopPropagation(); const inPf = !!t.closest('#pfSheet'); a9Pick(inPf ? (PF && PF.j && PF.j.files) : (SURG && SURG.files)); return }
  if (t.dataset.imv && PF && PF.j) { const f = (PF.j.files || []).find(x => x.id === t.dataset.imv); if (f && A9.xr.includes(f.kind) && f.mime !== 'application/pdf') { e.preventDefault(); e.stopPropagation(); a9View(f.id) } } }, true);});
/* surgery day: the same button next to the patient's name */
function showSurgeryFilesButton(x){try { const old = document.querySelector('#sgMeta ~ .a9b, #sgMed ~ .a9b'); if (old) old.remove(); surgeryFile(x.id).then(j => { if (!SURG || SURG.id !== x.id) return; SURG.files = j.files || []; const b = a9Btn(SURG.files); if (b) $('sgMed').insertAdjacentHTML('afterend', b) }).catch(() => { }) } catch (e) { }}
