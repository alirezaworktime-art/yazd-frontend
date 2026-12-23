/* ---------- patient file (timeline) ---------- */
let PF=null;
/* opens the file sheet: a fresh start for the lab order, the stage notes and the picked scans; the file and its «بستن پرونده» state load side by side */
function openFile(id,name,tab,lab){M58L='';PK3.tag={st:'',t:[]};PK3.filt='';UP2.sel.clear();
  const opened=loadPatientFile(id,name,tab,lab);
  if(id)loadPatientExtraDetails(id,true).then(()=>{if(PF&&PF.id===id)m54Card()});
  return opened}
/* opening on «pay» opens the payments; no prosthesis session stays open; a half-written lab order of this file comes back */
async function loadPatientFile(id,name,tab,lab){if(tab==='pay'&&id)UX6.pay[id]=Object.assign({},UX6.pay[id],{open:true});L5=null;
  EVF='all';if(['consultant','staff','manager','accountant'].includes(ROLE))ensurePos();LO=null;PYF={kind:'cash',part:'s'};IC=icBlank('s');const sh=$('pfSheet');$('pfTitle').textContent='پرونده‌ی '+(name||'بیمار');$('pfBody').innerHTML='<div class="empty">در حال بارگذاری…</div>';$('pfActs').innerHTML='';const rx=$('m35Rx');if(rx)rx.remove();sh.hidden=false;
  try{const j=await api('get',{id},{timeout:12000});PF={id,j,tab:tab||'tl'};pfHistLoad();if(lab&&canLab()&&j.pros&&j.pros.stage==='impr')loInit(j);renderFile()}catch(e){$('pfBody').innerHTML=`<div class="empty">${esc(e.message)}</div>`}
  const d=BD.lo.get(id);
  if(d&&PF&&PF.id===id&&!LO&&Date.now()-d.at<3*3600e3){BD.lo.delete(id);LO=d.LO;if(typeof LOF!=='undefined')LOF=d.LOF;PF.tab='pros';renderFile();toast('دستور کار نیمه‌کاره‌ی لابراتوار برگردانده شد.')}}

/* the file sheet: its content, then the additions of the other sections; an addition that fails never stops the next one */
function renderFile(){drawPatientFileContent();
  runFileStep(fxAfterFile,'fx1');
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
  runFileStep(m54Card,'m54a');
  runFileStep(showChequeAlarmOfFile);
  runFileStep(addDeleteDuplicateSessionButton,'td1 drop btn');
  runFileStep(td1HlCard,'td1 hl');
  runFileStep(addEditPatientInfoButton,'td2 intake btn')}
function runFileStep(step,tag){try{step()}catch(e){if(tag)console.error(tag,e)}}
/* what the sheet shows: the lab's new-order form when it is open, else the prosthesis session, else the patient file (also when the session cannot be drawn) */
function drawPatientFileContent(){const s=$('l4nSheet');if(L4N&&s&&!s.hidden){renderNewLabOrderForm();return}
  stopVoiceRecordingWhenOrderClosed();
  if(PF&&PF.sess&&L5&&PF.sess===L5)try{renderProsthesisSession();return}catch(e){console.error(e);PF.sess=null}
  renderPatientFileBody()}

