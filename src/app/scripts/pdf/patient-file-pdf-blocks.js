/* ---------- PDF کامل پرونده‌ی بیمار (همه‌ی نقش‌ها) ---------- */
const buildFullPdfIconHtml=(id,name)=>id?`<span class="pdfi" role="button" tabindex="0" data-pdfall="${esc(id)}" data-pdfn="${esc(name||'')}" title="PDF کامل پرونده" aria-label="PDF کامل پرونده">📄</span>`:'';
const PDF_APPOINTMENT_STATUS={set:'تعیین‌شده',done:'انجام شد',noshow:'نیامد',cancel:'لغو'};
const truncateText=(s,n=60)=>{s=String(s==null?'':s).replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s};
const formatPdfDay=d=>d?formatJalaliDay(String(d).slice(0,10)):'—';
/* one table block that keeps its rows; fullFilePDF fills the rest of a page with as many rows as fit and goes on, header again, on the next */
const buildPdfTableBlock=(rows,cols)=>{if(!rows.length)return buildPdfTable([cols.map((c,i)=>i===0?'موردی ثبت نشده':'')],cols);return Object.assign(buildPdfTable(rows,cols),{rows,cols})};
const buildPdfGapBlock=h=>({h,draw(){}});
const buildPdfPageBreak=()=>({h:0,pageBreak:true,draw(){}});
const buildPdfSectionTitle=t=>Object.assign(buildPdfTitleBlock(t),{keep:true});
function listPatientStatusPdfLines(j,r,sg){const h=r.h||{},L=[];
  const q=j.queue||'';let st='';
  if(q&&q!=='done'&&QUEUE_STATUS_LABELS[q])st=QUEUE_STATUS_LABELS[q][1];else if(j.status==='draft')st='پیش‌نویس';else if(j.status==='queued')st='در صف پزشک';else if(j.status==='confirmed'||j.status==='modified')st='طرح تأیید شده';else st=j.status||'—';
  if(sg.finished)st+=' · درمان جراحی تمام شده';if(j.pros&&j.pros.stage)st+=' · پروتز: '+prosStageTxt(j);
  L.push('وضعیت فعلی: '+st);if(h.file)L.push('شماره پرونده: '+toPersianDigits(h.file));{const a=(j.data||{}).arc;if(a){L.push('ورود از پرونده‌ی کاغذی (بایگانی)'+(a.day?' · اولین مراجعه '+formatJalaliDay(a.day):''));if(a.other)L.push('درمان‌های دیگر (پرونده‌ی کاغذی): '+a.other);if(a.note)L.push('توضیح بایگانی: '+a.note);(a.visits||[]).forEach(v=>L.push('مراجعه '+formatJalaliDay(v.day)+': '+[v.svc,v.teeth?'دندان '+v.teeth:'',v.doc,!j.nofin&&v.cost?'هزینه '+formatNumber(v.cost):'',!j.nofin&&v.paid?'پرداخت '+formatNumber(v.paid)+' ('+(VISIT_PAYMENT_METHODS[v.method]||'')+')':'',v.note].filter(Boolean).join(' · ')))}}
  if(j.createdAt)L.push('پذیرش: '+formatJalaliDateTime(j.createdAt)+(h.asst?' · توسط '+h.asst:''));
  if(j.jalali)L.push('تأیید طرح درمان: '+j.jalali+(j.edits?' · '+formatNumber(j.edits)+' بار ویرایش':''));
  if(j.surgAt)L.push('ارجاع به جراحی: '+formatJalaliDateTime(j.surgAt));
  if(sg.finished&&sg.finishedAt)L.push('پایان جراحی: '+formatJalaliDateTime(sg.finishedAt));
  if(j.lost&&j.lost.at)L.push((j.lost.o==='other'?'نتیجه‌ی مشاوره: سایر (':'تصمیم نگرفت (')+formatJalaliDateTime(j.lost.at)+'): '+(j.lost.r||'')+(j.lost.note?' — '+j.lost.note:''));
  if(j.lost&&j.lost.closed)L.push('انصراف قطعی ('+formatJalaliDateTime(j.lost.closed)+')'+(j.lost.cr?': '+j.lost.cr:''));
  if(h.ref)L.push('معرف: '+h.ref);{const n=String(((j.data||{}).note)||h.note||'').trim();if(n)L.push('توضیحات پذیرش: '+n)}/* the note is stored in data.note */
  if((j.files||[]).length)L.push('پیوست‌ها: '+formatNumber(j.files.length)+' فایل ('+j.files.map(f=>truncateText(f.name||f.kind||'',25)).slice(0,6).join('، ')+(j.files.length>6?'، …':'')+')');
  return L}
