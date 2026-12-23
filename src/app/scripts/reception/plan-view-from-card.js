/* ---------- 3) the full plan, read only ---------- */
let planPreviewSeq=0;
async function openPlanPreview(id,name){const tok=++planPreviewSeq;const s=createSheet('rcpPlSheet',`<h3>طرح درمان · ${esc(name||'')}</h3><p class="note">فقط برای دیدن؛ تغییر طرح با پزشک و مشاور است. برای بزرگ‌تر دیدن روی صفحه بزنید.</p><div class="rcppl" id="rcpPlBody"><div class="empty">در حال آماده کردن طرح…</div></div>
  <div class="btns"><button class="btn ghost" type="button" id="rcpPlClose" style="flex:1">بستن</button></div>`);s.classList.add('wide');s.hidden=false;
  const body=()=>tok===planPreviewSeq&&!s.hidden?$('rcpPlBody'):null;
  try{const r=await fetchRecord(id);if(!body())return;
    if(!r||r.status==='draft'||r.status==='queued'||r.status==='new'){body().innerHTML='<div class="empty">طرح درمان این بیمار هنوز نهایی نشده است.</div>';return}
    const pdf=await buildPDF(r,{jalali:r.jalali});const b=body();if(!b)return;
    b.innerHTML=(pdf.previews||[]).map((u,i)=>`<img src="${u}" alt="طرح درمان — صفحه‌ی ${formatNumber(i+1)}" loading="lazy">`).join('')||'<div class="empty">طرحی ثبت نشده.</div>'}
  catch(e){const b=body();if(b)b.innerHTML=`<div class="empty">${esc(e.message||'خطا')}</div>`}}
__onReady(()=>{document.addEventListener('click',e=>{const im=e.target.closest&&e.target.closest('#rcpPlBody img');if(im){const b=$('rcpPlBody');b.classList.toggle('zm');if(b.classList.contains('zm'))im.scrollIntoView({block:'nearest',inline:'center'});return}
  const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.dataset.rcpplan){e.preventDefault();openPlanPreview(t.dataset.rcpplan,t.dataset.rcpn||'');return}
  if(t.id==='rcpPlClose'){planPreviewSeq++;$('rcpPlSheet').hidden=true}});});
/* the button sits next to «پرونده» on every reception card of a patient that has a plan (not «معاینه‌ی امروز» or the online forms), and in the file */
const RCP_NOPL=new Set(['rList','ikList']);
function addPlanPreviewButtons(){if(currentRole!=='staff')return;const v=$('viewRecep');
  if(v&&!v.hidden)v.querySelectorAll('button[data-file]').forEach(b=>{const L=b.closest('.list,#myq');if(!L||RCP_NOPL.has(L.id)||b.closest('.sheet'))return;const box=b.parentElement;if(!box||box.querySelector('[data-rcpplan]'))return;
    const n=document.createElement('button');n.type='button';n.className='btn sm ghost';n.dataset.rcpplan=b.dataset.file;n.dataset.rcpn=b.dataset.fname||'';n.textContent='طرح درمان';b.insertAdjacentElement('afterend',n)});
  const A=$('pfActs');if(A&&currentPatientFile&&currentPatientFile.j&&!A.querySelector('[data-rcpplan]')&&!['draft','queued'].includes(currentPatientFile.j.status||'draft')){const n=document.createElement('button');n.type='button';n.className='btn sm';n.dataset.rcpplan=currentPatientFile.id;n.dataset.rcpn=((currentPatientFile.j.data||{}).h||{}).name||'';n.textContent='طرح درمان';A.insertBefore(n,A.firstChild)}}
__onReady(()=>{{let q=0;const run=()=>{q=0;try{addPlanPreviewButtons()}catch(e){}};new MutationObserver(()=>{if(!q)q=requestAnimationFrame(run)}).observe(document.body,{childList:true,subtree:true})}});