function renderPatientFileBody(){if(!PF)return;const {id,j}=PF,r=fromDoc(id,j.data||{}),h=r.h||{},sg=j.surg||{},ses=sg.sessions||[],tasks=j.tasks||[],price=ROLE==='consultant'||ROLE==='staff'||ROLE==='manager'||ROLE==='accountant';
  $('pfTitle').textContent='پرونده‌ی '+(h.name||'بیمار');
  const head=`<div class="pf-head">${j.photo?`<img class="sgphoto" src="${esc(j.photo)}" alt="">`:'<div class="sgphoto pf-noimg">بدون عکس</div>'}<div class="kv">
    ${h.nid?`<span>کد ملی</span><span>${esc(faD(h.nid))}</span>`:''}${h.phone?`<span>موبایل</span><span>${esc(faD(h.phone))}</span>`:''}${h.age?`<span>سن</span><span>${esc(faD(h.age))}</span>`:''}${h.city?`<span>شهر</span><span>${esc(h.city)}</span>`:''}${h.ref?`<span>معرف</span><span>${esc(h.ref)}</span>`:''}${h.asst?`<span>پذیرنده</span><span>${esc(h.asst)}</span>`:''}${h.doc?`<span>پزشک</span><span>${esc(h.doc)}</span>`:''}
    <span>وضعیت</span><span>${statusPill(Object.assign({},j,{name:h.name}))}</span>${typeof patientBalanceSummaryHtml==='function'?patientBalanceSummaryHtml(j):''}${typeof patientFileSettleButtonHtml==='function'?patientFileSettleButtonHtml(id):''}</div></div>${receptionNoteHtml(j)}`;
  const ms=medShort(r.med);
  const tl=[];tl.push({d:j.createdAt,t:'پذیرش',s:h.asst?'توسط '+h.asst:''});
  if(j.jalali)tl.push({d:j.doneAt||j.updatedAt,t:'تأیید طرح درمان',s:(price?'جمع '+fa(Number(j.total)||0)+' تومان':'')+(r.brand&&r.brand!=='ref'?' · برند '+(BRANDS.find(b=>b.k===r.brand)||{}).n:''),j:j.jalali});
  /* pdf2 (owner 2026-12-08): every surgery work of a session on its own line (each implant tooth, each «سایر درمان»), repeats in later sessions as their own entries */
  ses.forEach(ss=>tl.push({d:ss.at,t:`جلسه‌ی ${fa(ss.n||0)} جراحی`,L:pdf2SesLines(ss)}));
  if(sg.finished)tl.push({d:sg.finishedAt,t:'پایان درمان جراحی',s:price&&sg.diff?'اختلاف هزینه '+(sg.diff>0?'+':'−')+fa(Math.abs(sg.diff)):''});
  if(j.settle==='pending')tl.push({d:sg.finishedAt,t:'منتظر تسویه‌ی اختلاف',s:'',w:1});if(j.settle==='done')tl.push({d:sg.settledAt,t:'تسویه شد',s:sg.settleNote||''});
  tasks.forEach(t=>{const L=TLBL[t.kind]||[t.kind,''];tl.push({d:t.due+'T08:00:00Z',j:jd(t.due+'T12:00:00Z'),t:L[0],s:t.done?'انجام شد':(dDiff(t.due,tDay())<0?'عقب‌افتاده':'برنامه‌ریزی‌شده'),fut:!t.done,w:!t.done&&dDiff(t.due,tDay())<0})});
  if(j.lost&&j.lost.at)tl.push({d:j.lost.at,t:j.lost.o==='other'?'نتیجه‌ی مشاوره: سایر':'بیمار تصمیم نگرفت',s:(j.lost.r||'')+(j.lost.note?' — '+j.lost.note:''),w:1});if(j.lost&&j.lost.closed)tl.push({d:j.lost.closed,t:'انصراف قطعی',s:j.lost.cr||'',w:1});
  prosLogOf(j).forEach(g=>tl.push({d:g.at,t:'پروتز: '+(PSTN[g.k]||g.k)+(g.rep?' (تکرار)':''),s:recFa(g.note)}));
  (j.appts||[]).filter(a=>a.st!=='cancel').forEach(a=>tl.push({d:a.day+'T'+(a.time||'08:00')+':00',j:jDay(a.day)+' '+faD(a.time),t:'نوبت '+(AKL[a.kind]||''),s:a.st==='done'?'انجام شد':a.st==='noshow'?'نیامد':'',fut:a.st==='set'&&a.day>=tDay(),w:a.st==='noshow'}));
  (j.notes||[]).forEach(n=>tl.push({d:n.at,t:'توضیح · '+(FXST[n.stage]||'سایر'),s:(n.kind==='pen'?'(نوشته‌ی دستی) ':'')+(n.text||'')+(n.by?' — '+n.by:'')}));
  tl.sort((a,b)=>String(a.d||'').localeCompare(String(b.d||'')));
  const tlHTML=(ms?`<div class="qwarn">⚠ ${esc(ms)}</div>`:'')+`<h3 class="pf-h">طرح درمان</h3><div class="pview">${planViewHTML(r.s)}</div>`+(r.alt&&r.alt.mode==='text'&&(r.alt.text||'').trim()?`<p class="note">طرح دوم: ${esc(r.alt.text)}</p>`:'')+
    `<h3 class="pf-h">سیر درمان</h3><div class="tl">${tl.map(x=>`<div class="tl-i${x.fut?' fut':''}${x.w?' warn':''}"><i></i><div><b>${esc(x.t)}</b><small>${esc(x.j||jt(x.d))}</small>${x.s?`<p>${esc(x.s)}</p>`:''}${x.L&&x.L.length?`<ul class="tl-w">${x.L.map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`:''}</div></div>`).join('')}</div>`;
  $('pfBody').innerHTML=head+pathBar(j)+pfDepWarn(id,j)+(PF.ev&&PF.ev.length?`<div class="evlast">آخرین تغییر: ${evFa(PF.ev[0].title)} · ${esc(jt(PF.ev[0].at))}${PF.ev[0].who?' · '+esc(PF.ev[0].who):''}</div>`:'')+pfTabs(j)+'<div id="pfTab">'+(PF.tab==='tl'?tlHTML:pfTabHTML(PF.tab,j,r))+'</div>';centerPathStep(document.querySelector('#pfBody .pbar'));
  const A=[`<button class="btn sm" data-pdfall="${esc(id)}" data-pdfn="${esc(h.name||'')}" type="button">📄 PDF کامل پرونده</button>`];if(ROLE==='staff')A.push(`<button class="btn sm" data-todoc="${esc(id)}" data-tdn="${esc(h.name||'')}" data-tdp="${esc(h.phone||'')}" type="button">ارجاع به پزشک…</button>`);if(['staff','surgery','consultant'].includes(ROLE)&&j.queue==='surgery')A.push(`<button class="btn sm ghost" data-fx5sc="${esc(id)}" type="button">امروز جراحی نشد</button>`);if(ROLE==='staff'&&j.queue==='surgpart')A.push(`<button class="btn sm ghost" data-surgstop="${esc(id)}" type="button">ادامه‌ی جراحی نمی‌دهد</button>`);/* audit2 #34 */if(ROLE==='doctor'||ROLE==='consultant')A.push(`<button class="btn sm" data-open="${esc(id)}" data-pfclose type="button">باز کردن / ویرایش</button>`);
  if(j.status!=='draft'&&j.status!=='queued'&&ROLE!=='surgery')A.push(`<button class="btn sm ghost" data-pdf="${esc(id)}" type="button">PDF طرح</button>`);
  if(ses.length)A.push(`<button class="btn sm ghost" data-srep="${esc(id)}" type="button">گزارش جراحی</button><button class="btn sm ghost" data-scard="${esc(id)}" type="button">کارت ایمپلنت</button>`);
  if(h.phone){A.push(`<a class="btn sm ghost" href="tel:${esc(toEn(h.phone))}">تماس</a>`);const w=waLink(h.phone,'');if(w)A.push(`<a class="btn sm ghost" href="${w}" target="_blank" rel="noopener">واتس‌اپ</a>`)}
  if(CF_ON&&(ROLE==='consultant'||ROLE==='staff')&&(j.status==='confirmed'||j.status==='modified'))A.push(`<button class="btn sm ghost" id="pfLink" type="button">${j.link?'لینک بیمار':'ساخت لینک بیمار'}</button>`);
  if(CF_ON&&['staff','accountant','consultant','surgery'].includes(ROLE))A.unshift(`<button class="btn sm ghost" data-xlwork="${esc(id)}" data-xwn="${esc(h.name||'')}" type="button">کار امروز</button>`);if(CF_ON&&['staff','accountant','consultant'].includes(ROLE))A.unshift(`<button class="btn sm" data-finv="${esc(id)}" type="button">فرم ثبت</button>`);$('pfActs').innerHTML=A.join('')+`<button class="btn ghost sm" id="pfClose" type="button">بستن</button>`}

