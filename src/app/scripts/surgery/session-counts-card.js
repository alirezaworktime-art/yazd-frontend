/* ---------- patient file: «تعداد آنکاوری و هیلینگ» of each recorded surgery session (owner, 2026-12-23) ----------
   The assistant, reception, the consultant and the manager change either number at any time (server surgery/session-counts.js, action surgCounts). The patient's
   cost, invoice and balance follow, and a doctor's share of the healing when the manager has set one; the uncovery visits and the doctor's uncovery share follow the
   bases really uncovered. An empty number = automatic. */
const canSetSessionCounts = () => ['staff', 'surgery', 'consultant', 'manager'].includes(currentRole);
/* how many of the uncoveries are the free ones of a re-implant (freeReimplantUncoveries), beside their count; nothing when none is */
const freeUncoveryText = n => n ? '، کاشت مجدد رایگان: ' + formatNumber(n) : '';
/* the numbers of a recorded session: automatic and charged, and the free ones of each (autoFree, free); null = this session is corrected in «اصلاح جلسه‌ی جراحی» only (recorded before this count, or on paper) */
function recordedSessionCounts(ss) { if (!ss || ss.arc || !Number(ss.ci) || !Number(ss.ucv)) return null; const S = restorePlanSections(ss.s || {}), units = planImplantCount(S), auto = units - coverFreeBases(ss, S), byCount = !!Number(ss.hlr);
  const unc = units - uncoveryFreeBases(ss, S); return units || unc || (byCount && parseNumber(ss.hl)) ? { units, auto, unc, autoFree: freeReimplantUncoveries(Object.assign({}, ss, { ucn: null }), S), free: freeReimplantUncoveries(ss, S), byCount, heal: byCount ? parseNumber(ss.hl) : 0, byBase: !byCount && parseNumber(ss.hl) > 0 } : null }
/* the counts as works of the session, for «سیر درمان» and the PDFs: [name, count] */
const listSessionCountWorks = c => c ? [['آنکاوری', formatNumber(c.unc) + ' عدد' + freeUncoveryText(c.free)]].concat(c.byCount ? [['هیلینگ', formatNumber(c.heal) + ' عدد']] : []) : [];
/* «سیر درمان»: uncovery and healing, each on its own line among the works of its surgery session, for every role that sees the file; the button that changes them only for the roles that may (owner, 2026-12-25) */
function showSessionCountsInTimeline() { document.querySelectorAll('#pfBody .sescntl').forEach(x => x.remove()); if (!currentPatientFile || !currentPatientFile.j || currentPatientFile.sess || (currentPatientFile.tab || 'tl') !== 'tl') return; const can = canSetSessionCounts();
  (((currentPatientFile.j.surg || {}).sessions) || []).forEach((ss, i) => { const c = recordedSessionCounts(ss), el = c && surgerySessionTimelineEntry(i + 1); if (!el) return;
    insertSurgerySessionLines(el, `${listSessionCountWorks(c).map(w => `<li class="sescntl">${w.join(' — ')}</li>`).join('')}${can ? `<li class="sescntl sescntb"><button type="button" class="btn sm ghost" data-sescnt="${i + 1}">تغییر تعداد ${c.byCount ? 'آنکاوری و هیلینگ' : 'آنکاوری'}</button></li>` : ''}`) }) }
/* the change of the surgery cost: the same formula as the surgery day (surgActual, cash discount) before and after */
function calcSessionCountsDifference(j, n, uc, hl) { const rec = fromDoc(j.id, j.data || {}), S0 = (j.surg || {}).sessions || [], S1 = JSON.parse(JSON.stringify(S0)), x = S1[n - 1]; if (uc === null) delete x.ucn; else x.ucn = uc; if (Number(x.hlr)) x.hl = hl;
  const cost = L => { const a0 = surgActual(rec, L); return Math.round(surgeryNetAfterCashDiscount(rec, a0)) }; return cost(S1) - cost(S0) }
