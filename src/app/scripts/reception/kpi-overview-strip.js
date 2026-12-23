/* ---------- overview strip ---------- */
function renderKpi(){const el=currentRole==='staff'?$('kpiStripR'):$('kpiStrip');if(!el)return;if(currentRole==='staff'){el.hidden=true;return}const K=[];const td=getTehranDayIso();
  if(currentRole==='staff'){K.push(['پذیرش امروز',queueItems.filter(x=>x.queue!=='surgery'&&(x.queuedAt||'').slice(0,10)===new Date().toISOString().slice(0,10)).length]);K.push(['در جراحی',queueItems.filter(x=>x.queue==='surgery').length]);
    K.push(['پیگیری امروز',receptionTasks.filter(t=>!t.done&&t.kind!=='uncover'&&countDaysBetween(t.due,td)<=0).length,'warn']);K.push(['آنکاوری ۱۴ روز',receptionTasks.filter(t=>!t.done&&t.kind==='uncover'&&countDaysBetween(t.due,td)<=14).length]);if(HAS_SERVER)K.push(['نوبت امروز',queueAppointments.filter(a=>a.day===td&&a.st!=='cancel').length])}
  else if(currentRole==='doctor'){K.push(['منتظر پزشک',queueItems.filter(x=>x.queue==='waiting'||x.queue==='reviewing').length,'warn']);K.push(['منتظر مشاور',queueItems.filter(x=>x.queue==='consult'||x.queue==='consulting').length]);K.push(['در جراحی',queueItems.filter(x=>x.queue==='surgery').length])}
  else if(currentRole==='consultant'){K.push(['منتظر مشاور',queueItems.filter(x=>x.queue==='consult').length,'warn']);K.push(['نزد مشاور',queueItems.filter(x=>x.queue==='consulting').length]);if(HAS_SERVER){K.push(['چک سررسید',dueCheques.length,'warn']);K.push(['پیگیری طرح امروز',receptionTasks.filter(t=>!t.done&&(t.kind==='fol1'||t.kind==='fol4')&&countDaysBetween(t.due,td)<=0).length,'warn'])}
    if(inventoryState.loaded){const low=inventoryState.items.filter(i=>['low','out','neg'].includes(getStockLevelState(i))&&(Number(i.min)||Number(i.qty)<0)).length;K.push(['کم‌موجودی انبار',low,low?'warn':''])}}
  else if(currentRole==='surgery'){K.push(['امروز در جراحی',queueItems.filter(x=>x.queue==='surgery').length,'warn']);if(HAS_SERVER)K.push(['نوبت جراحی امروز',queueAppointments.filter(a=>SURGERY_APPOINTMENT_KINDS.includes(a.kind)).length]);if(HAS_SERVER)K.push(['چکاپ و انکاوری امروز',queueAppointments.filter(a=>CHECKUP_APPOINTMENT_KINDS.includes(a.kind)||a.kind==='uncover').length])}
  el.hidden=!K.length;el.innerHTML=K.map(([l,n,c])=>`<div class="kpi mini${c&&n?' '+c:''}"><b>${formatNumber(n)}</b><span>${l}</span></div>`).join('')}

/* (3) */
function renderDoctorPlanCounts() { const L = $('list'); let b = $('m52Cnt'); if (!L || currentRole !== 'doctor' || !listLoaded) { if (b) b.remove(); return }
  const day = at => { const t = Date.parse(at); return isNaN(t) ? '' : new Date(t + 3.5 * 36e5).toISOString().slice(0, 10) }, td = getTehranDayIso(), jm = formatJalaliDay(td).slice(0, 7);
  const P = archiveFiles.filter(d => !d.arc && d.consultAt); let n1 = 0, n2 = 0; P.forEach(d => { const x = day(d.consultAt); if (x === td) n1++; if (x && formatJalaliDay(x).slice(0, 7) === jm) n2++ });
  if (!b) { L.insertAdjacentHTML('beforebegin', '<div class="m52cnt" id="m52Cnt"></div>'); b = $('m52Cnt') }
  b.innerHTML = `طرح درمان‌های ثبت‌شده (فرستاده‌شده برای مشاور): <b>${formatNumber(P.length)}</b> · این ماه <b>${formatNumber(n2)}</b> · امروز <b>${formatNumber(n1)}</b>` }