function buildPlanPdfBlocksWithoutPrices(r){const B=[];let plans=[getPlanView(r,1)];if(r.alt&&r.alt.mode==='full'&&(r.sx||r.s2))plans=plans.concat((r.sx||[r.s2]).map((_,i)=>getPlanView(r,i+2)));
  plans.forEach((p,i)=>{B.push(buildPdfSectionTitle(plans.length>1?'طرح درمان '+formatNumber(i+1):'طرح درمان'));const L=listPlanSectionLines(p.s).map(l=>l.t+': '+l.d);B.push(textBlock('',L.length?L:['—']))});
  if(r.alt&&r.alt.mode==='text'&&(r.alt.text||'').trim())B.push(textBlock('طرح درمان پیشنهادی دوم',r.alt.text.split(/\n/)));return B}
function buildPlanPdfBlocks(r){const B=[];let plans=[getPlanView(r,1)];
  if(r.alt&&r.alt.mode==='full'&&(r.sx||r.s2))plans=plans.concat((r.sx||[r.s2]).map((_,i)=>getPlanView(r,i+2)));
  plans.forEach((p,i)=>{B.push(buildPdfSectionTitle(plans.length>1?'طرح درمان '+formatNumber(i+1):'طرح درمان'));B.push(tableHead());
    const used=PLAN_SECTIONS.filter(x=>isSectionUsed(p,x));(used.length?used:PLAN_SECTIONS).forEach(x=>{const b=sectionRow(p,x);b.table=true;B.push(b)});
    B.push(buildPdfGapBlock(16));B.push(totalsBlock(p,plans.length>1?'طرح '+formatNumber(i+1)+' · جمع کل به تفکیک برند ایمپلنت':null));B.push(buildPaymentTermsPdfBlock(p))});
  if(r.alt&&r.alt.mode==='text'&&(r.alt.text||'').trim())B.push(textBlock('طرح درمان پیشنهادی دوم',r.alt.text.split(/\n/)));
  return B}
