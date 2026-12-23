function sessionStart(planS,sessions){const R=remainingS(planS,sessions),need={};
  SECTIONS.forEach(x=>{if(!x.cnt)return;const r=R[x.id];['U','L'].forEach(j=>{const n=num(r.jc[j]);if(n){(need[x.id]=need[x.id]||{})[j]=n}});if(x.both&&num(r.cnt))(need[x.id]=need[x.id]||{}).B=num(r.cnt);r.jc={U:'',L:''};r.cnt=''});
  /* GBR of the day is one total for the whole session, not per jaw */
  try{const r=R.gbr,nd=need.gbr||{};if(r&&!td2Gt(r)){applyGbrTotals(r,gbrTotalsFromLegacy(r,null,num(nd.U)+num(nd.L)+num(nd.B),''));delete need.gbr}}catch(e){}
  return {R,need}}
/* the patient's file of the open surgery sheet, read once per opening (photo, OPG / CBCT button, image strip); x.file = the answer the caller has just read */
function surgeryFile(id){if(!SURG||SURG.id!==id)return Promise.reject(new Error('closed'));const S=SURG;return S.file||(S.file=api('get',{id},{prio:'bg'}).catch(e=>{S.file=null;throw e}))}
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
function openSurgerySheet(x){try{if(SURG&&x&&SURG.id!==x.id)sgDraftSave()}catch(e){}if(!x.fix)sgEditEnd();const d=x.data||{};const rec=fromDoc(x.id,d);if(!rec.h.name)Object.assign(rec.h,{name:x.name,nid:x.nid,phone:x.phone,age:x.age});
  const sg=x.surg||{sessions:[]},prev=sg.sessions||[];
  F=blankForm();const st0=sessionStart(rec.s,prev);SURG={id:x.id,rec,prev,plan:rec.s,s:st0.R,need:st0.need,imp:{},sid:uuid(),asst:'',sa:{},sa2:{},st:{},unc:3,uncT:false,file:x.file?Promise.resolve(x.file):null/* surgeryFile */};
  /* cl15 #10: «پزشک دستیار امروز» is no longer remembered / used on the surgery day (each section has its own) */
  $('sgName').textContent=(rec.h.name||'')+` · جلسه‌ی ${fa(prev.length+1)} جراحی · ${jalali(new Date()).slash}`;
  $('sgMeta').textContent=[rec.h.nid?'کد ملی '+faD(rec.h.nid):'',rec.h.age?'سن '+faD(rec.h.age):'',rec.h.phone?faD(rec.h.phone):'',rec.brand&&rec.brand!=='ref'?'برند طرح: '+BRANDS.find(b=>b.k===rec.brand).n:'',rec.jalali?'تأیید طرح '+rec.jalali:''].filter(Boolean).join(' · ');
  const ms=medShort(rec.med);$('sgMed').hidden=!ms;$('sgMed').textContent=ms?'⚠ '+ms:'';
  {const n=$('sgRcNote');if(n){n.innerHTML=receptionNoteHtml(x);n.hidden=!n.innerHTML}}/* td3 #4: reception's note on the surgery day too */
  $('sgPlan').innerHTML=planViewHTML(rec.s);
  const ph=$('sgPhoto');ph.hidden=true;ph.removeAttribute('src');if(x.photo){ph.src=x.photo;ph.hidden=false}else if(CF_ON)surgeryFile(x.id).then(j=>{if(j.photo&&SURG&&SURG.id===x.id){ph.src=j.photo;ph.hidden=false}}).catch(()=>{});
  document.querySelectorAll('[data-fu]').forEach(c=>c.checked=true);
  const nd=Object.keys(SURG.need);
  $('sgPrev').innerHTML=nd.length?`<p class="note">این موارد در طرح با «تعداد کل» آمده‌اند؛ امروز شماره‌ی دندان‌ها را بزنید: ${nd.map(id=>esc(SEC[id].t)+' ('+['U','L'].filter(j=>SURG.need[id][j]).map(j=>(j==='U'?'بالا ':'پایین ')+fa(SURG.need[id][j])).concat(SURG.need[id].B?['مجموع دو فک '+fa(SURG.need[id].B)]:[]).join('، ')+')').join('؛ ')}</p>`:'';
  $('dlSgDoc').innerHTML=clinicalNames(SET.docs).map(d=>`<option value="${esc(d)}">`).join('');$('sg_fin').checked=false;if($('sg_tmp'))$('sg_tmp').checked=false;$('sgMsg').textContent='';$('sg_by').value=SURGEON();renderAsst();$('sg_unc').checked=false;$('sgUncM').hidden=true;document.querySelectorAll('[data-unc]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.unc==='3'));
  sgDraftLoad();$('sections').innerHTML='';renderSurg();show('surg');if(CF_ON)pollInv(!(INV.loaded&&INV.role===ROLE));SURG&&(SURG.open=true);
  /* sgo1: the state right after opening (all layers done), so a draft is kept only when something really changed */
  if(SURG&&!SURG.dirty){const S0=SURG;setTimeout(()=>{if(SURG===S0&&!S0.b0)S0.b0=sgSig()},0)}}
try{new IntersectionObserver(es=>{$('sgGo').hidden=es[0].isIntersecting}).observe($('sgSave'))}catch(e){}
document.addEventListener('click',e=>{if(SURG&&e.target.closest&&e.target.closest('#viewSurg,#impSheet')&&!e.target.closest('#sgBack'))SURG.dirty=true},true);
['change','input'].forEach(ev=>document.addEventListener(ev,e=>{if(SURG&&e.target.closest&&e.target.closest('#viewSurg,#impSheet'))SURG.dirty=true},true));
const SURG_SECS=()=>SECTIONS.filter(x=>(x.price||x.kind!=='none')&&x.id!=='cons'&&!(x.id==='crw'&&SURG&&!SURG.arc));
function renderSurg(){
  if(SURG){SURG.openSecs=SURG.openSecs||new Set();renderPick();
    $('surgSecs').innerHTML=SURG_SECS().filter(x=>SURG.openSecs.has(x.id)).map(sectionHTML).join('');renderImps()}
  sgPickTop();
  showUncoveringCardOfPaperFile();
  renderSurgeryFailureCards();
  try{sutUI()}catch(e){}
  showPlanBrandLine()}

/* small treatment picker: open only the tables you need */
/* the treatment buttons of the surgery day, then the buttons other parts add beside them */
function renderPick(){
  drawTreatmentButtons();
  showPaperFileUncoveringButton();
  renderSurgeryFailureChips();
  gdChip();
  styleInitialFailureChip()}
function drawTreatmentButtons(){if(!SURG)return;const P=SURG.plan,S=SURG.s,pv={brand:'ko',pay:{}};
  const L=SURG_SECS().filter(x=>!(EXG.includes(x.id)&&jawBlocked(x.id,'U')&&jawBlocked(x.id,'L'))).map(x=>({x,p:rowUsed(Object.assign({s:P},pv),x)}));
  const btn=({x,p})=>{const on=rowUsed(Object.assign({s:S},pv),x);
    return `<button type="button" class="chip sgc${p?' inplan':''}${on?' marked':''}" data-sgsec="${x.id}" aria-pressed="${SURG.openSecs.has(x.id)}">${x.t}${on?' ✓':''}</button>`};
  const AX=o=>o.x.pros||['cbct','anes','fgg'].includes(o.x.id),A=SURG.arc?L.filter(o=>!AX(o)):L.filter(o=>o.p),B=SURG.arc?L.filter(AX):L.filter(o=>!o.p);
  $('sgPick').innerHTML=(SURG.arc?'<span class="sgh">جراحی‌های این جلسه</span>':'<span class="sgh">درمان‌های طرح</span>')+(A.length?A.map(btn).join(''):'<span class="sgh">—</span>');
  $('sgPick2').innerHTML=(SURG.arc?'<span class="sgh">پروتز و سایر</span>':'<span class="sgh">خارج از طرح</span>')+B.map(btn).join('')}

function planViewHTML(S){const pv={s:S,brand:'ko',pay:{}};const used=SECTIONS.filter(x=>rowUsed(pv,x));if(!used.length)return '<p class="note">طرحی ثبت نشده.</p>';
  return used.map(x=>{const st=S[x.id];let mc='';
    if(x.kind==='teeth'||x.n){const row=j=>{let r='';for(let i=x.n;i>=1;i--)r+=`<i class="${st.sel[j+'R'+i]?'on':''}">${i}</i>`;r+='<b></b>';for(let i=1;i<=x.n;i++)r+=`<i class="${st.sel[j+'L'+i]?'on':''}">${i}</i>`;return `<div class="mr">${r}</div>`};
      if(Object.keys(st.sel).some(k=>st.sel[k]&&isTooth(k)))mc=`<div class="mc">${row('U')}${row('L')}</div>`}
    return `<div class="pv-card" data-kind="${x.pros?'pros':'surg'}"><h3>${x.t}</h3>${mc}<p>${esc(secDesc(S,x)||'—')}</p></div>`}).join('')}

/* (10) uncover 2–7 months; default 3, Korean 4 until the assistant picks one */
const pl9G = m => { if (!m) return ''; if (m.g) return m.g; const c = (SET.catalog || []).find(c => c.b === m.b); if (c && c.g) return c.g; const b = String(m.b || ''); return /root|روت/i.test(b) ? 'rt' : /jd/i.test(b) ? 'it' : /avita|اویتا|آویتا/i.test(b) ? 'ir' : /stra?uman|اشترومن|استرومن/i.test(b) ? 'sw' : 'ko' };
function paintUncoveringButtons() { document.querySelectorAll('[data-unc]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.unc) === Number(SURG && SURG.unc)))) }
function setDefaultUncoveringMonths(){try { if (SURG && !SURG.arc && !SURG.pl9um) { const ko = Object.values(SURG.imp || {}).some(m => m && m.ht === 'cover' && pl9G(m) === 'ko'); SURG.unc = ko ? 4 : 3; paintUncoveringButtons() } } catch (e) { }}

function setSurgeryDayDefaults(hadDraft) {
  try { if (SURG && !SURG.arc) { const f = $('sg_fin'); if (f && !f.disabled && !SURG.dfin) f.checked = true; if (!(hadDraft && SURG.dirty)) { const n = document.querySelector('#viewSurg [data-fu="numb"]'); if (n && !n.disabled) n.checked = false } } } catch (e) { console.error('m50d', e) } }
