/* the window drafts live on the device (3 hours): kept ones (BD.drafts) and the live text of an open window, so a closed tab keeps it too */
const M4BD = 'implantM4Bd:', m4K = w => M4BD + w + ':' + ROLE;
const m4Get = w => { try { return JSON.parse(localStorage.getItem(m4K(w)) || '{}') || {} } catch (e) { return {} } }, m4Put = (w, o) => { try { localStorage.setItem(m4K(w), JSON.stringify(o)) } catch (e) {} };
function persistSheetDrafts() { const o = {}; BD.drafts.forEach((v, k) => { if (Date.now() - v.at < 3 * 3600e3) o[k] = v }); m4Put('kept', o) }
function saveLiveSheetValues(sh) { try { const s = BD.snap.get(sh); if (!s) return; const L = m4Get('live'); if (!isSheetDirty(sh)) { if (L[s.head]) { delete L[s.head]; m4Put('live', L) } return }
  const now = bdVals(sh), v = {}; for (const k in now) if (now[k] !== (s.vals[k] ?? '') && String(now[k]).trim() !== '') v[k] = { from: s.vals[k] ?? '', to: now[k] }; L[s.head] = { v, at: Date.now() }; m4Put('live', L) } catch (e) {} }
__onReady(()=>{setInterval(() => { try { if (ROLE) ['rcSheet', 'pfSheet'].forEach(id => { const sh = $(id); if (sh && !sh.hidden) saveLiveSheetValues(sh) }) } catch (e) {} }, 4000);
addEventListener('pagehide', () => { try { ['rcSheet', 'pfSheet'].forEach(id => { const sh = $(id); if (sh && !sh.hidden) saveLiveSheetValues(sh) }) } catch (e) {} });
/* a window closed after its work was sent: no draft stays behind */
new MutationObserver(M => M.forEach(m => { const sh = m.target; if (!sh || !['rcSheet', 'pfSheet'].includes(sh.id) || !sh.hidden || m.oldValue !== null) return; try { const s = BD.snap.get(sh); if (!s) return; const L = m4Get('live'); if (L[s.head]) { delete L[s.head]; m4Put('live', L) } if (BD.drafts.has(s.head)) persistSheetDrafts() } catch (e) {} })).observe(document.body, { attributes: true, attributeFilter: ['hidden'], attributeOldValue: true, subtree: true });});
/* paper file: device draft every few seconds; the next opening offers it back */
const M4A6 = 'implantM4A6:', m4A6Key = S => M4A6 + ROLE + ':' + ((S && S.id) || 'new');
function deleteArchiveFormDraft(S) { try { localStorage.removeItem(m4A6Key(S)) } catch (e) {} }
function saveArchiveFormDraft() { try { if (!A6 || !A6.dirty || !m4Vis('viewArc6')) return; const o = {}; for (const k of Object.keys(A6)) { if (k === 'j' || k === 'back') continue; const v = A6[k]; o[k] = v instanceof Set ? { __set: [...v] } : v }
    localStorage.setItem(m4A6Key(A6), JSON.stringify({ at: Date.now(), when: jalali(new Date()).slash, s: o })) } catch (e) {} }
__onReady(()=>{setInterval(saveArchiveFormDraft, 3000); addEventListener('pagehide', saveArchiveFormDraft); document.addEventListener('visibilitychange', saveArchiveFormDraft);});
/* after a save (or a stopped one): the draft goes when that form is no longer open */
function dropDraftOfClosedPaperFile(S) { try { if (S && (!A6 || A6 !== S || !m4Vis('viewArc6'))) deleteArchiveFormDraft(S) } catch (e) {} }
