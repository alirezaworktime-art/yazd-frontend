/* ---------- روند بی‌گم‌شدگی — نیامد، نوبت‌های گذشته، پروتز بی‌نوبت، لاب دیرکرده، ترخیص ۷ روزه، رضایت‌نامه/پرداخت، بازگشت بیماران ---------- */
let unresolvedPastAppointments=[],idleProsthesisPatients=[],overdueLabOrders=[],patientsNeedingLabOrder=[];
const APPOINTMENT_KIND_BY_PROSTHESIS_STAGE={impr:'impr',tryin:'tryin',rabt:'rabt',deliv:'deliv',lab:'tryin',heal:'uncover',tmpx:'deliv',tmpd:'uncover',jig:'tryin',frame:'tryin',bite:'tryin',repair:'rpr',fail:'rmv',reimp:'surg'};
const countDaysSince=d=>{const n=countDaysBetween(getTehranDayIso(),String(d||'').slice(0,10));return isFinite(n)?n:0};
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-pbook]');if(!t)return;openAppt({plan:t.dataset.pbook,name:t.dataset.pbn,phone:t.dataset.pbp,kind:t.dataset.pbk||'tryin',note:t.dataset.pbnote||''})});

/* a stopped prosthesis waiting for its doctor's decision, in one line */
const getStoppedProsthesisWaitText=x=>`<b class="late">منتظر تصمیم پزشک پروتز</b>${x.doc?' ('+esc(x.doc)+')':''}؛ شکست دندان ${esc(toothTxt(x.teeth||[]))}، کاشته‌شده: دندان ${esc(toothTxt(x.newt||[]))}`;
/* staff «صف من»: past visits, prosthesis without an appointment, late lab work */
function addOverdueFollowUpItems(R,td){
  unresolvedPastAppointments.forEach(a=>R.push({pid:a.plan,c:SURGERY_APPOINTMENT_KINDS.includes(a.kind)?'surg':getAppointmentKindGroup(a.kind)==='pr'?'pros':'chk',name:a.name,why:`نوبت ${esc(APPOINTMENT_KIND_LABELS[a.kind]||a.kind)} ${esc(formatJalaliDay(a.day))}${a.time?' '+toPersianDigits(a.time):' · بدون ساعت'} · <b class="late">نتیجه ثبت نشده (${formatNumber(countDaysSince(a.day))} روز پیش)</b>`,w:50,
    act:`<button class="btn sm main" type="button" data-ast="done" data-aid="${esc(a.id)}">انجام شد</button>`,extra:buildCallButtonHtml(a.phone)+`<button class="btn sm ghost" type="button" data-ast="noshow" data-aid="${esc(a.id)}">نیامد</button>`}));
  idleProsthesisPatients.forEach(x=>{if(x.stage==='lab'){R.push({pid:x.id,c:'pros',name:x.name,why:`قالب گرفته شده؛ ${formatNumber(x.days)} روز است سفارش لابراتوار ثبت نشده — به پزشک پروتز یادآوری کنید`,w:35+Math.min(x.days,20),act:fileBtn(x.id,x.name,'pros'),extra:buildCallButtonHtml(x.phone)});return}
    if(x.stage==='fdec'){R.push({pid:x.id,c:'pros',name:x.name,why:`${getStoppedProsthesisWaitText(x)}${x.days?' · '+formatNumber(x.days)+' روز':''}`,w:35+Math.min(x.days,20),act:fileBtn(x.id,x.name,'pros'),extra:''});return}
    const b=PROSTHESIS_WORKFLOW.BK[x.stage]||[APPOINTMENT_KIND_BY_PROSTHESIS_STAGE[x.stage]||'tryin',''],sg=x.stage==='fail'||x.stage==='reimp';
    const why=x.stage==='fail'?'شکست ایمپلنت؛ نوبت برداشتن ایمپلنت ندارد':x.stage==='reimp'?'ایمپلنت برداشته شد؛ نوبت کاشت دوباره ندارد':x.stage==='repair'?'مشکل بعد از تحویل'+(PROSTHESIS_WORKFLOW.REP[x.rk]?' ('+PROSTHESIS_WORKFLOW.REP[x.rk]+')':'')+'؛ نوبت ترمیم ندارد':x.stage==='tmpx'?'<b class="late">موقت فوری All-on-X</b>؛ تحویل موقت ظرف ۷۲ ساعت — نوبت ندارد':`مرحله‌ی «${esc(getProsthesisStageLabel(x.stage,x.type))}» بدون نوبت`+(x.days?` · ${formatNumber(x.days)} روز`:'');
    R.push({pid:x.id,c:sg?'surg':'pros',name:x.name,why,w:35+Math.min(x.days||0,20)+(x.stage==='tmpx'?20:0),
      act:`<button class="btn sm main" type="button" data-pbook="${esc(x.id)}" data-pbn="${esc(x.name)}" data-pbp="${esc(x.phone||'')}" data-pbk="${b[0]}" data-pbnote="${esc(b[1])}">تعیین نوبت ${esc(b[1]||APPOINTMENT_KIND_LABELS[b[0]]||'')}</button>`,extra:buildCallButtonHtml(x.phone)+fileBtn(x.id,x.name,'pros')})});
  overdueLabOrders.forEach(l=>R.push({pid:l.plan,c:'pros',name:l.name,why:`کار لابراتوار ${formatNumber(countDaysSince(l.due))} روز از موعد گذشته · ${esc(LAB_STATUS_LABELS[l.st]||l.st)}`,w:30+Math.min(countDaysSince(l.due),20),act:fileBtn(l.plan,l.name,'pros').replace('class="btn sm ghost"','class="btn sm main"'),extra:''}));
}
