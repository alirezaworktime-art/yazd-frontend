let NOW_ALL=false;
function getTehranMinutesNow(){try{const p={};new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tehran',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(x=>p[x.type]=x.value);return (+p.hour)*60+(+p.minute)}catch(e){const d=new Date();return d.getHours()*60+d.getMinutes()}}
/* renderNow: base + ux6 (3) (only in «صف من», without the late-appointment rows that «صف من» already lists) */
function renderNow(){const el=$('rNow');if(!el)return;const td=getTehranDayIso(),now=getTehranMinutesNow(),R=[],mins=iso=>Math.round((Date.now()-Date.parse(iso))/60000);
  queueItems.forEach(x=>{if((x.queue==='waiting'||x.queue==='consult')&&x.queuedAt){const m=mins(x.queuedAt);if(m>=20)R.push({w:m>=40?2:1,o:-m,t:`<b>${esc(x.name)}</b> — ${waitTxt(m)} ${x.queue==='waiting'?'منتظر پزشک':'منتظر مشاور'}`,a:`<button class="btn sm ghost" type="button" data-rtab="ex">دیدن صف</button>`})}});
  const here=new Set(queueItems.map(x=>x.id));
  queueAppointments.filter(a=>a.day===td&&a.st==='set').forEach(a=>{const g=getAppointmentKindGroup(a.kind);
    if(!a.time){R.push({w:1,o:0,t:`ساعت نوبت <b>${esc(a.name)}</b> (${esc(APPOINTMENT_KIND_LABELS[a.kind]||'')}) تعیین نشده`,a:`<button class="btn sm" type="button" data-aedit="${esc(a.id)}">تعیین ساعت</button>`});return}
    const late=now-(+a.time.slice(0,2)*60+ +a.time.slice(3));if(late>=15&&!(a.plan&&here.has(a.plan)))R.push({w:late>=40?2:1,o:-late,t:`<span class="kdot k-${g}"></span>نوبت ${esc(toPersianDigits(a.time))} <b>${esc(a.name)}</b> (${esc(APPOINTMENT_KIND_LABELS[a.kind]||'')}) — ${waitTxt(late)} گذشته، هنوز نیامده`,a:`${a.phone?`<a class="btn sm ghost" href="tel:${esc(toEnglishDigits(a.phone))}">تماس</a>`:''}<button class="btn sm ghost" type="button" data-ast="done" data-aid="${esc(a.id)}">آمد / انجام شد</button><button class="btn sm ghost" type="button" data-ast="noshow" data-aid="${esc(a.id)}">نیامد</button>`})});
  const od=k=>receptionTasks.filter(t=>!t.done&&k.includes(t.kind)&&countDaysBetween(t.due,td)<0).length,o1=od(['fol1','fol4','numb','week','pweek']),o2=od(['book','suture','labready','uncover','recall']);
  if(o1)R.push({w:2,o:1,t:`<b>${formatNumber(o1)}</b> پیگیری عقب‌افتاده`,a:`<button class="btn sm" type="button" data-rtab="fl">رفتن به پیگیری‌ها</button>`});
  if(o2)R.push({w:1,o:2,t:`<b>${formatNumber(o2)}</b> نوبت‌دهی عقب‌افتاده`,a:`<button class="btn sm" type="button" data-rtab="bk">رفتن به نوبت‌دهی</button>`});
  const tm=queueAppointments.filter(a=>a.day===addDays(td,1)&&a.st==='set'),un=tm.filter(a=>!a.sms&&a.phone);
  if(un.length)R.push({w:1,o:3,t:`فردا ${formatNumber(tm.length)} نوبت؛ <b>${formatNumber(un.length)} پیامک یادآوری</b> فرستاده نشده`,a:`<button class="btn sm" type="button" data-remgo>فرستادن یادآوری‌ها</button>`});
  R.sort((a,b)=>b.w-a.w||a.o-b.o);el.hidden=false;
  if(!R.length)el.innerHTML='<div class="rnh ok">✓ کار فوری ندارید</div>';/* (ux6 below then hides the box: no .rn rows) */
  else{const V=NOW_ALL?R:R.slice(0,4);
  el.innerHTML=`<div class="rnh">کارهای الان <b>${formatNumber(R.length)}</b></div>${V.map(r=>`<div class="rn${r.w>1?' bad':''}"><div class="tx">${r.t}</div><div class="acts">${r.a}</div></div>`).join('')}${R.length>4?`<button class="btn sm ghost" type="button" data-nowall>${NOW_ALL?'کمتر':'نمایش '+formatNumber(R.length-4)+' مورد دیگر'}</button>`:''}`}
  /* ux6 (3): drop the late-appointment rows, recount, hide when empty */
  try{if(!el.hidden){el.querySelectorAll('.rn').forEach(x=>{if(x.querySelector('[data-ast]'))x.remove()});
  const n=el.querySelectorAll('.rn').length;if(!n){el.hidden=true;el.innerHTML=''}else{const b=el.querySelector('.rnh b');if(b)b.textContent=formatNumber(n);const m=el.querySelector('[data-nowall]');if(m&&n<=4&&!NOW_ALL)m.remove()}}}catch(e){}}
setInterval(()=>{try{if(currentRole==='staff'&&!$('viewRecep').hidden&&!document.hidden)renderNow()}catch(e){}},60000);
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-nowall]');if(t){NOW_ALL=!NOW_ALL;renderNow()}});
