/* ---------- appointment sheet ---------- */
let appointmentDraft=null;
var bookingReviewPick={day:''};   // bk1: the day picked in the booking review (read once by openAppt)
function listClinicDoctors(){const L=(settings.docs||[]).filter(Boolean);if(!L.length&&settings.doctor)L.push(settings.doctor.split('·')[0].trim());return L}
/* kinds: in a reception booking mode (appt1: surgery / prosthesis / other) only that mode's kinds; otherwise grouped */
function renderAppointmentKinds(){
  if(appointmentDraft&&appointmentDraft.mode&&BOOKING_MODES[appointmentDraft.mode]){const M=BOOKING_MODES[appointmentDraft.mode];
    $('apKind').innerHTML=`<div class="akg bkk"><div class="chips">${M.k.map(k=>`<button type="button" class="chip" data-apk="${k}" aria-pressed="${k===appointmentDraft.kind}">${esc(BOOKING_KIND_LABELS[k]||APPOINTMENT_KIND_LABELS[k]||k)}</button>`).join('')}</div></div><button type="button" class="btn sm ghost" data-apall="1" style="margin-top:6px">نمایش همه‌ی انواع نوبت</button>`;return}
  const G={sg:['sg','cs'],pr:['pr','cp']}[appointmentDraft.grp];
  $('apKind').innerHTML=[['جراحی','sg'],['پروتز','pr'],['چکاپ جراحی','cs'],['چکاپ پروتز','cp'],['سایر','ot']].filter(([l,g])=>appointmentDraft.book?g==='sg':!G||G.includes(g)).map(([l,g])=>`<div class="akg"><small>${l}</small><div class="chips">${APPOINTMENT_KIND_GROUPS[g].map(k=>`<button type="button" class="chip" data-apk="${k}" aria-pressed="${k===appointmentDraft.kind}">${APPOINTMENT_KIND_LABELS[k]}</button>`).join('')}</div></div>`).join('')+(!appointmentDraft.book&&G?`<button type="button" class="btn sm ghost" data-apall="1" style="margin-top:6px">نمایش همه‌ی انواع نوبت</button>`:'')}
