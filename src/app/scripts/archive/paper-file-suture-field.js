/* ux7: one suture field for the paper file */
const findFirstSuture=S=>(S&&S.lines||[]).map(l=>l.sut).find(Boolean)||'';
function readOneSuture(S){try{S.sut=findFirstSuture(S)}catch(e){}}

function copySutureToAllLines(){try{if(paperFile)paperFile.lines.forEach(l=>{l.sut=paperFile.sut||''})}catch(e){}}

__onReady(()=>{document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('[data-a6sutf]');if(!t||!paperFile)return;e.preventDefault();e.stopPropagation();const v=t.dataset.a6sutf;paperFile.sut=paperFile.sut===v?'':v;paperFile.lines.forEach(l=>{l.sut=paperFile.sut});paperFile.dirty=true;
  t.closest('.chips').querySelectorAll('[data-a6sutf]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.a6sutf===paperFile.sut)))},true);});
/* the suture field at the end of the form: has / has not, then absorbable / not */
function paperFileSutureChoiceHtml(S) { const has = S.sut === 'abs' || S.sut === 'non'; return `<div class="grp a6sutf"><span>بخیه</span><div class="chips" role="group"><button type="button" class="chip" data-a6sutf="no" aria-pressed="${S.sut === 'no'}">بخیه ندارد</button><button type="button" class="chip" data-a9has="1" aria-pressed="${has}">بخیه دارد</button></div>${has ? `<div class="chips a9sut2" role="group"><button type="button" class="chip" data-a6sutf="abs" aria-pressed="${S.sut === 'abs'}">جذبی</button><button type="button" class="chip" data-a6sutf="non" aria-pressed="${S.sut === 'non'}">غیرجذبی</button></div>` : ''}</div>` }
