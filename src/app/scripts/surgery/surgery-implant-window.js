/* every fixture of this session: implant, All on X and overdenture teeth */
function impKeys(){return IMPSECS.flatMap(id=>Object.keys(SURG.s[id].sel).filter(k=>SURG.s[id].sel[k]&&isTooth(k)).sort().map(k=>({k,id})))}
/* the implants of this session, then the marks each part adds to them */
function renderImps(){
  drawImplantList();
  hideEmptyImplantCardOfPaperFile();
  setDefaultUncoveringMonths();
  tagLoanAndFailedImplants();
  tagReimplants();
  redrawInitialFailureCard();
  tagSecondFixtures()}
function drawImplantList(){if(!SURG)return;try{renderPick()}catch(e){}const keys=impKeys();
  $('sgImpW').hidden=!keys.length;
  if(!SURG.uncT){const cov=keys.some(({k})=>SURG.imp[k]&&SURG.imp[k].ht==='cover');$('sg_unc').checked=cov;$('sgUncM').hidden=!cov}
  $('sgImps').innerHTML=keys.length?keys.map(({k,id})=>{const m=SURG.imp[k];return `<div class="sgimp"><button type="button" data-impedit="${k}" data-impsid="${id}">${esc(toothTxt([k]))}${id!=='imp'?' ('+esc(SEC[id].t)+')':''} — ${m&&m.b&&m.d&&m.l?esc(impTxt(m)):'<span class="miss">برند و سایز ثبت نشده؛ بزنید</span>'}</button></div>`}).join(''):'<p class="note">ایمپلنتی برای این جلسه علامت نخورده. در بخش «پایه ایمپلنت»، All on X یا اوردنچر روی شماره‌ی دندان بزنید.</p>';
  IMPSECS.forEach(id=>{const s=SURG.s[id];document.querySelectorAll(`#surgSecs .t[data-sid="${id}"]`).forEach(b=>{b.classList.toggle('hasimp',!!SURG.imp[b.dataset.k]);b.setAttribute('aria-pressed',!!s.sel[b.dataset.k])})});try{paintSurgeryHealingSummary()}catch(e){}needUpd()}

let IMPK=null,IMPH='',IMPSID='imp';
function catOpts(){return catM().map((c,i)=>`<option value="${i}">${esc(c.b+(c.sys?' · '+c.sys:''))}${GRPN[c.g]?' ('+GRPN[c.g]+')':''}</option>`).join('')}
function impSync(){const ci=$('imp_cat').value,c=catM()[ci];const man=!c;$('impManW').hidden=!man;
  const sel=(S,I,vals,v)=>{const has=c&&vals&&vals.length;S.hidden=!has;I.hidden=!!has;if(has){S.innerHTML='<option value="">—</option>'+vals.map(x=>`<option ${String(v)===String(x)?'selected':''}>${esc(x)}</option>`).join('')+'<option value="__">سایر…</option>';if(v&&!vals.includes(v)){S.value='__';I.hidden=false}}const bx=$(S.id+'C');if(bx){bx.hidden=!has;bx.innerHTML=has?vals.map(x=>`<button type="button" class="chip rc" data-rcs="${S.id}" data-v="${esc(x)}" aria-pressed="${S.value===String(x)}">${esc(x)}</button>`).join('')+`<button type="button" class="chip rc" data-rcs="${S.id}" data-v="__" aria-pressed="${S.value==='__'}" style="font-size:.72rem">سایر</button>`:''}};
  sel($('imp_dS'),$('imp_d'),c&&c.d,$('imp_d').value);const dv=impVal($('imp_dS'),$('imp_d')),LL=catLens(c,dv);if(c&&LL&&$('imp_l').value&&!LL.includes($('imp_l').value))$('imp_l').value='';sel($('imp_lS'),$('imp_l'),LL,$('imp_l').value);sel($('imp_hS'),$('imp_hs'),c&&c.h,$('imp_hs').value);impStock()}
