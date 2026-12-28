/* ---------- archive ---------- */
function statusPill(d){if(d.queue&&d.queue!=='done'&&QUEUE_STATUS_LABELS[d.queue])return buildQueuePillHtml(d);if(d.status==='queued')return '<span class="pill wait">در صف پزشک</span>';
  if(d.status==='draft')return '<span class="pill draft">پیش‌نویس</span>';
  if(d.status==='modified')return '<span class="pill mod">ویرایش ثبت‌نشده</span>';
  if(d.emailStatus==='sent')return '<span class="pill sent">ثبت و ایمیل شد</span>';
  if(d.emailStatus==='failed')return '<span class="pill fail">ایمیل نرفت</span>';
  return '<span class="pill mod">ثبت شد</span>'}
let listLoaded=false;
let archiveRowLimit=150,archiveFilterKey='';document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-lmore]');if(!t)return;archiveRowLimit+=300;renderList()});
function renderList(){try{renderPaperFileBar()}catch(e){}
  renderArchiveRows(paperFilesOnlyFilter?archiveFiles.filter(d=>d.arc):archiveFiles);
  try{if(currentRole==='manager')renderDeletedPatientsBar(false)}catch(e){}
  try{renderDoctorPlanCounts()}catch(e){}}
/* the filter chips and the rows of the given files (typing in the search box redraws only this part, for all files) */
function renderArchiveRows(files){const q=$('q').value.trim(),el=$('list');
  if(!listLoaded){el.innerHTML='<div class="empty">در حال بارگذاری بایگانی…</div>';return}
  if(!files.length){el.innerHTML='<div class="empty">هنوز فرمی ثبت نشده. از «فرم جدید» اولین طرح درمان را پر کنید.</div>';return}
  renderFilt(files);const rows=searchPatients(files.filter(d=>archiveStageFilter==='all'||archiveStageKey(d)===archiveStageFilter),q,()=>renderArchiveRows(files));
  if(!rows.length){el.innerHTML=`<div class="empty">${esc(noPatientFoundText(q,'نتیجه‌ای پیدا نشد.'))}</div>`;return}
  const lk=q+'|'+archiveStageFilter;if(lk!==archiveFilterKey){archiveFilterKey=lk;archiveRowLimit=150}const more=rows.length-archiveRowLimit;
  el.innerHTML=rows.slice(0,archiveRowLimit).map(d=>`<div class="item"><div class="row1"><div><div class="nm">${esc(d.name||'بدون نام')}${buildFullPdfIconHtml(d.id,d.name)}</div>
    <div class="meta">${d.fno!=null&&d.fno!==''?'پرونده '+esc(toPersianDigits(String(d.fno)))+' · ':''}${d.arc?'<b class="fxarc-tag">کاغذی</b> · ':''}${d.nid?'کد ملی '+esc(toPersianDigits(d.nid))+' · ':''}${d.jalali?(d.arc?'':'تأیید ')+esc(d.jalali):'ثبت نشده'}${currentRole==='surgery'||currentRole==='doctor'||currentRole==='staff'/* the total holds the prosthesis part too: reception sees the parts in the file */?'':' · جمع '+formatNumber(Number(d.total)||0)}${Number(d.surgN)?' · '+formatNumber(Number(d.surgN))+' جلسه جراحی':''}${d.settle==='pending'?' · <b style="color:var(--warn)">منتظر تسویه</b>':''}</div>
    ${d.emailStatus==='failed'&&d.emailError?`<div class="meta" style="color:var(--bad)">${esc(d.emailError)}</div>`:''}</div>${statusPill(d)}</div>
    <div class="acts"><button class="btn sm${currentRole==='staff'||currentRole==='surgery'?'':' ghost'}" data-file="${esc(d.id)}" data-fname="${esc(d.name||'')}" type="button">پرونده</button>${d.arc&&currentRole==='staff'?`<button class="btn sm main" data-m29arc="${esc(d.id)}" type="button">ادامه‌ی درمان</button>`:''}${currentRole!=='staff'&&currentRole!=='surgery'&&currentRole!=='manager'&&currentRole!=='accountant'?`<button class="btn sm" data-open="${esc(d.id)}"${d.arc?' data-a7arc="1"':''} type="button">${d.arc?'ویرایش پرونده‌ی جا مانده':'باز کردن / ویرایش'}</button>`:''}
    ${d.status!=='draft'&&d.status!=='queued'&&currentRole!=='surgery'?`<button class="btn sm ghost" data-pdf="${esc(d.id)}" type="button">PDF</button>${currentRole!=='staff'&&currentRole!=='manager'?`<button class="btn sm ghost" data-resend="${esc(d.id)}" type="button">ارسال دوباره</button>`:''}`:''}
    ${HAS_SERVER&&currentRole!=='surgery'&&currentRole!=='manager'&&currentRole!=='accountant'&&(d.status==='confirmed'||d.status==='modified')&&!['surgery','lost','undecided'].includes(d.queue)?`<button class="btn sm ghost" data-tosurg="${esc(d.id)}" type="button">${Number(d.surgN)?'ارسال دوباره به جراحی':'ارسال به جراحی'}</button>`:''}${HAS_SERVER&&['staff','consultant'].includes(currentRole)&&['undecided','lost'].includes(d.queue)?`<button class="btn sm ghost" data-tosurg="${esc(d.id)}" type="button">ارجاع به جراح</button>`:''}
    ${Number(d.surgN)?`<button class="btn sm ghost" data-srep="${esc(d.id)}" type="button">گزارش جراحی</button><button class="btn sm ghost" data-scard="${esc(d.id)}" type="button">کارت ایمپلنت</button>`:''}
    ${d.settle==='pending'&&currentRole==='consultant'?`<button class="btn sm" data-settle="${esc(d.id)}" type="button">تسویه اختلاف</button>`:''}${settleMenuItem(d.id)}</div></div>`).join('')+(more>0?`<button class="btn ghost" type="button" data-lmore="1" style="width:100%;margin-top:8px">نمایش ${formatNumber(Math.min(300,more))} پرونده‌ی دیگر (${formatNumber(more)} مانده) — یا بیمار را جستجو کنید</button>`:'');decorateChequeAmountItems()}

async function loadList(){try{const j=await api('list');archiveFiles=j.items||[];listLoaded=true;if(!$('viewList').hidden)renderList();refreshOpenPatientSearches()}
  catch(e){$('list').innerHTML=`<div class="empty">بایگانی بارگذاری نشد: ${esc(e.message)}</div>`}}
/* the record of a file, with its payments from the same «get» */
async function fetchRecord(id){const j=await api('get',{id});const r=fromDoc(id,j.data||{});if(j.surg)r.surg=j.surg;if(j.sign)r.sign=j.sign;if(j.fprint){r.fprint=j.fprint;r.fprintF=j.fprintF||''}
  ['status','jalali','emailStatus','emailError','pdfName','edits'].forEach(k=>{if(j[k]!==undefined&&j[k]!=='')r[k]=j[k]});
  if(Array.isArray(j.pays))r.pays=j.pays;return r}
