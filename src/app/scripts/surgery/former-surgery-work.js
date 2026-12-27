/* ---------- surgery form: the work already done, marked and for reading only (owner, 2026-12-26) ----------
   The plan stays at the top. Under it one card per former session of this file, and of the former files it is linked to (h.prev); on the tooth charts the teeth
   and areas done before carry a tick. It lives in surgeryDay.former only: never in surgeryDay.prev, s, imp or need, so it is not counted in the session number,
   the cost, the invoice, the shares, the stock or the duplicate checks, and it ends with the sheet of its patient. */
const FORMER_FILES_LIMIT = 5;
/* the linked former files, the newest first; a file with another national id ends the chain (end = 'other'): the work of another patient is never shown;
   a deleted file ends it too (end = 'gone' when nothing could be read) */
const isFileMissingError = e => /پیدا نشد/.test(String((e && e.message) || ''));
/* two files with different national ids are of two patients; an empty one says nothing */
const isOtherNationalId = (a, b) => { const digits = v => toEnglishDigits(String(v || '')).replace(/\D/g, ''); return !!digits(a) && !!digits(b) && digits(a) !== digits(b) };
const fileNationalId = j => ((j.data || {}).h || {}).nid || j.nid;
async function readFormerFiles(id, nid) { const list = [], seen = new Set();
  while (id && !seen.has(id) && list.length < FORMER_FILES_LIMIT) { seen.add(id); let j; try { j = await api('get', { id }, { prio: 'bg', timeout: 12000 }) } catch (e) { if (!isFileMissingError(e)) throw e; return { list, end: list.length ? '' : 'gone' } }
    if (isOtherNationalId(nid, fileNationalId(j))) return { list, end: 'other' }; list.push(Object.assign({}, j, { id })); id = ((j.data || {}).h || {}).prev || '' }
  return { list, end: '' } }
const formerFileTitle = f => { const h = (f.data || {}).h || {}, day = f.jalali || h.date || ''; return 'پرونده‌ی قبلی' + (h.file ? ' ' + toPersianDigits(h.file) : '') + (day ? ' · ' + toPersianDigits(day) : '') };
/* what each session did, per section: units = the marked teeth and areas (a base that failed and was not replaced is not done), text = the same words as the file */
function collectSessionWorks(sessions, from) { return (sessions || []).map((ss, i) => { const S = restorePlanSections(ss.s || {}), im = ss.imp || {}, day = formatJalaliDate(ss.at), title = (from ? from + ' · ' : '') + 'جلسه‌ی ' + formatNumber(ss.n || i + 1) + (day ? ' · ' + toPersianDigits(day) : ''), secs = {};
    PLAN_SECTIONS.filter(x => isSectionUsed({ s: S, brand: 'ko', pay: {} }, x)).forEach(x => { const s = S[x.id], bad = onKeys(s.sel).filter(k => isFailedBase(im[k]));
      secs[x.id] = { units: onKeys(s.sel).concat(onKeys(s.isel)).filter(k => !bad.includes(k) && (x.kind !== 'teeth' || isTooth(k))), text: (describePlanSection(S, x) || '') + (bad.length ? ' — ناموفق، کاشته نشد: ' + toothTxt(bad) : '') } });
    return { ss, title, secs } }) }
/* the plan after its sessions, for reading: a base that failed and was not replaced is still to be done */
function planLeftAfterSessions(planS, sessions) { const L = getRemainingPlanSections(planS, sessions), placed = new Set(), failed = new Set(); L.imp.sp = [];
  (sessions || []).forEach(ss => Object.entries(ss.imp || {}).forEach(([k, m]) => (isFailedBase(m) ? failed : placed).add(k)));
  failed.forEach(k => { if (!placed.has(k) && planS.imp && planS.imp.sel[k]) L.imp.sel[k] = true }); return L }
/* one session: its works, other services and counts, then its note and team; no amounts */
function sessionWorkCardHtml(w) { const L = listSurgerySessionTimelineLines(w.ss), foot = []; while (L.length && /^(توضیحات|جراح|دستیار): /.test(L[L.length - 1])) foot.unshift(L.pop());
  const A = L.concat(listOtherServiceLines(w.ss), listSessionCountWorks(recordedSessionCounts(w.ss)).map(c => c.join(' — ')));
  const line = t => esc(t.replace(/\u2066[^\u2069]*\u2069/g, m => m.replace(/ /g, '\u00a0'))); /* a brand or a size (Ø × L) stays on one line */
  return `<article class="fwork"><h3>✓ ${esc(w.title)}</h3>${A.length ? `<ul>${A.map(t => `<li>${line(t)}</li>`).join('')}</ul>` : '<p class="note">کار جراحی ثبت نشده.</p>'}${foot.map(t => `<p class="note">${esc(t)}</p>`).join('')}</article>` }
const sessionWorksHtml = (sessions, none) => sessions && sessions.length ? `<div class="fworks">${collectSessionWorks(sessions).reverse().map(sessionWorkCardHtml).join('')}</div>` : none ? `<p class="note">${none}</p>` : '';
/* the state of reading the linked files: being read, not read (try again), another patient */
const formerFilesStateHtml = st => st === 'load' ? '<p class="note" role="status">در حال خواندن پرونده‌ی قبلی…</p>' : st === 'err' ? '<p class="msg err">پرونده‌ی قبلی خوانده نشد. <button type="button" class="btn sm ghost" data-formerretry>تلاش دوباره</button></p>'
  : st === 'other' ? '<p class="msg err">کد ملی پرونده‌ی قبلی با این پرونده یکی نیست؛ کارهای آن نشان داده نمی‌شود.</p>' : st === 'gone' ? '<p class="note">پرونده‌ی قبلی حذف شده است.</p>' : '';

