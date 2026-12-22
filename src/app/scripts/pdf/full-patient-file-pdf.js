/* ---------- patch-pdf: PDF کامل پرونده‌ی بیمار (همه‌ی نقش‌ها) ---------- */
const pdfIco=(id,name)=>id?`<span class="pdfi" role="button" tabindex="0" data-pdfall="${esc(id)}" data-pdfn="${esc(name||'')}" title="PDF کامل پرونده" aria-label="PDF کامل پرونده">📄</span>`:'';
const FF_AST={set:'تعیین‌شده',done:'انجام شد',noshow:'نیامد',cancel:'لغو'};
const ffCut=(s,n=60)=>{s=String(s==null?'':s).replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s};
const ffDay=d=>d?jDay(String(d).slice(0,10)):'—';
/* pdf2: one table block that keeps its rows; fullFilePDF fills the rest of a page with as many rows as fit and goes on, header again, on the next */
const ffTbl=(rows,cols)=>{if(!rows.length)return impTable([cols.map((c,i)=>i===0?'موردی ثبت نشده':'')],cols);return Object.assign(impTable(rows,cols),{rows,cols})};
const ffGap=h=>({h,draw(){}});
const ffBreak=()=>({h:0,pageBreak:true,draw(){}});
const ffTitle=t=>Object.assign(bigTitle(t),{keep:true});
function ffStatusLines(j,r,sg){const h=r.h||{},L=[];
  const q=j.queue||'';let st='';
  if(q&&q!=='done'&&QLBL[q])st=QLBL[q][1];else if(j.status==='draft')st='پیش‌نویس';else if(j.status==='queued')st='در صف پزشک';else if(j.status==='confirmed'||j.status==='modified')st='طرح تأیید شده';else st=j.status||'—';
  if(sg.finished)st+=' · درمان جراحی تمام شده';if(j.pros&&j.pros.stage)st+=' · پروتز: '+(PSTN[j.pros.stage]||j.pros.stage);
  L.push('وضعیت فعلی: '+st);if(h.file)L.push('شماره پرونده: '+faD(h.file));{const a=(j.data||{}).arc;if(a){L.push('ورود از پرونده‌ی کاغذی (بایگانی)'+(a.day?' · اولین مراجعه '+jDay(a.day):''));if(a.other)L.push('درمان‌های دیگر (پرونده‌ی کاغذی): '+a.other);if(a.note)L.push('توضیح بایگانی: '+a.note);(a.visits||[]).forEach(v=>L.push('مراجعه '+jDay(v.day)+': '+[v.svc,v.teeth?'دندان '+v.teeth:'',v.doc,!j.nofin&&v.cost?'هزینه '+fa(v.cost):'',!j.nofin&&v.paid?'پرداخت '+fa(v.paid)+' ('+(FX2M[v.method]||'')+')':'',v.note].filter(Boolean).join(' · ')))}}
  if(j.createdAt)L.push('پذیرش: '+jt(j.createdAt)+(h.asst?' · توسط '+h.asst:''));
  if(j.jalali)L.push('تأیید طرح درمان: '+j.jalali+(j.edits?' · '+fa(j.edits)+' بار ویرایش':''));
  if(j.surgAt)L.push('ارجاع به جراحی: '+jt(j.surgAt));
  if(sg.finished&&sg.finishedAt)L.push('پایان جراحی: '+jt(sg.finishedAt));
  if(j.lost&&j.lost.at)L.push((j.lost.o==='other'?'نتیجه‌ی مشاوره: سایر (':'تصمیم نگرفت (')+jt(j.lost.at)+'): '+(j.lost.r||'')+(j.lost.note?' — '+j.lost.note:''));
  if(j.lost&&j.lost.closed)L.push('انصراف قطعی ('+jt(j.lost.closed)+')'+(j.lost.cr?': '+j.lost.cr:''));
  if(h.ref)L.push('معرف: '+h.ref);{const n=String(((j.data||{}).note)||h.note||'').trim();if(n)L.push('توضیحات پذیرش: '+n)}/* td3 #4: the note is stored in data.note */
  if((j.files||[]).length)L.push('پیوست‌ها: '+fa(j.files.length)+' فایل ('+j.files.map(f=>ffCut(f.name||f.kind||'',25)).slice(0,6).join('، ')+(j.files.length>6?'، …':'')+')');
  return L}
