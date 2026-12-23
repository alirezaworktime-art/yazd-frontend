/* buildPaperStageOptionsHtml — the stage list. Layers: archive/arc7 (one list, PAPER_FILE_STAGES; replaced the arc6 version) + prosthesis/m2 (a marker-only file: only the
   stages of that kind; may move A6.stage to the first one left) + archive/m29 (the two sub-stages) */
function buildPaperStageOptionsHtml(){const cur=paperFile?paperFile.stage:'';let h=PAPER_FILE_STAGES.map(([k,l])=>`<option value="${k}"${k===cur?' selected':''}>${esc(l)}</option>`).join('');
  const o = getPaperFileTreatmentScope(); if (o) {
  const d = document.createElement('select'); d.innerHTML = h; [...d.options].forEach(x => { const ok = o === 'i' ? IMPLANT_ONLY_STAGES.includes(x.value) : !PROSTHESIS_ONLY_HIDDEN_STAGES.includes(x.value); if (!ok) x.remove() });
  if (paperFile && ![...d.options].some(x => x.value === paperFile.stage) && d.options[0]) { paperFile.stage = d.options[0].value; paperFile.type = (typeof PROSTHESIS_TYPE_BY_STAGE !== 'undefined' && PROSTHESIS_TYPE_BY_STAGE[paperFile.stage]) || 'fix' }
  [...d.options].forEach(x => { x.selected = paperFile && x.value === paperFile.stage; if (x.selected) x.setAttribute('selected', ''); else x.removeAttribute('selected') }); h = d.innerHTML }
  try{h+=`<optgroup label="مراحل فرعی (مرحله‌ی اصلی درمان عوض نمی‌شود)">${Object.keys(FOLLOW_UP_SUB_STAGES).map(k=>`<option value="${k}"${paperFile.stage===k?' selected':''}>${FOLLOW_UP_SUB_STAGES[k]}</option>`).join('')}</optgroup>`}catch(e){}
  return h}
/* calcDefaultNextStageDue — layers: archive/arc6 base + finance/layer m15 (after an uncover the impression follow-up defaults to two weeks later) */
function calcDefaultNextStageDue(){const last=paperFile.lines.map(l=>l.day).filter(Boolean).sort().pop()||getTehranDayIso(),st=paperFile.stage,ko=paperFile.lines.some(l=>l.k==='imp'&&guessBrandGroupFromName(l.b)==='ko');
  if(!['unc','imprw','sut'].includes(st))return {d:'',clamp:false};let d=st==='sut'?addDays(last,14):addMonths(last,st==='unc'&&ko?4:3);const clamp=d<getTehranDayIso();if(clamp)d=getTehranDayIso();
  try { if (paperFile && paperFile.stage === 'imprw') { const u = paperFile.lines.filter(l => l.k === 'unc' && l.day).map(l => l.day).sort().pop(); if (u) { let d = addDays(u, 14); const clamp = d < getTehranDayIso(); if (clamp) d = getTehranDayIso(); return { d, clamp } } } } catch (e) { }
  return {d,clamp}}