/* o.mode (appt1): reception booking mode → its title and kinds; BK1.day (bk1): the day picked in the booking review */
function openAppt(o){o=o||{};if(bookingReviewPick.day&&!o.day)o=Object.assign({},o,{day:bookingReviewPick.day});bookingReviewPick.day='';
  const td=getTehranDayIso();appointmentDraft=Object.assign({aid:'',newId:uuid(),plan:'',name:'',phone:'',kind:'surg',day:'',time:'',dur:0,doc:'',note:'',task:'',onl:'',book:0},o);
  if(!appointmentDraft.dur)appointmentDraft.dur=getDefaultAppointmentMinutes(appointmentDraft.kind);appointmentDraft.grp=o.grp||(o.kind?getAppointmentDepartment(o.kind):'')||'all';
  $('apTitle').textContent=appointmentDraft.aid?'جابه‌جایی / ویرایش نوبت':appointmentDraft.book?'اخذ نوبت جراحی (بیمار تلفنی)':'نوبت جدید';$('ap_onl').checked=String(appointmentDraft.onl)==='1';$('apOnlW').hidden=!APPOINTMENT_KIND_GROUPS.sg.includes(appointmentDraft.kind);$('apMsg').textContent='';$('apWarn').hidden=true;
  renderAppointmentPatient();
  renderAppointmentKinds();
  $('ap_day').value=appointmentDraft.day?formatJalaliDay(appointmentDraft.day):'';
  const tms=[];for(let h=7;h<=21;h++)for(const m of [0,15,30,45])tms.push(String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'));
  $('ap_time').innerHTML='<option value="">— ساعت —</option>'+tms.map(t=>`<option value="${t}"${t===appointmentDraft.time?' selected':''}>${toPersianDigits(t)}</option>`).join('');
  $('ap_dur').innerHTML=[15,20,30,45,60,90,120,150,180,240].map(n=>`<option value="${n}"${n===Number(appointmentDraft.dur)?' selected':''}>${formatNumber(n)} دقیقه</option>`).join('');
  const D=listClinicDoctors();if(appointmentDraft.doc&&!D.includes(appointmentDraft.doc))D.push(appointmentDraft.doc);$('ap_doc').innerHTML='<option value="">—</option>'+D.map(n=>`<option${n===appointmentDraft.doc||(!appointmentDraft.doc&&!appointmentDraft.aid&&D.length===1)?' selected':''}>${esc(n)}</option>`).join('');
  $('ap_note').value=appointmentDraft.note||'';
  $('apQuick').innerHTML=[['امروز',td],['فردا',addDays(td,1)],['پس‌فردا',addDays(td,2)],['یک هفته بعد',addDays(td,7)],['دو هفته بعد',addDays(td,14)],['یک ماه بعد',addMonths(td,1)],['سه ماه بعد',addMonths(td,3)]].map(([l,d])=>`<button type="button" class="chip" data-apd="${d}">${l}</button>`).join('');
  updateAppointmentDayHint();$('apSheet').hidden=false;if(!appointmentDraft.name)setTimeout(()=>{const q=$('ap_q');if(q)q.focus()},50);if(!listLoaded&&HAS_SERVER)loadList();
  if(o.mode&&appointmentDraft){appointmentDraft.mode=o.mode;$('apTitle').textContent=BOOKING_MODES[o.mode].t;renderAppointmentKinds()}}
function renderAppointmentPatient(){const el=$('apWho');
  if(appointmentDraft.name&&!appointmentDraft.free){el.innerHTML=`<div class="who"><div><b>${esc(appointmentDraft.name)}</b>${appointmentDraft.phone?` <span class="note">${esc(toPersianDigits(appointmentDraft.phone))}</span>`:''}</div>${appointmentDraft.aid||appointmentDraft.lock?'':'<button class="btn sm ghost" type="button" id="apChg">تغییر بیمار</button>'}</div>`;return}
  if(appointmentDraft.free){el.innerHTML=`<div class="fields"><label class="f">نام بیمار *<input id="ap_name" value="${esc(appointmentDraft.name)}"></label><label class="f">موبایل<input id="ap_phone" class="ltr" inputmode="tel" value="${esc(appointmentDraft.phone)}"></label></div><button class="btn sm ghost" type="button" id="apChg">جستجو در پرونده‌ها</button>`;return}
  el.innerHTML=`<label class="f">بیمار<input id="ap_q" placeholder="نام، کد ملی یا موبایل بیمار را بنویسید"></label><div class="qres" id="apRes"></div>`;searchAppointmentPatient()}
function searchAppointmentPatient(){const box=$('apRes');if(!box)return;const q=toEnglishDigits(($('ap_q')||{}).value||'').trim().toLowerCase();
  const pool=[...queueItems.map(x=>({id:x.id,name:x.name,nid:x.nid,phone:x.phone})),...archiveFiles.filter(d=>!queueItems.some(x=>x.id===d.id)).map(d=>({id:d.id,name:d.name,nid:d.nid,phone:'',st:d.status}))];
  const hits=q?pool.filter(x=>String(x.name||'').toLowerCase().includes(q)||toEnglishDigits(x.nid||'').includes(q)||toEnglishDigits(x.phone||'').includes(q)).slice(0,12):[];
  box.innerHTML=hits.map(x=>`<button type="button" data-appick="${esc(x.id)}" data-apn="${esc(x.name||'')}" data-app="${esc(x.phone||'')}">${esc(x.name||'بدون نام')}<small>${x.nid?'کد ملی '+esc(toPersianDigits(x.nid)):''}${x.phone?' · '+esc(toPersianDigits(x.phone)):''}</small></button>`).join('')+
    `<button type="button" data-apfree>${q?'بیمار بدون پرونده: '+esc($('ap_q').value):'بیمار بدون پرونده (فقط نام و موبایل)'}</button>`}
function updateAppointmentDayHint(){const v=$('ap_day').value.trim(),iso=parseJalaliDate(v),h=$('ap_dayH');appointmentDraft.day=iso;h.className='dhint'+(v&&!iso?' bad':'');h.textContent=v?(iso?buildDayHint(iso):'تاریخ را به شکل ۱۴۰۵/۰۸/۱۵ بنویسید.'):'';showAppointmentConflicts()}
function showAppointmentConflicts(){const w=$('apWarn');if(!appointmentDraft.day){w.hidden=true;return}const same=(calendarState.items||[]).filter(a=>a.day===appointmentDraft.day&&a.st!=='cancel'&&a.id!==appointmentDraft.aid),cap=Number(settings.cap)||0,M=[];
  const sg=same.filter(a=>a.kind==='surg').length;if(appointmentDraft.kind==='surg'&&cap&&sg>=cap)M.push(`ظرفیت جراحی این روز (${formatNumber(cap)}) پر شده؛ ${formatNumber(sg)} جراحی ثبت است.`);
  const tm=$('ap_time').value;if(tm){const toM=t=>+t.slice(0,2)*60+ +t.slice(3),s=toM(tm),e=s+Number($('ap_dur').value||0),doc=$('ap_doc').value;
    const clash=same.filter(a=>(!doc||!a.doc||a.doc===doc)&&toM(a.time)<e&&toM(a.time)+Number(a.dur||30)>s);if(clash.length)M.push('هم‌زمان با نوبت '+clash.map(a=>esc(a.name)+' ('+toPersianDigits(a.time)+')').join('، '))}
  if(new Date(appointmentDraft.day+'T12:00:00Z').getUTCDay()===5)M.push('این روز جمعه است.');
  w.hidden=!M.length;w.innerHTML=M.join('<br>')}
async function saveAppointment(t){const m=$('apMsg');if(appointmentDraft.free){appointmentDraft.name=($('ap_name').value||'').trim();appointmentDraft.phone=($('ap_phone').value||'').trim()}
  const a={plan:appointmentDraft.plan,name:appointmentDraft.name,phone:appointmentDraft.phone,day:appointmentDraft.day,time:$('ap_time').value,dur:$('ap_dur').value,kind:appointmentDraft.kind,doc:$('ap_doc').value,note:$('ap_note').value.trim(),by:($('rc_asst')||{}).value||'',onl:APPOINTMENT_KIND_GROUPS.sg.includes(appointmentDraft.kind)?($('ap_onl').checked?'1':'0'):''};
  if(!a.name&&a.plan){try{const nm=await askPatientNameForAppointment(a.plan);if(nm)a.name=appointmentDraft.name=nm}catch(e){m.className='msg err';m.textContent=e.message;return}if(!a.name){m.className='msg err';m.textContent='برای گرفتن نوبت، نام بیمار لازم است؛ نام را در همین پنجره بنویسید.';return}}if(!a.name){m.className='msg err';m.textContent='بیمار را انتخاب کنید.';return}if(!a.day){m.className='msg err';m.textContent='تاریخ را درست وارد کنید.';return}if(!a.time){m.className='msg err';m.textContent='ساعت را انتخاب کنید.';return}
  t.disabled=true;m.className='msg';m.textContent='در حال ثبت…';
  try{/* newId: one per opened form, so pressing again after a lost answer finds its own appointment */await api('apptSave',{appt:a,aid:appointmentDraft.aid,newId:appointmentDraft.newId,task:appointmentDraft.task,sendId:uuid()});showSavedAndClose('apSheet');
    toast(`نوبت ${APPOINTMENT_KIND_LABELS[a.kind]} ${a.name}: ${getWeekdayName(a.day)} ${formatJalaliDay(a.day)} ساعت ${toPersianDigits(a.time)}`);calendarState.sel=a.day;calendarState.start=weekStart(a.day);if(!$('viewCal').hidden)loadCal();pollQueue(true);if(currentPatientFile&&!$('pfSheet').hidden)refreshFile()}
  catch(e){m.className='msg err';m.textContent=e.message}finally{t.disabled=false}}

document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-qsappt]');if(t)openAppt({plan:t.dataset.qsappt,name:t.dataset.qsn,phone:t.dataset.qsp,kind:'other'})});

