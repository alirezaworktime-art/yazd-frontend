/* search */
let labOrderSearch={q:'',t:null,n:0};
function openLabSearchSheet(){const s=createSheet('l4sSheet',`<h3>جست‌وجوی کار</h3><label class="f">نام بیمار یا شماره کار<input id="l4q" autocomplete="off" placeholder="مثلاً رضایی یا ۱۰۰۲" value="${esc(labOrderSearch.q)}"></label><div class="list" id="l4sRes"></div><div class="btns"><button class="btn ghost" type="button" id="l4sX">بستن</button></div>`);
  s.hidden=false;$('l4sX').onclick=()=>{s.hidden=true};const i=$('l4q');i.oninput=()=>{labOrderSearch.q=i.value;clearTimeout(labOrderSearch.t);labOrderSearch.t=setTimeout(()=>runLabOrderSearch(),300)};setTimeout(()=>i.focus(),50);runLabOrderSearch()}
async function runLabOrderSearch(){const box=$('l4sRes');if(!box)return;const q=convertDigitsToEnglish(labOrderSearch.q).trim(),n=++labOrderSearch.n;if(!q){box.innerHTML='<div class="empty">نام بیمار یا شماره‌ی کار را بنویسید.</div>';return}
  try{const j=await api('lab4Find',{q});if(n!==labOrderSearch.n)return;box.innerHTML=(j.items||[]).length?j.items.map(renderLabStageCard).join('').replace(/data-l2open=/g,'data-l4open='):'<div class="empty">کاری پیدا نشد.</div>'}catch(e){box.innerHTML=`<div class="empty">${esc(e.message)}</div>`}}

/* ---------- lab15 #5 (owner, 2026-12-13): patient-name search everywhere in the lab — one search at the top of every lab page (all works of
   the lab, the «جست‌وجوی کار» server search) and a «نام بیمار» filter above every table of a page that has no patient search of its own. ---------- */
const normalizePatientSearchText = s => toEnglishDigits(String(s || '')).replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/‌/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
function renderLabPatientSearchBar() { if (currentRole !== 'lab') return; const head = document.querySelector('#viewLab .qhead'); if (!head) return;
  const plain = isPlainLabEmployee(); let b = $('l15gq');
  if (plain) { if (b) b.closest('.l15g').remove(); return }
  if (!b) { head.insertAdjacentHTML('beforeend', '<div class="l15g"><input type="search" id="l15gq" placeholder="جست‌وجوی نام بیمار یا شماره کار در همه‌ی کارها" aria-label="جست‌وجوی نام بیمار در همه‌ی کارها" autocomplete="off" data-noenter="1"></div>') } }
__onReady(()=>{document.addEventListener('keydown', e => { if (e.key !== 'Enter' || !e.target || e.target.id !== 'l15gq') return; e.preventDefault(); const q = e.target.value.trim(); if (!q) return; labOrderSearch.q = q; openLabSearchSheet() });});
function addLabTableFilters() { const L = $('lbList'); if (!L || currentRole !== 'lab') return;
  const has = [...L.querySelectorAll('input')].some(i => !i.classList.contains('l15tf') && /بیمار/.test(i.placeholder || '') || /بیمار/.test((i.closest('label') || {}).textContent || ''));
  L.querySelectorAll('table.tbl').forEach(t => { if (has || !t.tBodies[0] || t.tBodies[0].rows.length < 2 || (t.previousElementSibling && t.previousElementSibling.classList.contains('l15tfw'))) return;
    const w = t.closest('.l5tw') || t; if (w.previousElementSibling && w.previousElementSibling.classList.contains('l15tfw')) return;
    w.insertAdjacentHTML('beforebegin', '<div class="l15tfw"><input type="search" class="l15tf" placeholder="فیلتر نام بیمار در این جدول" aria-label="فیلتر نام بیمار در این جدول" data-noenter="1"></div>') }) }
__onReady(()=>{document.addEventListener('input', e => { const i = e.target; if (!i || !i.classList || !i.classList.contains('l15tf')) return; const q = normalizePatientSearchText(i.value), w = i.closest('.l15tfw'), t = w && w.nextElementSibling && (w.nextElementSibling.matches('table') ? w.nextElementSibling : w.nextElementSibling.querySelector('table')); if (!t) return;
  [...t.tBodies[0].rows].forEach(r => { r.hidden = !!q && !normalizePatientSearchText(r.textContent).includes(q) }) });});

__onReady(()=>{try { new MutationObserver(() => { clearTimeout(addLabTableFilters.t); addLabTableFilters.t = setTimeout(() => { try { addLabTableFilters() } catch (e) { } }, 120) }).observe(document.getElementById('lbList') || document.body, { childList: true, subtree: true }) } catch (e) { }});
