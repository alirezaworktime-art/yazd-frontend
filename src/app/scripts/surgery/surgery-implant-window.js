/* every fixture of this session: implant, All on X and overdenture teeth */
function listSessionFixtures(){return FIXTURE_SECTIONS.flatMap(id=>Object.keys(surgeryDay.s[id].sel).filter(k=>surgeryDay.s[id].sel[k]&&isTooth(k)).sort().map(k=>({k,id})))}
/* the implants of this session, then the marks each part adds to them */
function renderImps(){
  drawImplantList();
  hideEmptyImplantCardOfPaperFile();
  setDefaultUncoveringMonths();
  tagLoanAndFailedImplants();
  tagReimplants();
  redrawInitialFailureCard();
  tagSecondFixtures()}
function drawImplantList(){if(!surgeryDay)return;try{renderPick()}catch(e){}const keys=listSessionFixtures();
  $('sgImpW').hidden=!keys.length;
  if(!surgeryDay.uncT){const cov=keys.some(({k})=>surgeryDay.imp[k]&&surgeryDay.imp[k].ht==='cover');$('sg_unc').checked=cov;$('sgUncM').hidden=!cov}
  $('sgImps').innerHTML=keys.length?keys.map(({k,id})=>{const m=surgeryDay.imp[k];return `<div class="sgimp"><button type="button" data-impedit="${k}" data-impsid="${id}">${esc(toothTxt([k]))}${id!=='imp'?' ('+esc(PLAN_SECTION_BY_ID[id].t)+')':''} — ${m&&m.b&&m.d&&m.l?esc(describeImplant(m)):'<span class="miss">برند و سایز ثبت نشده؛ بزنید</span>'}${plannedSpecialTag(k,id,m)}</button></div>`}).join(''):'<p class="note">ایمپلنتی برای این جلسه علامت نخورده. در بخش «پایه ایمپلنت»، All on X یا اوردنچر روی شماره‌ی دندان بزنید.</p>';
  FIXTURE_SECTIONS.forEach(id=>{const s=surgeryDay.s[id];document.querySelectorAll(`#surgSecs .t[data-sid="${id}"]`).forEach(b=>{b.classList.toggle('hasimp',!!surgeryDay.imp[b.dataset.k]);b.setAttribute('aria-pressed',!!s.sel[b.dataset.k])})});try{paintSurgeryHealingSummary()}catch(e){}needUpd()}

/* the list and the review: the planned special kind of a tooth not recorded yet, or recorded with another kind */
function plannedSpecialTag(k,id,m){const p=plannedSpecialImplant(k,id);return p&&!(m&&isPlannedSpecialKind(p,m.b,m.sys))?` <small class="ex1tag plansp">· در طرح: ${esc(p.name)}</small>`:''}
let editedImplantTooth=null,editedImplantCoverType='',editedImplantSection='imp';
/* the choices of a brand list; the value is the place in listCatalogSystems(). The brands of the added groups come last, group by group. A brand or a group turned off is left out, but for the one already on this tooth (now) */
const isCatalogSystemOffered=c=>!!c&&!c.off&&!BRANDS.some(b=>b.k===c.g&&b.off);
const showImplantTariffMessage=t=>{const m=$('impMsg');m.className='msg err';m.textContent=t;m.scrollIntoView({block:'center'})};
const isSameImplantSystem=(c,m)=>!!c&&!!m&&c.b===m.b&&(c.sys||'')===(m.sys||'');
function buildCatalogOptionsHtml(now){const own=x=>isOwnBrandGroup(x.c.g)?1:0;return listCatalogSystems().map((c,i)=>({c,i})).filter(({c})=>isCatalogSystemOffered(c)||isSameImplantSystem(c,now)).sort((a,b)=>own(a)-own(b)||(own(a)?compareBrandGroups(a.c.g,b.c.g):0)||a.i-b.i).map(({c,i})=>`<option value="${i}">${esc(c.b+(c.sys?' · '+c.sys:''))}${isKnownBrandGroup(c.g)?' ('+esc(getBrandGroupName(c.g))+')':''}</option>`).join('')}
function updateImplantSizeFields(){const ci=$('imp_cat').value,c=listCatalogSystems()[ci];$('impManW').hidden=ci!=='m';/* typed only with «سایر»; none chosen yet: nothing to type */
  const sel=(S,I,vals,v)=>{const has=c&&vals&&vals.length;S.hidden=!has;I.hidden=!!has;if(has){S.innerHTML='<option value="">—</option>'+vals.map(x=>`<option ${String(v)===String(x)?'selected':''}>${esc(x)}</option>`).join('')+'<option value="__">سایر…</option>';if(v&&!vals.includes(v)){S.value='__';I.hidden=false}}const bx=$(S.id+'C');if(bx){bx.hidden=!has;bx.innerHTML=has?vals.map(x=>`<button type="button" class="chip rc" data-rcs="${S.id}" data-v="${esc(x)}" aria-pressed="${S.value===String(x)}">${esc(x)}</button>`).join('')+`<button type="button" class="chip rc" data-rcs="${S.id}" data-v="__" aria-pressed="${S.value==='__'}" style="font-size:.72rem">سایر</button>`:''}};
  sel($('imp_dS'),$('imp_d'),c&&c.d,$('imp_d').value);const dv=readImplantSizeValue($('imp_dS'),$('imp_d')),LL=listLengthsForDiameter(c,dv);if(c&&LL&&$('imp_l').value&&!LL.includes($('imp_l').value))$('imp_l').value='';sel($('imp_lS'),$('imp_l'),LL,$('imp_l').value);sel($('imp_hS'),$('imp_hs'),c&&c.h,$('imp_hs').value);showPlannedSpecialNote();showImplantStock()}