/* td3 #4 (owner, 2026-12-20): reception's «توضیحات برای پزشک» (plans.data.note) under the header of the patient file, for every role */
function receptionNoteHtml(j){const t=String(((j&&j.data)||{}).note||'').trim();return t?`<div class="rcnote"><b>توضیحات پذیرش</b><p>${esc(t)}</p></div>`:''}
/* pdf2: the works of one surgery session, one line each — the same works, descriptions and doctors as the surgery report (surgBlocks) */
function pdf2SesLines(ss){const S=secFrom(ss.s||{}),L=[],im=ss.imp||{},ik=Object.keys(im).sort();
  SECTIONS.filter(x=>rowUsed({s:S,brand:'ko',pay:{}},x)).forEach(x=>{const who=(SOLO.includes(x.id)?'':surgeryUnitDoctorsText(Object.assign({},ss,{s:S}),x))||(SOLO.includes(x.id)?(ss.by||SURGEON()):((ss.sa||{})[x.id]||ss.asst||ss.by||''))+((ss.sa2||{})[x.id]&&!SOLO.includes(x.id)?' و '+ss.sa2[x.id]:'');
    if(x.id==='imp'&&ik.length){ik.forEach(k=>L.push(x.t+' — '+toothTxt([k])+' · '+pdf2ImpTxt(im[k])+(who?' · '+who:'')));const rest=Object.keys(S.imp.sel).filter(k=>S.imp.sel[k]&&isTooth(k)&&!im[k]);if(rest.length)L.push(x.t+' — '+toothTxt(rest)+(who?' · '+who:''));return}
    L.push(x.t+' — '+(secDesc(S,x)||'—')+(who?' · '+who:''))});
  if(!SECTIONS.some(x=>x.id==='imp'&&rowUsed({s:S,brand:'ko',pay:{}},x)))ik.forEach(k=>L.push('ایمپلنت — '+toothTxt([k])+' · '+pdf2ImpTxt(im[k])));
  /* «سایر خدمات» of the session: one line each, added by m46c (surgery/m46c-surgery-sheet-was-work.js; amounts only for the money roles) */
  if(ss.note)L.push('توضیحات: '+ss.note);
  {const w=[ss.by?'جراح: '+ss.by:'',ss.asst?'دستیار: '+ss.asst:''].filter(Boolean).join(' · ');if(w)L.push(w)}
  return L}
/* impTxt with the Latin parts (brand, Ø × L) isolated, so they read in place inside the Persian line */
function pdf2ImpTxt(m){if(!m)return '';const I=t=>'⁦'+t+'⁩',b=[m.b,m.sys].filter(Boolean).join(' '),d=(m.d?'Ø'+m.d:'')+(m.d&&m.l?' × ':'')+(m.l?'L'+m.l:'');
  return [b?I(b):'',d?I(d):'',m.ht?baseCoverLabel(m.ht)+(m.hs?' '+m.hs:''):'',m.rs&&m.rs!=='new'?XL_RS[m.rs]:''].filter(Boolean).join(' · ')}
