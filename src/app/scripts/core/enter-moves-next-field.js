/* ---------- cl15 #7 (owner, 2026-12-12): in every cartable Enter moves to the next field ----------
   Enter in a text box or a menu → the next visible field of the same sheet / page; after the last field the save button gets the focus (it is
   not pressed): a second Enter saves. Multi-line boxes (textarea) keep Enter as a new line. Handlers that already use Enter (search bars,
   dialogs, the dropdown list, the consultant form, the paper-file editor) run first and stop it (defaultPrevented), or are skipped below. */
const ENTER_KEY_FIELD_SELECTOR = 'input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=reset]):not([type=file]):not([type=image]):not([type=range]):not([type=color]),select,textarea';
const isFieldReachable = el => !!(el && el.offsetParent !== null && !el.disabled && !el.readOnly && !el.closest('[hidden]'));
function enterNavigationRoot(t) { return t.closest('.sheet:not([hidden])') || t.closest('[id^="view"]') || document.body }
/* the save button of a sheet / page: a primary button, else one whose text is a save / confirm word */
function findSheetSaveButton(R) { const B = [...R.querySelectorAll('button,input[type=submit]')].filter(b => isFieldReachable(b) || (b.offsetParent !== null && !b.disabled));
  return B.find(b => b.classList.contains('primary')) || B.find(b => /ثبت|ذخیره|ارسال|تأیید|تایید|ادامه/.test(b.textContent || b.value || '')) || null }
function focusSheetSaveButton(R, t) { const b = findSheetSaveButton(R); if (b) { try { b.focus({ preventScroll: false }); b.scrollIntoView({ block: 'nearest' }) } catch (e) { } return true } if (t) t.blur(); return false }
__onReady(()=>{document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.defaultPrevented || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
  const t = e.target; if (!t || !t.matches || !t.matches(ENTER_KEY_FIELD_SELECTOR) || t.tagName === 'TEXTAREA') return;
  if (t.type === 'password' || t.type === 'search' || typeof t.onkeydown === 'function' || t.closest('#viewLogin,#uxAskSh,.i2bar,.mrbar,#l6fp,[data-noenter]')) return;
  const R = enterNavigationRoot(t); if (!R || R === document.body && !document.querySelector('[id^="view"]:not([hidden])')) return;
  const L = [...R.querySelectorAll(ENTER_KEY_FIELD_SELECTOR)].filter(isFieldReachable), i = L.indexOf(t); if (i < 0) return;
  e.preventDefault(); const n = L[i + 1];
  if (n) { n.focus(); if (n.tagName === 'INPUT' && n.select) try { n.select() } catch (x) { } } else focusSheetSaveButton(R, t) });});