function ffPlanBlocksNP(r){const B=[];let plans=[PV(r,1)];if(r.alt&&r.alt.mode==='full'&&(r.sx||r.s2))plans=plans.concat((r.sx||[r.s2]).map((_,i)=>PV(r,i+2)));
  plans.forEach((p,i)=>{B.push(ffTitle(plans.length>1?'طرح درمان '+fa(i+1):'طرح درمان'));const L=secLines(p.s).map(l=>l.t+': '+l.d);B.push(textBlock('',L.length?L:['—']))});
  if(r.alt&&r.alt.mode==='text'&&(r.alt.text||'').trim())B.push(textBlock('طرح درمان پیشنهادی دوم',r.alt.text.split(/\n/)));return B}
function ffPlanBlocks(r){const B=[];let plans=[PV(r,1)];
  if(r.alt&&r.alt.mode==='full'&&(r.sx||r.s2))plans=plans.concat((r.sx||[r.s2]).map((_,i)=>PV(r,i+2)));
  plans.forEach((p,i)=>{B.push(ffTitle(plans.length>1?'طرح درمان '+fa(i+1):'طرح درمان'));B.push(tableHead());
    const used=SECTIONS.filter(x=>rowUsed(p,x));(used.length?used:SECTIONS).forEach(x=>{const b=sectionRow(p,x);b.table=true;B.push(b)});
    B.push(ffGap(16));B.push(totalsBlock(p,plans.length>1?'طرح '+fa(i+1)+' · جمع کل به تفکیک برند ایمپلنت':null));B.push(payBlock(p))});
  if(r.alt&&r.alt.mode==='text'&&(r.alt.text||'').trim())B.push(textBlock('طرح درمان پیشنهادی دوم',r.alt.text.split(/\n/)));
  return B}
function ffFinBlocks(j,r,sg){const B=[ffTitle('مالی')];const N=payNums(j),P=(j.pays||[]).filter(p=>p.st!=='del');
  const sum=[['مبلغ نهایی طرح',money(N.total)],['دریافت‌شده',money(N.got)],['چک در انتظار سررسید',money(N.wait)],['مانده',money(Math.max(0,N.rest))]];
  if(N.bounce)sum.push(['چک برگشتی',money(N.bounce)]);if(N.rest<0)sum.push(['بستانکاری بیمار',money(-N.rest)]);
  try{if(discOn(r)){const pv=PV(r,1),T=totals(pv),S=T.surg[effBrand(r)]||0;sum.push(['تخفیف نقدی (پارت جراحی)',fa(discPct(r))+'٪ · '+money(discAmt(r,cashDiscBase(pv,S)))])}}catch(e){}
  B.push(impTable(sum,[['شرح',0.5],['مبلغ',0.5]]));
  if(sg.planned||sg.actual||sg.diff){const L=[];if(sg.planned)L.push('هزینه‌ی برآوردی طرح: '+money(sg.planned));if(sg.actual)L.push('هزینه‌ی واقعی جراحی: '+money(sg.actual));
    if(sg.diff)L.push('اختلاف هزینه: '+(sg.diff>0?'+':'−')+money(Math.abs(sg.diff))+(j.settle==='pending'?' · منتظر تسویه':j.settle==='done'?' · تسویه شد'+(sg.settledAt?' ('+jt(sg.settledAt)+')':'')+(sg.settleNote?' — '+sg.settleNote:''):''));
    B.push(textBlock('تسویه‌ی جراحی',L))}
  B.push(Object.assign(textBlock('دریافت‌ها و چک‌ها',[]),{keep:true}));
  const rows=P.slice().sort((a,b)=>String(a.kind==='chq'?a.due:a.at).localeCompare(String(b.kind==='chq'?b.due:b.at))).map(p=>{const s=(PAY_ST[p.st]||['',p.st])[1];
    return [p.kind==='chq'?ffDay(p.due):jd(p.at),a6PayK(p)+(p.pos&&posName(p.pos)?' · '+posName(p.pos):''),p.part==='s'?'جراحی':p.part==='p'?'پروتز':'—',fa(p.amount||0),s||'—',(c=>{const wr=[wrN(p.wrec)?'ثبت: '+wrN(p.wrec):'',wrN(p.wupd)&&wrN(p.wupd)!==wrN(p.wrec)?'وضعیت: '+wrN(p.wupd):''].filter(Boolean).join(' · ');return wr?(c||'—')+'\n'+wr:c})(ffCut([p.kind==='chq'&&p.no?'شماره '+faD(p.no):'',p.bank||'',p.note||''].filter(Boolean).join(' · '),40))]});
  (j.refunds||[]).forEach(x=>rows.push([x.st==='paid'?jd(x.paidAt):jd(x.at),'استرداد به بیمار','—',fa(x.amount||0),x.st==='paid'?'پرداخت شد'+(x.method?' ('+({cash:'نقد',card:'کارت',bank:'بانک'}[x.method]||x.method)+')':''):'در انتظار پرداخت',ffCut(x.note,40)]));
  B.push(ffTbl(rows,[['تاریخ / سررسید',0.15],['نوع',0.13],['پارت',0.11],['مبلغ (تومان)',0.17],['وضعیت',0.17],['شماره · بانک · توضیح',0.27]]));
  return B}
