/* ---------- events ---------- */
document.addEventListener('click',async e=>{const t=e.target.closest('button,a');if(!t)return;
  if(t.id==='tabCal'||t.hasAttribute('data-gocal')){if(t.dataset.cmode)setCalendarMode(t.dataset.cmode);if(planFormDirty&&!$('viewForm').hidden&&!t.dataset.armed){t.dataset.armed='1';alertMsg('تغییرات این فرم ذخیره نشده. برای رفتن دوباره بزنید.');setTimeout(()=>delete t.dataset.armed,4000);return}delete t.dataset.armed;planFormDirty=false;showView('cal');return}
  if(t.id==='tabPros'){if(planFormDirty&&!$('viewForm').hidden&&!t.dataset.armed){t.dataset.armed='1';alertMsg('تغییرات این فرم ذخیره نشده. برای رفتن دوباره بزنید.');setTimeout(()=>delete t.dataset.armed,4000);return}delete t.dataset.armed;planFormDirty=false;showView('pros');return}
  if(t.id==='tabPday'){if(planFormDirty&&!$('viewForm').hidden&&!t.dataset.armed){t.dataset.armed='1';alertMsg('تغییرات این فرم ذخیره نشده. برای رفتن دوباره بزنید.');setTimeout(()=>delete t.dataset.armed,4000);return}delete t.dataset.armed;planFormDirty=false;showView('pday');return}
  if(t.id==='tabLab'){showView('lab');return}
  if(t.id==='tabDash'){showView('dash');return}
  if(t.dataset.dper){dashboardState.per=t.dataset.dper;document.querySelectorAll('[data-dper]').forEach(b=>b.setAttribute('aria-pressed',b===t));renderDash();return}
  /* calendar */
  if(t.dataset.cday){const old=calendarState.mode==='month'?getJalaliMonthBounds(calendarState.sel):[calendarState.start,addDays(calendarState.start,6)];calendarState.sel=t.dataset.cday;calendarState.start=weekStart(calendarState.sel);if(calendarState.sel<old[0]||calendarState.sel>old[1])loadCal();else renderCal();return}
  if(t.dataset.cmode&&!t.hasAttribute('data-gocal')){setCalendarMode(t.dataset.cmode);$('calList').innerHTML='<div class="empty">در حال بارگذاری…</div>';loadCal();return}
  if((t.id==='calPrev'||t.id==='calNext')&&calendarState.mode==='month'){const [a,b]=getJalaliMonthBounds(calendarState.sel);calendarState.sel=t.id==='calPrev'?getJalaliMonthBounds(addDays(a,-1))[0]:addDays(b,1);const td=getTehranDayIso();if(calendarState.sel<=td&&getJalaliMonthBounds(calendarState.sel)[1]>=td)calendarState.sel=td;calendarState.start=weekStart(calendarState.sel);$('calList').innerHTML='<div class="empty">در حال بارگذاری…</div>';loadCal();return}
  if(t.id==='calPrev'||t.id==='calNext'){calendarState.start=addDays(calendarState.start,t.id==='calPrev'?-7:7);calendarState.sel=calendarState.start;$('calList').innerHTML='<div class="empty">در حال بارگذاری…</div>';loadCal();return}
  if(t.id==='calToday'){calendarState.sel=getTehranDayIso();calendarState.start=weekStart(calendarState.sel);loadCal();return}
  if(t.id==='calNew'){openAppt({day:calendarState.sel>=getTehranDayIso()?calendarState.sel:''});return}
  if(t.dataset.aedit){const a=[...calendarState.items,...queueAppointments,...((currentPatientFile&&currentPatientFile.j&&currentPatientFile.j.appts)||[])].find(x=>x.id===t.dataset.aedit);if(a)openAppt(Object.assign({},a,{aid:a.id}));return}
  if(t.dataset.ast){if(t.dataset.ast==='cancel'&&!t.dataset.armed){t.dataset.armed='1';t.textContent='لغو شود؟ دوباره بزنید';setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent='لغو'}},4000);return}
    t.disabled=true;try{await api('apptSet',{aid:t.dataset.aid,st:t.dataset.ast});if(!$('viewCal').hidden)await loadCal();pollQueue(true);if(currentPatientFile&&!$('pfSheet').hidden)refreshFile()}catch(err){alertMsg(err.message)}finally{t.disabled=false}return}
  if(t.dataset.asms){api('apptSet',{aid:t.dataset.asms,sms:1},{prio:'bg'}).then(()=>{if(!$('viewCal').hidden)loadCal();pollQueue(true)}).catch(()=>{});return}
  /* appointment sheet */
  if(t.dataset.apall&&appointmentDraft){appointmentDraft.grp='all';appointmentDraft.mode='';renderAppointmentKinds();return}
  if(t.dataset.apk){appointmentDraft.kind=t.dataset.apk;document.querySelectorAll('[data-apk]').forEach(b=>b.setAttribute('aria-pressed',b===t));const d=$('ap_dur');if(!appointmentDraft.aid)d.value=String(getDefaultAppointmentMinutes(appointmentDraft.kind));$('apOnlW').hidden=!APPOINTMENT_KIND_GROUPS.sg.includes(appointmentDraft.kind);showAppointmentConflicts();return}
  if(t.dataset.apd){$('ap_day').value=formatJalaliDay(t.dataset.apd);updateAppointmentDayHint();if(!calendarState.items.some(a=>a.day===t.dataset.apd)){api('apptList',{from:t.dataset.apd,to:t.dataset.apd},{prio:'bg'}).then(j=>{calendarState.items=calendarState.items.filter(a=>a.day!==t.dataset.apd).concat(j.items||[]);showAppointmentConflicts()}).catch(()=>{})}return}
  if(t.dataset.appick){appointmentDraft.plan=t.dataset.appick;appointmentDraft.name=t.dataset.apn;appointmentDraft.phone=t.dataset.app;appointmentDraft.free=false;if(!appointmentDraft.phone){const x=queueItems.find(v=>v.id===appointmentDraft.plan);if(x)appointmentDraft.phone=x.phone||''}
    if(!appointmentDraft.phone&&HAS_SERVER)api('get',{id:appointmentDraft.plan},{prio:'bg'}).then(j=>{const h=((j.data||{}).h)||{};if(appointmentDraft&&appointmentDraft.plan===j.id&&h.phone){appointmentDraft.phone=h.phone;renderAppointmentPatient()}}).catch(()=>{});renderAppointmentPatient();return}
  if(t.hasAttribute('data-apfree')){const q=($('ap_q')||{}).value||'';appointmentDraft.free=true;appointmentDraft.plan='';appointmentDraft.name=q.trim();renderAppointmentPatient();return}
  if(t.id==='apChg'){appointmentDraft.free=false;appointmentDraft.plan='';appointmentDraft.name='';appointmentDraft.phone='';renderAppointmentPatient();return}
  if(t.id==='apSave'){saveAppointment(t);return}
  if(t.id==='apClose'){$('apSheet').hidden=true;return}
  if(t.dataset.tbook){const k=receptionTasks.find(x=>x.id===t.dataset.tbook);if(k)openAppt({plan:k.plan,name:k.name,phone:k.phone,note:prosthesisTaskNote(k),kind:{pfail:'rmv',repair:'rpr',uncover:'uncover',recall:'check',aexam:'check',labready:(k.info&&k.info.split('|')[1])||'tryin',suture:'suture',book:'surg',impr:'impr',reno:(BOOKABLE_APPOINTMENT_KINDS.includes(k.info)?k.info:'other')}[k.kind]||'other',task:k.id,lock:1});return}
  /* prosthesis */
  if(t.dataset.prf){prosthesisBoardState.f=t.dataset.prf;renderPros();return}
  if(t.dataset.pnext){if(t.dataset.pst==='done'&&!t.dataset.armed){t.dataset.armed='1';const o=t.textContent;t.textContent='تحویل شد؟ دوباره بزنید';setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent=o}},4000);return}prosSet(t.dataset.pnext,t.dataset.pst,'',t);return}
  if(t.id==='loOpen'){initLabOrderForm(currentPatientFile.j);renderFile();return}
  if(t.id==='loCancel'){labOrderDraft=null;renderFile();return}
  if(t.dataset.lot){readLabOrderForm();const k=t.dataset.lot;labOrderDraft.teeth=labOrderDraft.teeth.includes(k)?labOrderDraft.teeth.filter(x=>x!==k):labOrderDraft.teeth.concat(k);t.setAttribute('aria-pressed',labOrderDraft.teeth.includes(k));return}
  if(t.dataset.lofor&&labOrderDraft){readLabOrderForm();labOrderDraft.for=t.dataset.lofor;document.querySelectorAll('[data-lofor]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lofor===labOrderDraft.for));return}
  if(t.dataset.lo){readLabOrderForm();const g=t.dataset.lo;labOrderDraft[g]=labOrderDraft[g]===t.dataset.lov?'':t.dataset.lov;document.querySelectorAll(`[data-lo="${g}"]`).forEach(b=>b.setAttribute('aria-pressed',labOrderDraft[g]===b.dataset.lov));return}
  if(t.id==='loSend'){submitLabOrderDraft(t);return}
  if(t.dataset.book!==undefined&&currentPatientFile){bookFromFile(t.dataset.book);return}
  /* lab */
  if(t.dataset.lbs){labBoard.seg=t.dataset.lbs;renderLab();return}
  if(t.dataset.lbset){if(t.dataset.lbset==='cancel'&&!t.dataset.armed){t.dataset.armed='1';t.textContent='لغو شود؟ دوباره بزنید';setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent='لغو سفارش'}},4000);return}setLabOrderStatus(t.dataset.lid,t.dataset.lbset,'',t);return}
  if(t.dataset.lbsend){const i=document.querySelector(`[data-lbmsg="${t.dataset.lbsend}"]`);const v=(i&&i.value||'').trim();if(!v){if(i)i.focus();return}setLabOrderStatus(t.dataset.lbsend,'',v,t);if(i)i.value='';return}
  if(t.dataset.lbredo){const i=document.querySelector(`[data-lbmsg="${t.dataset.lbredo}"]`);const v=(i&&i.value||'').trim();if(!v){alertMsg('در کادر پیام بنویسید چه اصلاحی لازم است، بعد «برگشت به لابراتوار» را بزنید.');if(i)i.focus();return}setLabOrderStatus(t.dataset.lbredo,'redo',v,t);return}
  /* patient file tabs */
  if(t.dataset.pft){currentPatientFile.tab=t.dataset.pft;labOrderDraft=null;renderFile();return}
  if(t.dataset.pyk!==undefined){readPaymentForm();paymentFormState.kind=t.dataset.pyk;renderFile();if(paymentFormState.kind==='card'&&!cardReaders)ensurePos().then(()=>{if(currentPatientFile)renderFile()});return}
  if(t.dataset.pyp!==undefined){readPaymentForm();paymentFormState.part=t.dataset.pyp;renderFile();return}
  if(t.dataset.pysug){readPaymentForm();const [k,p,a]=t.dataset.pysug.split('|');paymentFormState.kind=k;paymentFormState.part=p;paymentFormState.amount=fmtInput(a);renderFile();if(k==='chq'){const d=$('py_due');if(d)d.focus()}return}
  if(t.dataset.pydq){$('py_due').value=formatJalaliDay(t.dataset.pydq);updateChequeDueHint();return}
  if(t.id==='pyAdd'){addPayment(t);return}
  if(t.dataset.pyst){let why='';if(t.dataset.pyst==='del'){/* owner 2026-12-20: «باطل» (the row stays, with its reason in the payment history) */const y=await askDialog({title:'باطل کردن پرداخت',msg:'این پرداخت باطل می‌شود؛ ردیف و دلیل آن در سابقه‌ی پرونده می‌ماند.',fields:[{k:'why',l:'دلیل',req:1,full:1}],ok:'باطل شود',danger:true});if(!y)return;why=y.why}
    t.disabled=true;try{const done=await api('paySet',why?{pid:t.dataset.pid,st:t.dataset.pyst,note:'باطل: '+why,by:getCurrentUserLabel()}:{pid:t.dataset.pid,st:t.dataset.pyst});/* splitBack: a part of a joint payment split again that was cut from this share went back to its file with it */toast(t.dataset.pyst==='ok'?'وصول ثبت شد.':t.dataset.pyst==='bounce'?'برگشت چک ثبت شد.':'پرداخت باطل شد.'+(done&&done.splitBack?' '+formatToman(done.splitBack)+' که با تقسیم دوباره‌ی پرداخت مشترک از این سهم به پرونده‌ی دیگر رفته بود هم برگشت.':''));if(currentPatientFile&&!$('pfSheet').hidden)refreshFile();refreshReceiptsThenQueue()}catch(err){alertMsg(err.message)}finally{t.disabled=false}return}
  if(t.id==='pfLink'){openLink(false);return}
  if(t.id==='plRenew'){if(!t.dataset.armed){t.dataset.armed='1';t.textContent='لینک قبلی باطل شود؟ دوباره بزنید';setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent='لینک تازه'}},4000);return}delete t.dataset.armed;t.textContent='لینک تازه';openLink(true);return}
  if(t.id==='plOff'){if(!t.dataset.armed){t.dataset.armed='1';t.textContent='غیرفعال شود؟ دوباره بزنید';setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent='غیرفعال کردن لینک'}},4000);return}delete t.dataset.armed;t.textContent='غیرفعال کردن لینک';
    try{await api('patLink',{id:currentPatientFile.id,off:true});$('plSheet').hidden=true;toast('لینک بیمار غیرفعال شد.');currentPatientFile.j.link=false;renderFile()}catch(err){$('plMsg').className='msg err';$('plMsg').textContent=err.message}return}
  if(t.id==='plCopy'){try{await navigator.clipboard.writeText($('pl_url').value);toast('لینک کپی شد.')}catch(err){$('pl_url').select()}return}
  if(t.id==='plClose'){$('plSheet').hidden=true;return}
  /* consultant */
  if(t.id==='undBtn'){openUndecided();return}
  if(t.dataset.unw){undecidedForm.why=t.dataset.unw;document.querySelectorAll('[data-unw]').forEach(b=>b.setAttribute('aria-pressed',b===t));return}
  if(t.id==='unGo'){sendUndecided(t);return}
  if(t.id==='unRefer'){saveOutcomeAndRefer(t);return}
  if(t.id==='unClose'){$('unSheet').hidden=true;return}
  if(t.id==='undAll'){UND_ALL=!UND_ALL;renderConx();return}
  if(t.dataset.undto){if(t.dataset.undto==='lost'&&!t.dataset.armed){t.dataset.armed='1';t.textContent='مطمئنید؟ دوباره بزنید';setTimeout(()=>{if(t.isConnected){delete t.dataset.armed;t.textContent='انصراف قطعی'}},4000);return}
    t.disabled=true;try{const ur=await api('undecidedSet',{id:t.dataset.uid,to:t.dataset.undto});toast(t.dataset.undto==='back'?(ur&&ur.to==='consult'?'طرح به کارتابل مشاور برگشت تا تأیید و امضا شود.':'بیمار به صف نوبت‌دهی جراحی رفت.'):'انصراف بیمار ثبت شد.');pollQueue(true)}catch(err){alertMsg(err.message)}finally{t.disabled=false}return}
  /* signature */
  if(t.id==='sgnClear'){const c=$('sgnPad');c.getContext('2d').clearRect(0,0,c.width,c.height);signatureState.drawn=false;try{resetFullSignature()}catch(e){}return}
  if(referralConsent&&t.id==='sgnClose'){if(!referralConsent.busy)referralConsent.done(false);return}
  if(referralConsent&&(t.id==='sgnOk'||t.id==='sgnSkip')){confirmReferralConsent(t,t.id==='sgnOk');return}
  if(t.id==='sgnClose'){$('sgnSheet').hidden=true;delete planForm._next;if(confirmFlowState.undo){const u=confirmFlowState.undo;planFormDirty=!!u._dirty;delete u._dirty;Object.assign(planForm,u);confirmFlowState.undo=null;currentPlanNumber=1;renderForm()}return}
  if(t.id==='sgnOk'||t.id==='sgnSkip'){if(t.id==='sgnOk'){if(!signatureState.drawn){$('sgnMsg').className='msg err';$('sgnMsg').textContent='بیمار هنوز امضا نکرده.';return}planForm.sign=signData()}if(readGuardianSigner()===false)return;try{saveFingerprintToPlan()}catch(e){console.error(e)}
    $('sgnSheet').hidden=true;confirmFlowState.undo=null;const b=signatureState.btn||$('confirmBtn');b.dataset.signed='1';try{await finalizePlan(b)}finally{delete b.dataset.signed}return}
});
document.addEventListener('input',e=>{const i=e.target;if(i.id==='ap_q'){searchAppointmentPatient();return}if(i.id==='ap_day'){updateAppointmentDayHint();return}if(i.id==='ap_time'||i.id==='ap_dur'||i.id==='ap_doc'){showAppointmentConflicts();return}
  if(i.id==='py_amount'){i.value=fmtInput(i.value);return}if(i.id==='py_due'){updateChequeDueHint();return}
  if(i.id==='lo_due'){const iso=parseJalaliDate(i.value),h=$('lo_dueH');h.className='dhint'+(i.value&&!iso?' bad':'');h.textContent=iso?buildDayHint(iso):'تاریخ را به شکل ۱۴۰۵/۰۸/۱۵ بنویسید.';return}
  if(i.id==='prQ'){renderPros();return}});
document.addEventListener('change',e=>{if(['ap_time','ap_dur','ap_doc'].includes(e.target.id))showAppointmentConflicts()});
