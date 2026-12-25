/* PDFs: surgery report and the patient's implant card */
async function buildDocumentPdf(r,meta,blocks,withMed){
  try{await Promise.race([logoReady,new Promise(z=>setTimeout(z,1500))])}catch(e){}
  try{await Promise.race([Promise.all([document.fonts.load(`400 20px Vazirmatn`),document.fonts.load(`800 20px Vazirmatn`)]),new Promise(z=>setTimeout(z,1500))])}catch(e){}
  const pages=[];let pg,y;const bottom=PDF_PAGE_HEIGHT-PDF_PAGE_MARGIN-36;
  const start=first=>{const cv=document.createElement('canvas');cv.width=PDF_PAGE_WIDTH;cv.height=PDF_PAGE_HEIGHT;const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,PDF_PAGE_WIDTH,PDF_PAGE_HEIGHT);pg={cv,cx};pages.push(pg);y=PDF_PAGE_MARGIN;
    const hb=first?headerBlock(r,meta):miniHeader(r,meta);hb.draw(cx,y);y+=hb.h};
  start(true);if(withMed){const mb=buildMedicalHistoryPdfBlock(r);mb.draw(pg.cx,y);y+=mb.h}
  blocks.forEach(b=>{if(y+b.h>bottom)start(false);b.draw(pg.cx,y);y+=b.h});
  pages.forEach((p,i)=>drawPdfText(p.cx,`صفحه ${formatNumber(i+1)} از ${formatNumber(pages.length)}`,PDF_PAGE_WIDTH/2,PDF_PAGE_HEIGHT-PDF_PAGE_MARGIN+6,{s:16,c:PDF_GREY_COLOR,a:'center'}));
  const urls=pages.map(p=>p.cv.toDataURL('image/jpeg',0.82));const bytes=jpegPDF(urls.map(u=>({jpg:dataUrlBytes(u),w:PDF_PAGE_WIDTH,h:PDF_PAGE_HEIGHT})));
  return new Blob([bytes],{type:'application/pdf'})}
/* a table of the PDFs; a cell may carry a second line («\n»), drawn smaller under the first */
function buildPdfTable(rows,cols0){const rh=44,cols=cols0||[['دندان',0.22],['برند و سیستم',0.34],['قطر × طول',0.2],['کاور / هیلینگ',0.24]],W=PDF_COLUMNS.R-PDF_COLUMNS.L,h=rh*(rows.length+1)+16;
  return {h,draw(cx,top){let x=PDF_COLUMNS.R;drawPdfBox(cx,PDF_COLUMNS.L,top,W,rh,'#e6e6e6',PDF_RULE_COLOR,1.2);
    cols.forEach(([t,f])=>{drawPdfText(cx,t,x-12,top+rh/2,{s:18,w:800});x-=W*f});
    rows.forEach((rw,i)=>{const yy=top+rh*(i+1);drawPdfBox(cx,PDF_COLUMNS.L,yy,W,rh,i%2?PDF_FAINT_COLOR:null,'#bbb',1);let xx=PDF_COLUMNS.R;rw.forEach((v,ci)=>{const w=W*cols[ci][1],L=String(v).split('\n').slice(0,2);
      if(L.length<2){let fs=19;while(measurePdfTextWidth(cx,L[0],{s:fs})>w-20&&fs>12)fs--;drawPdfText(cx,L[0],xx-12,yy+rh/2,{s:fs})}
      else L.forEach((s,k)=>{let fs=k?13:15;while(measurePdfTextWidth(cx,s,{s:fs})>w-20&&fs>9)fs--;while(measurePdfTextWidth(cx,s,{s:fs})>w-20&&s.length>6)s=s.slice(0,-2).trim()+'…';drawPdfText(cx,s,xx-12,yy+rh/2+(k?10:-9),{s:fs,c:k?'#555':undefined})});
      xx-=w})})}}}