/* draws the whole form. The parts after the form also run when the editor is not on screen */
function renderPaperFileEditor(){
  try{fillPaperStepAmounts()}catch(e){}
  try { if (paperFile) for (const g of Object.keys(activeImplantTabs)) { const sib = paperFile.lines.filter(x => x.k === 'imp' && getImplantGroupKey(x) === g); if (!sib.length) delete activeImplantTabs[g] } } catch (e) {}
  try { syncAllOnXOverdentureLines() } catch (e) {}
  if(paperFile&&paperFile.lines&&paperFile.lines.some(l=>l.k==='reimp'))paperFile.op.add('imp');
  const R=$('a6Root');if(R&&paperFile){const S=paperFile,keys=[];
  PAPER_TREATMENTS.forEach(x=>{const key=x.g||x.k;if(!keys.includes(key)&&S.op.has(key))keys.push(key)});
  const docs=listPaperLineDoctorChoices(S.doc),mo=canSeePaperMoney(),cat=[...new Set((settings.catalog||[]).map(c=>c.b).filter(Boolean))];
  R.innerHTML=`<datalist id="a6Br">${cat.map(b=>`<option value="${esc(b)}">`).join('')}</datalist>
  <div class="a6w"><nav class="a6lst a6r" aria-label="جراحی‌ها"><b class="a6lh2">جراحی‌ها</b>${buildTreatmentListButtonsHtml('R')}</nav>
  <div class="a6main">
   <section class="card"><h2>${S.id?'ویرایش پرونده‌ی جا مانده':'افزودن پرونده‌ی جا مانده (بیماران قبلی / پرونده‌ی کاغذی)'}</h2>
    <p class="note">هر درمان را از فهرست کنار صفحه باز کنید؛ هر درمان می‌تواند چند جلسه با تاریخ و پزشک خودش داشته باشد. بعد از ذخیره، اسکن پرونده‌ی کاغذی را در «تصاویر» اضافه کنید.</p>
    <div class="a6g2"><label class="f">نام و نام خانوادگی *<input data-a6h="name" value="${esc(S.name)}"></label><label class="f">شماره پرونده‌ی کاغذی<input data-a6h="pfile" maxlength="20" value="${esc(toPersianDigits(S.pfile||''))}"><small class="a6def">همین شماره، شماره پرونده‌ی سایت می‌شود؛ تکراری قبول نمی‌شود.</small></label>
     <label class="f">موبایل<input data-a6h="phone" inputmode="tel" value="${esc(toPersianDigits(S.phone))}"></label><label class="f">کد ملی<input data-a6h="nid" inputmode="numeric" value="${esc(toPersianDigits(S.nid))}"></label>
     <label class="f">سن<input data-a6h="age" inputmode="numeric" value="${esc(toPersianDigits(S.age))}"></label><label class="f">شهر<input data-a6h="city" value="${esc(S.city)}"></label>
     </div>${archiveXrayFilesHtml()}
    ${S.legacy?'<div class="banner info">این پرونده با فرم قبلی ثبت شده بود؛ درمان‌ها با تاریخ و تعرفه‌ی همان زمان به فهرست تازه آمده‌اند. پیش از ذخیره بررسی کنید.</div>':''}</section>
   <div id="a6Secs">${keys.map(k=>PAPER_TREATMENT_GROUPS[k]?buildTreatmentGroupPanelHtml(k):buildTreatmentPanelHtml(k)).join('')||'<section class="card"><p class="note">هنوز درمانی باز نشده. از فهرست «جراحی‌ها» (راست) یا «سایر» (چپ) درمان را بزنید.</p></section>'}</div>
   ${mo?`<section class="card" id="a6Money">${buildPaperMoneyHtml()}</section>`:''}
   <section class="card"><label class="f">توضیحات<textarea data-a6h="note" rows="2" maxlength="3000">${esc(S.note)}</textarea></label>
    ${paperFileSutureChoiceHtml(S)}
    ${`<div class="grp"><span>وضعیت پرونده</span><div class="chips" role="group"><button class="chip" type="button" data-a6open="0" aria-pressed="${!S.open}">بسته — درمان تمام شده</button><button class="chip" type="button" data-a6open="1" aria-pressed="${!!S.open}">باز — بیمار منتظر مرحله‌ی بعد است</button></div></div>
    ${S.open?`<div class="a6g2">
     <label class="f">بیمار در انتظار چه مرحله‌ای است<select id="a6Stage">${buildPaperStageOptionsHtml()}</select></label>
     ${['unc','imprw','sut','impw','exam','fup'].includes(S.stage)?`<label class="f">${S.stage==='exam'?'تاریخ معاینه':'تاریخ پیگیری'} *<input id="a6Due" data-jd="1" placeholder="۱۴۰۵/۰۹/۱۰" value="${esc(S.dueJ)}" autocomplete="off"><small class="a6def" id="a6DueH"></small></label>`:'<p class="note">برای این مرحله کار پیگیری ساخته نمی‌شود؛ بیمار در فهرست «پروتز بی‌نوبت» منشی می‌آید.</p>'}</div>`:''}`}
    <div class="msg" id="a6Msg" role="alert"></div>
    <div class="btns"><button class="btn" type="button" id="a6Save">${S.id?'ذخیره‌ی تغییرات':'ثبت پرونده در بایگانی'}</button><button class="btn ghost" type="button" id="a6Cancel">انصراف</button></div></section>
  </div>
  <nav class="a6lst a6lft" aria-label="پروتز و سایر"><b class="a6lh2">پروتز و سایر</b>${buildTreatmentListButtonsHtml('L')}</nav></div>`;
  updateNextStageDue()}
  try { mountPaperFileNotes() } catch (e) { }
  try{showUncoverMonthsChoice()}catch(e){}
  try{(paperFile&&paperFile.lines||[]).filter(l=>l.k==='pros').forEach(l=>{const pt=l.pt||{};document.querySelectorAll(`.a13ch [data-a6t][data-l="${l.id}"]`).forEach(b=>{const t=b.dataset.a6t,on=l.teeth.includes(t);b.classList.toggle('a13pa',on&&pt[t]!=='p');b.classList.toggle('a13pp',on&&pt[t]==='p');b.title=on?(pt[t]==='p'?'پونتیک':'پایه'):''})})}catch(e){}
  try { const R = $('a6Root'), g = R && R.querySelector('section.card .a6g2'); if (g && !R.querySelector('.m2only')) { const o = getPaperFileTreatmentScope();
      g.insertAdjacentHTML('afterend', `<div class="grp m2only"><span>نوع درمان بیمار</span><div class="chips" role="radiogroup" aria-label="نوع درمان">${Object.entries(TREATMENT_SCOPE_LABELS).map(([k, t]) => `<button type="button" class="chip" role="radio" data-m2only="${k}" aria-pressed="${o === k}" aria-checked="${o === k}">${t}</button>`).join('')}</div>${o === 'i' ? '<small class="note">بخش‌های پروتز (مراحل پروتز، روکش، روکش موقت، سهم پروتز All on X و اوردنچر) بسته است و مرحله‌ها تا آنکاوری است.</small>' : o === 'p' ? '<small class="note">بخش‌های جراحی بسته است؛ برند و سایز ایمپلنت اختیاری است، از انبار کم نمی‌شود و مرحله‌ها از قالب‌گیری است.</small>' : ''}</div>`) } } catch (e) {}
  keepDuplicateFileAlert()}

