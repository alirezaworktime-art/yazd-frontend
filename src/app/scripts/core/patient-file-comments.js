/* ---------- m42b (owner, 2026-11-17): patient file — (1) «سیر درمان» shows the treatment-plan step as soon as a plan was written (it was
   missing until the consultant's final approval, e.g. for undecided patients in reception's follow-up); (2) a tab «همه‌ی توضیح‌ها»: every comment
   of the file in one list (who, when, which part), for every role; money comments only for the manager, the consultant and reception. ---------- */

const FIN_patientFileTreatmentCourse=()=>['manager','consultant','staff'].includes(currentRole);
const trimCommentText=v=>String(v==null?'':v).trim();
const getPlanSectionTitle=k=>{try{const x=PLAN_SECTIONS.find(s=>s.id===k);return x?x.t:k}catch(e){return k}};
function patientNoteList(j){const out=[],d=j.data||{},h=d.h||{},add=(at,sec,by,text,fin)=>{text=trimCommentText(text);if(!text)return;out.push({at:at||'',sec,by:trimCommentText(by),text,fin:!!fin})};
  try{(j.notes||[]).forEach(n=>add(n.at,(typeof NOTE_STAGE_LABELS==='object'&&NOTE_STAGE_LABELS[n.stage])||'سایر',n.by,(n.kind==='pen'?'(نوشته‌ی دستی) ':'')+trimCommentText(n.text)||(n.kind==='pen'?'(نوشته‌ی دستی)':''),false))}catch(e){}
  const planAt=j.queuedAt||j.createdAt;
  add(j.createdAt||planAt,'پذیرش',h.asst,d.note);/* td3 #4: «توضیحات برای پزشک» is written by reception */
  try{Object.keys(d.s||{}).forEach(k=>add(planAt,'طرح درمان · '+getPlanSectionTitle(k),h.doc,(d.s[k]||{}).text))}catch(e){}
  if(d.alt&&d.alt.mode==='text')add(planAt,'طرح درمان · طرح دوم',h.doc,d.alt.text);
  if(h.sgd)add(planAt,'طرح درمان · سرجیکال گاید',h.doc,h.sgd.note);
  if(d.arc)add(d.arc.at||j.createdAt,'پرونده‌ی کاغذی',d.arc.by,d.arc.note);
  if(d.pay)add(j.doneAt||j.updatedAt,'مشاوره · شرایط پرداخت','',d.pay.note,true);
  if(j.lost&&j.lost.at)add(j.lost.at,j.lost.o==='other'?'مشاوره · نتیجه: سایر':'مشاوره · بیمار تصمیم نگرفت',j.lost.by,[trimCommentText(j.lost.r),trimCommentText(j.lost.note)].filter(Boolean).join(' — '));
  if(j.lost&&j.lost.closed)add(j.lost.closed,'انصراف قطعی','',j.lost.cr);
  const sg=j.surg||{};
  (sg.sessions||[]).forEach(ss=>{const sec='جراحی · جلسه‌ی '+formatNumber(ss.n||0),who=formatPerformerWithRecorder(ss.asst||ss.by,ss.wrec);add(ss.at,sec,who,ss.note);try{Object.keys(ss.s||{}).forEach(k=>add(ss.at,sec+' · '+getPlanSectionTitle(k),who,(ss.s[k]||{}).text))}catch(e){}});
  add(sg.settledAt||sg.finishedAt,'تسویه‌ی جراحی','',sg.settleNote,true);
  prosLogOf(j).forEach(g=>add(g.at,'پروتز · '+((typeof PROSTHESIS_STAGE_NAMES==='object'&&PROSTHESIS_STAGE_NAMES[g.k])||g.k||''),formatPerformerWithRecorder(g.by,g.wrec),localizeRecordedText(g.note)));
  (j.appts||[]).forEach(a=>{if(a.by==='خودکار'||a.st==='cancel'&&!trimCommentText(a.note))return;add(a.created||(a.day?a.day+'T08:00:00Z':''),'نوبت · '+((typeof APPOINTMENT_KIND_LABELS==='object'&&APPOINTMENT_KIND_LABELS[a.kind])||''),formatPerformerWithRecorder(a.by,a.wrec),a.note)});
  (j.tasks||[]).forEach(t=>{if(/^نوبت داده شد:/.test(trimCommentText(t.note)))return;add(t.doneAt||(t.due?t.due+'T08:00:00Z':''),'پیگیری · '+((typeof TASK_LABELS==='object'&&TASK_LABELS[t.kind]&&TASK_LABELS[t.kind][0])||t.kind||''),formatPerformerWithRecorder(t.by,t.wrec),t.note)});
  (j.labs||[]).forEach(l=>{const dd=l.data||{},no=l.no?' '+toPersianDigits(String(l.no)):'';add(l.created,'لابراتوار · دستور کار'+no,formatPerformerWithRecorder(l.by||dd.by,l.wrec),dd.note);(l.log||[]).forEach(g=>add(g.at,'لابراتوار'+no,formatPerformerWithRecorder(g.by,g.wrec),g.note,/تومان|مبلغ|قیمت|فاکتور|صورت.?حساب|تعرفه/.test(trimCommentText(g.note))))});
  (j.pays||[]).forEach(p=>{if(p.st==='del')return;add(p.at,'مالی · پرداخت',formatPerformerWithRecorder(p.by,p.wrec),p.note,true)});
  (j.refunds||[]).forEach(x=>add(x.at||x.paidAt,'مالی · استرداد',formatPerformerWithRecorder(x.by,x.wrec),x.note,true));
  const fin=FIN_patientFileTreatmentCourse(),L=out.filter(x=>fin||!x.fin);L.sort((a,b)=>String(b.at).localeCompare(String(a.at)));return L}
function buildFileCommentsHtml(j){const L=patientNoteList(j);
  return `<h3 class="pf-h">همه‌ی توضیح‌ها</h3><p class="note">هر توضیحی که در طرح، مشاوره، جراحی، پروتز، نوبت‌ها، پیگیری‌ها و لابراتوار برای این بیمار نوشته شده — تازه‌ترین بالا.${FIN_patientFileTreatmentCourse()?' توضیح‌های مالی فقط برای مدیر، مشاور و پذیرش دیده می‌شود.':''}</p>`+
    (L.length?`<div class="m42bl">${L.map(x=>`<div class="m42bc${x.fin?' fin':''}"><div class="m42bh"><b>${esc(x.sec)}</b><small>${esc(x.at?formatJalaliDateTime(x.at):'')}${x.by?' · '+esc(x.by):''}</small></div><p>${esc(x.text)}</p></div>`).join('')}</div>`:'<div class="empty">برای این بیمار توضیحی نوشته نشده است.</div>')}