/* the line under the brand of a tooth planned as a special implant; it follows the chosen brand */
function showPlannedSpecialNote(){const el=$('impPlanned');if(!el)return;const p=plannedSpecialImplant(editedImplantTooth,editedImplantSection),v=$('imp_cat').value,c=listCatalogSystems()[v];el.hidden=!p;
  el.textContent=p?plannedSpecialNote(p,c?c.b:v==='m'?$('imp_b').value.trim():'',c?c.sys:'',v==='m'):''}
/* the system of a brand typed by hand: only the one stored with this tooth, while the typed brand is still the stored one and the catalog does not have it; a system that is not on the screen is never recorded */
function getTypedBrandSystem(){const m=surgeryDay&&surgeryDay.imp[editedImplantTooth];return m&&m.sys&&m.b===$('imp_b').value.trim()&&!listCatalogSystems().some(c=>c.b===m.b&&c.sys===m.sys)?m.sys:''}
/* the stock line, with the loan fixture / early failure controls under it (also when there is nothing to show) */
function showImplantStock(){const el=$('impStock');if(el){const ci=$('imp_cat').value,c=listCatalogSystems()[ci];const b=c?c.b:$('imp_b').value,sys=c?c.sys:getTypedBrandSystem(),d=readImplantSizeValue($('imp_dS'),$('imp_d')),l=readImplantSizeValue($('imp_lS'),$('imp_l'));
  if(!inventoryState.loaded||!b||!d||!l){el.hidden=true}else{const i=inventoryState.items.find(x=>x.kind==='fix'&&buildImplantSystemKey(x.b,x.sys)===buildImplantSystemKey(b,sys)&&normalizeSizeKey(x.d)===normalizeSizeKey(d)&&normalizeSizeKey(x.l)===normalizeSizeKey(l));const q=i?Number(i.qty)||0:0;
  el.hidden=false;el.style.color=q>0?'':'var(--bad)';el.textContent=q>0?`موجودی انبار برای این سایز: ${formatNumber(q)} عدد (با ثبت جلسه یکی کم می‌شود)`:'این سایز در انبار موجود نیست؛ با ثبت جلسه موجودی منفی می‌شود و انباردار باخبر می‌شود.'}}
  try { updateLoanAndFailureFields() } catch (e) { }}
/* the price group of a fixture allowed for this patient's All on X: Italian, Korean only when the plan allows it; a group the catalog does not name is not blocked */
const isBrandAllowedForAllOnX=g=>!isKnownBrandGroup(g)||g==='it'||(g==='ko'&&isKoreanAllOnXAllowed(surgeryDay&&surgeryDay.rec));
/* the implant window of a tooth: brand and size, then the parts for a failed / loaned fixture, a re-implant and a second fixture */
function openImp(k,sid){
  openImplantWindow(k,sid);
  showLoanAndFailureOfImplant(k);
  showReimplantOfImplant(k);
  showSecondFixtureOfImplant(k)}