/* reception: the surgery part, and the prosthesis part in a table of its own (before the impression only when «علی‌الحساب پارت پروتز» is open in the file; closed: one line, no amount) */
function buildFinancePdfBlocks(j,r,sg){const B=[buildPdfSectionTitle('مالی')];const N=getPaymentSummary(j),A=(j.pays||[]).filter(p=>p.st!=='del'),closed=isProsthesisMoneyHidden(j),apart=showsProsthesisApart(j),P=closed||apart?A.filter(p=>!isProsthesisPay(p)):A,x=(j.bal||{}).split,part=(t,cost,got,rest,wait,bounce)=>[['هزینه‌ی پارت '+t,formatToman(cost)],['دریافت‌شده (با چک‌های در جریان)',formatToman(got)],...(wait?[['چک در انتظار سررسید',formatToman(wait)]]:[]),['مانده‌ی پارت '+t,formatToman(Math.max(0,rest))],...(bounce?[['چک برگشتی',formatToman(bounce)]]:[])],wP=countProsthesisCheques(j,'wait').a,bP=countProsthesisCheques(j,'bounce').a;
  const sum=closed||apart?part('جراحی',x.S,x.sGot,x.sRest,N.wait-wP,N.bounce-bP):[['مبلغ نهایی طرح',formatToman(N.total)],['دریافت‌شده',formatToman(N.got)],['چک در انتظار سررسید',formatToman(N.wait)],['مانده',formatToman(Math.max(0,N.rest))]];
  if(N.bounce&&!(closed||apart))sum.push(['چک برگشتی',formatToman(N.bounce)]);if(N.rest<0)sum.push(['بستانکاری بیمار',formatToman(-N.rest)]);
  try{if(discOn(r)){const pv=getPlanView(r,1),T=calcPlanTotals(pv),S=T.surg[getEffectiveBrand(r)]||0;sum.push(['تخفیف نقدی (پارت جراحی)',formatNumber(discPct(r))+'٪ · '+formatToman(discAmt(r,cashDiscBase(pv,S)))])}}catch(e){}
  B.push(buildPdfTable(sum,[['شرح',0.5],['مبلغ',0.5]]));
  /* the other roles: the same account by its two parts in one table; the prosthesis part is settled from the day of the impression on */
  if(!(closed||apart)&&x&&x.P>0){B.push(buildPdfGapBlock(10));B.push(buildPdfTable([['جراحی',formatToman(x.S),formatToman(x.sGot),(x.sRest<0?'بستانکار ':'')+formatToman(Math.abs(x.sRest))],['پروتز',formatToman(x.P),formatToman(x.pGot),formatToman(Math.max(0,x.pRest))+(x.pRest>0&&!x.due?' (روز قالب‌گیری)':'')]],[['پارت',0.16],['هزینه',0.26],['دریافتی'+(N.wait?' با چک‌ها':''),0.26],['مانده',0.32]]));if(x.over>0)B.push(textBlock('',[prosthesisOverText(x)+'.']))}
  if(apart){B.push(Object.assign(textBlock('پارت پروتز',x.over>0?[prosthesisOverText(x)+'.']:[]),{keep:true}));B.push(buildPdfTable(part('پروتز',x.P,x.pGot,x.pRest,wP,bP),[['شرح',0.5],['مبلغ',0.5]]))}
  else if(closed)B.push(textBlock('پارت پروتز',['حساب پارت پروتز جداست و تا روز قالب‌گیری بدهی نیست.',prosthesisMoneyNote(j)?prosthesisMoneyNote(j)+'.':'',bP?'چک برگشتی پارت پروتز: '+formatToman(bP):''].filter(Boolean)));
  if(sg.planned||sg.actual||sg.diff){const L=[],own=(closed||apart?surgeryShareOfDifference(j):null)||(closed?{diff:sg.diff}:sg);if(own.planned)L.push('هزینه‌ی برآوردی طرح: '+formatToman(own.planned));if(own.actual)L.push('هزینه‌ی واقعی جراحی: '+formatToman(own.actual));
    if(sg.diff)L.push((own.diff?'اختلاف هزینه: '+(own.diff>0?'+':'−')+formatToman(Math.abs(own.diff)):'اختلاف هزینه: فقط بابت پروتز')+(j.settle==='pending'?' · منتظر تسویه':j.settle==='done'?' · تسویه شد'+(sg.settledAt?' ('+formatJalaliDateTime(sg.settledAt)+')':'')+(sg.settleNote?' — '+sg.settleNote:''):''));
    B.push(textBlock('تسویه‌ی جراحی',L))}
  B.push(Object.assign(textBlock('دریافت‌ها و چک‌ها',[]),{keep:true}));
  const list=L=>L.slice().sort((a,b)=>String(a.kind==='chq'?a.due:a.at).localeCompare(String(b.kind==='chq'?b.due:b.at))).map(p=>{const s=(PAYMENT_STATUS_PILLS[p.st]||['',p.st])[1];
    return [p.kind==='chq'?formatPdfDay(p.due):formatJalaliDate(p.at),getPaperPaymentKindLabel(p)+(p.pos&&getCardReaderName(p.pos)?' · '+getCardReaderName(p.pos):''),p.part==='s'?'جراحی':p.part==='p'?'پروتز':'—',formatNumber(p.amount||0),s||'—',(c=>{const wr=[getRecorderName(p.wrec)?'ثبت: '+getRecorderName(p.wrec):'',getRecorderName(p.wupd)&&getRecorderName(p.wupd)!==getRecorderName(p.wrec)?'وضعیت: '+getRecorderName(p.wupd):''].filter(Boolean).join(' · ');return wr?(c||'—')+'\n'+wr:c})(truncateText([p.kind==='chq'&&p.no?'شماره '+toPersianDigits(p.no):'',p.bank||'',p.note||''].filter(Boolean).join(' · '),40))]}),rows=list(P),cols=[['تاریخ / سررسید',0.15],['نوع',0.13],['پارت',0.11],['مبلغ (تومان)',0.17],['وضعیت',0.17],['شماره · بانک · توضیح',0.27]];
  (j.refunds||[]).forEach(x=>rows.push([x.st==='paid'?formatJalaliDate(x.paidAt):formatJalaliDate(x.at),'استرداد به بیمار','—',formatNumber(x.amount||0),x.st==='paid'?'پرداخت شد'+(x.method?' ('+({cash:'نقد',card:'کارت',bank:'بانک'}[x.method]||x.method)+')':''):'در انتظار پرداخت',truncateText(x.note,40)]));
  B.push(buildPdfTableBlock(rows,cols));
  if(apart&&A.some(isProsthesisPay)){B.push(Object.assign(textBlock('دریافت‌ها و چک‌های پارت پروتز',[]),{keep:true}));B.push(buildPdfTableBlock(list(A.filter(isProsthesisPay)),cols))}
  return B}
