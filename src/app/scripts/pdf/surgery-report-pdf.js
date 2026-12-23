/* PDFs: surgery report and the patient's implant card */
async function docPDF(r,meta,blocks,withMed){
  try{await Promise.race([logoReady,new Promise(z=>setTimeout(z,1500))])}catch(e){}
  try{await Promise.race([Promise.all([document.fonts.load(`400 20px Vazirmatn`),document.fonts.load(`800 20px Vazirmatn`)]),new Promise(z=>setTimeout(z,1500))])}catch(e){}
  const pages=[];let pg,y;const bottom=PH-M-36;
  const start=first=>{const cv=document.createElement('canvas');cv.width=PW;cv.height=PH;const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,PW,PH);pg={cv,cx};pages.push(pg);y=M;
    const hb=first?headerBlock(r,meta):miniHeader(r,meta);hb.draw(cx,y);y+=hb.h};
  start(true);if(withMed){const mb=medBlock(r);mb.draw(pg.cx,y);y+=mb.h}
  blocks.forEach(b=>{if(y+b.h>bottom)start(false);b.draw(pg.cx,y);y+=b.h});
  pages.forEach((p,i)=>T(p.cx,`صفحه ${fa(i+1)} از ${fa(pages.length)}`,PW/2,PH-M+6,{s:16,c:GREY,a:'center'}));
  const urls=pages.map(p=>p.cv.toDataURL('image/jpeg',0.82));const bytes=jpegPDF(urls.map(u=>({jpg:dataUrlBytes(u),w:PW,h:PH})));
  return new Blob([bytes],{type:'application/pdf'})}
/* a table of the PDFs; a cell may carry a second line («\n»), drawn smaller under the first */
function impTable(rows,cols0){const rh=44,cols=cols0||[['دندان',0.22],['برند و سیستم',0.34],['قطر × طول',0.2],['کاور / هیلینگ',0.24]],W=C.R-C.L,h=rh*(rows.length+1)+16;
  return {h,draw(cx,top){let x=C.R;box(cx,C.L,top,W,rh,'#e6e6e6',RULE,1.2);
    cols.forEach(([t,f])=>{T(cx,t,x-12,top+rh/2,{s:18,w:800});x-=W*f});
    rows.forEach((rw,i)=>{const yy=top+rh*(i+1);box(cx,C.L,yy,W,rh,i%2?FAINT:null,'#bbb',1);let xx=C.R;rw.forEach((v,ci)=>{const w=W*cols[ci][1],L=String(v).split('\n').slice(0,2);
      if(L.length<2){let fs=19;while(measurePdfTextWidth(cx,L[0],{s:fs})>w-20&&fs>12)fs--;T(cx,L[0],xx-12,yy+rh/2,{s:fs})}
      else L.forEach((s,k)=>{let fs=k?13:15;while(measurePdfTextWidth(cx,s,{s:fs})>w-20&&fs>9)fs--;while(measurePdfTextWidth(cx,s,{s:fs})>w-20&&s.length>6)s=s.slice(0,-2).trim()+'…';T(cx,s,xx-12,yy+rh/2+(k?10:-9),{s:fs,c:k?'#555':undefined})});
      xx-=w})})}}}

