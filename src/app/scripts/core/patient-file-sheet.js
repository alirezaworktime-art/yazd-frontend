/* ---------- patient file (timeline) ---------- */
let currentPatientFile=null;
/* opens the file sheet: a fresh start for the lab order, the stage notes and the picked scans; the file and its «بستن پرونده» state load side by side */
function openFile(id,name,tab,lab){prosthesisCardOrderPlanId='';stageNotesState.tag={st:'',t:[]};stageNotesState.filt='';patientScanFiles.sel.clear();
  const opened=loadPatientFile(id,name,tab,lab);
  if(id)loadPatientExtraDetails(id,true).then(()=>{if(currentPatientFile&&currentPatientFile.id===id)renderFileCloseCard()});
  return opened}
/* opening on «pay» opens the payments; no prosthesis session stays open; a half-written lab order of this file comes back */
async function loadPatientFile(id,name,tab,lab){if(tab==='pay'&&id)expandedSectionState.pay[id]=Object.assign({},expandedSectionState.pay[id],{open:true});labOrSessionState=null;openedProsthesisMoney.delete(id);
  historyFilter='all';if(['consultant','staff','manager','accountant'].includes(currentRole))ensurePos();labOrderDraft=null;paymentFormState=createPaymentForm();installmentCalculator=createInstallmentForm('s');const sh=$('pfSheet');$('pfTitle').textContent='پرونده‌ی '+(name||'بیمار');$('pfBody').innerHTML='<div class="empty">در حال بارگذاری…</div>';$('pfActs').innerHTML='';const rx=$('m35Rx');if(rx)rx.remove();sh.hidden=false;
  try{const j=await api('get',{id},{timeout:12000});currentPatientFile={id,j,tab:tab||'tl'};loadPatientHistory();if(lab&&canLab()&&j.pros&&j.pros.stage==='impr')initLabOrderForm(j);renderFile()}catch(e){$('pfBody').innerHTML=`<div class="empty">${esc(e.message)}</div>`}
  const d=windowDrafts.lo.get(id);
  if(d&&currentPatientFile&&currentPatientFile.id===id&&!labOrderDraft&&Date.now()-d.at<3*3600e3){windowDrafts.lo.delete(id);labOrderDraft=d.LO;if(typeof labOrderDraftFiles!=='undefined')labOrderDraftFiles=d.LOF;currentPatientFile.tab='pros';renderFile();toast('دستور کار نیمه‌کاره‌ی لابراتوار برگردانده شد.')}}

/* the file sheet: its content, then the additions of the other sections; an addition that fails never stops the next one */
function renderFile(){drawPatientFileContent();
  runFileStep(addFileNumberAndNotes,'fx1');
  runFileStep(addTreatmentCycleLinks);
  runFileStep(addFileRadiographButton);
  runFileStep(showPaperFileNotes);
  runFileStep(mountPatientScanBox);
  runFileStep(addSurgicalGuideRow);
  runFileStep(addDeleteFileButton);
  runFileStep(showDrugTrackingCode);
  runFileStep(addTreatmentPlanStep,'m42b tl');
  runFileStep(addSurgerySessionEditButton,'m43b btn');
  runFileStep(showImplantsByBrand,'m43g');
  runFileStep(showSutureOfSessions);
  runFileStep(showPlanBrand);
  runFileStep(showOtherServicesOfSessions);
  runFileStep(renderFileGeneralAnesthesiaBadge,'m48a file');
  runFileStep(renderFileCloseCard,'m54a');
  runFileStep(showChequeAlarmOfFile);
  runFileStep(addDeleteDuplicateSessionButton,'td1 drop btn');
  runFileStep(renderHealingDepositCard,'td1 hl');
  runFileStep(showSessionCountsInTimeline,'session counts');
  runFileStep(showClosedHealingsInFile,'closed healings');
  runFileStep(addEditPatientInfoButton,'td2 intake btn')}
function runFileStep(step,tag){try{step()}catch(e){if(tag)console.error(tag,e)}}
/* what the sheet shows: the lab's new-order form when it is open, else the prosthesis session, else the patient file (also when the session cannot be drawn) */
function drawPatientFileContent(){const s=$('l4nSheet');if(newLabOrder&&s&&!s.hidden){renderNewLabOrderForm();return}
  stopVoiceRecordingWhenOrderClosed();
  if(currentPatientFile&&currentPatientFile.sess&&labOrSessionState&&currentPatientFile.sess===labOrSessionState)try{renderProsthesisSession();return}catch(e){console.error(e);currentPatientFile.sess=null}
  renderPatientFileBody()}