/* impStock: base + ex1 e/f (finance/ex1.js: loan fixture / early failure controls under the stock line; also when there is nothing to show) */
function impStock(){const el=$('impStock');if(el){const ci=$('imp_cat').value,c=catM()[ci];const b=c?c.b:$('imp_b').value,sys=c?c.sys:$('imp_sys').value,d=impVal($('imp_dS'),$('imp_d')),l=impVal($('imp_lS'),$('imp_l'));
  if(!INV.loaded||!b||!d||!l){el.hidden=true}else{const i=INV.items.find(x=>x.kind==='fix'&&sysKey(x.b,x.sys)===sysKey(b,sys)&&nk(x.d)===nk(d)&&nk(x.l)===nk(l));const q=i?Number(i.qty)||0:0;
  el.hidden=false;el.style.color=q>0?'':'var(--bad)';el.textContent=q>0?`موجودی انبار برای این سایز: ${fa(q)} عدد (با ثبت جلسه یکی کم می‌شود)`:'این سایز در انبار موجود نیست؛ با ثبت جلسه موجودی منفی می‌شود و انباردار باخبر می‌شود.'}}
  try { ex1ImpUI() } catch (e) { }}
/* td2 #3: the price group of a fixture allowed for this patient's All on X: Italian, Korean only when the plan allows it; a group the catalog does not name is not blocked */
const aoxGOk=g=>!BRANDS.some(b=>b.k===g)||g==='it'||(g==='ko'&&aoxKoOk(SURG&&SURG.rec));
/* the implant window of a tooth: brand and size, then the parts for a failed / loaned fixture, a re-implant and a second fixture */
function openImp(k,sid){
  openImplantWindow(k,sid);
  showLoanAndFailureOfImplant(k);
  showReimplantOfImplant(k);
  showSecondFixtureOfImplant(k)}