/* the dialog: a box of its own for each number, a healing not charged by count says why it has none (owner, 2026-12-25) */
async function changeSessionCounts(n) { const { id } = currentPatientFile, j = Object.assign({ id }, currentPatientFile.j), sg = j.surg || {}, S = sg.sessions || [], ss = S[n - 1], c = recordedSessionCounts(ss); if (!c) return;
  const v = await askDialog({ title: 'تغییر تعداد · جلسه‌ی ' + formatNumber(n), msg: 'خالی = تعداد خودکار.', ok: 'ادامه',
    fields: [{ box: 'آنکاوری', k: 'uc', l: 'تعداد آنکاوری (خودکار ' + formatNumber(c.auto) + freeUncoveryText(c.autoFree) + ')', type: 'num', v: formatNumber(c.unc), note: 'هزینه‌ی بیمار عوض می‌شود؛ نوبت‌ها و سهم پزشک از آنکاوری نه.' },
      c.byCount ? { box: 'هیلینگ', k: 'hl', l: 'تعداد هیلینگ (خودکار ' + formatNumber(c.units) + ')', type: 'num', v: formatNumber(c.heal), note: 'هزینه‌ی بیمار و سهم پزشک از هیلینگ (اگر مدیر تعیین کرده باشد) عوض می‌شود.' }
        : { box: 'هیلینگ', type: 'html', html: `<p class="note" data-cntwhy>${c.byBase ? 'هیلینگ این جلسه امانی است و پایه‌به‌پایه ثبت شده؛ از «اصلاح جلسه‌ی جراحی» عوض می‌شود.' : 'این جلسه بدون هزینه‌ی هیلینگ ثبت شده است؛ در «اصلاح جلسه‌ی جراحی» تیک «هزینه هیلینگ» را بزنید.'}</p>` }] }); if (!v) return;
  const get = (t, a) => t === '' || t === undefined ? a : /^\d{1,2}$/.test(t) ? Number(t) : NaN, un = get(v.uc, c.auto), hn = c.byCount ? get(v.hl, c.units) : 0;
  if (Number.isNaN(un) || Number.isNaN(hn)) { toast('تعداد باید عددی از ۰ تا ۹۹ باشد.', 1); return } if (un === c.unc && hn === c.heal) { toast('تعداد همان است؛ تغییری نکرد.'); return }
  const uc = un === c.auto ? null : un, d = calcSessionCountsDifference(j, n, uc, hn), what = [un !== c.unc ? `آنکاوری از ${formatNumber(c.unc)} به ${formatNumber(un)}` : '', hn !== c.heal ? `هیلینگ از ${formatNumber(c.heal)} به ${formatNumber(hn)}` : ''].filter(Boolean).join(' · ');
  if (!Number.isFinite(d)) { toast('هزینه‌ی جراحی این بیمار حساب نشد؛ صفحه را تازه کنید.', 1); return }
  if (!await askDialog({ title: 'ثبت تعداد جلسه‌ی ' + formatNumber(n), msg: what + ' — ' + (d ? `هزینه‌ی جراحی ${formatNumber(Math.abs(d))} تومان ${d > 0 ? 'بیشتر' : 'کمتر'} می‌شود.` : 'هزینه‌ی جراحی عوض نمی‌شود.'), ok: 'ثبت' })) return;
  const by = (($('rc_asst') || {}).value || currentUserName || ROLE_LBL[currentRole] || ''), seen = { s: surgerySessionMarks(S) }; if (sg.actual != null && sg.actual !== '') seen.a = Number(sg.actual);
  const r = await api('surgCounts', { id, n, ...(un !== c.unc ? { uc } : {}), ...(hn !== c.heal ? { hl: hn } : {}), delta: d, prs: sessionsProsthesisShare(fromDoc(id, j.data || {}), S), exact: countedExact(fromDoc(id, j.data || {})), seen, cnt: 3, by, sendId: uuid() });
  toast(r.same ? 'تعداد همان بود؛ تغییری نکرد.' : 'تعداد جلسه‌ی ' + formatNumber(n) + ' ثبت شد.'); pollQueue(true); if (currentPatientFile && currentPatientFile.id === id) openFile(id); if (r.warn) askDialog({ title: 'حسابداری را بررسی کنید', msg: r.warn, ok: 'متوجه شدم', cancel: 'بستن' }) }
__onReady(()=>{document.addEventListener('click', async e => { const b = e.target.closest && e.target.closest('[data-sescnt]'); if (!b || !currentPatientFile) return; e.preventDefault(); b.disabled = true; try { await changeSessionCounts(Number(b.dataset.sescnt)) } catch (err) { toast(err.message, 1) } finally { b.disabled = false } });});