const buildImplantRows=im=>Object.keys(im||{}).sort().map(k=>{const m=im[k];return [toothTxt([k]),[m.b,m.sys].filter(Boolean).join(' '),(m.d?'Ø'+m.d:'')+(m.d&&m.l?' × ':'')+(m.l?m.l:''),m.ht?baseCoverLabel(m.ht)+(m.hs?' '+m.hs:''):'—']});
/* the surgery report, with the other treatments of every session */
function surgBlocks(sg){const blocks=[];
  (sg.sessions||[]).forEach((ss,i,L)=>{blocks.push(buildPdfTitleBlock(`جلسه‌ی ${formatNumber(ss.n||0)} جراحی — ${ss.jalali||formatJalaliDate(ss.at||ss.savedAt)||''}`));
    const S0=restorePlanSections(ss.s||{}),ll=PLAN_SECTIONS.filter(x=>isSectionUsed({s:S0,brand:'ko',pay:{}},x)).map(x=>{const who=SURGEON_ONLY_SECTIONS.includes(x.id)?(ss.by||getDefaultSurgeon()):((ss.sa||{})[x.id]||ss.asst||ss.by||'');const w2=(ss.sa2||{})[x.id];return [x.t,describePlanSection(S0,x)||'—',(SURGEON_ONLY_SECTIONS.includes(x.id)?'':surgeryUnitDoctorsText(Object.assign({},ss,{s:S0}),x))||who+(w2?' و '+w2:'')]});
    listSessionCountWorks(recordedSessionCounts(ss,L.slice(0,i))).forEach(w=>ll.push([...w,'—'])); /* uncovery and healing: a row each (owner, 2026-12-25) */
    blocks.push(textBlock('کارهای انجام‌شده',[]));blocks.push(buildPdfTable(ll.length?ll:[['—','—','—']],[['کار',0.3],['شرح',0.4],['پزشک انجام‌دهنده',0.3]]));
    const rows=buildImplantRows(ss.imp);if(rows.length){blocks.push(textBlock('ایمپلنت‌ها',[]));blocks.push(buildPdfTable(rows))}
    const o=[];if(ss.note)o.push('توضیحات: '+ss.note);if(ss.by)o.push('جراح: '+ss.by);if(ss.asst)o.push('دستیار: '+ss.asst);Object.keys(ss.sa||{}).forEach(id=>{if(PLAN_SECTION_BY_ID[id])o.push('پزشک انجام‌دهنده '+PLAN_SECTION_BY_ID[id].t+': '+ss.sa[id])});Object.keys(ss.sa2||{}).forEach(id=>{if(PLAN_SECTION_BY_ID[id])o.push('دستیار دوم '+PLAN_SECTION_BY_ID[id].t+': '+ss.sa2[id])});Object.keys(ss.st||{}).forEach(id=>{if(PLAN_SECTION_BY_ID[id])o.push('تفکیک '+PLAN_SECTION_BY_ID[id].t+': '+surgeryUnitDoctorsText(Object.assign({},ss,{s:S0}),PLAN_SECTION_BY_ID[id]))});if(o.length)blocks.push(textBlock('',o))});
  if(sg.finished)blocks.push(textBlock('',['درمان جراحی به پایان رسید.']));
  /* «سایر درمان‌ها» of every session */
  try{const L=[];((sg||{}).sessions||[]).forEach(ss=>(Array.isArray(ss.oth)?ss.oth:[]).forEach((o,i)=>L.push(`جلسه‌ی ${formatNumber(ss.n||0)}: ${o.t}${o.amt?' — '+otherServiceAmountText(o,(ss.othx||[])[i]):''}`)));if(L.length&&Array.isArray(blocks))blocks.push(textBlock('سایر درمان‌ها',L))}catch(e){}
  return blocks}
async function surgReportPDF(r,sg){const blocks=surgBlocks(sg);
  blocks.push(signBlock());
  return buildDocumentPdf(r,{title:'گزارش جراحی ایمپلنت',dateLine:'تاریخ آخرین جلسه: '+(((sg.sessions||[]).slice(-1)[0]||{}).jalali||'')},blocks,true)}
async function implantCardPDF(r,sg){const rows=[];(sg.sessions||[]).forEach(ss=>buildImplantRows(ss.imp).forEach(rw=>rows.push(rw)));
  const blocks=[textBlock('ایمپلنت‌های کاشته‌شده',rows.length?[]:['ایمپلنتی ثبت نشده است.'])];if(rows.length)blocks.push(buildPdfTable(rows));
  blocks.push(textBlock('',['تاریخ جلسه‌ها: '+(sg.sessions||[]).map(ss=>ss.jalali).filter(Boolean).join('، '),'این کارت را نگه دارید و در هر مراجعه به دندانپزشک همراه داشته باشید.']));
  return buildDocumentPdf(r,{title:'کارت ایمپلنت بیمار',dateLine:'کلینیک: '+(settings.clinic||'')},blocks,false)}
async function surgDownload(kind,r,sg){const b=kind==='card'?await implantCardPDF(r,sg):await surgReportPDF(r,sg);downloadBlob(b,safeName(r.h.name||'بیمار')+(kind==='card'?' - کارت ایمپلنت.pdf':' - گزارش جراحی.pdf'))}