function openImplantWindow(k,sid){IMPK=k;IMPSID=sid||'imp';const m=Object.assign({},SURG.imp[k]||{});const cat=catM();
  /* default brand: the plan's brand group (All on X is always Italian); the last brand picked in this session if it is in that group */
  /* a tooth without a brand opens on the last brand picked in this session; only then the defaults below */
  try{if(!m.b){const c=lastSurgeryImplantBrand();if(c&&(IMPSID!=='aox'||aoxGOk(c.g))){m.b=c.b;m.sys=c.sys}}}catch(e){}
  if(!m.b){const g=IMPSID==='aox'?(SURG.rec.brand==='ko'?'ko':'it'):(GRPN[SURG.rec.brand]?SURG.rec.brand:'');const lc=cat[SURG.lastCat];
    const plus=g==='it'&&cat.find(c=>sysKey(c.b,c.sys)==='jd|plus');
    if(plus){m.b=plus.b;m.sys=plus.sys}else if(lc&&(!g||lc.g===g)){m.b=lc.b;m.sys=lc.sys}else if(g){const c=cat.find(c=>c.g===g);if(c){m.b=c.b;m.sys=c.sys}else if(!cat.length)m.b=GRPN[g]}}
  $('impTitle').textContent='ایمپلنت · '+toothTxt([k]);$('impMsg').textContent='';
  $('imp_cat').innerHTML=(cat.length?'<option value="">— انتخاب کنید —</option>'+catOpts():'')+'<option value="m">سایر (نوشتن دستی)</option>';
  if(IMPSID==='aox')try{$('imp_cat').querySelectorAll('option').forEach(o=>{const c=cat[Number(o.value)];if(o.value!==''&&o.value!=='m'&&c&&!aoxGOk(c.g))o.disabled=true})}catch(e){}/* td2 #3 */
  const ci=cat.findIndex(c=>c.b===m.b&&c.sys===m.sys);$('imp_cat').value=ci>=0?String(ci):(m.b?'m':(cat.length?'':'m'));$('impCatW').hidden=false;
  $('imp_b').value=m.b||'';$('imp_sys').value=m.sys||'';$('imp_d').value=m.d||'';$('imp_l').value=m.l||'';$('imp_hs').value=m.hs||'';IMPH=m.ht||'cover';IMPRS=XL_RS[m.rs]?m.rs:'new';xlRsBtns();
  document.querySelectorAll('#impSheet [data-ht]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ht===IMPH));
  impSync();$('impDel').hidden=!SURG.s[IMPSID].sel[k];$('impSheet').hidden=false}

function impVal(S,I){return S.hidden||S.value==='__'?toEn(I.value).trim():S.value}
/* «ثبت» of the implant window. The parts after the tooth is stored look at the closed window, so they do nothing when a check stopped it */
function impSave(){
  const second=secondFixtureToSave();if(second===false)return;
  const k=IMPK;
  saveImplantOfTooth();
  saveLoanAndFailureOfImplant();
  saveReimplantOfImplant();
  saveSecondFixture(k,second)}
function saveImplantOfTooth(){const ci=$('imp_cat').value,c=catM()[ci];
  const m={b:c?c.b:$('imp_b').value.trim(),sys:c?c.sys:$('imp_sys').value.trim(),g:c?c.g:'',d:impVal($('imp_dS'),$('imp_d')),l:impVal($('imp_lS'),$('imp_l')),ht:IMPH,hs:'',rs:IMPRS||'new'};
  if(!m.b){$('impMsg').className='msg err';$('impMsg').textContent='برند را انتخاب کنید.';return}
  if(IMPSID==='aox'&&c&&!aoxGOk(c.g)){$('impMsg').className='msg err';$('impMsg').textContent=aoxKoOk(SURG.rec)?'برای All on X فقط برند ایتالیایی یا کره‌ای.':'برای All on X این بیمار فقط برند ایتالیایی (در طرح «کره‌ای هم مجاز» زده نشده).';return}
  if(!m.d||!m.l){$('impMsg').className='msg err';$('impMsg').textContent='قطر و طول فیکسچر را وارد کنید.';return}
  if(c)SURG.lastCat=Number(ci);
  SURG.imp[IMPK]=m;SURG.s[IMPSID].sel[IMPK]=true;$('impSheet').hidden=true;if(IMPSID!=='imp')reSec(IMPSID);renderImps();exRefresh(IMPSID)}

/* td4 (owner, 2026-12-21): one choice per base in the base sheet — «کاور» (cover), «هیلینگ» (heal), «کاستومایز هیلینگ» (chl) or «بدون کاور و
   بدون هیلینگ» (none), default کاور; replaces td3's separate per-base tick. The healing deposit counts heal / chl (surgery/surgery-healing-deposit.js); only cover
   bases get the uncovery booking and, in sessions saved with ucv: 1, the uncovery fee (uncoveryFreeBases). A session saved before (no ucv) keeps its
   uncovery for every base. */
const isHealingCover=ht=>ht==='heal'||ht==='chl';
/* td4 #9: every view (session list, review, implant card / report PDF, file timeline) names the choice exactly; never «اباتمنت» for a healing */
const BASE_COVER_LBL={cover:'کاور',heal:'هیلینگ',chl:'کاستومایز هیلینگ',none:'بدون کاور و هیلینگ'};
const baseCoverLabel=ht=>BASE_COVER_LBL[ht]||'کاور';
/* the implant units of a session view S (sections imp / aox / ovd, or only the section «only») that take no uncovery: bases recorded with a healing,
   a custom healing or neither — surgActual and reception's «بابت» breakdown (rcmSessCost) count it the same way */
function uncoveryFreeBases(ss,S,only){if(!ss||!Number(ss.ucv))return 0;const im=ss.imp||{};let n=0;
  ['imp','aox','ovd'].filter(id=>!only||id===only).forEach(id=>{const x=S&&S[id];if(x&&x.sel)Object.keys(x.sel).filter(k=>x.sel[k]&&isTooth(k)).forEach(k=>{const m=im[k];if(m&&m.ht&&m.ht!=='cover')n++})});return n}
function impDel(){delete SURG.imp[IMPK];SURG.s[IMPSID].sel[IMPK]=false;$('impSheet').hidden=true;if(IMPSID!=='imp')reSec(IMPSID);renderImps();exRefresh(IMPSID)}

/* ---------- m50e (owner, 2026-11-18): surgery day, implant window — the brand had to be chosen again for every tooth when it was not the first brand of the
   plan's group (and for Italian plans it always went back to JD Plus). Now a tooth without a brand opens on the last brand picked in this session
   (after a reload: the brand of the last implant recorded in this session); only then the old defaults. All on X stays Italian. Page only. ---------- */
function lastSurgeryImplantBrand() { try { const cat = catM(); if (!cat.length || !SURG) return null; let c = cat[SURG.lastCat]; if (!c) { const L = Object.values(SURG.imp || {}).filter(m => m && m.b); const m = L[L.length - 1]; if (m) c = cat.find(x => x.b === m.b && (x.sys || '') === (m.sys || '')) } return c || null } catch (e) { return null } }