/* owner 2026-12-08: the full PDF in the owner's order — patient, plan, money, consent, surgery works, prosthesis works,
   then every appointment and follow-up (cancelled ones too) in one date-ordered table at the end. Rows sort by a Tehran-time key. */
const getTehranTimeSortKey=s=>{s=String(s||'');if(/T\d\d:/.test(s)){const d=new Date(s);if(!isNaN(d))return new Date(d.getTime()+3.5*36e5).toISOString().slice(0,16).replace('T',' ')}return s.slice(0,16)};
const PDF_HISTORY_COLUMNS=[['تاریخ',0.17],['مورد',0.27],['پزشک / ثبت',0.17],['وضعیت',0.14],['توضیح',0.25]];
const FAILURE_NOTE_PATTERN=/^(شکست ایمپلنت|ایمپلنت برداشته شد)/;
function buildPdfSubtitleBlock(t){return {h:58,keep:true,draw(cx,top){drawPdfText(cx,t,PDF_COLUMNS.R,top+30,{s:23,w:800});cx.fillStyle='#bbb';cx.fillRect(PDF_COLUMNS.L,top+50,PDF_COLUMNS.R-PDF_COLUMNS.L,1.5)}}}
/* sorted items → blocks: rows next to each other share one table; a surgery session gets its own sub-title, works table and implants */
function buildHistoryPdfBlocks(items){const B=[];let rows=[];const flush=()=>{if(rows.length){B.push(buildPdfTableBlock(rows,PDF_HISTORY_COLUMNS));B.push(buildPdfGapBlock(14));rows=[]}};
  items.sort((a,b)=>a.d.localeCompare(b.d)).forEach(x=>{if(x.ses){flush();const sb=surgBlocks({sessions:[x.ses]});sb[0]=buildPdfSubtitleBlock(`جلسه‌ی ${formatNumber(x.ses.n||0)} جراحی — ${x.ses.jalali||formatJalaliDate(x.ses.at||x.ses.savedAt)||''}${getRecorderName(x.ses.wrec)?' · ثبت: '+getRecorderName(x.ses.wrec):''}${getRecorderName(x.ses.we)&&getRecorderName(x.ses.we)!==getRecorderName(x.ses.wrec)?' · ویرایش: '+getRecorderName(x.ses.we):''}`);
    sb.forEach((b,i)=>{if(i&&b.h<=60&&sb[i+1])b.keep=true;B.push(b)});B.push(buildPdfGapBlock(14))}else rows.push(x.row)});flush();return B}