/* ---- fix7a: patient journey (reception «بیمار رفت», consultant «برگشت به پزشک طرح درمان», nameless booking, surgery-booking warnings) ---- */
async function askPatientNameForAppointment(id,msg){const v=await askDialog({title:'نام بیمار',msg:msg||'این بیمار نام ندارد. برای گرفتن نوبت، نام بیمار لازم است؛ نام در پرونده هم ثبت می‌شود.',fields:[{k:'name',l:'نام و نام خانوادگی بیمار',req:true}],ok:'ثبت نام در پرونده'});
  if(!v||!v.name)return '';const j=await api('fx7aName',{id,name:v.name});toast('نام بیمار در پرونده ثبت شد.');return (j&&j.name)||v.name}
async function answerAppointmentQuestions(action,payload,opt,next){
  try{return await next(action,payload,opt)}catch(e){const s=(e&&e.message)||'';
    let m=/^NONAME\|([^|]+)\|([\s\S]*)$/.exec(s);
    if(m){const nm=await askPatientNameForAppointment(m[1],m[2]);if(!nm)throw new Error('برای گرفتن نوبت، نام بیمار لازم است.');const p=Object.assign({},payload);if(p.appt&&typeof p.appt==='object')p.appt=Object.assign({},p.appt,{name:nm});else p.name=nm;return await api(action,p,opt)}
    m=/^REVIVE\|([\s\S]*)$/.exec(s);
    if(m){const go=await confirmDialog(m[1],'بله، دوباره برقرار شود',false,'نوبت لغوشده');if(!go)throw new Error('نوبت ثبت نشد.');return await api(action,Object.assign({},payload,{revive:1}),opt)}
    m=/^FORCE\|([\s\S]*)$/.exec(s);
    if(m){const go=await confirmDialog(m[1],'بله، نوبت ثبت شود',false,'هشدار نوبت جراحی');if(!go)throw new Error('نوبت ثبت نشد.');return await next(action,Object.assign({},payload,{force:1}),opt)}
    throw e}}
