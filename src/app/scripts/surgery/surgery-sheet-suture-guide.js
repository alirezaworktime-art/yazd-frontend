/* ---------- m45a (owner, 2026-11-17): surgery sheet —
   (1) «بخیه‌ی این جلسه»: ندارد / جذبی / غیرجذبی (kept with the session; «دو هفته بعد: کشیدن بخیه» follows it);
   (2) «سرجیکال گاید» in the treatment list: jaw + amount, written as a row of «سایر درمان‌ها» (amount from the manager's tariff);
   (3) before a session is saved: a tooth that already got an implant in an earlier session and is recorded as «جدید» again asks for a confirmation.
   The suture draft (implantSurgSut:<id>) is dropped with the session draft once the session is saved (deleteSurgeryDraft in surgCommit, surgery/surgery-day.js).
   td4 #7 (owner, 2026-12-21): no question when the cost differs from the plan; the difference goes to «تسویه اختلاف» as before. ---------- */

const GUIDE_JAW_LABELS={U:'فک بالا',L:'فک پایین',B:'هر دو فک'},SUT_surgerySheetSutureGuide={no:'بخیه ندارد',abs:'بخیه‌ی جذبی',non:'بخیه‌ی غیرجذبی'},SURGICAL_GUIDE_NAME='سرجیکال گاید';
const getSutureDraftKey=id=>getSurgeryStorageKey('implantSurgSut:',id);
/* ---- (1) suture ---- */
function renderSutureChoice(){if(!surgeryDay)return;const c=document.querySelector('#viewSurg [data-fu="suture"]');if(!c)return;const host=c.closest('label')||c;let w=$('m45Sut');
  if(!w){host.insertAdjacentHTML('beforebegin',`<div id="m45Sut" class="m45sut"><span>بخیه‌ی این جلسه</span><div class="chips" role="group">${Object.keys(SUT_surgerySheetSutureGuide).map(k=>`<button type="button" class="chip" data-m45sut="${k}">${SUT_surgerySheetSutureGuide[k]}</button>`).join('')}</div></div>`);w=$('m45Sut')}
  w.hidden=!!surgeryDay.arc;w.querySelectorAll('[data-m45sut]').forEach(b=>b.setAttribute('aria-pressed',String(surgeryDay.sut===b.dataset.m45sut)))}
function restoreSutureChoice(){try{if(surgeryDay){surgeryDay.sut='';surgeryDay.m45ack='';const d=JSON.parse(localStorage.getItem(getSutureDraftKey(surgeryDay.id))||'null');if(d&&SUT_surgerySheetSutureGuide[d.sut])surgeryDay.sut=d.sut;renderSutureChoice();renderGuideChip()}}catch(e){console.error('m45a open',e)}}

/* ---- (2) surgical guide ---- */
const surgicalGuideRow=()=>((surgeryDay&&surgeryDay.oth)||[]).find(o=>String(o.t||'').trim().startsWith(SURGICAL_GUIDE_NAME))||null;
const getGuideJaw=o=>{const t=String((o&&o.t)||'');return /هر دو/.test(t)?'B':/پایین/.test(t)?'L':'U'};
/* a guide the plan already charges is not charged again: the jaws of the plan's guide, and those of a choice the plan does not have */
const listPlannedGuideJaws=()=>{const g=readSurgicalGuideCharge(surgeryDay&&surgeryDay.rec&&surgeryDay.rec.pay);return g.j==='B'?['U','L']:g.j?[g.j]:[]};
const listUnplannedGuideJaws=j=>(j==='B'?['U','L']:[j]).filter(k=>!listPlannedGuideJaws().includes(k));
const getGuideTariff=()=>{try{return parseNumber((((settings&&settings.prices)||{}).arc_sgd||{}).price)}catch(e){return 0}};
function renderGuideChip(){try{if(!surgeryDay||surgeryDay.arc)return;const B=$('sgPick2');if(!B)return;B.querySelectorAll('[data-m45gd]').forEach(e=>e.remove());const on=!!surgicalGuideRow(),o=B.querySelector('[data-m31oth]'),h=`<button type="button" class="chip sgc${on?' marked':''}" data-m45gd="1" aria-pressed="${on}">${SURGICAL_GUIDE_NAME}${on?' ✓':listPlannedGuideJaws().length?' (در طرح)':''}</button>`;if(o)o.insertAdjacentHTML('beforebegin',h);else B.insertAdjacentHTML('beforeend',h)}catch(e){}}