/* surgery works: every session (repeats and re-implants are sessions of their own), implant failures, end of surgery, discharge, prescription */
function buildSurgeryPdfBlocks(j,sg){const I=[],pr=j.pros||{};
  (sg.sessions||[]).forEach(ss=>I.push({d:getTehranTimeSortKey(ss.at||ss.savedAt),ses:ss}));
  (pr.log||[]).filter(g=>g.k==='fail'||FAILURE_NOTE_PATTERN.test(String(g.note||''))).forEach(g=>I.push({d:getTehranTimeSortKey(g.at),row:[formatJalaliDate(g.at),g.k==='fail'?'شکست ایمپلنت':/^ایمپلنت برداشته/.test(g.note)?'برداشتن ایمپلنت':'شکست ایمپلنت (بقیه ادامه می‌دهند)',formatPerformerRecorderLines(g.by,g.wrec),'—',truncateText(localizeRecordedText(g.note),40)]}));
  if(sg.finished&&sg.finishedAt)I.push({d:getTehranTimeSortKey(sg.finishedAt),row:[formatJalaliDate(sg.finishedAt),'پایان درمان جراحی','—','—','']});
  if(sg.dis)I.push({d:getTehranTimeSortKey(sg.dis.at),row:[formatJalaliDate(sg.dis.at),'ترخیص',formatPerformerRecorderLines(sg.dis.by,sg.dis.wrec),sg.dis.care?'آموزش مراقبت':'—',truncateText(sg.dis.note,40)]});
  if(sg.rxAt)I.push({d:getTehranTimeSortKey(sg.rxAt),row:[formatJalaliDate(sg.rxAt),'تحویل نسخه و دستورات بعد از جراحی','—','—','']});
  if(!I.length)return [];return [buildPdfPageBreak(),buildPdfSectionTitle('کارهای جراحی')].concat(buildHistoryPdfBlocks(I))}
/* prosthesis works — the state, every recorded step (repeats too) with its full notes, lab orders by date, tooth stages, surgeon holds and the next step. Implant failures logged on the
   prosthesis card are in the surgery works. */
function buildProsthesisPdfBlocks(j){const pr=j.pros,labs=j.labs||[];if(!pr&&!labs.length)return [];
  const B=[buildPdfPageBreak(),buildPdfSectionTitle('کارهای پروتز')];
  if(pr){const L=['مرحله‌ی فعلی: '+(prosStageTxt(j)||'—')];if(pr.ready)L.push('زمان تقریبی آنکاوری / قالب‌گیری: '+formatPdfDay(pr.ready));
    if(pr.map&&Object.keys(pr.map).length){const M=pr.map,A=Object.keys(M).filter(k=>M[k]==='a'),P=Object.keys(M).filter(k=>M[k]==='p');L.push('پایه‌ها: '+(toothTxt(A)||'—')+(P.length?' · پونتیک: '+toothTxt(P):'')+(pr.mapBy?' · ثبت '+pr.mapBy:''))}
    B.push(textBlock('',L))}
  try{const p=pr||{},L=[];
  if(p.ts&&Object.keys(p.ts).length)L.push('مرحله‌ی دندان‌ها: '+Object.keys(p.ts).map(k=>{const v=typeof getCurrentToothStage==='function'?getCurrentToothStage(p,k):p.ts[k];return toothTxt([k])+' '+(PROSTHESIS_STAGE_NAMES[v]||v)}).join('، '));
  if(p.hold)L.push('منتظر معاینه‌ی جراح — '+toothTxt(p.hold.teeth||[]));
  (p.holds||[]).forEach(h=>L.push('معاینه‌ی جراح '+formatJalaliDate(h.end)+' ('+(h.decBy||'')+'): '+({ok:'مشکلی ندارد',stop:'توقف تا کاشت دوباره',pon:'پونتیک',wo:'بدون دندان'}[h.dec]||h.dec)+' — '+toothTxt(h.teeth||[])));
  if(p.nxt)L.push('مرحله‌ی بعد: '+(NEXT_VISIT_STEP_NAMES[p.nxt.st]||p.nxt.st)+' — '+formatJalaliDate(p.nxt.day+'T12:00:00Z'));
  if(L.length)B.push(textBlock('ادامه درمان',L))}catch(e){}
  const I=[];prosLogOf(j).filter(g=>g.k!=='fail'&&!FAILURE_NOTE_PATTERN.test(String(g.note||''))).forEach(g=>I.push({d:getTehranTimeSortKey(g.at),row:[formatJalaliDateTime(g.at),(PROSTHESIS_STAGE_NAMES[g.k]||g.k)+(g.rep?' (تکرار)':''),formatPerformerRecorderLines(g.by,g.wrec),'ثبت شد',truncateText(localizeRecordedText(g.note),40)]}));
  labs.forEach(l=>{const d=l.data||{};I.push({d:getTehranTimeSortKey(l.created),row:[formatJalaliDate(l.created),'سفارش لابراتوار: '+(d.for&&LAB_ORDER_PURPOSES[d.for]?LAB_ORDER_PURPOSES[d.for]:[d.type,d.mat].filter(Boolean).join(' ')||'—'),formatPerformerRecorderLines('',l.wrec),LAB_STATUS_LABELS[l.st]||l.st||'—',truncateText([l.due?'سررسید '+formatPdfDay(l.due):'',d.sys,d.shade&&'رنگ '+d.shade,d.note].filter(Boolean).join(' · '),40)]})});
  if(I.length){B.push(Object.assign(textBlock('مراحل و سفارش‌های لابراتوار',[]),{keep:true}));buildHistoryPdfBlocks(I).forEach(b=>B.push(b))}
  try{const lg=prosLogOf(j).filter(g=>localizeRecordedText(g.note).replace(/\s+/g,' ').trim().length>40);
  if(lg.length)B.push(textBlock('توضیح کامل مراحل',lg.map(g=>formatJalaliDateTime(g.at)+' · '+(PROSTHESIS_STAGE_NAMES[g.k]||g.k)+': '+localizeRecordedText(g.note).replace(/\s+/g,' ').trim())))}catch(e){}
  return B}