function updateNextStageDue(){const i=$('a6Due');if(!i||!paperFile)return;if(!paperFile.dueTouched){const x=calcDefaultNextStageDue();paperFile.dueJ=x.d?formatJalaliDay(x.d):'';i.value=paperFile.dueJ;const hh=$('a6DueH');if(hh)hh.textContent=x.clamp?'تاریخ پیش‌فرض (از آخرین درمان) گذشته بود؛ امروز گذاشته شد. تاریخ درست را بزنید.':'پیش‌فرض از تاریخ آخرین درمان'}}
const findPaperLine=id=>paperFile.lines.find(l=>l.id===id),findPaperPayment=id=>paperFile.pays.find(p=>p.id===id);
/* ---- events ---- */
document.addEventListener('click',e=>{const R=$('a6Root');if(!paperFile||!R||!R.contains(e.target))return;const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.a6k){const k=d.a6k;if(paperFile.op.has(k))paperFile.op.delete(k);else{paperFile.op.add(k);if(!PAPER_TREATMENT_GROUPS[k]&&!paperFile.lines.some(l=>l.k===k)){addPaperLine(k);paperFile.dirty=true}}renderPaperFileEditor();if(paperFile.op.has(k)){const s=R.querySelector(`[data-a6p="${k}"]`);if(s)s.scrollIntoView({behavior:'smooth',block:'nearest'})}return}
  if(d.a6lv){const k=d.a6lv;if(paperFile.op.has(k))paperFile.op.delete(k);else{paperFile.op.add(k);if(!paperFile.lines.some(l=>l.k===k)){addPaperLine(k);paperFile.dirty=true}}renderPaperFileEditor();return}
  if(d.a6add){const l=addPaperLine(d.a6add);paperFile.dirty=true;renderPaperFileEditor();const n=R.querySelector(`[data-a6f="dayJ"][data-l="${l.id}"]`);if(n)n.scrollIntoView({block:'center'});return}
  if(d.a6del){const l=findPaperLine(d.a6del);if(!l)return;askDialog({title:'حذف '+getPaperLineLabel(l),msg:'این جلسه'+(l.dayJ?' ('+l.dayJ+')':'')+' از پرونده حذف می‌شود.',ok:'حذف',danger:true}).then(y=>{if(!y||!paperFile)return;paperFile.lines=paperFile.lines.filter(x=>x!==l);paperFile.dirty=true;renderPaperFileEditor()});return}
  if(d.a6t){const l=findPaperLine(d.l);if(!l)return;const i=l.teeth.indexOf(d.a6t);if(i>=0)l.teeth.splice(i,1);else l.teeth.push(d.a6t);l.n=l.k==='sgd'?countGuideJaws(l):l.teeth.length;paperFile.dirty=true;const sc=window.scrollY;renderPaperFileEditor();window.scrollTo(0,sc);return}
  if(d.a6sut){const l=findPaperLine(d.l);if(!l)return;l.sut=l.sut===d.a6sut?'':d.a6sut;paperFile.dirty=true;t.closest('.chips').querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a6sut===l.sut));return}
  if(d.a6defp){const l=findPaperLine(d.a6defp);if(!l)return;l.price=PAPER_TREATMENT_BY_KEY[l.k].p(l)||0;paperFile.dirty=true;const sc=window.scrollY;renderPaperFileEditor();window.scrollTo(0,sc);return}
  if(d.a6dm){paperFile.disc[d.a6dm]={m:d.m,v:''};paperFile.dirty=true;redrawPaperMoney();return}
  if(t.id==='a6PAdd'){const p={id:createLocalId('a6p-'),dayJ:'',day:'',amount:'',meth:'cash',pos:'',acct:'',bank:'',no:'',due:'',dueJ:'',note:'',nw:1};paperFile.pays.push(p);paperFile.dirty=true;redrawPaperMoney();const n=document.querySelector(`[data-a6pf="dayJ"][data-p="${p.id}"]`);if(n)n.scrollIntoView({block:'center'});return}
  if(d.a6pdel){const p=findPaperPayment(d.a6pdel);if(!p)return;askDialog({title:'حذف پرداخت',msg:'پرداخت '+formatNumber(parseNumber(p.amount))+' تومان'+(p.dayJ?' ('+p.dayJ+')':'')+' حذف می‌شود.',ok:'حذف',danger:true}).then(y=>{if(!y||!paperFile)return;paperFile.pays=paperFile.pays.filter(x=>x!==p);paperFile.dirty=true;redrawPaperMoney()});return}
  if(d.a6pm){const p=findPaperPayment(d.p);if(!p)return;p.meth=d.a6pm;p.ed=1;paperFile.dirty=true;redrawPaperMoney();return}
  if(d.a6open!==undefined){paperFile.open=d.a6open==='1';paperFile.dirty=true;renderPaperFileEditor();return}
  if(t.id==='a6Cancel'){const go=()=>{const b=paperFile&&paperFile.back||'list',j=paperFile&&paperFile.j;paperFile=null;showView(b);if(b==='list')try{renderList()}catch(x){}if(j&&j.id)openFile(j.id,(j.data&&j.data.h||{}).name||'','tl')};if(!paperFile.dirty){go();return}askDialog({title:'خروج بدون ذخیره',msg:'اطلاعاتی که در این صفحه وارد کرده‌اید ذخیره نمی‌شود.',ok:'خروج',danger:true}).then(y=>{if(y)go()});return}
  if(t.id==='a6Save'){savePaperFile(t);return}});
