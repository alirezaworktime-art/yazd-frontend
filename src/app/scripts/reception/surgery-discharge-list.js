/* staff: the surgery-day discharge list */
let sutureTaskPlansCache=null,sutureTaskPlansSource=null;
const getPlansWithSutureTask=()=>{if(sutureTaskPlansSource!==receptionTasks){sutureTaskPlansSource=receptionTasks;sutureTaskPlansCache=new Set(receptionTasks.filter(t=>!t.done&&(t.kind==='suture'||t.kind==='week')).map(t=>t.plan))}return sutureTaskPlansCache};
function renderDischargeSection(){renderDischargeList();addDrugTrackingCodeFields();
  try{markSurgeryDoneOwing()}catch(e){console.error('m50a sd',e)}
  try{if(currentRole==='staff')tidyDischargeCards()}catch(e){console.error('rcm1 sd',e)}}
/* the list shows a limited number of rows and a «more» button */
function renderDischargeList(){dischargeListTotal=0;try{const L=$('sdList');if(!L)return;const ae=document.activeElement;if(ae&&L.contains(ae)&&ae.dataset&&(ae.dataset.sdnote||ae.dataset.fxsdin))return;const R0=listUndischargedPatients(),td=getTehranDayIso();L.dataset.n=R0.length;dischargeListTotal=R0.length;const R=R0.slice(0,isSectionSearchOnFor('sdList')?1e9:dischargeListLimit);
  L.innerHTML=R.length?R.map(x=>{const sg=x.sg||{},rx=!!sg.rxAt&&getTehranDayIso(new Date(sg.rxAt))>=(sg.lastDay||td),st=x.settle==='pending',nx=getPlansWithSutureTask().has(x.id),cont=x.queue==='surgpart',care=!!(dischargeDrafts[x.id]||{}).care;
    const row=(ok,tx,sub,act)=>`<div class="sdr${ok?' ok':''}"><span class="ck">${ok?'✓':''}</span><div class="tx">${tx}${sub?`<small>${sub}</small>`:''}</div>${act||''}</div>`;
    return `<div class="item sdone" data-sd="${esc(x.id)}"><div class="row1"><div><span class="nm">${esc(x.name)}</span><div class="meta">${x.phone?esc(toPersianDigits(x.phone))+' · ':''}${formatNumber(x.surgN||0)} جلسه · ${cont?'<b class="late">جراحی ناتمام؛ جلسه‌ی بعد لازم است</b>':'پایان درمان جراحی'}</div>${x.fx4w?`<div class="meta">${planChangedWaitBadge(x)}</div>`:''}</div><span class="pill ${cont?'cont':'done'}">${cont?'ادامه دارد':'جراحی انجام شد'}</span></div>
      <div class="sdc">
      ${row(rx,'نسخه و دستورات بعد از جراحی به بیمار داده شد',rx?'':'از قالب پزشک، داروها و دستورات داده‌شده را تیک بزنید و ثبت کنید؛ چاپ لازم نیست.',`<button class="btn sm${rx?' ghost':''}" type="button" data-sdrx="${esc(x.id)}" data-sdn="${esc(x.name)}">${rx?'ثبت دوباره':'ثبت تحویل نسخه'}</button>`)}
      ${row(care,'مراقبت‌ها شفاهی توضیح داده شد',`<label class="pwshow" style="margin:0"><input type="checkbox" data-sdcare="${esc(x.id)}"${care?' checked':''}> توضیح دادم</label>`)}
      ${row(!st,st?'تسویه‌ی اختلاف هزینه مانده است':x.owe>0?'اختلاف هزینه‌ی جراحی ندارد':'حساب جراحی تسویه است',st?'در روز جراحی کاری بیشتر یا کمتر از طرح انجام شده.':'',st?`<button class="btn sm" type="button" data-settle="${esc(x.id)}">تعیین تکلیف</button>`:'')}
      ${row(nx||cont,cont?'جلسه‌ی بعدی جراحی: در «نوبت جراحی» نوبت بدهید':nx?'نوبت چکاپ و کشیدن بخیه ساخته شد':'نوبت چکاپ یا بخیه ثبت نشده',nx&&!cont?'ساعتش را از «چکاپ و بخیه» در روز موعد تعیین کنید.':'',!nx&&!cont?`<button class="btn sm" type="button" data-sdbk="${esc(x.id)}" data-sdn="${esc(x.name)}" data-sdp="${esc(x.phone||'')}">+ نوبت بخیه</button>`:'')}
      </div>
      ${buildDischargeFileNumberRowHtml(x)}
      <label class="f full">توضیحات ترخیص<input data-sdnote="${esc(x.id)}" value="${esc((dischargeDrafts[x.id]||{}).note||'')}" placeholder="مثلاً: همراه دارد، داروها تحویل شد"></label>
      <div class="acts">${rx?`<button class="btn" type="button" data-sdgo="${esc(x.id)}"${(care&&!st&&x.fno)?'':' disabled'}>ترخیص</button>`:`<button class="btn" type="button" data-sdall="${esc(x.id)}" data-sdn="${esc(x.name)}"${(care&&!st&&x.fno)?'':' disabled'}>ثبت تحویل نسخه و ترخیص</button>`}${x.phone?`<a class="btn sm ghost" href="tel:${esc(toEnglishDigits(x.phone))}">تماس</a>`:''}<button class="btn sm ghost" type="button" data-file="${esc(x.id)}" data-fname="${esc(x.name)}">پرونده</button>${hasDischargeBalanceRow(x)?'':moreMenu(settleMenuItem(x.id))}</div></div>`}).join(''):'<div class="empty">امروز بیماری جراحی نشده.</div>';
  try{tidySecs()}catch(e){}}finally{const L=$('sdList');if(L&&!isSectionSearchOnFor('sdList')&&dischargeListTotal>dischargeListLimit&&!L.querySelector('.capmore')){L.dataset.n=dischargeListTotal;L.insertAdjacentHTML('beforeend',buildShowMoreButtonHtml('sd',dischargeListTotal,dischargeListLimit))}}}

const dischargeDrafts={};
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.sdcare){dischargeDrafts[t.dataset.sdcare]=Object.assign(dischargeDrafts[t.dataset.sdcare]||{},{care:t.checked});renderDischargeSection()}});
document.addEventListener('input',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.sdnote)dischargeDrafts[t.dataset.sdnote]=Object.assign(dischargeDrafts[t.dataset.sdnote]||{},{note:t.value})});
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t||currentRole!=='staff')return;
  if(t.dataset.sdrx){openPrescriptionSheet(t.dataset.sdrx,t.dataset.sdn);return}
  if(t.dataset.sdbk){openAppt({plan:t.dataset.sdbk,name:t.dataset.sdn,phone:t.dataset.sdp,kind:'suture',day:addDays(getTehranDayIso(),10),lock:1});return}
  if(t.dataset.sdgo){t.disabled=true;try{const c=dischargeDrafts[t.dataset.sdgo]||{};await api('discharge',{id:t.dataset.sdgo,care:!!c.care,note:c.note||'',by:$('rc_asst').value||''});toast('بیمار ترخیص شد.');delete dischargeDrafts[t.dataset.sdgo];pollQueue(true)}catch(err){toast(err.message);t.disabled=false}return}});