/* every appointment (done, no-show, cancelled, future) and every follow-up not made into an appointment, in date order */
function buildAppointmentPdfBlocks(j,td){const LK=new Set((j.appts||[]).map(a=>a.task).filter(Boolean));
  const AP=(j.appts||[]).map(a=>{const fut=a.st==='set'&&a.day>=td;return {d:a.day+' '+(a.time||'08:00'),row:[formatJalaliDay(a.day)+(a.time?' '+toPersianDigits(a.time):''),'نوبت '+(APPOINTMENT_KIND_LABELS[a.kind]||a.kind),formatPerformerRecorderLines(a.doc,a.wrec),a.st==='cancel'?'لغو شد':fut?(a.sms?'آینده · یادآوری رفت':'آینده'):(PDF_APPOINTMENT_STATUS[a.st]||a.st||'—'),truncateText(a.note,40)]}});
  const TK=(j.tasks||[]).filter(t=>!LK.has(t.id)).map(t=>({d:t.done?getTehranTimeSortKey(t.doneAt)||t.due+' 08:00':t.due+' 08:00',row:[t.done?formatJalaliDate(t.doneAt)||formatPdfDay(t.due):formatPdfDay(t.due),t.kind==='book'&&t.info==='cont'?'ادامه‌ی جراحی؛ نوبت جلسه‌ی بعد':t.kind==='book'&&t.info==='reimp'?'کاشت دوباره‌ی ایمپلنت':(TASK_LABELS[t.kind]||[t.kind])[0],formatPerformerRecorderLines('',t.done&&t.wupd?t.wupd:t.wrec),t.done?'انجام شد':countDaysBetween(t.due,td)<0?'عقب‌افتاده':'آینده',truncateText(t.note,40)]}));
  const rows=AP.concat(TK).sort((a,b)=>a.d.localeCompare(b.d)).map(x=>x.row);
  return [buildPdfSectionTitle('نوبت‌ها و پیگیری‌ها'),buildPdfTableBlock(rows,PDF_HISTORY_COLUMNS)]}
/* the consent with the patient's signature and fingerprint (not sent to the surgery login, like everywhere else) */
async function buildConsentPdfBlocks(j,r){if(!j.jalali)return [];const SIG=j.sign?await loadImg(j.sign):null,FPI=j.fprint?await loadImg(await normalizeFingerprintImage(j.fprint)):null,FP1=FPI?{img:FPI,f:j.fprintF||''}:null;
  const B=[{h:0,pageBreak:true,hard:true,draw(){}},buildPdfSectionTitle('رضایت‌نامه'),textBlock('',consentText(r).split(/\n/)),buildPdfGapBlock(20),consentSign(r,SIG,{jalali:j.jalali},FP1)];
  if(!SIG)B.push(textBlock('',[currentRole==='surgery'?'امضا و اثر انگشت بیمار برای این ورود نمایش داده نمی‌شود.':'امضای بیمار در سایت ثبت نشده است.'],{c:'#555'}));return B}