/* pdf2 (owner 2026-12-08): the full PDF in the owner's order — patient, plan, money, consent, surgery works, prosthesis works,
   then every appointment and follow-up (cancelled ones too) in one date-ordered table at the end. Rows sort by a Tehran-time key. */
const ffKey=s=>{s=String(s||'');if(/T\d\d:/.test(s)){const d=new Date(s);if(!isNaN(d))return new Date(d.getTime()+3.5*36e5).toISOString().slice(0,16).replace('T',' ')}return s.slice(0,16)};
const FF_COLS=[['تاریخ',0.17],['مورد',0.27],['پزشک / ثبت',0.17],['وضعیت',0.14],['توضیح',0.25]];
const FF_FAILN=/^(شکست ایمپلنت|ایمپلنت برداشته شد)/;
function ffSub(t){return {h:58,keep:true,draw(cx,top){T(cx,t,C.R,top+30,{s:23,w:800});cx.fillStyle='#bbb';cx.fillRect(C.L,top+50,C.R-C.L,1.5)}}}
/* sorted items → blocks: rows next to each other share one table; a surgery session gets its own sub-title, works table and implants */
function ffFlow(items){const B=[];let rows=[];const flush=()=>{if(rows.length){B.push(ffTbl(rows,FF_COLS));B.push(ffGap(14));rows=[]}};
  items.sort((a,b)=>a.d.localeCompare(b.d)).forEach(x=>{if(x.ses){flush();const sb=surgBlocks({sessions:[x.ses]});sb[0]=ffSub(`جلسه‌ی ${fa(x.ses.n||0)} جراحی — ${x.ses.jalali||jd(x.ses.at||x.ses.savedAt)||''}${wrN(x.ses.wrec)?' · ثبت: '+wrN(x.ses.wrec):''}${wrN(x.ses.we)&&wrN(x.ses.we)!==wrN(x.ses.wrec)?' · ویرایش: '+wrN(x.ses.we):''}`);
    sb.forEach((b,i)=>{if(i&&b.h<=60&&sb[i+1])b.keep=true;B.push(b)});B.push(ffGap(14))}else rows.push(x.row)});flush();return B} /* a short label («کارهای انجام‌شده», «ایمپلنت‌ها») stays with its table */
/* surgery works: every session (repeats and re-implants are sessions of their own), implant failures, end of surgery, discharge, prescription */
function ffSurgBlocks(j,sg){const I=[],pr=j.pros||{};
  (sg.sessions||[]).forEach(ss=>I.push({d:ffKey(ss.at||ss.savedAt),ses:ss}));
  (pr.log||[]).filter(g=>g.k==='fail'||FF_FAILN.test(String(g.note||''))).forEach(g=>I.push({d:ffKey(g.at),row:[jd(g.at),g.k==='fail'?'شکست ایمپلنت':/^ایمپلنت برداشته/.test(g.note)?'برداشتن ایمپلنت':'شکست ایمپلنت (بقیه ادامه می‌دهند)',wrBy2(g.by,g.wrec),'—',ffCut(g.note,40)]}));
  if(sg.finished&&sg.finishedAt)I.push({d:ffKey(sg.finishedAt),row:[jd(sg.finishedAt),'پایان درمان جراحی','—','—','']});
  if(sg.dis)I.push({d:ffKey(sg.dis.at),row:[jd(sg.dis.at),'ترخیص',wrBy2(sg.dis.by,sg.dis.wrec),sg.dis.care?'آموزش مراقبت':'—',ffCut(sg.dis.note,40)]});
  if(sg.rxAt)I.push({d:ffKey(sg.rxAt),row:[jd(sg.rxAt),'تحویل نسخه و دستورات بعد از جراحی','—','—','']});
  if(!I.length)return [];return [ffBreak(),ffTitle('کارهای جراحی')].concat(ffFlow(I))}
