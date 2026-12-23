/* ---------- appointments: calendar ---------- */
const CAL={start:'',sel:'',items:[],loaded:false,mode:(()=>{try{return localStorage.getItem('implantCalMode')==='month'?'month':'week'}catch(e){return 'week'}})()};
function calSetMode(m){CAL.mode=m==='month'?'month':'week';try{localStorage.setItem('implantCalMode',CAL.mode)}catch(e){}if(!CAL.sel)CAL.sel=tDay();CAL.start=weekStart(CAL.sel)}
const weekStart=d=>{const g=new Date(d+'T12:00:00Z').getUTCDay();return dAdd(d,-((g+1)%7))};
async function loadCal(){if(!CAL.start){CAL.sel=tDay();CAL.start=weekStart(CAL.sel)}const td=tDay(),R0=CAL.mode==='month'?jMonth(CAL.sel):[CAL.start,dAdd(CAL.start,6)],from=R0[0]<td?R0[0]:td,end=R0[1],to=end>dAdd(td,1)?end:dAdd(td,1);
  try{const j=await api('apptList',{from,to});CAL.items=j.items||[];CAL.loaded=true;renderCal()}catch(e){if(e.message!=='aborted')$('calList').innerHTML=`<div class="empty">${esc(e.message)}</div>`}}
function renderCal(){const td=tDay(),cap=Number(SET.cap)||0,days=[...Array(7)].map((_,i)=>dAdd(CAL.start,i));
  $('calNew').hidden=!canAppt();
  const jS=d=>{const p=toEn(jDay(d)).split('/').map(Number);return faD(String(p[2]))+' '+JMN[p[1]-1]};$('calRange').textContent=`${jS(days[0])} تا ${jS(days[6])}`;
  const MO=CAL.mode==='month';document.querySelectorAll('.calmode [data-cmode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cmode===CAL.mode));
  $('calPrev').textContent=MO?'→ ماه قبل':'→ هفته‌ی قبل';$('calNext').textContent=MO?'ماه بعد ←':'هفته‌ی بعد ←';$('calDays').hidden=MO;$('calMonth').hidden=!MO;
  if(MO){const [a,b]=jMonth(CAL.sel),jp=jParts(a),lead=dDiff(a,weekStart(a)),cells=[];$('calRange').textContent=`${JMN[jp[1]-1]} ${faD(String(jp[0]))}`;
    for(let i=0;i<lead;i++)cells.push('<span class="mc0"></span>');
    for(let d=a;d<=b;d=dAdd(d,1)){const its=CAL.items.filter(x=>x.day===d&&x.st!=='cancel'),sg=its.filter(x=>x.kind==='surg').length;
      cells.push(`<button type="button" class="mday${d===td?' today':''}${new Date(d+'T12:00:00Z').getUTCDay()===5?' fri':''}${d<td?' past':''}${its.length?' has':''}" data-cday="${d}" aria-pressed="${d===CAL.sel}"><b>${faD(String(jParts(d)[2]))}</b>${its.length?`<span class="dots">${kDots(its)}</span><span class="n">${fa(its.length)}<i> نوبت</i></span>`:''}${sg?`<span class="cap${cap&&sg>=cap?' full':''}"><i>جراحی </i>${fa(sg)}${cap?'/'+fa(cap):''}</span>`:''}</button>`)}
    $('calMonth').innerHTML='<div class="mhd">'+['ش','ی','د','س','چ','پ','ج'].map(x=>`<span>${x}</span>`).join('')+'</div><div class="mgr">'+cells.join('')+'</div>'}
  $('calDays').innerHTML=days.map(d=>{const its=CAL.items.filter(a=>a.day===d&&a.st!=='cancel'),sg=its.filter(a=>a.kind==='surg').length,p=d.split('-');
    return `<button type="button" class="day${d===td?' today':''}${new Date(d+'T12:00:00Z').getUTCDay()===5?' fri':''}" data-cday="${d}" aria-pressed="${d===CAL.sel}"><small>${esc(wDayS(d))}</small><b>${faD(String(+toEn(jDay(d)).split('/')[2]))}</b><span class="n">${its.length?fa(its.length)+' نوبت':'—'}</span>${its.length?`<span class="dots">${kDots(its)}</span>`:''}${sg?`<span class="cap${cap&&sg>=cap?' full':''}">جراحی ${fa(sg)}${cap?'/'+fa(cap):''}</span>`:''}</button>`}).join('');
  const list=CAL.items.filter(a=>a.day===CAL.sel).sort((a,b)=>a.time<b.time?-1:1);
  $('calDayT').textContent=`${wDay(CAL.sel)} ${jDay(CAL.sel)}`+(CAL.sel===td?' (امروز)':CAL.sel===dAdd(td,1)?' (فردا)':'');
  $('calList').innerHTML=list.length?list.map(a=>apptCard(a)).join(''):`<div class="empty">برای این روز نوبتی ثبت نشده.${canAppt()?' با «+ نوبت جدید» ثبت کنید.':''}</div>`;
  const tm=CAL.items.filter(a=>a.day===dAdd(td,1)&&a.st==='set'),un=tm.filter(a=>!a.sms&&a.phone);const rb=$('calRem');
  rb.hidden=!(canAppt()&&tm.length);if(!rb.hidden)rb.innerHTML=`فردا ${fa(tm.length)} نوبت دارید${un.length?`؛ <b>${fa(un.length)} یادآوری هنوز فرستاده نشده</b>`:'؛ یادآوری همه فرستاده شده'}. <button class="btn sm ghost" type="button" data-cday="${dAdd(td,1)}">نمایش فردا</button>`}

document.addEventListener('keydown',e=>{const t=e.target;if((e.key==='Enter'||e.key===' ')&&t&&t.dataset&&t.dataset.fx2sel&&t.classList.contains('fx2d')){e.preventDefault();t.click()}});
