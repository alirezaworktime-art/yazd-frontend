/* ---------- m21 (owner, 2026-11-13): writing with a pen on tablets (pen notes «توضیح با قلم», the lab-order handwriting page, the signature pad). Before: the palm resting on the screen scrolled the page or the window, text got selected, and when the palm was lifted (or touched the pad) the pen stroke was cut or jumped. Now, for the three pads: (1) one pointer draws at a time; while a pen is near (seen in the last 10 s) finger/palm touches on the pad are ignored, and a pen takes over from a touch; lifting any other finger no longer ends the stroke; leaving the pad edge no longer ends it; (2) while a pad is open and a pen is in use, touches do not scroll the page; (3) while a pad is open nothing but input boxes can be selected, no long-press menu, no drag. Client only. ---------- */
const penInput = { ids: ['fxNtCv', 'h9C', 'sgnPad', 'sgnFull'], act: null, pen: 0 };
const findDrawingPad = t => t && t.id && penInput.ids.includes(t.id) ? t : null;
const isDrawingPadVisible = () => penInput.ids.some(id => { const c = document.getElementById(id); return c && c.isConnected && c.getClientRects().length > 0 });
const wasPenUsedRecently = () => Date.now() - penInput.pen < 10000;
const updatePenModeClass = () => { const on = isDrawingPadVisible(); if (document.documentElement.classList.contains('m21pen') !== on) document.documentElement.classList.toggle('m21pen', on); return on };
__onReady(()=>{['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'pointerleave', 'pointerout', 'lostpointercapture'].forEach(type => document.addEventListener(type, e => {
  if (e.pointerType === 'pen') penInput.pen = Date.now();
  if (type === 'pointerdown') updatePenModeClass();
  const cv = findDrawingPad(e.target); if (!cv) { return }
  const stop = () => { e.stopImmediatePropagation(); if (type === 'pointerdown' || type === 'pointermove') e.preventDefault() }, a = penInput.act && penInput.act.cv === cv && cv.isConnected ? penInput.act : (penInput.act = null);
  if (type === 'pointerdown') {
    if (e.pointerType === 'touch' && wasPenUsedRecently()) return stop(); /* palm while a pen is in use */
    if (a) { if (a.id === e.pointerId) return; if (!(e.pointerType === 'pen' && a.type !== 'pen')) return stop(); /* second finger */
      try { cv.dispatchEvent(new PointerEvent('pointerup', { pointerId: a.id, pointerType: a.type, bubbles: false })) } catch (x) { } /* the pen takes over: close the touch stroke */ }
    penInput.act = { cv, id: e.pointerId, type: e.pointerType }; try { const s = getSelection(); if (s && s.rangeCount && !s.isCollapsed) s.removeAllRanges() } catch (x) { } return }
  if (type === 'pointerleave' || type === 'pointerout') { if (a) return stop(); return } /* the stroke ends on pointerup, not at the edge */
  if (a && e.pointerId !== a.id) return stop();
  if (!a && type === 'pointermove' && e.pointerType === 'touch' && wasPenUsedRecently()) return stop();
  if (a && (type === 'pointerup' || type === 'pointercancel' || type === 'lostpointercapture')) { if (type === 'lostpointercapture') { try { cv.dispatchEvent(new PointerEvent('pointerup', { pointerId: a.id, pointerType: a.type, bubbles: false })) } catch (x) { } } penInput.act = null }
}, true));
/* no page scroll from the palm while writing */
document.addEventListener('touchmove', e => { if (!(penInput.act || wasPenUsedRecently())) return; if (!isDrawingPadVisible()) return; const t = e.target, inPad = !!findDrawingPad(t); if (!inPad && !penInput.act && t && t.closest && t.closest('input,textarea,select')) return; if (e.cancelable) e.preventDefault() }, { passive: false, capture: true });
document.addEventListener('touchstart', e => { if (findDrawingPad(e.target) && e.cancelable) e.preventDefault() }, { passive: false, capture: true });
['selectstart', 'contextmenu', 'dragstart'].forEach(type => document.addEventListener(type, e => { if (!isDrawingPadVisible()) return; const t = e.target && e.target.nodeType === 3 ? e.target.parentNode : e.target; if (t && t.closest && t.closest('input,textarea,[contenteditable]')) return; if (type === 'contextmenu' && !(findDrawingPad(t) || penInput.act || wasPenUsedRecently())) return; e.preventDefault() }, true));});
