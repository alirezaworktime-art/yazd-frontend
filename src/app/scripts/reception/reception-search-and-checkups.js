function renderCk(){const g=CKM,day=raDayISO(CKD),A=QAPPT.filter(a=>a.st!=='cancel'&&a.day===day&&AGRP[g].includes(a.kind)).sort(apSort);
  $('ckTitle').textContent=(g==='cs'?'چکاپ جراحی':'چکاپ پروتز')+' — '+(CKD==='t'?'امروز':'فردا');document.querySelectorAll('[data-ckd]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ckd===CKD));
  apFilterSec(A,AGRP[g],CKF,'ckF','ckList',(CKD==='t'?'امروز':'فردا')+' چکاپی ثبت نشده.');$('ckNew').textContent='＋ ثبت نوبت '+(g==='cs'?'چکاپ جراحی':'چکاپ پروتز')}
function rSearch(){const box=$('rSRes'),q=toEn($('rS').value||'').trim().toLowerCase();rsqSet(q);if(!q){box.innerHTML='';return}if(rsqOn()){box.innerHTML=rsqHead();return}
  const seen=new Set(),pool=[...QITEMS.map(x=>{const m29=ARCHIVE.find(d=>d.id===x.id)||{};return {id:x.id,name:x.name,nid:x.nid,phone:x.phone,q:x.queue,fno:m29.fno,arc:m29.arc}}),...ARCHIVE.map(d=>({id:d.id,name:d.name,nid:d.nid,phone:d.phone||'',st:d.status,fno:d.fno,arc:d.arc}))].filter(x=>x.id&&!seen.has(x.id)&&seen.add(x.id));
  const hits=pool.filter(x=>String(x.name||'').toLowerCase().includes(q)||toEn(x.nid||'').includes(q)||toEn(x.phone||'').includes(q)||(x.fno!=null&&x.fno!==''&&toEn(String(x.fno)).toLowerCase().includes(q))).slice(0,8);
  const ap=QAPPT.filter(a=>!a.plan&&(String(a.name||'').toLowerCase().includes(q)||toEn(a.phone||'').includes(q))).slice(0,4);
  box.innerHTML=hits.map(x=>`<div class="qrow"><button type="button" data-file="${esc(x.id)}" data-fname="${esc(x.name||'')}">${esc(x.name||'بدون نام')}<small>${x.q&&QLBL[x.q]?'امروز: '+QLBL[x.q][1]+' · ':''}${x.fno!=null&&x.fno!==''?'پرونده '+esc(faD(String(x.fno)))+' · ':''}${x.arc?'کاغذی · ':''}${x.nid?'کد ملی '+esc(faD(x.nid)):''}${x.phone?' · '+esc(faD(x.phone)):''}</small></button><span class="qacts">${x.arc&&['staff','consultant'].includes(ROLE)?`<button class="qdoc m29go" type="button" data-m29arc="${esc(x.id)}">ادامه‌ی درمان</button>`:''}<button class="qdoc" data-todoc="${esc(x.id)}" data-tdn="${esc(x.name||'')}" data-tdp="${esc(x.phone||'')}" type="button">ارجاع به پزشک…</button><button class="qdoc" type="button" data-qsappt="${esc(x.id)}" data-qsn="${esc(x.name||'')}" data-qsp="${esc(x.phone||'')}">نوبت</button>${x.phone?`<a class="qdoc" href="tel:${esc(toEn(x.phone))}">تماس</a>`:''}<button class="qdoc" type="button" data-pdfall="${esc(x.id)}" data-pdfn="${esc(x.name||'')}">PDF</button></span></div>`).join('')+
    ap.map(a=>`<div class="qrow"><button type="button" data-aedit="${esc(a.id)}">${esc(a.name)}<small>بدون پرونده · نوبت ${esc(AKL[a.kind]||'')} ${esc(jDay(a.day))}</small></button><button class="qdoc" data-todoc="${esc('')}" data-tdn="${esc(a.name||'')}" data-tdp="${esc(a.phone||'')}" type="button">ارجاع به پزشک…</button></div>`).join('')||'<div class="empty">بیماری پیدا نشد.</div>'}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='rS')rSearch()});
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t||ROLE!=='staff')return;
  if(t.dataset.rtab){goTile({ex:'plan',ap:'surg',bk:'surg',fl:'fol'}[t.dataset.rtab]||'plan');return}
  if(t.dataset.rad){RAD=t.dataset.rad;renderRecepAppts();return}
  if(t.dataset.raf){const [el,k]=t.dataset.raf.split(':');if(el==='raSgF')RAF.sg=k;else if(el==='raPrF')RAF.pr=k;else if(el==='raCkF')RAF.ck=k;else CKF=k;if(el==='ckF')renderCk();else renderRecepAppts();return}
  if(t.dataset.ckd){CKD=t.dataset.ckd;CKF='all';renderCk();return}
  if(t.hasAttribute('data-remgo')){RAD='f';goTile('surg');return}
  if(t.dataset.rfab==='rc'){$('rcSheet').hidden=false;setTimeout(()=>{if(!RC_EDIT)$('rc_name').focus()},60);return}
  if(t.dataset.rfab==='book'){bkModeOpen();return}
  if(t.dataset.rfab==='cs'||t.dataset.rfab==='cp'){CKM=t.dataset.rfab;CKD='t';CKF='all';renderCk();$('ckSheet').hidden=false;return}
  if(t.id==='ckClose'){$('ckSheet').hidden=true;return}
  if(t.id==='ckNew'){openAppt({kind:CKF!=='all'?CKF:CKM==='cs'?'chks':'chkp',day:raDayISO(CKD)});return}
  if(t.id==='rcClose'){$('rcSheet').hidden=true;return}
  if(t.closest('#rSRes')){$('rS').value='';$('rSRes').innerHTML='';rsqSet('')}},true);
