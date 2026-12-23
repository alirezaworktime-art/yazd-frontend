/* ---------- appointments: calendar ---------- */
const calendarState={start:'',sel:'',items:[],loaded:false,mode:(()=>{try{return localStorage.getItem('implantCalMode')==='month'?'month':'week'}catch(e){return 'week'}})()};
function setCalendarMode(m){calendarState.mode=m==='month'?'month':'week';try{localStorage.setItem('implantCalMode',calendarState.mode)}catch(e){}if(!calendarState.sel)calendarState.sel=getTehranDayIso();calendarState.start=weekStart(calendarState.sel)}
const weekStart=d=>{const g=new Date(d+'T12:00:00Z').getUTCDay();return addDays(d,-((g+1)%7))};
async function loadCal(){if(!calendarState.start){calendarState.sel=getTehranDayIso();calendarState.start=weekStart(calendarState.sel)}const td=getTehranDayIso(),R0=calendarState.mode==='month'?getJalaliMonthBounds(calendarState.sel):[calendarState.start,addDays(calendarState.start,6)],from=R0[0]<td?R0[0]:td,end=R0[1],to=end>addDays(td,1)?end:addDays(td,1);
  try{const j=await api('apptList',{from,to});calendarState.items=j.items||[];calendarState.loaded=true;renderCal()}catch(e){if(e.message!=='aborted')$('calList').innerHTML=`<div class="empty">${esc(e.message)}</div>`}}
function renderCal(){const td=getTehranDayIso(),cap=Number(settings.cap)||0,days=[...Array(7)].map((_,i)=>addDays(calendarState.start,i));
  $('calNew').hidden=!canAppt();
  const jS=d=>{const p=toEnglishDigits(formatJalaliDay(d)).split('/').map(Number);return toPersianDigits(String(p[2]))+' '+PERSIAN_MONTH_NAMES[p[1]-1]};$('calRange').textContent=`${jS(days[0])} تا ${jS(days[6])}`;
  const MO=calendarState.mode==='month';document.querySelectorAll('.calmode [data-cmode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cmode===calendarState.mode));
  $('calPrev').textContent=MO?'→ ماه قبل':'→ هفته‌ی قبل';$('calNext').textContent=MO?'ماه بعد ←':'هفته‌ی بعد ←';$('calDays').hidden=MO;$('calMonth').hidden=!MO;
  if(MO){const [a,b]=getJalaliMonthBounds(calendarState.sel),jp=getJalaliDateParts(a),lead=countDaysBetween(a,weekStart(a)),cells=[];$('calRange').textContent=`${PERSIAN_MONTH_NAMES[jp[1]-1]} ${toPersianDigits(String(jp[0]))}`;
    for(let i=0;i<lead;i++)cells.push('<span class="mc0"></span>');
    for(let d=a;d<=b;d=addDays(d,1)){const its=calendarState.items.filter(x=>x.day===d&&x.st!=='cancel'),sg=its.filter(x=>x.kind==='surg').length;
      cells.push(`<button type="button" class="mday${d===td?' today':''}${new Date(d+'T12:00:00Z').getUTCDay()===5?' fri':''}${d<td?' past':''}${its.length?' has':''}" data-cday="${d}" aria-pressed="${d===calendarState.sel}"><b>${toPersianDigits(String(getJalaliDateParts(d)[2]))}</b>${its.length?`<span class="dots">${buildAppointmentDotsHtml(its)}</span><span class="n">${formatNumber(its.length)}<i> نوبت</i></span>`:''}${sg?`<span class="cap${cap&&sg>=cap?' full':''}"><i>جراحی </i>${formatNumber(sg)}${cap?'/'+formatNumber(cap):''}</span>`:''}</button>`)}
    $('calMonth').innerHTML='<div class="mhd">'+['ش','ی','د','س','چ','پ','ج'].map(x=>`<span>${x}</span>`).join('')+'</div><div class="mgr">'+cells.join('')+'</div>'}
  $('calDays').innerHTML=days.map(d=>{const its=calendarState.items.filter(a=>a.day===d&&a.st!=='cancel'),sg=its.filter(a=>a.kind==='surg').length,p=d.split('-');
    return `<button type="button" class="day${d===td?' today':''}${new Date(d+'T12:00:00Z').getUTCDay()===5?' fri':''}" data-cday="${d}" aria-pressed="${d===calendarState.sel}"><small>${esc(getShortWeekdayName(d))}</small><b>${toPersianDigits(String(+toEnglishDigits(formatJalaliDay(d)).split('/')[2]))}</b><span class="n">${its.length?formatNumber(its.length)+' نوبت':'—'}</span>${its.length?`<span class="dots">${buildAppointmentDotsHtml(its)}</span>`:''}${sg?`<span class="cap${cap&&sg>=cap?' full':''}">جراحی ${formatNumber(sg)}${cap?'/'+formatNumber(cap):''}</span>`:''}</button>`}).join('');
  const list=calendarState.items.filter(a=>a.day===calendarState.sel).sort((a,b)=>a.time<b.time?-1:1);
  $('calDayT').textContent=`${getWeekdayName(calendarState.sel)} ${formatJalaliDay(calendarState.sel)}`+(calendarState.sel===td?' (امروز)':calendarState.sel===addDays(td,1)?' (فردا)':'');
  $('calList').innerHTML=list.length?list.map(a=>apptCard(a)).join(''):`<div class="empty">برای این روز نوبتی ثبت نشده.${canAppt()?' با «+ نوبت جدید» ثبت کنید.':''}</div>`;
  const tm=calendarState.items.filter(a=>a.day===addDays(td,1)&&a.st==='set'),un=tm.filter(a=>!a.sms&&a.phone);const rb=$('calRem');
  rb.hidden=!(canAppt()&&tm.length);if(!rb.hidden)rb.innerHTML=`فردا ${formatNumber(tm.length)} نوبت دارید${un.length?`؛ <b>${formatNumber(un.length)} یادآوری هنوز فرستاده نشده</b>`:'؛ یادآوری همه فرستاده شده'}. <button class="btn sm ghost" type="button" data-cday="${addDays(td,1)}">نمایش فردا</button>`}

document.addEventListener('keydown',e=>{const t=e.target;if((e.key==='Enter'||e.key===' ')&&t&&t.dataset&&t.dataset.fx2sel&&t.classList.contains('fx2d')){e.preventDefault();t.click()}});
