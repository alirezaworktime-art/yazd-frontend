const getDefaultSurgeon=()=>settings.surgeon||'دکتر علویکیا',listAssistantDoctors=()=>{const L=(settings.assts&&settings.assts.length?settings.assts:['دکتر صادقی','دکتر اکبرپور','دکتر باصری']);return !L.includes('پزشک کلینیک')?L.concat(['پزشک کلینیک']):L};
/* names the manager lists under «نه جراحی، نه پروتز» (settings nonClin) are left out of the surgery, GBR and prosthesis doctor lists; a name already saved on a record (keep) stays */
const isNonClinical=n=>{const k=normalizePersonName(n);return !!k&&(settings.nonClin||[]).some(x=>normalizePersonName(x)===k)};
const clinicalNames=(L,keep)=>{const o=(L||[]).filter(n=>!isNonClinical(n));[].concat(keep||[]).forEach(v=>{if(v&&!o.includes(v))o.push(v)});return o};
const SURG_ASSTS=keep=>clinicalNames(listAssistantDoctors(),keep);
const SURGEON_ONLY_SECTIONS=['imp','ovd','aox','sub','pon'];
/* owner, 2026-12-27: the work the invoice books to the clinic alone names the clinic, not the surgeon, on the surgery sheet, in its review, the file and the PDF. The server
   decides it (finance/clinic-income-shares.js): pontic, of the sessions recorded with ci and cio; an earlier session keeps its surgeon. Uncovery and healing name no doctor. */
const CLINIC_ONLY_SECTIONS=['pon'],clinicDisplayName=()=>String(settings.clinic||'').trim()||DEFAULT_SET.clinic;
const isClinicOnlySection=(id,ses)=>CLINIC_ONLY_SECTIONS.includes(id)&&Number((ses||{}).ci)===1&&Number((ses||{}).cio)===1;
/* who did a section of a recorded session, for the sections without a doctor of their own */
const sectionSurgeonOrClinic=(id,ses)=>isClinicOnlySection(id,ses)?clinicDisplayName():ses.by||getDefaultSurgeon();
/* the marks the server gives the session on the sheet: a new one both, a corrected one those it was recorded with */
function sheetSessionMarks(){const o=(getCorrectedSession()||{}).old;return surgeryDay&&surgeryDay.arc?{}:o?{ci:o.ci,cio:o.cio}:{ci:1,cio:1}}
/* the doctor menu of a section: a paper file gets its date / performer head; the surgery day has no per-section menu here */
/* owner, 2026-12-12: no «پزشک دستیار امروز» on the surgery day; paper files (surgeryDay.arc) keep their own head.
   owner, 2026-12-21: every treatment card (not implants / All on X / overdenture / subperiosteal) has its «پزشک انجام‌دهنده» menu: on a card
   with a chart it is the doctor a tap on the chart marks (several doctors per card; unmarked = the surgeon); on a card without one (e.g. anaesthesia)
   it is the doctor of that service. GBR on the surgery day splits its counts per doctor inside the card (surgery-day-gbr-totals.js), so no menu there. */
function renderSurgerySectionAssistantSelect(x){if(x.id==='gbr'&&!surgeryDay.arc)return '';const v=(surgeryDay.sa||{})[x.id]||'',sur=getSurgerySheetSurgeon(),cur=v||sur;
  return `<span class="sgasw cl15as" style="--c:${getDoctorColor(cur)}"><label class="sgdl"><small>پزشک انجام‌دهنده</small><select class="sgas" data-sgasst="${x.id}" title="پزشک را انتخاب کنید، بعد دندان‌ها/ناحیه‌هایی را که او انجام داد روی نمودار همین کارت بزنید (بقیه با جراح)"><option value="">${esc(sur)} (جراح)</option>${SURG_ASSTS(v).filter(n=>n!==sur).map(n=>`<option value="${esc(n)}" ${n===v?'selected':''}>${esc(n)}</option>`).join('')}</select></label></span>`}
function asstSel(x){if (x && canAssignSectionDoctor(x.id)) return renderSurgerySectionAssistantSelect(x);if(surgeryDay&&surgeryDay.arc)return buildPaperSectionHeadHtml(x);if(!surgeryDay)return '';if(isClinicOnlySection(x.id,sheetSessionMarks()))return `<span class="sgdoc clinic">${esc(clinicDisplayName())}</span>`;if(SURGEON_ONLY_SECTIONS.includes(x.id))return `<span class="sgdoc">جراح: ${esc(surgeryDay.arc?($('sg_by').value.trim()||'—'):getDefaultSurgeon())}</span>`;if(!surgeryDay.asst)return renderSurgerySectionAssistantSelect(x);const v=surgeryDay.sa[x.id]||surgeryDay.asst,v2=surgeryDay.sa2[x.id];
  const opts=(cur,lbl)=>SURG_ASSTS(cur).map(n=>`<option value="${esc(n)}" ${n===cur?'selected':''}>${lbl}${esc(n)}</option>`).join('');
  return `<span class="sgasw"><select class="sgas" data-sgasst="${x.id}" title="پزشک دستیار این بخش">${opts(v,'دستیار: ')}</select>${v2!==undefined?`<select class="sgas" data-sgasst2="${x.id}" title="دستیار دوم"><option value="">✕ حذف دستیار دوم</option>${opts(v2,'دستیار ۲: ')}</select>`:`<button type="button" class="sgadd" data-sga2="${x.id}" title="افزودن دستیار دوم">+</button>`}</span>`}
function renderAsst(){try{const g=$('sgAsst').closest('.grp');if(g)g.hidden=!(surgeryDay&&surgeryDay.arc)}catch(e){}/* only paper files keep «پزشک دستیار امروز» */$('sgAsst').innerHTML=SURG_ASSTS(surgeryDay&&surgeryDay.asst).map(n=>`<button type="button" class="chip" data-sgas="${esc(n)}" aria-pressed="${surgeryDay&&surgeryDay.asst===n}">${esc(n)}</button>`).join('')}