function handlePaperFileInput(e){const R=$('a6Root'),i=e.target;if(!paperFile||!R||!R.contains(i))return;const d=i.dataset;
  if(d.a6h){paperFile[d.a6h]=i.value.trim();paperFile.dirty=true;return}
  if(d.a6f){const l=findPaperLine(d.l);if(!l)return;paperFile.dirty=true;const f=d.a6f;
    if(f==='dayJ'){l.dayJ=i.value.trim();l.day=parseJalaliDate(l.dayJ)||'';if(l.day){paperFile.last.day=l.day;paperFile.last.dayJ=l.dayJ}updateNextStageDue()}
    else if(f==='doc'){l.doc=i.value;paperFile.last.doc=l.doc}
    else if(f==='n'){l.n=parseNumber(i.value)}
    else if(f==='price'){if(e.type==='input')i.value=fmtInput(i.value);l.price=parseNumber(i.value)}
    else if(f==='b'){l.b=i.value.trim();Object.keys(l.imp||{}).forEach(t=>l.imp[t].b=l.b);if(!l.pTouched){l.price=PAPER_TREATMENT_BY_KEY[l.k].p(l)||0;const pi=document.querySelector(`[data-a6f="price"][data-l="${l.id}"]`);if(pi){pi.value=fmtInput(String(l.price));const df=pi.parentNode.querySelector('.a6def');if(df)df.textContent='پیش‌فرض '+formatNumber(l.price)}}}
    else if(f==='d'||f==='ll'){l.imp=l.imp||{};const m=l.imp[d.t]=l.imp[d.t]||{};m[f==='d'?'d':'l']=toEnglishDigits(i.value.trim())}
    else if(f==='txt'){l.txt=i.value.trim()}
    if(f==='price')l.pTouched=1;
    const a=document.querySelector(`[data-a6amt="${l.id}"]`);if(a)a.textContent=formatNumber(calcPaperLineAmount(l));if(['n','price','dayJ','b','txt'].includes(f))updatePaperMoneyTotals();return}
  if(d.a6pf){const p=findPaperPayment(d.p);if(!p)return;paperFile.dirty=true;p.ed=1;const f=d.a6pf;if(f==='amount'&&e.type==='input')i.value=fmtInput(i.value);p[f]=f==='amount'?String(parseNumber(i.value)):i.value.trim();if(f==='dayJ'){p.day=parseJalaliDate(p.dayJ)||'';if(p.day){paperFile.last.day=p.day;paperFile.last.dayJ=p.dayJ}}if(f==='dueJ')p.due=parseJalaliDate(p.dueJ)||'';updatePaperMoneyTotals();return}
  if(d.a6dv){const w=d.a6dv,p=paperFile.disc[w];if(p.m!=='p'&&e.type==='input')i.value=fmtInput(i.value);p.v=p.m==='p'?percentText(i.value):String(parseNumber(i.value));paperFile.dirty=true;updatePaperMoneyTotals();return}
  if(i.id==='a6Set'){if(e.type!=='change')return;paperFile.settled=i.checked;if(i.checked)paperFile.rem='';paperFile.dirty=true;const r=$('a6Rem');if(r){r.disabled=i.checked;if(i.checked)r.value=''}updatePaperMoneyTotals();return}
  if(i.id==='a6Rem'){if(e.type==='input')i.value=fmtInput(i.value);paperFile.rem=i.value.trim()===''?'':String(parseNumber(i.value));paperFile.dirty=true;updatePaperMoneyTotals();return}
  if(i.id==='a6Type'){paperFile.type=i.value;const s=$('a6Stage');if(s)s.innerHTML=buildPaperStageOptionsHtml();paperFile.stage=s?s.value:paperFile.stage;paperFile.dirty=true;if(e.type==='change')renderPaperFileEditor();return}
  if(i.id==='a6Stage'){paperFile.stage=i.value;paperFile.dirty=true;if(e.type==='change')renderPaperFileEditor();return}
  if(i.id==='a6Due'){paperFile.dueJ=i.value.trim();paperFile.dueTouched=true;paperFile.dirty=true;return}}
document.addEventListener('input',handlePaperFileInput);
document.addEventListener('change',handlePaperFileInput);

/* (2) Enter moves to the next field (textarea keeps Enter; buttons and selects keep their own Enter) */
__onReady(()=>{document.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.altKey || e.isComposing) return; const t = e.target, R = document.getElementById('a6Root'); if (!R || !t || !R.contains(t) || !t.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit])')) return;
  e.preventDefault(); const F = [...R.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([disabled]):not([readonly]),select:not([disabled]),textarea:not([disabled])')].filter(x => x.offsetParent !== null); const i = F.indexOf(t); const n = F[i + 1]; if (n) { n.focus(); if (n.select && n.tagName === 'INPUT') try { n.select() } catch (x) { } } else { const s = document.getElementById('a6Save'); if (s) s.focus() } }, true);});