const impRows=im=>Object.keys(im||{}).sort().map(k=>{const m=im[k];return [toothTxt([k]),[m.b,m.sys].filter(Boolean).join(' '),(m.d?'Ø'+m.d:'')+(m.d&&m.l?' × ':'')+(m.l?m.l:''),m.ht?baseCoverLabel(m.ht)+(m.hs?' '+m.hs:''):'—']});
/* surgBlocks: base + m31 (other treatments of every session) */
function surgBlocks(sg){const blocks=[];
  (sg.sessions||[]).forEach(ss=>{blocks.push(bigTitle(`جلسه‌ی ${fa(ss.n||0)} جراحی — ${ss.jalali||jd(ss.at||ss.savedAt)||''}`));
    const S0=secFrom(ss.s||{}),ll=SECTIONS.filter(x=>rowUsed({s:S0,brand:'ko',pay:{}},x)).map(x=>{const who=SOLO.includes(x.id)?(ss.by||SURGEON()):((ss.sa||{})[x.id]||ss.asst||ss.by||'');const w2=(ss.sa2||{})[x.id];return [x.t,secDesc(S0,x)||'—',(SOLO.includes(x.id)?'':surgeryUnitDoctorsText(Object.assign({},ss,{s:S0}),x))||who+(w2?' و '+w2:'')]});
    blocks.push(textBlock('کارهای انجام‌شده',[]));blocks.push(impTable(ll.length?ll:[['—','—','—']],[['کار',0.3],['شرح',0.4],['پزشک انجام‌دهنده',0.3]]));
    const rows=impRows(ss.imp);if(rows.length){blocks.push(textBlock('ایمپلنت‌ها',[]));blocks.push(impTable(rows))}
    const o=[];if(ss.note)o.push('توضیحات: '+ss.note);if(ss.by)o.push('جراح: '+ss.by);if(ss.asst)o.push('دستیار: '+ss.asst);Object.keys(ss.sa||{}).forEach(id=>{if(SEC[id])o.push('پزشک انجام‌دهنده '+SEC[id].t+': '+ss.sa[id])});Object.keys(ss.sa2||{}).forEach(id=>{if(SEC[id])o.push('دستیار دوم '+SEC[id].t+': '+ss.sa2[id])});Object.keys(ss.st||{}).forEach(id=>{if(SEC[id])o.push('تفکیک '+SEC[id].t+': '+surgeryUnitDoctorsText(Object.assign({},ss,{s:S0}),SEC[id]))});if(o.length)blocks.push(textBlock('',o))});
  if(sg.finished)blocks.push(textBlock('',['درمان جراحی به پایان رسید.']));
  /* m31: «سایر درمان‌ها» of every session */
  try{const L=[];((sg||{}).sessions||[]).forEach(ss=>(Array.isArray(ss.oth)?ss.oth:[]).forEach((o,i)=>L.push(`جلسه‌ی ${fa(ss.n||0)}: ${o.t}${o.amt?' — '+otherServiceAmountText(o,(ss.othx||[])[i]):''}`)));if(L.length&&Array.isArray(blocks))blocks.push(textBlock('سایر درمان‌ها',L))}catch(e){}
  return blocks}
async function surgReportPDF(r,sg){const blocks=surgBlocks(sg);
  blocks.push(signBlock());
  return docPDF(r,{title:'گزارش جراحی ایمپلنت',dateLine:'تاریخ آخرین جلسه: '+(((sg.sessions||[]).slice(-1)[0]||{}).jalali||'')},blocks,true)}
async function implantCardPDF(r,sg){const rows=[];(sg.sessions||[]).forEach(ss=>impRows(ss.imp).forEach(rw=>rows.push(rw)));
  const blocks=[textBlock('ایمپلنت‌های کاشته‌شده',rows.length?[]:['ایمپلنتی ثبت نشده است.'])];if(rows.length)blocks.push(impTable(rows));
  blocks.push(textBlock('',['تاریخ جلسه‌ها: '+(sg.sessions||[]).map(ss=>ss.jalali).filter(Boolean).join('، '),'این کارت را نگه دارید و در هر مراجعه به دندانپزشک همراه داشته باشید.']));
  return docPDF(r,{title:'کارت ایمپلنت بیمار',dateLine:'کلینیک: '+(SET.clinic||'')},blocks,false)}
async function surgDownload(kind,r,sg){const b=kind==='card'?await implantCardPDF(r,sg):await surgReportPDF(r,sg);downloadBlob(b,safeName(r.h.name||'بیمار')+(kind==='card'?' - کارت ایمپلنت.pdf':' - گزارش جراحی.pdf'))}
