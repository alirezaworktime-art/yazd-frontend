/* owner, 2026-12-28: the works of the plan stand on the right side of the surgery day, but nothing is marked: the assistants mark what was done. What stays from the plan is not work of the day:
   the prices, the type agreed for All on X («لانگ», «کره‌ای هم مجاز», its zygoma / trigoid / nasal bases; they count only in a jaw that is marked) and the consent forms, which have no card here */
function clearSessionWorks(S){PLAN_SECTIONS.forEach(x=>{const s=S[x.id];if(x.id==='cons')return;const aox=x.id==='aox';s.sel={};s.jc={U:'',L:''};s.cnt='';s.text='';
  ['isel','icnt'].forEach(f=>{s[f]=aox?Object.fromEntries(Object.entries(s[f]||{}).filter(([k])=>/^(t|ko|mx):/.test(k))):{}})});return S}
/* a new session: s = nothing marked yet, need = the plan's «تعداد کل» still left, whose teeth are picked today */
function sessionStart(planS,sessions){const R=getRemainingPlanSections(planS,sessions),need={};
  PLAN_SECTIONS.forEach(x=>{if(!x.cnt)return;const r=R[x.id];['U','L'].forEach(j=>{const n=parseNumber(r.jc[j]);if(n){(need[x.id]=need[x.id]||{})[j]=n}});if(x.both&&parseNumber(r.cnt))(need[x.id]=need[x.id]||{}).B=parseNumber(r.cnt);r.jc={U:'',L:''};r.cnt=''});
  delete need.gbr;/* GBR of the day is one total for the whole session, not per tooth */
  if(R.imp)R.imp.sp=[];/* the special implants stay in the plan; a new session records what was placed (surgeryDay.imp) */
  return {R:clearSessionWorks(R),need}}
/* the patient's file of the open surgery sheet, read once per opening (photo, OPG / CBCT button, image strip); x.file = the answer the caller has just read */
function surgeryFile(id){if(!surgeryDay||surgeryDay.id!==id)return Promise.reject(new Error('closed'));const S=surgeryDay;return S.file||(S.file=api('get',{id},{prio:'bg'}).catch(e=>{S.file=null;throw e}))}
/* opens the surgery day of a patient: the sheet, then what each part adds. A patient whose last session still waits on this device for the internet
   gets no new sheet, but the parts after it are still refreshed for the sheet that is open */
function openSurg(x){
  const hadDraft=hasSurgeryDraft(x);
  if(!warnSessionWaitsForInternet(x)){
    openSurgerySheet(x);
    showSurgeryFilesButton(x);
    showSurgeryDepartmentNotes(x);
    showSurgeryStageNotes(x);
    showGuideInSurgeryHeader(x);
    showSurgeryRadiographs(x);
    clearProsthesisMarksOfSurgery();
    restoreOtherServicesDraft()}
  restoreSutureChoice();
  restoreOtherServiceDetails();
  setSurgeryDayDefaults(hadDraft);
  refreshSurgeryExtraDetails();
  try{paintSurgeryHealingSummary()}catch(e){}
  prepareGbrTotals(x)}
