/* ---------- cl15 #8 (owner, 2026-12-12): a file the manager deleted completely is dropped from this device too ----------
   The server refuses any write for a deleted file with gone: 1 (yazd-backend archive/190). This device then removes that file from the
   unsent outbox, the lists, the cached cartables (implantQ:<role>) and every saved draft that names it, so it can never come back. */
function cl15Drop(id) { id = String(id || ''); if (!id) return;
  try { const n0 = OUTBOX.length; OUTBOX = OUTBOX.filter(o => !(o.id === id || o.pid === id || (o.payload && (o.payload.id === id || (o.payload.record && o.payload.record.id === id))))); if (OUTBOX.length !== n0) { SENDING.delete(id); saveOutbox(); try { obBar() } catch (e) { } } } catch (e) { }
  try { ARCHIVE = ARCHIVE.filter(d => d.id !== id) } catch (e) { }
  try { QITEMS = QITEMS.filter(x => x.id !== id) } catch (e) { }
  try { for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (!k || k === 'implantOutbox' || k === 'implantAuth') continue; const v = localStorage.getItem(k) || '';
      if (k.indexOf(id) >= 0) { localStorage.removeItem(k); continue }
      if (/^implantQ:/.test(k) && v.indexOf(id) >= 0) { try { const q = JSON.parse(v); if (q && Array.isArray(q.items)) { q.items = q.items.filter(x => x && x.id !== id); localStorage.setItem(k, JSON.stringify(q)) } else localStorage.removeItem(k) } catch (e) { localStorage.removeItem(k) } } } } catch (e) { }
  try { if (typeof renderList === 'function' && !$('viewList').hidden) renderList() } catch (e) { } }
{ const _f = rqCall; rqCall = async function () { const j = await _f.apply(this, arguments); try { if (j && j.gone && j.id) { cl15Drop(j.id); if (!j.error) j.error = 'این پرونده حذف شده است.' } } catch (e) { } return j } }
/* the manager's own device: drop it at once after «حذف کامل» */
{ const _d = m33Del; m33Del = async function (id) { const r = await _d.apply(this, arguments); try { if (!(ARCHIVE || []).some(d => d.id === id)) cl15Drop(id) } catch (e) { } return r } }