/* ----- the surgery form ----- */
function startFormerSurgeryWork() { const S = surgeryDay; S.former = { files: [], state: '', works: collectSessionWorks(S.prev) }; readFormerFilesOfSurgery(S) }
function readFormerFilesOfSurgery(S) { const h = S.rec.h || {}; if (!h.prev || !HAS_SERVER) return; S.former.state = 'load';
  readFormerFiles(h.prev, h.nid).then(r => { S.former = { files: r.list, state: r.end, works: r.list.flatMap(f => collectSessionWorks((f.surg || {}).sessions, 'پرونده‌ی قبلی')).concat(collectSessionWorks(S.prev)) } }, () => { S.former.state = 'err' })
    .then(() => { if (surgeryDay === S) { renderFormerSurgeryWork(); markFormerWorkOnOpenSections() } }) }
/* also run for a sheet without former work (first session, paper file): the card of the patient before goes away */
function renderFormerSurgeryWork() { const c = $('sgFormer'); if (!c) return; const F = surgeryDay && !surgeryDay.arc && surgeryDay.former, own = F ? surgeryDay.prev || [] : [];
  const h = !F || !(own.length || F.files.length || F.state) ? '' : `<h2>کارهای جراحی انجام‌شده</h2><p class="note">فقط برای دیدن؛ دوباره حساب نمی‌شود. روی نمودارها با <b class="wasdot">✓</b> سبز علامت خورده‌اند.</p>${sessionWorksHtml(own)}${F.files.map(f => `<h3 class="fworkh">${esc(formerFileTitle(f))}</h3>${sessionWorksHtml((f.surg || {}).sessions, 'در این پرونده جراحی ثبت نشده.')}`).join('')}${formerFilesStateHtml(F.state)}`;
  c.hidden = !h; if (c.dataset.h !== h) { c.innerHTML = h; c.dataset.h = h } }
/* when the tooth or area k of section id was done before («» = not done) */
function formerUnitTitle(id, k) { const F = surgeryDay && !surgeryDay.arc && surgeryDay.former; if (!F) return ''; const w = F.works.filter(x => x.secs[id] && x.secs[id].units.includes(k)); return w.length ? 'انجام‌شده: ' + w.map(x => x.title).join('، ') : '' }
/* what is left of this plan (text of the review), without the teeth and areas done in the linked former files. A base that failed there later, and was not replaced, is still to be done;
   a total count (GBR, jaws) names no tooth, so it stays: this plan may ask for more of it */
function dropFormerFileWork(left) { const F = surgeryDay && !surgeryDay.arc && surgeryDay.former, done = {}; if (!F) return left;
  F.files.slice().reverse().forEach(f => { const pr = f.pros || {}, fails = (pr.fails || []).filter(x => x && !x.end).concat(pr.stage === 'fail' && pr.fail ? pr.fail : []);
    collectSessionWorks((f.surg || {}).sessions).forEach(w => { Object.keys(w.secs).forEach(id => { const D = done[id] = done[id] || new Set(); w.secs[id].units.forEach(k => D.add(k)) }); Object.entries(w.ss.imp || {}).forEach(([k, m]) => { if (isFailedBase(m)) Object.values(done).forEach(D => D.delete(k)) }) });
    fails.forEach(x => (x.teeth || []).forEach(k => { if (done.imp) done.imp.delete(k) })) });
  Object.keys(done).forEach(id => done[id].forEach(k => ['sel', 'isel', 'icnt'].forEach(p => { if (left[id][p]) delete left[id][p][k] }))); return left }
/* a button of a chart, with the mark */
function markFormerUnit(h, id, k) { const t = formerUnitTitle(id, k); if (!t) return h; h = h.replace(' class="', ' class="was '); return / title="/.test(h) ? h.replace(' title="', ` title="${esc(t)} · `) : h.replace('<button ', `<button title="${esc(t)}" `) }
/* under the title of a section: what was done in it before (GBR and total counts have no tooth to mark) */
function formerSectionNote(id) { const F = surgeryDay && !surgeryDay.arc && surgeryDay.former, w = F ? F.works.filter(x => x.secs[id]) : []; return w.length ? `<p class="wasnote">${w.map(x => `<span><b>✓ ${esc(x.title)}:</b> ${esc(x.secs[id].text || 'انجام شد')}</span>`).join('')}</p>` : '' }
/* the linked file arrived while sections are open: marks only, nothing the user is typing is drawn again */
function markFormerWorkOnOpenSections() { document.querySelectorAll('#surgSecs [data-sid][data-k],#surgSecs [data-isid][data-ik]').forEach(b => { if (b.classList.contains('was')) return; const t = formerUnitTitle(b.dataset.sid || b.dataset.isid, b.dataset.k || b.dataset.ik); if (t) { b.classList.add('was'); b.title = t + (b.title ? ' · ' + b.title : '') } });
  document.querySelectorAll('#surgSecs [data-sec]').forEach(c => { const n = formerSectionNote(c.dataset.sec), o = c.querySelector('.wasnote'); if (o) o.remove(); if (n) c.querySelector('h2').insertAdjacentHTML('afterend', n) }) }
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-formerretry]'); if (!t) return; e.preventDefault(); if (t.closest('#sgFormer')) { if (surgeryDay) { readFormerFilesOfSurgery(surgeryDay); renderFormerSurgeryWork() } } else { readFormerFilesOfPlan(); renderFormerFileOnPlan() } });
