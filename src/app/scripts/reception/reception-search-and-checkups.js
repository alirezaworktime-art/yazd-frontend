function renderCheckupSheet(){const g=checkupGroup,day=convertDayChoiceToDate(checkupDayChoice),A=queueAppointments.filter(a=>a.st!=='cancel'&&a.day===day&&APPOINTMENT_KIND_GROUPS[g].includes(a.kind)).sort(compareAppointmentTimes);
  $('ckTitle').textContent=(g==='cs'?'چکاپ جراحی':'چکاپ پروتز')+' — '+(checkupDayChoice==='t'?'امروز':'فردا');document.querySelectorAll('[data-ckd]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ckd===checkupDayChoice));
  renderFilteredAppointments(A,APPOINTMENT_KIND_GROUPS[g],checkupKindFilter,'ckF','ckList',(checkupDayChoice==='t'?'امروز':'فردا')+' چکاپی ثبت نشده.');$('ckNew').textContent='＋ ثبت نوبت '+(g==='cs'?'چکاپ جراحی':'چکاپ پروتز')}
/* the patients of the cartables and the archive, each once: the row a search box looks in */
function listSearchablePatients(){const files=new Map(archiveFiles.map(d=>[d.id,d])),seen=new Set(),L=[];
  queueItems.forEach(x=>{if(!x.id||seen.has(x.id))return;seen.add(x.id);const d=files.get(x.id)||{};L.push({id:x.id,name:x.name,nid:x.nid,phone:x.phone||d.phone||'',q:x.queue,fno:x.fno||d.fno,arc:d.arc})});
  archiveFiles.forEach(d=>{if(d.id&&!seen.has(d.id)){seen.add(d.id);L.push({id:d.id,name:d.name,nid:d.nid,phone:d.phone||'',st:d.status,fno:d.fno,arc:d.arc})}});return L}
/* the archive has just arrived: a box with a text in it looks again */
function refreshOpenPatientSearches(){if(currentRole==='staff'&&$('rS').value.trim())searchReceptionPatients();if($('ap_q')&&!$('apSheet').hidden)searchAppointmentPatient()}
/* reception's quick search. Inside a section its own cards come first; when nobody is there, the patients found in the archive with their buttons (owner, 2026-12-26).
   Cards found only by a part of a number do not hide the patient with exactly the typed file number: his row is shown under the box too */
function searchReceptionPatients(){const box=$('rSRes'),q=$('rS').value.trim();setSectionSearch(q);if(!q){box.innerHTML='';return}if(!listLoaded)loadMissingArchive();const inSection=isSectionSearchOn(),cardsFound=inSection&&sectionSearchHitCount>0,parsed=parsePatientSearch(q);
  const found=searchPatients(listSearchablePatients(),q),hits=(cardsFound?found.filter(x=>rankPatientMatch(parsed,x)===1&&!sectionSearchFoundIds.has(x.id)):found).slice(0,8),ap=cardsFound?[]:searchPatients(queueAppointments.filter(a=>!a.plan),q).slice(0,4);
  if(cardsFound&&!hits.length){box.innerHTML='';return}
  const rows=hits.map(x=>`<div class="qrow"><button type="button" data-file="${esc(x.id)}" data-fname="${esc(x.name||'')}">${esc(x.name||'بدون نام')}<small>${x.q&&QUEUE_STATUS_LABELS[x.q]?'امروز: '+QUEUE_STATUS_LABELS[x.q][1]+' · ':''}${x.fno!=null&&x.fno!==''?'پرونده '+esc(toPersianDigits(String(x.fno)))+' · ':''}${x.arc?'کاغذی · ':''}${x.nid?'کد ملی '+esc(toPersianDigits(x.nid)):''}${x.phone?' · '+esc(toPersianDigits(x.phone)):''}</small></button><span class="qacts">${x.arc&&['staff','consultant'].includes(currentRole)?`<button class="qdoc m29go" type="button" data-m29arc="${esc(x.id)}">ادامه‌ی درمان</button>`:''}<button class="qdoc" data-todoc="${esc(x.id)}" data-tdn="${esc(x.name||'')}" data-tdp="${esc(x.phone||'')}" type="button">ارجاع به پزشک…</button><button class="qdoc" type="button" data-qsappt="${esc(x.id)}" data-qsn="${esc(x.name||'')}" data-qsp="${esc(x.phone||'')}">نوبت</button>${x.phone?`<a class="qdoc" href="tel:${esc(toEnglishDigits(x.phone))}">تماس</a>`:''}<button class="qdoc" type="button" data-pdfall="${esc(x.id)}" data-pdfn="${esc(x.name||'')}">PDF</button>${currentRole==='staff'?`<button class="qdoc" type="button" data-p4rest="${esc(x.id)}" data-settlemenu="1">تعیین تکلیف مالی</button>`:''}</span></div>`).join('')+
    ap.map(a=>`<div class="qrow"><button type="button" data-aedit="${esc(a.id)}">${esc(a.name)}<small>بدون پرونده · نوبت ${esc(APPOINTMENT_KIND_LABELS[a.kind]||'')} ${esc(formatJalaliDay(a.day))}</small></button><button class="qdoc" data-todoc="${esc('')}" data-tdn="${esc(a.name||'')}" data-tdp="${esc(a.phone||'')}" type="button">ارجاع به پزشک…</button></div>`).join('');
  box.innerHTML=rows?(inSection?'<div class="rsqh">در این بخش نیست؛ در پرونده‌ها پیدا شد:</div>':'')+rows:`<div class="empty">${listLoaded?'بیماری پیدا نشد.':'در حال بارگذاری بایگانی…'}</div>`}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='rS')searchReceptionPatients()});
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t||currentRole!=='staff')return;
  if(t.dataset.rtab){openRoleTile({ex:'plan',ap:'surg',bk:'surg',fl:'fol'}[t.dataset.rtab]||'plan');return}
  if(t.dataset.rad){receptionDayChoice=t.dataset.rad;renderRecepAppts();return}
  if(t.dataset.raf){const [el,k]=t.dataset.raf.split(':');if(el==='raSgF')receptionKindFilters.sg=k;else if(el==='raPrF')receptionKindFilters.pr=k;else if(el==='raCkF')receptionKindFilters.ck=k;else checkupKindFilter=k;if(el==='ckF')renderCheckupSheet();else renderRecepAppts();return}
  if(t.dataset.ckd){checkupDayChoice=t.dataset.ckd;checkupKindFilter='all';renderCheckupSheet();return}
  if(t.hasAttribute('data-remgo')){receptionDayChoice='f';openRoleTile('surg');return}
  if(t.dataset.rfab==='rc'){$('rcSheet').hidden=false;setTimeout(()=>{if(!editedPatientId)$('rc_name').focus()},60);return}
  if(t.dataset.rfab==='book'){openBookingModeSheet();return}
  if(t.dataset.rfab==='cs'||t.dataset.rfab==='cp'){checkupGroup=t.dataset.rfab;checkupDayChoice='t';checkupKindFilter='all';renderCheckupSheet();$('ckSheet').hidden=false;return}
  if(t.id==='ckClose'){$('ckSheet').hidden=true;return}
  if(t.id==='ckNew'){openAppt({kind:checkupKindFilter!=='all'?checkupKindFilter:checkupGroup==='cs'?'chks':'chkp',day:convertDayChoiceToDate(checkupDayChoice)});return}
  if(t.id==='rcClose'){$('rcSheet').hidden=true;return}
  if(t.closest('#rSRes')){$('rS').value='';$('rSRes').innerHTML='';setSectionSearch('')}},true);