function renderPatientFileBody(){if(!currentPatientFile)return;const {id,j}=currentPatientFile,r=fromDoc(id,j.data||{}),h=r.h||{},sg=j.surg||{},ses=sg.sessions||[],tasks=j.tasks||[],price=currentRole==='consultant'||currentRole==='staff'||currentRole==='manager'||currentRole==='accountant';
  $('pfTitle').textContent='پرونده‌ی '+(h.name||'بیمار');
  const head=`<div class="pf-head">${j.photo?`<img class="sgphoto" src="${esc(j.photo)}" alt="">`:'<div class="sgphoto pf-noimg">بدون عکس</div>'}<div class="kv">
    ${h.nid?`<span>کد ملی</span><span>${esc(toPersianDigits(h.nid))}</span>`:''}${h.phone?`<span>موبایل</span><span>${esc(toPersianDigits(h.phone))}</span>`:''}${h.age?`<span>سن</span><span>${esc(toPersianDigits(h.age))}</span>`:''}${h.city?`<span>شهر</span><span>${esc(h.city)}</span>`:''}${h.ref?`<span>معرف</span><span>${esc(h.ref)}</span>`:''}${h.asst?`<span>پذیرنده</span><span>${esc(h.asst)}</span>`:''}${h.doc?`<span>پزشک</span><span>${esc(h.doc)}</span>`:''}
    <span>وضعیت</span><span>${statusPill(Object.assign({},j,{name:h.name}))}</span>${typeof patientBalanceSummaryHtml==='function'?patientBalanceSummaryHtml(j,currentPatientFile&&currentPatientFile.tab==='pay'):''}${typeof patientFileSettleButtonHtml==='function'?patientFileSettleButtonHtml(id,j):''}</div></div>${receptionNoteHtml(j)}`;
  const ms=summarizeMedicalHistory(r.med);
  const tl=[];tl.push({d:j.createdAt,t:'پذیرش',s:h.asst?'توسط '+h.asst:''});
  if(j.jalali)tl.push({d:j.doneAt||j.updatedAt,t:'تأیید طرح درمان',s:(price?agreedPlanAmountText(j):'')+(r.brand&&r.brand!=='ref'?' · برند '+(BRANDS.find(b=>b.k===r.brand)||{}).n:''),j:j.jalali});
  /* owner 2026-12-08: every surgery work of a session on its own line (each implant tooth, each «سایر درمان»), repeats in later sessions as their own entries */
  ses.forEach((ss,i)=>tl.push({ses:i+1,d:ss.at,t:`جلسه‌ی ${formatNumber(ss.n||0)} جراحی`,L:listSurgerySessionTimelineLines(ss)}));
  if(sg.finished)tl.push({d:sg.finishedAt,t:'پایان درمان جراحی',s:price&&sg.diff?surgeryDifferenceTimelineText(j):''});
  if(j.settle==='pending')tl.push({d:sg.finishedAt,t:'منتظر تسویه‌ی اختلاف',s:'',w:1});if(j.settle==='done')tl.push({d:sg.settledAt,t:'تسویه شد',s:sg.settleNote||''});
  tasks.forEach(t=>{const L=TASK_LABELS[t.kind]||[t.kind,''];tl.push({d:t.due+'T08:00:00Z',j:formatJalaliDate(t.due+'T12:00:00Z'),t:L[0],s:t.done?'انجام شد':(countDaysBetween(t.due,getTehranDayIso())<0?'عقب‌افتاده':'برنامه‌ریزی‌شده'),fut:!t.done,w:!t.done&&countDaysBetween(t.due,getTehranDayIso())<0})});
  if(j.lost&&j.lost.at)tl.push({d:j.lost.at,t:j.lost.o==='other'?'نتیجه‌ی مشاوره: سایر':'بیمار تصمیم نگرفت',s:(j.lost.r||'')+(j.lost.note?' — '+j.lost.note:''),w:1});if(j.lost&&j.lost.closed)tl.push({d:j.lost.closed,t:'انصراف قطعی',s:j.lost.cr||'',w:1});
  prosLogOf(j).forEach(g=>tl.push({d:g.at,t:'پروتز: '+(PROSTHESIS_STAGE_NAMES[g.k]||g.k)+(g.rep?' (تکرار)':''),s:localizeRecordedText(g.note)}));
  (j.appts||[]).filter(a=>a.st!=='cancel').forEach(a=>tl.push({d:a.day+'T'+(a.time||'08:00')+':00',j:formatJalaliDay(a.day)+' '+toPersianDigits(a.time),t:'نوبت '+(APPOINTMENT_KIND_LABELS[a.kind]||''),s:a.st==='done'?'انجام شد':a.st==='noshow'?'نیامد':'',fut:a.st==='set'&&a.day>=getTehranDayIso(),w:a.st==='noshow'}));
  (j.notes||[]).forEach(n=>tl.push({d:n.at,t:'توضیح · '+(NOTE_STAGE_LABELS[n.stage]||'سایر'),s:(n.kind==='pen'?'(نوشته‌ی دستی) ':'')+(n.text||'')+(n.by?' — '+n.by:'')}));
  tl.sort((a,b)=>String(a.d||'').localeCompare(String(b.d||'')));
  const tlHTML=(ms?`<div class="qwarn">⚠ ${esc(ms)}</div>`:'')+`<h3 class="pf-h">طرح درمان</h3><div class="pview">${planViewHTML(r.s)}</div>`+(r.alt&&r.alt.mode==='text'&&(r.alt.text||'').trim()?`<p class="note">طرح دوم: ${esc(r.alt.text)}</p>`:'')+
    `<h3 class="pf-h">سیر درمان</h3><div class="tl">${tl.map(x=>`<div class="tl-i${x.fut?' fut':''}${x.w?' warn':''}"${x.ses?` data-tlses="${x.ses}"`:''}><i></i><div><b>${esc(x.t)}</b><small>${esc(x.j||formatJalaliDateTime(x.d))}</small>${x.s?`<p>${esc(x.s)}</p>`:''}${x.L&&x.L.length?`<ul class="tl-w">${x.L.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`:''}</div></div>`).join('')}</div>`;
  $('pfBody').innerHTML=head+pathBar(j)+buildDepositWarningHtml(id,j)+(currentPatientFile.ev&&currentPatientFile.ev.length?`<div class="evlast">آخرین تغییر: ${formatHistoryText(currentPatientFile.ev[0].title)} · ${esc(formatJalaliDateTime(currentPatientFile.ev[0].at))}${currentPatientFile.ev[0].who?' · '+esc(currentPatientFile.ev[0].who):''}</div>`:'')+buildPatientFileTabsHtml(j)+'<div id="pfTab">'+(currentPatientFile.tab==='tl'?tlHTML:buildPatientFileTabContentHtml(currentPatientFile.tab,j,r))+'</div>';centerPathStep(document.querySelector('#pfBody .pbar'));
  const A=[`<button class="btn sm" data-pdfall="${esc(id)}" data-pdfn="${esc(h.name||'')}" type="button">📄 PDF کامل پرونده</button>`];if(currentRole==='staff')A.push(`<button class="btn sm" data-todoc="${esc(id)}" data-tdn="${esc(h.name||'')}" data-tdp="${esc(h.phone||'')}" type="button">ارجاع به پزشک…</button>`);if(['staff','surgery','consultant'].includes(currentRole)&&j.queue==='surgery')A.push(`<button class="btn sm ghost" data-fx5sc="${esc(id)}" type="button">امروز جراحی نشد</button>`);if(currentRole==='staff'&&j.queue==='surgpart')A.push(`<button class="btn sm ghost" data-surgstop="${esc(id)}" type="button">ادامه‌ی جراحی نمی‌دهد</button>`);if(currentRole==='doctor'||currentRole==='consultant')A.push(`<button class="btn sm" data-open="${esc(id)}" data-pfclose type="button">باز کردن / ویرایش</button>`);
  if(j.status!=='draft'&&j.status!=='queued'&&currentRole!=='surgery')A.push(`<button class="btn sm ghost" data-pdf="${esc(id)}" type="button">PDF طرح</button>`);
  if(ses.length)A.push(`<button class="btn sm ghost" data-srep="${esc(id)}" type="button">گزارش جراحی</button><button class="btn sm ghost" data-scard="${esc(id)}" type="button">کارت ایمپلنت</button>`);
  if(h.phone){A.push(`<a class="btn sm ghost" href="tel:${esc(toEnglishDigits(h.phone))}">تماس</a>`);const w=buildWhatsAppLink(h.phone,'');if(w)A.push(`<a class="btn sm ghost" href="${w}" target="_blank" rel="noopener">واتس‌اپ</a>`)}
  if(HAS_SERVER&&(currentRole==='consultant'||currentRole==='staff')&&(j.status==='confirmed'||j.status==='modified'))A.push(`<button class="btn sm ghost" id="pfLink" type="button">${j.link?'لینک بیمار':'ساخت لینک بیمار'}</button>`);
  if(HAS_SERVER&&['staff','accountant','consultant','surgery'].includes(currentRole))A.unshift(`<button class="btn sm ghost" data-xlwork="${esc(id)}" data-xwn="${esc(h.name||'')}" type="button">کار امروز</button>`);if(HAS_SERVER&&['staff','accountant','consultant'].includes(currentRole))A.unshift(`<button class="btn sm" data-finv="${esc(id)}" type="button">فرم ثبت</button>`);$('pfActs').innerHTML=A.join('')+`<button class="btn ghost sm" id="pfClose" type="button">بستن</button>`}

/* owner, 2026-12-20: reception's «توضیحات برای پزشک» (plans.data.note) under the header of the patient file, for every role */
function receptionNoteHtml(j){const t=String(((j&&j.data)||{}).note||'').trim();return t?`<div class="rcnote"><b>توضیحات پذیرش</b><p>${esc(t)}</p></div>`:''}
