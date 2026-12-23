/* the window drafts live on the device (3 hours): kept ones (windowDrafts.drafts) and the live text of an open window, so a closed tab keeps it too */
const SHEET_DRAFT_KEY_PREFIX = 'implantM4Bd:', getSheetDraftKey = w => SHEET_DRAFT_KEY_PREFIX + w + ':' + currentRole;
const readSheetDrafts = w => { try { return JSON.parse(localStorage.getItem(getSheetDraftKey(w)) || '{}') || {} } catch (e) { return {} } }, writeSheetDrafts = (w, o) => { try { localStorage.setItem(getSheetDraftKey(w), JSON.stringify(o)) } catch (e) {} };
function persistSheetDrafts() { const o = {}; windowDrafts.drafts.forEach((v, k) => { if (Date.now() - v.at < 3 * 3600e3) o[k] = v }); writeSheetDrafts('kept', o) }
function saveLiveSheetValues(sh) { try { const s = windowDrafts.snap.get(sh); if (!s) return; const L = readSheetDrafts('live'); if (!isSheetDirty(sh)) { if (L[s.head]) { delete L[s.head]; writeSheetDrafts('live', L) } return }
  const now = readWindowValues(sh), v = {}; for (const k in now) if (now[k] !== (s.vals[k] ?? '') && String(now[k]).trim() !== '') v[k] = { from: s.vals[k] ?? '', to: now[k] }; L[s.head] = { v, at: Date.now() }; writeSheetDrafts('live', L) } catch (e) {} }
__onReady(()=>{setInterval(() => { try { if (currentRole) ['rcSheet', 'pfSheet'].forEach(id => { const sh = $(id); if (sh && !sh.hidden) saveLiveSheetValues(sh) }) } catch (e) {} }, 4000);
addEventListener('pagehide', () => { try { ['rcSheet', 'pfSheet'].forEach(id => { const sh = $(id); if (sh && !sh.hidden) saveLiveSheetValues(sh) }) } catch (e) {} });
/* a window closed after its work was sent: no draft stays behind */
new MutationObserver(M => M.forEach(m => { const sh = m.target; if (!sh || !['rcSheet', 'pfSheet'].includes(sh.id) || !sh.hidden || m.oldValue !== null) return; try { const s = windowDrafts.snap.get(sh); if (!s) return; const L = readSheetDrafts('live'); if (L[s.head]) { delete L[s.head]; writeSheetDrafts('live', L) } if (windowDrafts.drafts.has(s.head)) persistSheetDrafts() } catch (e) {} })).observe(document.body, { attributes: true, attributeFilter: ['hidden'], attributeOldValue: true, subtree: true });});
/* paper file: device draft every few seconds; the next opening offers it back */
const PAPER_FILE_DRAFT_KEY_PREFIX = 'implantM4A6:', getPaperFileDraftKey = S => PAPER_FILE_DRAFT_KEY_PREFIX + currentRole + ':' + ((S && S.id) || 'new');
function deleteArchiveFormDraft(S) { try { localStorage.removeItem(getPaperFileDraftKey(S)) } catch (e) {} }
function saveArchiveFormDraft() { try { if (!paperFile || !paperFile.dirty || !isElementVisible('viewArc6')) return; const o = {}; for (const k of Object.keys(paperFile)) { if (k === 'j' || k === 'back') continue; const v = paperFile[k]; o[k] = v instanceof Set ? { __set: [...v] } : v }
    localStorage.setItem(getPaperFileDraftKey(paperFile), JSON.stringify({ at: Date.now(), when: toJalaliDate(new Date()).slash, s: o })) } catch (e) {} }
__onReady(()=>{setInterval(saveArchiveFormDraft, 3000); addEventListener('pagehide', saveArchiveFormDraft); document.addEventListener('visibilitychange', saveArchiveFormDraft);});
/* after a save (or a stopped one): the draft goes when that form is no longer open */
function dropDraftOfClosedPaperFile(S) { try { if (S && (!paperFile || paperFile !== S || !isElementVisible('viewArc6'))) deleteArchiveFormDraft(S) } catch (e) {} }