/* ffProsBlocks: prosthesis works — the state, every recorded step (repeats too) and lab order by date; m58a (full long notes of the steps) +
   m61a (ادامه درمان: tooth stages, surgeon holds, next step). Implant failures logged on the prosthesis card are in the surgery works. */
function ffProsBlocks(j){const pr=j.pros,labs=j.labs||[];if(!pr&&!labs.length)return [];
  const B=[ffBreak(),ffTitle('کارهای پروتز')];
  if(pr){const L=['مرحله‌ی فعلی: '+(PSTN[pr.stage]||pr.stage||'—')];if(pr.ready)L.push('زمان تقریبی آنکاوری / قالب‌گیری: '+ffDay(pr.ready));
    if(pr.map&&Object.keys(pr.map).length){const M=pr.map,A=Object.keys(M).filter(k=>M[k]==='a'),P=Object.keys(M).filter(k=>M[k]==='p');L.push('پایه‌ها: '+(toothTxt(A)||'—')+(P.length?' · پونتیک: '+toothTxt(P):'')+(pr.mapBy?' · ثبت '+pr.mapBy:''))}
    B.push(textBlock('',L))}
  /* m61a */
  try{const p=pr||{},L=[];
  if(p.ts&&Object.keys(p.ts).length)L.push('مرحله‌ی دندان‌ها: '+Object.keys(p.ts).map(k=>{const v=typeof m61TsOf==='function'?m61TsOf(p,k):p.ts[k];return toothTxt([k])+' '+(PSTN[v]||v)}).join('، '));
  if(p.hold)L.push('منتظر معاینه‌ی جراح — '+toothTxt(p.hold.teeth||[]));
  (p.holds||[]).forEach(h=>L.push('معاینه‌ی جراح '+jd(h.end)+' ('+(h.decBy||'')+'): '+({ok:'مشکلی ندارد',stop:'توقف تا کاشت دوباره',pon:'پونتیک',wo:'بدون دندان'}[h.dec]||h.dec)+' — '+toothTxt(h.teeth||[])));
  if(p.nxt)L.push('مرحله‌ی بعد: '+(M61N[p.nxt.st]||p.nxt.st)+' — '+jd(p.nxt.day+'T12:00:00Z'));
  if(L.length)B.push(textBlock('ادامه درمان',L))}catch(e){}
  const I=[];((pr||{}).log||[]).filter(g=>g.k!=='fail'&&!FF_FAILN.test(String(g.note||''))).forEach(g=>I.push({d:ffKey(g.at),row:[jt(g.at),(PSTN[g.k]||g.k)+(g.rep?' (تکرار)':''),wrBy2(g.by,g.wrec),'ثبت شد',ffCut(g.note,40)]}));
  labs.forEach(l=>{const d=l.data||{};I.push({d:ffKey(l.created),row:[jd(l.created),'سفارش لابراتوار: '+(d.for&&LFOR[d.for]?LFOR[d.for]:[d.type,d.mat].filter(Boolean).join(' ')||'—'),wrBy2('',l.wrec),LST[l.st]||l.st||'—',ffCut([l.due?'سررسید '+ffDay(l.due):'',d.sys,d.shade&&'رنگ '+d.shade,d.note].filter(Boolean).join(' · '),40)]})});
  if(I.length){B.push(Object.assign(textBlock('مراحل و سفارش‌های لابراتوار',[]),{keep:true}));ffFlow(I).forEach(b=>B.push(b))}
  /* m58a */
  try{const lg=((j.pros||{}).log||[]).filter(g=>String(g.note||'').replace(/\s+/g,' ').trim().length>40);
  if(lg.length)B.push(textBlock('توضیح کامل مراحل',lg.map(g=>jt(g.at)+' · '+(PSTN[g.k]||g.k)+': '+String(g.note).replace(/\s+/g,' ').trim())))}catch(e){}
  return B}