function openSurgerySheet(x){try{if(surgeryDay&&x&&surgeryDay.id!==x.id)saveSurgeryDraft()}catch(e){}if(!x.fix)clearSurgeryCorrection();const d=x.data||{};const rec=fromDoc(x.id,d);if(!rec.h.name)Object.assign(rec.h,{name:x.name,nid:x.nid,phone:x.phone,age:x.age});
  const sg=x.surg||{sessions:[]},prev=sg.sessions||[];
  planForm=blankForm();const st0=sessionStart(rec.s,prev);surgeryDay={id:x.id,rec,prev,plan:rec.s,s:st0.R,need:st0.need,imp:{},sid:uuid(),asst:'',sa:{},sa2:{},st:{},unc:3,uncT:false,hlOn:null,hlM:null,hlT:null,ucT:null/* the healing tick, its type and the typed healing and uncovery counts (surgery/surgery-healing-deposit.js) */,file:x.file?Promise.resolve(x.file):null/* surgeryFile */};
  /* «پزشک دستیار امروز» is not used on the surgery day (each section has its own) */
  $('sgName').textContent=(rec.h.name||'')+` · جلسه‌ی ${formatNumber(prev.length+1)} جراحی · ${toJalaliDate(new Date()).slash}`;
  $('sgMeta').textContent=[rec.h.nid?'کد ملی '+toPersianDigits(rec.h.nid):'',rec.h.age?'سن '+toPersianDigits(rec.h.age):'',rec.h.phone?toPersianDigits(rec.h.phone):'',rec.brand&&rec.brand!=='ref'?'برند طرح: '+BRANDS.find(b=>b.k===rec.brand).n:'',rec.jalali?'تأیید طرح '+rec.jalali:''].filter(Boolean).join(' · ');
  const ms=summarizeMedicalHistory(rec.med);$('sgMed').hidden=!ms;$('sgMed').textContent=ms?'⚠ '+ms:'';
  {const n=$('sgRcNote');if(n){n.innerHTML=receptionNoteHtml(x);n.hidden=!n.innerHTML}}/* reception's note on the surgery day too */
  $('sgPlan').innerHTML=planViewHTML(rec.s,prev);startFormerSurgeryWork();
  const ph=$('sgPhoto');ph.hidden=true;ph.removeAttribute('src');if(x.photo){ph.src=x.photo;ph.hidden=false}else if(HAS_SERVER)surgeryFile(x.id).then(j=>{if(j.photo&&surgeryDay&&surgeryDay.id===x.id){ph.src=j.photo;ph.hidden=false}}).catch(()=>{});
  document.querySelectorAll('[data-fu]').forEach(c=>c.checked=true);
  const nd=Object.keys(surgeryDay.need);
  $('sgPrev').innerHTML=nd.length?`<p class="note">این موارد در طرح با «تعداد کل» آمده‌اند؛ امروز شماره‌ی دندان‌ها را بزنید: ${nd.map(id=>esc(PLAN_SECTION_BY_ID[id].t)+' ('+['U','L'].filter(j=>surgeryDay.need[id][j]).map(j=>(j==='U'?'بالا ':'پایین ')+formatNumber(surgeryDay.need[id][j])).concat(surgeryDay.need[id].B?['مجموع دو فک '+formatNumber(surgeryDay.need[id].B)]:[]).join('، ')+')').join('؛ ')}</p>`:'';
  $('dlSgDoc').innerHTML=clinicalNames(settings.docs).map(d=>`<option value="${esc(d)}">`).join('');$('sg_fin').checked=false;if($('sg_tmp'))$('sg_tmp').checked=false;$('sgMsg').textContent='';$('sg_by').value=getDefaultSurgeon();renderAsst();$('sg_unc').checked=false;$('sgUncM').hidden=true;document.querySelectorAll('[data-unc]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.unc==='3'));
  loadSurgeryDraft();$('sections').innerHTML='';renderSurg();showView('surg');if(HAS_SERVER)pollInv(!(inventoryState.loaded&&inventoryState.role===currentRole));surgeryDay&&(surgeryDay.open=true);
  /* the state right after opening, so a draft is kept only when something really changed */
  if(surgeryDay&&!surgeryDay.dirty){const S0=surgeryDay;setTimeout(()=>{if(surgeryDay===S0&&!S0.b0)S0.b0=getSurgeryDraftSignature()},0)}}
try{new IntersectionObserver(es=>{$('sgGo').hidden=es[0].isIntersecting}).observe($('sgSave'))}catch(e){}
document.addEventListener('click',e=>{if(surgeryDay&&e.target.closest&&e.target.closest('#viewSurg,#impSheet')&&!e.target.closest('#sgBack'))surgeryDay.dirty=true},true);
['change','input'].forEach(ev=>document.addEventListener(ev,e=>{if(surgeryDay&&e.target.closest&&e.target.closest('#viewSurg,#impSheet'))surgeryDay.dirty=true},true));
const SURG_SECS=()=>PLAN_SECTIONS.filter(x=>(x.price||x.kind!=='none')&&x.id!=='cons'&&!(x.id==='crw'&&surgeryDay&&!surgeryDay.arc));
function renderSurg(){
  if(surgeryDay){surgeryDay.openSecs=surgeryDay.openSecs||new Set();renderPick();
    $('surgSecs').innerHTML=SURG_SECS().filter(x=>surgeryDay.openSecs.has(x.id)).map(sectionHTML).join('');renderImps()}
  renderFormerSurgeryWork();
  positionSurgeryPickers();
  showUncoveringCardOfPaperFile();
  renderSurgeryFailureCards();
  try{renderSutureChoice()}catch(e){}
  showPlanBrandLine()}

/* small treatment picker: open only the tables you need */
/* the treatment buttons of the surgery day, then the buttons other parts add beside them */
function renderPick(){
  drawTreatmentButtons();
  showPaperFileUncoveringButton();
  renderSurgeryFailureChips();
  renderGuideChip();
  styleInitialFailureChip()}
function drawTreatmentButtons(){if(!surgeryDay)return;const P=surgeryDay.plan,S=surgeryDay.s,pv={brand:'ko',pay:{}};
  const L=SURG_SECS().filter(x=>!(EXCLUSIVE_JAW_SECTIONS.includes(x.id)&&getJawBlockingTreatment(x.id,'U')&&getJawBlockingTreatment(x.id,'L'))).map(x=>({x,p:isSectionUsed(Object.assign({s:P},pv),x)}));
  const btn=({x,p})=>{const on=isSectionUsed(Object.assign({s:S},pv),x);
    return `<button type="button" class="chip sgc${p?' inplan':''}${on?' marked':''}" data-sgsec="${x.id}" aria-pressed="${surgeryDay.openSecs.has(x.id)}">${x.t}${on?' ✓':''}</button>`};
  const AX=o=>o.x.pros||['cbct','anes','fgg'].includes(o.x.id),A=surgeryDay.arc?L.filter(o=>!AX(o)):L.filter(o=>o.p),B=surgeryDay.arc?L.filter(AX):L.filter(o=>!o.p);
  $('sgPick').innerHTML=(surgeryDay.arc?'<span class="sgh">جراحی‌های این جلسه</span>':'<span class="sgh">درمان‌های طرح</span>')+(A.length?A.map(btn).join(''):'<span class="sgh">—</span>');
  $('sgPick2').innerHTML=(surgeryDay.arc?'<span class="sgh">پروتز و سایر</span>':'<span class="sgh">خارج از طرح</span>')+B.map(btn).join('')}

/* the plan for reading; with the sessions already recorded (surgery form) the work they did is marked «انجام‌شده» */
function planViewHTML(S,sessions){const W=sessions&&sessions.length?collectSessionWorks(sessions):[],left=W.length?planLeftAfterSessions(S,sessions):null,was=(id,k)=>W.some(w=>w.secs[id]&&w.secs[id].units.includes(k));const pv={s:S,brand:'ko',pay:{}};const used=PLAN_SECTIONS.filter(x=>isSectionUsed(pv,x));if(!used.length)return '<p class="note">طرحی ثبت نشده.</p>';
  return used.map(x=>{const st=S[x.id],on=k=>st.sel[k]?was(x.id,k)?'on was':'on':'';let mc='',dn='';
    if(W.some(w=>w.secs[x.id]))dn=isSectionUsed({s:left,brand:'ko',pay:{}},x)?'✓ بخشی انجام شد — مانده: '+(describePlanSection(left,x)||'—'):'✓ انجام‌شده';
    if(x.kind==='teeth'||x.n){const row=j=>{let r='';for(let i=x.n;i>=1;i--)r+=`<i class="${on(j+'R'+i)}">${i}</i>`;r+='<b></b>';for(let i=1;i<=x.n;i++)r+=`<i class="${on(j+'L'+i)}">${i}</i>`;return `<div class="mr">${r}</div>`};
      if(Object.keys(st.sel).some(k=>st.sel[k]&&isTooth(k)))mc=`<div class="mc">${row('U')}${row('L')}</div>`}
    return `<div class="pv-card" data-kind="${x.pros?'pros':'surg'}"><h3>${x.t}</h3>${mc}<p>${esc(describePlanSection(S,x)||'—')}</p>${dn?`<p class="pv-was">${esc(dn)}</p>`:''}</div>`}).join('')}

/* uncover 2–7 months; default 3, Korean 4 until the assistant picks one */
const getImplantBrandGroup = m => { if (!m) return ''; if (m.g) return m.g; const c = (settings.catalog || []).find(c => c.b === m.b); if (c && c.g) return c.g; const b = String(m.b || ''); return /root|روت/i.test(b) ? 'rt' : /jd/i.test(b) ? 'it' : /avita|اویتا|آویتا/i.test(b) ? 'ir' : /stra?uman|اشترومن|استرومن/i.test(b) ? 'sw' : 'ko' };
function paintUncoveringButtons() { document.querySelectorAll('[data-unc]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.unc) === Number(surgeryDay && surgeryDay.unc)))) }
function setDefaultUncoveringMonths(){try { if (surgeryDay && !surgeryDay.arc && !surgeryDay.pl9um) { const ko = Object.values(surgeryDay.imp || {}).some(m => m && m.ht === 'cover' && getImplantBrandGroup(m) === 'ko'); surgeryDay.unc = ko ? 4 : 3; paintUncoveringButtons() } } catch (e) { }}

function setSurgeryDayDefaults(hadDraft) {
  try { if (surgeryDay && !surgeryDay.arc) { const f = $('sg_fin'); if (f && !f.disabled && !surgeryDay.dfin) f.checked = true; if (!(hadDraft && surgeryDay.dirty)) { const n = document.querySelector('#viewSurg [data-fu="numb"]'); if (n && !n.disabled) n.checked = false } } } catch (e) { console.error('m50d', e) } }
