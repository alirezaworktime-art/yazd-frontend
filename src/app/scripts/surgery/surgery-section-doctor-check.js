/* (3) item 8: a doctor picked in a card's «پزشک انجام‌دهنده» but with no tooth / area of theirs marked: that work is booked to the surgeon in
   accounting — said in the review before recording it (implants, All on X, overdenture and subperiosteal always stay with the surgeon) */
function _baseSurgeryAssistantMissing(ses) { try { if (!ses) return ''; const S = ses.s || {}, by = ses.by || '';
  const used = new Set(), skip = n => !n || n === by || n === 'پزشک کلینیک'; Object.values(ses.st || {}).forEach(m => Object.values(m || {}).forEach(v => used.add(v)));
  const A = new Set(); if (ses.asst && !skip(ses.asst) && !used.has(ses.asst)) A.add(ses.asst);
  /* td4: each card on its own — the doctor picked in a card with units must have some of that card's units marked */
  Object.entries(ses.sa || {}).forEach(([id, v]) => { const x = S[id]; if (skip(v) || !x || SURGEON_ONLY_SECTIONS.includes(id) || !listSectionUnits(x).length) return; if (!Object.values((ses.st || {})[id] || {}).includes(v)) A.add(v) });
  return [...A].join('، ') } catch (e) { return '' } }
/* surgeryAssistantMissingWork layer 1 (was app/scripts/surgery/surgery-day-gbr-totals.js) */
function surgeryAssistantMissingWork(ses) { let a = _baseSurgeryAssistantMissing.apply(this, arguments); try { const g = ses && ses.s && getGbrTotals(ses.s.gbr); if (g) { const f = normalizeGbrTotals(g, ses.by || ''), used = new Set(Object.keys(f.by).concat(Object.keys(f.sby)));
  const pen = new Set(); Object.values(ses.st || {}).forEach(m => Object.values(m || {}).forEach(n => pen.add(n)));
  const L = a ? String(a).split('، ') : [], v = (ses.sa || {}).gbr || ses.asst || ''; if (v && v !== ses.by && v !== 'پزشک کلینیک' && !used.has(v) && !pen.has(v) && !L.includes(v)) L.push(v); a = L.filter(n => n && !used.has(n)).join('، ') } } catch (e) { } return a }
function surgeryAssistantWarningHtml(ses) { const a = surgeryAssistantMissingWork(ses); return a ? `<p class="msg warn td1aw">⚠ برای «${esc(a)}» هیچ دندان یا ناحیه‌ای علامت نخورده است؛ کارهای بی‌علامت در حسابداری به نام جراح جلسه «${esc(ses.by || '')}» ثبت می‌شود. اگر او کاری انجام داده، «برگشت» را بزنید، در همان کارت او را در «پزشک انجام‌دهنده» انتخاب کنید و دندان‌ها/ناحیه‌هایش را روی نمودار بزنید.</p>` : '' } /* shown in «مرور جلسه» before «ثبت» — no extra click */