/* every appointment (done, no-show, cancelled, future) and every follow-up not made into an appointment, in date order */
function ffTimeBlocks(j,td){const LK=new Set((j.appts||[]).map(a=>a.task).filter(Boolean));
  const AP=(j.appts||[]).map(a=>{const fut=a.st==='set'&&a.day>=td;return {d:a.day+' '+(a.time||'08:00'),row:[jDay(a.day)+(a.time?' '+faD(a.time):''),'نوبت '+(AKL[a.kind]||a.kind),wrBy2(a.doc,a.wrec),a.st==='cancel'?'لغو شد':fut?(a.sms?'آینده · یادآوری رفت':'آینده'):(FF_AST[a.st]||a.st||'—'),ffCut(a.note,40)]}});
  const TK=(j.tasks||[]).filter(t=>!LK.has(t.id)).map(t=>({d:t.done?ffKey(t.doneAt)||t.due+' 08:00':t.due+' 08:00',row:[t.done?jd(t.doneAt)||ffDay(t.due):ffDay(t.due),t.kind==='book'&&t.info==='cont'?'ادامه‌ی جراحی؛ نوبت جلسه‌ی بعد':t.kind==='book'&&t.info==='reimp'?'کاشت دوباره‌ی ایمپلنت':(TLBL[t.kind]||[t.kind])[0],wrBy2('',t.done&&t.wupd?t.wupd:t.wrec),t.done?'انجام شد':dDiff(t.due,td)<0?'عقب‌افتاده':'آینده',ffCut(t.note,40)]}));
  const rows=AP.concat(TK).sort((a,b)=>a.d.localeCompare(b.d)).map(x=>x.row);
  return [ffTitle('نوبت‌ها و پیگیری‌ها'),ffTbl(rows,FF_COLS)]}
/* the consent with the patient's signature and fingerprint (not sent to the surgery login, like everywhere else) */
async function ffConsentBlocks(j,r){if(!j.jalali)return [];const SIG=j.sign?await loadImg(j.sign):null,FPI=j.fprint?await loadImg(await fpNorm(j.fprint)):null,FP1=FPI?{img:FPI,f:j.fprintF||''}:null;
  const B=[{h:0,pageBreak:true,hard:true,draw(){}},ffTitle('رضایت‌نامه'),textBlock('',consentText(r).split(/\n/)),ffGap(20),consentSign(r,SIG,{jalali:j.jalali},FP1)];
  if(!SIG)B.push(textBlock('',[ROLE==='surgery'?'امضا و اثر انگشت بیمار برای این ورود نمایش داده نمی‌شود.':'امضای بیمار در سایت ثبت نشده است.'],{c:'#555'}));return B}
