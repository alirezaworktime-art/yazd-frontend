/* ---------- lab15 #5 (owner, 2026-12-13): patient-name search everywhere in the lab — one search at the top of every lab page (all works of
   the lab, the «جست‌وجوی کار» server search) and a «نام بیمار» filter above every table of a page that has no patient search of its own. ---------- */
const l15Norm = s => toEn(String(s || '')).replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/‌/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
function renderLabPatientSearchBar() { if (ROLE !== 'lab') return; const head = document.querySelector('#viewLab .qhead'); if (!head) return;
  const plain = !!(window.m40 && window.m40.plain && window.m40.plain()); let b = $('l15gq');
  if (plain) { if (b) b.closest('.l15g').remove(); return }
  if (!b) { head.insertAdjacentHTML('beforeend', '<div class="l15g"><input type="search" id="l15gq" placeholder="جست‌وجوی نام بیمار یا شماره کار در همه‌ی کارها" aria-label="جست‌وجوی نام بیمار در همه‌ی کارها" autocomplete="off" data-noenter="1"></div>') } }
__onReady(()=>{document.addEventListener('keydown', e => { if (e.key !== 'Enter' || !e.target || e.target.id !== 'l15gq') return; e.preventDefault(); const q = e.target.value.trim(); if (!q) return; L4Q.q = q; openLabSearchSheet() });});
function addLabTableFilters() { const L = $('lbList'); if (!L || ROLE !== 'lab') return;
  const has = [...L.querySelectorAll('input')].some(i => !i.classList.contains('l15tf') && /بیمار/.test(i.placeholder || '') || /بیمار/.test((i.closest('label') || {}).textContent || ''));
  L.querySelectorAll('table.tbl').forEach(t => { if (has || !t.tBodies[0] || t.tBodies[0].rows.length < 2 || (t.previousElementSibling && t.previousElementSibling.classList.contains('l15tfw'))) return;
    const w = t.closest('.l5tw') || t; if (w.previousElementSibling && w.previousElementSibling.classList.contains('l15tfw')) return;
    w.insertAdjacentHTML('beforebegin', '<div class="l15tfw"><input type="search" class="l15tf" placeholder="فیلتر نام بیمار در این جدول" aria-label="فیلتر نام بیمار در این جدول" data-noenter="1"></div>') }) }
__onReady(()=>{document.addEventListener('input', e => { const i = e.target; if (!i || !i.classList || !i.classList.contains('l15tf')) return; const q = l15Norm(i.value), w = i.closest('.l15tfw'), t = w && w.nextElementSibling && (w.nextElementSibling.matches('table') ? w.nextElementSibling : w.nextElementSibling.querySelector('table')); if (!t) return;
  [...t.tBodies[0].rows].forEach(r => { r.hidden = !!q && !l15Norm(r.textContent).includes(q) }) });});
{ const _r = renderLab; renderLab = function () { const r = _r.apply(this, arguments); try { renderLabPatientSearchBar(); addLabTableFilters() } catch (e) { } return r } }
__onReady(()=>{try { new MutationObserver(() => { clearTimeout(addLabTableFilters.t); addLabTableFilters.t = setTimeout(() => { try { addLabTableFilters() } catch (e) { } }, 120) }).observe(document.getElementById('lbList') || document.body, { childList: true, subtree: true }) } catch (e) { }});
