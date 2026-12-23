/* ---------- lab15 #4 (owner, 2026-12-13): «ایجاد کار جدید» in two steps — ۱. the clinic (centers of «تعاریف › طرف حساب»), ۲. a doctor of that
   clinic only (its doctors under it). «پزشک تازه» adds a doctor under the chosen clinic. Billing stays as before (the center, lab/035 l5AcctOf). ---------- */
function renderLabClinicDoctorSelect() { const N = newLabOrder, s = $('l5nac'); if (!N || !s) return; const a = findLabAccount(N.acct), K = a ? listDoctorsOfCenter(a.id) : [], cur = ((labOrderDraft && labOrderDraft.h9 && labOrderDraft.h9.doc) || '').trim();
  let g = $('l15docG'); if (!g) { const g1 = s.closest('.grp'); if (!g1) return; g1.insertAdjacentHTML('afterend', '<div class="grp" id="l15docG"><span>۲. پزشک</span><div class="l15row"><select id="l15doc" aria-label="پزشک"></select><button type="button" class="btn sm ghost" id="l15docAdd">＋ پزشک تازه</button></div><small class="note" id="l15docH"></small></div>'); g = $('l15docG') }
  const sel = $('l15doc'), h = $('l15docH'), add = $('l15docAdd');
  if (!a) { sel.innerHTML = '<option value="">— اول کلینیک را انتخاب کنید —</option>'; sel.disabled = true; add.hidden = true; h.textContent = ''; return }
  sel.disabled = false; add.hidden = a.kind !== 'clinic';
  if (a.kind !== 'clinic') { sel.innerHTML = `<option value="${esc(a.name)}">${esc(a.name)}</option>`; sel.value = a.name; h.textContent = 'این طرف حساب خودش پزشک است.'; return }
  const names = K.map(k => k.name); if (cur && !names.includes(cur)) names.push(cur);
  sel.innerHTML = `<option value="">— پزشک «${esc(a.name)}» —</option>` + names.map(n => `<option value="${esc(n)}"${n === cur ? ' selected' : ''}>${esc(n)}</option>`).join('');
  h.textContent = K.length ? formatNumber(K.length) + ' پزشک برای این کلینیک تعریف شده است.' : 'برای این کلینیک پزشکی تعریف نشده؛ با «پزشک تازه» اضافه کنید.' }

__onReady(()=>{document.addEventListener('change', e => { if (!e.target || e.target.id !== 'l15doc' || !labOrderDraft || !labOrderDraft.h9) return; const v = e.target.value, i = findLabOrderDoctorInput(); labOrderDraft.h9.doc = v; if (i) i.value = v; if (newLabOrder) newLabOrder.autoDoc = '' });
document.addEventListener('click', async e => { if (!e.target || e.target.id !== 'l15docAdd') return; const N = newLabOrder, a = N && findLabAccount(N.acct); if (!a) return;
  const name = await promptDialog('نام پزشک', '', 'text', 'افزودن', 'پزشک تازه برای «' + a.name + '»'); if (!name || String(name).trim().length < 2) return;
  try { await api('lab5', { op: 'acctSave', x: { name: String(name).trim(), kind: 'doctor', clinic: a.name, parent: a.id, active: 1 } }); await loadLabBootData(true) } catch (er) { toast(er.message || 'ثبت نشد'); return }
  if (labOrderDraft && labOrderDraft.h9) labOrderDraft.h9.doc = String(name).trim(); const i = findLabOrderDoctorInput(); if (i) i.value = labOrderDraft.h9.doc; renderLabClinicDoctorSelect() });});