/* fullFilePDF: base + arc6 (card readers loaded first; a paper file (arc.v6) gets its own PDF, a6Pdf) + pdf2 (the owner's order) */
async function fullFilePDF(j){try{await ensurePos()}catch(e){}const a=((j&&j.data)||{}).arc;if(a&&a.v6)return a6Pdf(j);
  try{await Promise.race([logoReady,new Promise(z=>setTimeout(z,1500))])}catch(e){}
  try{await Promise.race([Promise.all([document.fonts.load(`400 20px Vazirmatn`),document.fonts.load(`700 20px Vazirmatn`),document.fonts.load(`800 20px Vazirmatn`)]),new Promise(z=>setTimeout(z,1500))])}catch(e){}
  const r=fromDoc(j.id,j.data||{});if(j.surg)r.surg=j.surg;const sg=j.surg||{},td=tDay(),now=jalali(new Date());
  const meta={title:'پرونده‌ی کامل بیمار',dateLine:'تاریخ گزارش: '+now.slash+(j.jalali?' · تأیید طرح: '+j.jalali:'')};
  const blocks=[];
  blocks.push(textBlock('وضعیت پرونده',ffStatusLines(j,r,sg)));
  if(j.status!=='draft'&&j.status!=='queued'||(r.s&&SECTIONS.some(x=>rowUsed(PV(r,1),x)))){blocks.push(ffBreak());(j.nofin?ffPlanBlocksNP(r):ffPlanBlocks(r)).forEach(b=>blocks.push(b))}
  if(!j.nofin){blocks.push(ffBreak());ffFinBlocks(j,r,sg).forEach(b=>blocks.push(b))}
  (await ffConsentBlocks(j,r)).forEach(b=>blocks.push(b));
  ffSurgBlocks(j,sg).forEach(b=>blocks.push(b));
  ffProsBlocks(j).forEach(b=>blocks.push(b));
  blocks.push(ffBreak());ffTimeBlocks(j,td).forEach(b=>blocks.push(b));
  {const nb=await ntPdfBlocks(j);if(nb.length){blocks.push(ffBreak());nb.forEach(b=>blocks.push(b))}}
  {const cb=await photoComparePdfImages(j);if(cb.length){blocks.push(ffGap(20));cb.forEach(b=>blocks.push(b))}}
  const flat=[];blocks.forEach(b=>{if(b.parts)b.parts.forEach(x=>flat.push(x));else flat.push(b)});
  const pages=[];let pg,y;const bottom=PH-M-36;
  const start=first=>{const cv=document.createElement('canvas');cv.width=PW;cv.height=PH;const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,PW,PH);pg={cv,cx};pages.push(pg);y=M;
    const hb=first?headerBlock(r,meta):miniHeader(r,meta);hb.draw(cx,y);y+=hb.h};
  start(true);{const mb=medBlock(r);mb.draw(pg.cx,y);y+=mb.h+10}
  /* pdf2 layout: a title and the labels after it stay with the start of what follows (no title alone at the foot of a page); a long table fills
     the page and goes on on the next; a hard break (the consent) always starts a page */
  let fresh=true;const top0=()=>{start(false);fresh=true};
  const place=b=>{if(y+b.h>bottom&&!fresh){if(b.rows){const cap=Math.floor((bottom-y-16)/44)-1;if(cap>=3&&cap<b.rows.length){const t1=impTable(b.rows.slice(0,cap),b.cols);t1.draw(pg.cx,y);y+=t1.h;top0();const rest=b.rows.slice(cap);place(Object.assign(impTable(rest,b.cols),{rows:rest,cols:b.cols}));return}}
      if(b.cut){const p=b.cut(bottom-y);if(p){p[0].draw(pg.cx,y);top0();place(p[1]);return}}
      top0();if(b.table){const t2=tableHead();t2.draw(pg.cx,y);y+=t2.h}}
    if(b.cut&&y+b.h>bottom){const p=b.cut(bottom-y);if(p){p[0].draw(pg.cx,y);fresh=false;top0();place(p[1]);return}}
    if(b.rows&&y+b.h>bottom){const cap=Math.max(3,Math.floor((bottom-y-16)/44)-1);if(cap<b.rows.length){const t1=impTable(b.rows.slice(0,cap),b.cols);t1.draw(pg.cx,y);y+=t1.h;top0();const rest=b.rows.slice(cap);place(Object.assign(impTable(rest,b.cols),{rows:rest,cols:b.cols}));return}}
    b.draw(pg.cx,y);y+=b.h;if(b.h)fresh=false};
  flat.forEach((b,i)=>{if(b.pageBreak){if(!fresh&&(b.hard||y>bottom-500))top0();return}
    if(b.keep&&!fresh){let k=i,hh=0;while(k<flat.length&&flat[k].keep&&!flat[k].pageBreak){hh+=flat[k].h;k++}const nx=flat[k];if(nx&&!nx.pageBreak)hh+=Math.min(nx.h,nx.rows?44*4+16:600);if(y+hh>bottom)top0()}
    place(b)});
  pages.forEach((p,i)=>T(p.cx,`صفحه ${fa(i+1)} از ${fa(pages.length)} · ${r.h.name||''}`,PW/2,PH-M+6,{s:16,c:GREY,a:'center'}));
  const urls=pages.map(p=>p.cv.toDataURL('image/jpeg',0.82));
  const bytes=jpegPDF(urls.map(u=>({jpg:dataUrlBytes(u),w:PW,h:PH})));
  return new Blob([bytes],{type:'application/pdf'})}
async function pdfAllGo(t){if(t.classList.contains('busy'))return;t.classList.add('busy');const isBtn=t.tagName==='BUTTON',old=t.textContent;if(isBtn)t.textContent='در حال ساخت…';
  try{const j=await api('pdfFull',{id:t.dataset.pdfall},{timeout:15000});if(!j||!j.ok)throw new Error((j&&j.error)||'خطا');
    const b=await fullFilePDF(j);const nm=((j.data||{}).h||{}).name||t.dataset.pdfn||'بیمار';downloadBlob(b,safeName(nm)+' - پرونده کامل - '+jalali(new Date()).dash+'.pdf');try{toast('PDF پرونده ساخته شد')}catch(e){}}
  catch(err){alertMsg('PDF پرونده ساخته نشد: '+(err&&err.message||err))}
  finally{t.classList.remove('busy');if(isBtn)t.textContent=old}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-pdfall]');if(!t)return;e.preventDefault();e.stopPropagation();pdfAllGo(t)},true);
document.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const t=e.target.closest&&e.target.closest('.pdfi[data-pdfall]');if(!t)return;e.preventDefault();e.stopPropagation();pdfAllGo(t)},true);