function openImplantWindow(k,sid){editedImplantTooth=k;editedImplantSection=sid||'imp';const m=Object.assign({},surgeryDay.imp[k]||{});const cat=listCatalogSystems(),offered=cat.filter(isCatalogSystemOffered),planned=plannedSpecialImplant(k,sid);
  /* a tooth the plan marks as a special implant (Root, Straumann, zygoma …) opens on a catalog brand of that kind — the one already used in this session, else one of the
     plan's price group — with the planned size when the catalog has it; without such a brand none is chosen and the note names the planned kind */
  if(!m.b&&planned){const L=offered.filter(c=>isPlannedSpecialKind(planned,c.b,c.sys)),used=Object.values(surgeryDay.imp),c=L.find(c=>used.some(u=>u&&u.b===c.b&&(u.sys||'')===(c.sys||'')))||L.find(c=>c.g===surgeryDay.rec.brand)||L[0];
    if(c){m.b=c.b;m.sys=c.sys;if(!m.d&&(c.d||[]).includes(planned.d)){m.d=planned.d;if((listLengthsForDiameter(c,planned.d)||[]).includes(planned.l))m.l=planned.l}}}
  /* default brand: the plan's brand group (All on X is always Italian); the last brand picked in this session if it is in that group */
  /* a tooth without a brand opens on the last brand picked in this session; only then the defaults below */
  try{if(!m.b&&!planned){const c=lastSurgeryImplantBrand();if(isCatalogSystemOffered(c)&&(editedImplantSection!=='aox'||isBrandAllowedForAllOnX(c.g))){m.b=c.b;m.sys=c.sys}}}catch(e){}
  /* then the exact brand of the plan, when the catalogue has it */
  if(!m.b&&!planned&&surgeryDay.rec.bn){const c=offered.find(c=>isSameImplantSystem(c,surgeryDay.rec.bn));if(c&&(editedImplantSection!=='aox'||isBrandAllowedForAllOnX(c.g))){m.b=c.b;m.sys=c.sys}}
  if(!m.b&&!planned){const g=editedImplantSection==='aox'?(surgeryDay.rec.brand==='ko'?'ko':'it'):(isKnownBrandGroup(surgeryDay.rec.brand)?surgeryDay.rec.brand:'');const lc=offered.find(c=>c===cat[surgeryDay.lastCat]);
    const plus=g==='it'&&offered.find(c=>buildImplantSystemKey(c.b,c.sys)==='jd|plus');
    if(plus){m.b=plus.b;m.sys=plus.sys}else if(lc&&(!g||lc.g===g)){m.b=lc.b;m.sys=lc.sys}else if(g){const c=offered.find(c=>c.g===g);if(c){m.b=c.b;m.sys=c.sys}else if(!cat.length)m.b=getBrandGroupName(g)}}
  $('impTitle').textContent='ایمپلنت · '+toothTxt([k]);$('impMsg').textContent='';
  $('imp_cat').innerHTML=(cat.length?'<option value="">— انتخاب کنید —</option>'+buildCatalogOptionsHtml(m):'')+'<option value="m">سایر (نوشتن دستی)</option>';
  if(editedImplantSection==='aox')try{$('imp_cat').querySelectorAll('option').forEach(o=>{const c=cat[Number(o.value)];if(o.value!==''&&o.value!=='m'&&c&&!isBrandAllowedForAllOnX(c.g))o.disabled=true})}catch(e){}
  const ci=cat.findIndex(c=>c.b===m.b&&c.sys===m.sys);$('imp_cat').value=ci>=0?String(ci):(m.b?'m':(cat.length?'':'m'));$('impCatW').hidden=false;
  $('imp_b').value=m.b||'';$('imp_d').value=m.d||'';$('imp_l').value=m.l||'';$('imp_hs').value=m.hs||'';editedImplantCoverType=m.ht||'cover';selectedImplantReason=IMPLANT_REASON_LABELS[m.rs]?m.rs:'new';updateImplantReasonButtons();
  document.querySelectorAll('#impSheet [data-ht]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ht===editedImplantCoverType));
  updateImplantSizeFields();$('impDel').hidden=!surgeryDay.s[editedImplantSection].sel[k];$('impSheet').hidden=false}

function readImplantSizeValue(S,I){return S.hidden||S.value==='__'?toEnglishDigits(I.value).trim():S.value}
/* «ثبت» of the implant window. The parts after the tooth is stored look at the closed window, so they do nothing when a check stopped it */
function saveImplantWindow(){
  const second=secondFixtureToSave();if(second===false)return;
  const k=editedImplantTooth,old=surgeryDay&&surgeryDay.imp[k];
  saveImplantOfTooth();
  saveLoanAndFailureOfImplant();
  saveReimplantOfImplant();
  saveSecondFixture(k,second,old)}
function saveImplantOfTooth(){const ci=$('imp_cat').value,c=listCatalogSystems()[ci];
  const m={b:c?c.b:ci==='m'?$('imp_b').value.trim():'',sys:c?c.sys:getTypedBrandSystem(),g:c?c.g:'',d:readImplantSizeValue($('imp_dS'),$('imp_d')),l:readImplantSizeValue($('imp_lS'),$('imp_l')),ht:editedImplantCoverType,hs:'',rs:selectedImplantReason||'new'};
  if(m.b){const g=recordedBrandGroup(editedImplantTooth,m.b,m.sys);if(g!==undefined)m.g=g;/* a correction with the same brand stays in the group it was recorded in */else if(!c)m.g=typedAddedGroup(m.b,m.sys)}
  if(!m.b){$('impMsg').className='msg err';$('impMsg').textContent='برند را انتخاب کنید.';return}
  if(editedImplantSection==='aox'&&c&&!isBrandAllowedForAllOnX(m.g)){$('impMsg').className='msg err';$('impMsg').textContent=isKoreanAllOnXAllowed(surgeryDay.rec)?'برای All on X فقط برند ایتالیایی یا کره‌ای.':'برای All on X این بیمار فقط برند ایتالیایی (در طرح «کره‌ای هم مجاز» زده نشده).';return}
  if(!m.d||!m.l){$('impMsg').className='msg err';$('impMsg').textContent='قطر و طول فیکسچر را وارد کنید.';return}
  keepAddedGroupPrice(editedImplantTooth,m,surgeryDay.imp[editedImplantTooth]);{const t=m.rs==='redo'||(m.rs==='fail'&&Number(implantLoanAndFailure.rep)===1)?'':missingGroupTariffText(m,editedImplantTooth);/* after a failure the second fixture is the one charged */if(t){showImplantTariffMessage(t);return}}
  if(c&&!isPlannedSpecialKind(plannedSpecialImplant(editedImplantTooth,editedImplantSection),c.b,c.sys))surgeryDay.lastCat=Number(ci);/* a planned special fixture is not the brand of the next teeth */
  surgeryDay.imp[editedImplantTooth]=m;surgeryDay.s[editedImplantSection].sel[editedImplantTooth]=true;$('impSheet').hidden=true;if(editedImplantSection!=='imp')rerenderPlanSection(editedImplantSection);renderImps();refreshRelatedSections(editedImplantSection)}

/* owner, 2026-12-21: one choice per base in the base sheet — «کاور» (cover), «هیلینگ» (heal), «کاستومایز هیلینگ» (chl) or «بدون کاور و
   بدون هیلینگ» (none), default کاور. The healing deposit counts heal / chl (surgery/surgery-healing-deposit.js); only cover
   bases get the uncovery booking and, in sessions saved with ucv: 1, the uncovery fee (uncoveryFreeBases). A session saved before (no ucv) keeps its
   uncovery for every base. */
const isHealingCover=ht=>ht==='heal'||ht==='chl';
/* every view (session list, review, implant card / report PDF, file timeline) names the choice exactly; never «اباتمنت» for a healing */
const BASE_COVER_LBL={cover:'کاور',heal:'هیلینگ',chl:'کاستومایز هیلینگ',none:'بدون کاور و هیلینگ'};
const baseCoverLabel=ht=>BASE_COVER_LBL[ht]||'کاور';
/* the implant units of a session view S (sections imp / aox / ovd, or only the section «only») that take no uncovery: bases recorded with a healing,
   a custom healing or neither — surgActual and reception's «بابت» breakdown (calcSessionCostBySection) count it the same way */
/* ses.ucn: the number typed for uncovery (assistant, reception) replaces the cover bases in the patient's cost. The result may be negative (more than
   the units). By section it is taken from the cover bases in order; what is over goes to the first section that has units */
function uncoveryFreeBases(ss,S,only){if(!ss||ss.ucn==null||ss.ucn==='')return coverFreeBases(ss,S,only);
  if(!only)return planImplantCount(S)-parseNumber(ss.ucn);if(!['imp','aox','ovd'].includes(only))return 0;const u=id=>S&&S[id]&&PLAN_SECTION_BY_ID[id]?getSectionQuantity(S[id],PLAN_SECTION_BY_ID[id]):0;let left=parseNumber(ss.ucn);const T={};
  ['imp','aox','ovd'].forEach(id=>{T[id]=Math.min(left,Math.max(0,u(id)-coverFreeBases(ss,S,id)));left-=T[id]});T[['imp','aox','ovd'].find(u)||'imp']+=left;return u(only)-T[only]}
/* the review of the session: which bases got a cover (an uncovery later) and which a healing; all of them on cover is said aloud, it is what the window starts with */
function closedBasesReviewHtml(K0){const f=K0.filter(k=>isFailedBase(surgeryDay.imp[k])),K=K0.filter(k=>!f.includes(k)),of=(...h)=>K.filter(k=>h.includes((surgeryDay.imp[k]||{}).ht||'cover')),c=of('cover'),h=of('heal','chl'),n=of('none');if(!K0.length||(surgeryDay.rec||{}).arc)return '';const t=(l,L)=>L.length?`${l}: <b>${esc(toothTxt(L))}</b>`:'';
  return `<p class="note" id="srBases" style="margin:6px 0 0">${[t('کاور',c),t('هیلینگ',h),t('بدون کاور و هیلینگ',n),t('ناموفق و برداشته‌شده (بدون آنکاوری)',f)].filter(Boolean).join('<br>')}${c.length===K.length&&K.length>1?'<br>همه‌ی پایه‌ها کاور ثبت شده‌اند؛ اگر روی پایه‌ای هیلینگ بسته‌اید، برگردید و در پنجره‌ی همان ایمپلنت «هیلینگ» را بزنید.':''}</p>`}
/* ss.ucf (a session of this page on; an older one keeps its count): a cover base whose implant failed in the session and was not placed again takes none either */
const isFailedBase=m=>!!m&&m.rs==='fail'&&!Number(m.rep);
function coverFreeBases(ss,S,only){if(!ss||!Number(ss.ucv))return 0;const im=ss.imp||{};let n=0;
  ['imp','aox','ovd'].filter(id=>!only||id===only).forEach(id=>{const x=S&&S[id];if(x&&x.sel)Object.keys(x.sel).filter(k=>x.sel[k]&&isTooth(k)).forEach(k=>{const m=im[k];if(m&&((m.ht&&m.ht!=='cover')||(Number(ss.ucf)&&isFailedBase(m))))n++})});return n}
function removeImplantOfTooth(){delete surgeryDay.imp[editedImplantTooth];surgeryDay.s[editedImplantSection].sel[editedImplantTooth]=false;$('impSheet').hidden=true;if(editedImplantSection!=='imp')rerenderPlanSection(editedImplantSection);renderImps();refreshRelatedSections(editedImplantSection)}

/* ---------- owner, 2026-11-18: surgery day, implant window — a tooth without a brand opens on the last brand picked in this session
   (after a reload: the brand of the last implant recorded in this session); only then the plan's defaults. All on X stays Italian. ---------- */
function lastSurgeryImplantBrand() { try { const cat = listCatalogSystems(); if (!cat.length || !surgeryDay) return null; let c = cat[surgeryDay.lastCat]; if (!c) { const L = Object.entries(surgeryDay.imp || {}).filter(([k, m]) => m && m.b && !isPlannedSpecialKind(plannedSpecialImplant(k), m.b, m.sys)).map(x => x[1]); const m = L[L.length - 1]; if (m) c = cat.find(x => x.b === m.b && (x.sys || '') === (m.sys || '')) } return c || null } catch (e) { return null } }
