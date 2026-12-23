/* search */
let L4Q={q:'',t:null,n:0};
function openLabSearchSheet(){const s=mkSheet('l4sSheet',`<h3>جست‌وجوی کار</h3><label class="f">نام بیمار یا شماره کار<input id="l4q" autocomplete="off" placeholder="مثلاً رضایی یا ۱۰۰۲" value="${esc(L4Q.q)}"></label><div class="list" id="l4sRes"></div><div class="btns"><button class="btn ghost" type="button" id="l4sX">بستن</button></div>`);
  s.hidden=false;$('l4sX').onclick=()=>{s.hidden=true};const i=$('l4q');i.oninput=()=>{L4Q.q=i.value;clearTimeout(L4Q.t);L4Q.t=setTimeout(()=>runLabOrderSearch(),300)};setTimeout(()=>i.focus(),50);runLabOrderSearch()}
async function runLabOrderSearch(){const box=$('l4sRes');if(!box)return;const q=l4Num(L4Q.q).trim(),n=++L4Q.n;if(!q){box.innerHTML='<div class="empty">نام بیمار یا شماره‌ی کار را بنویسید.</div>';return}
  try{const j=await api('lab4Find',{q});if(n!==L4Q.n)return;box.innerHTML=(j.items||[]).length?j.items.map(renderLabStageCard).join('').replace(/data-l2open=/g,'data-l4open='):'<div class="empty">کاری پیدا نشد.</div>'}catch(e){box.innerHTML=`<div class="empty">${esc(e.message)}</div>`}}

/* ---------- lab15 #5 (owner, 2026-12-13): patient-name search everywhere in the lab — one search at the top of every lab page (all works of
   the lab, the «جست‌وجوی کار» server search) and a «نام بیمار» filter above every table of a page that has no patient search of its own. ---------- */
const l15Norm = s => toEn(String(s || '')).replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/‌/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
function renderLabPatientSearchBar() { if (ROLE !== 'lab') return; const head = document.querySelector('#viewLab .qhead'); if (!head) return;
  const plain = isPlainLabEmployee(); let b = $('l15gq');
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

__onReady(()=>{try { new MutationObserver(() => { clearTimeout(addLabTableFilters.t); addLabTableFilters.t = setTimeout(() => { try { addLabTableFilters() } catch (e) { } }, 120) }).observe(document.getElementById('lbList') || document.body, { childList: true, subtree: true }) } catch (e) { }});
