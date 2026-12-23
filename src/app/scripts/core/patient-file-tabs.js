/* ---------- patient file: extra tabs ---------- */
function refreshFile(){if(!PF)return;const {id}=PF;api('get',{id},{timeout:12000}).then(j=>{if(PF&&PF.id===id){PF.j=j;renderFile()}}).catch(()=>{})}
function pfTabs(j){const T=[['tl','سیر درمان'],['hist','تاریخچه'+(PF&&PF.ev?' <small id="pfEvN">'+fa(PF.ev.length)+'</small>':' <small id="pfEvN"></small>')]];if(seesMoney()&&CF_ON)T.push(['pay','پرداخت‌ها']);if(CF_ON&&(j.pros||j.status==='confirmed'||j.status==='modified'))T.push(['pros','پروتز و لابراتوار']);if(CF_ON)T.push(['ap','نوبت‌ها']);if(ROLE!=='lab'&&ROLE!=='inventory')T.push(['img','تصاویر'+((j.files||[]).length?' ('+fa(j.files.length)+')':'')]);
  let n=0;try{n=patientNoteList(j).length}catch(e){}T.push(['cm','همه‌ی توضیح‌ها'+(n?' <small>'+fa(n)+'</small>':'')]);
  if(!T.some(t=>t[0]===PF.tab))PF.tab='tl';return `<div class="seg pftabs" role="group" aria-label="بخش پرونده" style="margin:12px 0">${T.map(([k,l])=>`<button type="button" data-pft="${k}" aria-pressed="${PF.tab===k}">${l}</button>`).join('')}</div>`}

function pfTabHTML(tab,j,r){try{if(tab==='cm')return cmHTML(j);if(tab==='hist')return pfHist(j);if(tab==='pay')return pfPays(j,r);if(tab==='pros')return pfPros(j,r);if(tab==='ap')return pfAppts(j);if(tab==='img')return pfImgs(j)}catch(e){return `<div class="empty">${esc(e.message)}</div>`}return ''}
/* (loSend: the one in use is in prosthesis/pros2-prosthesis-workflow-v2-work.js; the older copy here never ran — the later declaration of the same script wins) */
/* appointments in the file */
function pfAppts(j){const A=(j.appts||[]).slice().sort((a,b)=>(b.day+b.time).localeCompare(a.day+a.time)),td=tDay(),C=a=>apptCard(a,{date:1,nofile:1});
  const part=(L,ttl,g,bk,bl)=>{const up=L.filter(a=>a.day>=td&&a.st==='set').reverse(),past=L.filter(a=>!(a.day>=td&&a.st==='set'));if(!L.length&&!bk)return '';
    return `<h3 class="pf-h"><span class="kdot k-${g}"></span>${ttl}</h3>`+(bk&&canAppt()?`<div class="btns"><button class="btn sm ghost" type="button" data-book="${bk}">${bl}</button></div>`:'')+
      (up.length?up.map(C).join(''):'<div class="empty">نوبت آینده‌ای ثبت نشده.</div>')+(past.length?`<div class="note" style="margin:8px 0 4px">گذشته</div>`+past.map(C).join(''):'')};
  return part(A.filter(a=>apG(a.kind)==='sg'),'نوبت‌های جراحی','sg','surg','+ نوبت جراحی تازه')+part(A.filter(a=>apG(a.kind)==='pr'),'نوبت‌های پروتز','pr','impr','+ نوبت پروتز تازه')+part(A.filter(a=>!apG(a.kind)),'سایر نوبت‌ها','ot','','')}
function bookFromFile(kind){const j=PF.j||{},h=((j.data||{}).h)||{};openAppt({plan:PF.id,name:h.name||'',phone:h.phone||'',kind:kind||'surg',lock:1,grp:kind?'':'all'})}