let guideForm={j:'U',amt:''};
function renderGuideSheet(){const nw=listUnplannedGuideJaws(guideForm.j),had=listPlannedGuideJaws().filter(k=>guideForm.j==='B'||guideForm.j===k).map(k=>GUIDE_JAW_LABELS[k]).join(' و ');const s=createSheet('m45Gd',`<h3>${SURGICAL_GUIDE_NAME}</h3><p class="note">فکی که گاید برایش ساخته شد را انتخاب کنید. این ردیف در «سایر درمان‌ها»ی همین جلسه نوشته می‌شود.</p>
    <div class="chips" role="group">${Object.keys(GUIDE_JAW_LABELS).map(k=>`<button type="button" class="chip" data-m45j="${k}" aria-pressed="${guideForm.j===k}">${GUIDE_JAW_LABELS[k]}</button>`).join('')}</div>
    ${had?`<p class="note" id="m45GdP">گاید ${had} در طرح درمان هست و هزینه‌اش حساب شده است؛ ${nw.length?'فقط '+GUIDE_JAW_LABELS[nw[0]]+' اضافه می‌شود':'مبلغی اضافه نمی‌شود'}.</p>`:''}
    ${nw.length?`<label class="f">مبلغ (تومان)<input id="m45GdA" class="price" inputmode="numeric" value="${esc(guideForm.amt?fmtInput(String(guideForm.amt)):'')}" placeholder="${getGuideTariff()?'':'خالی = تعرفه‌ی مدیر'}"></label>
    <small class="note" id="m45GdN">${getGuideTariff()?'تعرفه‌ی مدیر: '+formatNumber(getGuideTariff())+' تومان برای هر فک':'اگر خالی بماند، مبلغ از تعرفه‌ی سرجیکال گاید در تنظیمات مدیر حساب می‌شود.'}</small>`:''}
    <div class="btns"><button type="button" class="btn" id="m45GdOk">ثبت</button>${surgicalGuideRow()?'<button type="button" class="btn ghost danger" id="m45GdDel">حذف گاید از این جلسه</button>':''}<button type="button" class="btn ghost" id="m45GdNo">بستن</button></div>`);s.hidden=false}
function openGuideSheet(){const o=surgicalGuideRow();const p=listPlannedGuideJaws(),j=o?getGuideJaw(o):p.length>1?'B':p[0]||'U';guideForm={j,amt:o?parseNumber(o.amt||''):(getGuideTariff()*listUnplannedGuideJaws(j).length||'')};renderGuideSheet()}
function updateGuideRow(del){surgeryDay.oth=(surgeryDay.oth||[]).filter(o=>!String(o.t||'').trim().startsWith(SURGICAL_GUIDE_NAME)&&(String(o.t||'').trim()||String(o.amt||'').trim()));
  if(!del){const nw=listUnplannedGuideJaws(guideForm.j);surgeryDay.oth.push({t:SURGICAL_GUIDE_NAME+' — '+GUIDE_JAW_LABELS[guideForm.j==='B'&&nw.length===1?nw[0]:guideForm.j],amt:nw.length&&guideForm.amt?String(guideForm.amt):''})}surgeryDay.m31oth=surgeryDay.oth.length>0;surgeryDay.dirty=true;try{keepSurgeryOtherTreatments()}catch(e){}$('m45Gd').hidden=true;renderSurg()}
function addSutureToReview(){try{if(surgeryDay&&typeof pendingSessionReview!=='undefined'&&pendingSessionReview&&pendingSessionReview.ses){if(SUT_surgerySheetSutureGuide[surgeryDay.sut]){pendingSessionReview.ses.sut=surgeryDay.sut;const b=$('srBody');if(b&&!b.querySelector('.m45r'))b.insertAdjacentHTML('beforeend',`<p class="m45r" style="margin:6px 0 0"><b>بخیه:</b> ${SUT_surgerySheetSutureGuide[surgeryDay.sut]}</p>`)}else delete pendingSessionReview.ses.sut}}catch(e){}}

__onReady(()=>{document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('button');if(!t||!surgeryDay)return;const d=t.dataset;
  if(d.m45sut){surgeryDay.sut=surgeryDay.sut===d.m45sut?'':d.m45sut;surgeryDay.dirty=true;try{if(surgeryDay.sut)localStorage.setItem(getSutureDraftKey(surgeryDay.id),JSON.stringify({d:toJalaliDate(new Date()).slash,sut:surgeryDay.sut}));else localStorage.removeItem(getSutureDraftKey(surgeryDay.id))}catch(x){}
    const c=document.querySelector('#viewSurg [data-fu="suture"]');if(c&&surgeryDay.sut){const want=surgeryDay.sut==='non';if(c.checked!==want){c.checked=want;c.dispatchEvent(new Event('change',{bubbles:true}))}}renderSutureChoice();return}
  if(d.m45gd){openGuideSheet();return}
  if(d.m45j){guideForm.j=d.m45j;const i=$('m45GdA');guideForm.amt=i?parseNumber(i.value):guideForm.amt;const T=getGuideTariff();if(T){const o=surgicalGuideRow();if(!o||parseNumber(o.amt||'')===T*listUnplannedGuideJaws(getGuideJaw(o)).length||!guideForm.amt)guideForm.amt=T*listUnplannedGuideJaws(guideForm.j).length}renderGuideSheet();return}
  if(t.id==='m45GdOk'){const i=$('m45GdA');if(i)guideForm.amt=parseNumber(i.value);updateGuideRow(false);return}
  if(t.id==='m45GdDel'){updateGuideRow(true);return}
  if(t.id==='m45GdNo'){$('m45Gd').hidden=true;return}});});
/* the patient file shows the suture kind of each session */
function showSutureOfSessions(){if(currentPatientFile&&currentPatientFile.j&&(currentPatientFile.tab||'tl')==='tl'){const box=document.querySelector('#pfBody .tl');if(box){const items=[...box.querySelectorAll('.tl-i')];
    (((currentPatientFile.j.surg||{}).sessions)||[]).forEach(ss=>{if(!SUT_surgerySheetSutureGuide[ss.sut])return;const el=items.find(x=>{const b=x.querySelector('b');return b&&b.textContent.trim()===`جلسه‌ی ${formatNumber(ss.n||0)} جراحی`});if(el&&!el.querySelector('.m45s'))el.querySelector('div').insertAdjacentHTML('beforeend',`<p class="m45s">${SUT_surgerySheetSutureGuide[ss.sut]}</p>`)})}}}
