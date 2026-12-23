/* ---- PDF of a paper file: patient, performed treatments, costs (with discount), payments ---- */
/* (the paper-file branch of fullFilePDF: in finance/patch-pdf-pdf.js) */
async function exportPaperFilePdf(j){
  try{await Promise.race([logoReady,new Promise(z=>setTimeout(z,1500))])}catch(e){}
  try{await Promise.race([Promise.all([document.fonts.load(`400 20px Vazirmatn`),document.fonts.load(`700 20px Vazirmatn`),document.fonts.load(`800 20px Vazirmatn`)]),new Promise(z=>setTimeout(z,1500))])}catch(e){}
  const r=fromDoc(j.id,j.data||{}),a=j.data.arc,h=j.data.h||{},now=toJalaliDate(new Date()),fin=!j.nofin&&a.cost!=null;
  const meta={title:'پرونده‌ی بیمار (بایگانی کاغذی)',dateLine:'تاریخ گزارش: '+now.slash+(h.pfile?' · شماره‌ی پرونده‌ی کاغذی: '+toPersianDigits(h.pfile):'')};
  const B=[],L=(a.lines||[]).slice().sort((x,y)=>String(x.day).localeCompare(String(y.day)));
B.push(buildPdfSectionTitle('درمان‌های انجام‌شده'));
  B.push(buildPdfTableBlock(L.map(l=>{const b=l.k==='imp'||l.k==='sub'||l.k==='reimp'?buildImplantBrandSummary(l):'';const lab=getPaperLineLabel(l)+b+(l.k==='sgd'?' ('+(paperRadiographState.scan[l.scan||'U'])+')':'')+(l.teeth&&l.teeth.length&&l.k!=='imp'?' — '+toothTxt(l.teeth):'');return [formatJalaliDay(l.day),lab,l.doc||''].concat(fin?[formatNumber(l.n)+' × '+formatNumber(l.price||0),formatNumber(l.amt||0)]:[formatNumber(l.n)])}),
    fin?[['تاریخ',0.12],['شرح درمان',0.4],['نام پزشک',0.18],['تعداد × تعرفه',0.17],['مبلغ کل',0.13]]:[['تاریخ',0.15],['شرح درمان',0.5],['نام پزشک',0.22],['تعداد',0.13]]));
  if(L.some(l=>l.sut)||a.other||a.note)B.push(textBlock('',[L.find(l=>l.sut)?'بخیه: '+(SUTURE_LABELS[L.find(l=>l.sut).sut]||''):'',a.other?'درمان‌های دیگر: '+a.other:'',a.note?'توضیح: '+a.note:''].filter(Boolean)));
  if(fin){const P=(j.pays||[]).filter(p=>p.st!=='del'),paid=P.filter(p=>p.st==='ok'||(p.kind==='chq'&&p.st==='wait')).reduce((s,p)=>s+parseNumber(p.amount),0)-(j.refunds||[]).filter(x=>x.st==='paid').reduce((s,x)=>s+parseNumber(x.amount),0);
    const sum=[['هزینه‌ی کل',formatToman(a.cost||0)]];if(a.dc)sum.push(['تخفیف سهم کلینیک',formatToman(a.dc)]);if(a.dd)sum.push(['تخفیف سهم پزشک',formatToman(a.dd)]);if(a.dc||a.dd)sum.push(['هزینه پس از تخفیف',formatToman(a.net||0)]);
    if(a.imp)sum.push(['تسویه‌ی قبلی طبق پرونده',formatToman(a.imp)]);sum.push(['جمع پرداخت‌ها',formatToman(paid)]);const bal=(Number(j.total)||0)-paid;sum.push([bal<0?'بستانکاری بیمار':'مانده',formatToman(Math.abs(bal))]);
    B.push(buildPdfGapBlock(16));B.push(buildPdfSectionTitle('هزینه‌ها'));B.push(buildPdfTable(sum,[['شرح',0.5],['مبلغ',0.5]]));
    if(P.length){B.push(buildPdfGapBlock(16));B.push(buildPdfSectionTitle('پرداخت‌ها'));B.push(buildPdfTableBlock(P.slice().sort((x,y)=>String(x.at).localeCompare(String(y.at))).map(p=>[formatJalaliDate(p.at),getPaperPaymentKindLabel(p)+(p.pos&&getCardReaderName(p.pos)?' · '+getCardReaderName(p.pos):''),formatNumber(p.amount||0),truncateText([p.kind==='chq'&&p.no?'شماره '+toPersianDigits(p.no):'',p.kind==='chq'&&p.due?'سررسید '+formatPdfDay(p.due):'',p.bank||'',stripOldPaymentPrefix(p.note)].filter(Boolean).join(' · '),46)]),[['تاریخ',0.16],['نوع دریافت',0.3],['مبلغ (تومان)',0.18],['توضیح',0.36]]))}}
  try{(await buildNotesPdfBlocks(j)).forEach(b=>B.push(b))}catch(e){}
  const flat=[];B.forEach(b=>{if(b.parts)b.parts.forEach(x=>flat.push(x));else flat.push(b)});
  const pages=[];let pg,y;const bottom=PDF_PAGE_HEIGHT-PDF_PAGE_MARGIN-36;
  const start=first=>{const cv=document.createElement('canvas');cv.width=PDF_PAGE_WIDTH;cv.height=PDF_PAGE_HEIGHT;const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,PDF_PAGE_WIDTH,PDF_PAGE_HEIGHT);pg={cv,cx};pages.push(pg);y=PDF_PAGE_MARGIN;const hb=first?headerBlock(r,meta):miniHeader(r,meta);hb.draw(cx,y);y+=hb.h};
  start(true);
  flat.forEach((b,i)=>{if(b.pageBreak){if(y>bottom-500)start(false);return}const nx=flat[i+1];if(b.keep&&nx&&y+b.h+Math.min(nx.h,160)>bottom)start(false);if(y+b.h>bottom){start(false);if(b.table){const t2=tableHead();t2.draw(pg.cx,y);y+=t2.h}}b.draw(pg.cx,y);y+=b.h});
  pages.forEach((p,i)=>drawPdfText(p.cx,`صفحه ${formatNumber(i+1)} از ${formatNumber(pages.length)} · ${r.h.name||''}`,PDF_PAGE_WIDTH/2,PDF_PAGE_HEIGHT-PDF_PAGE_MARGIN+6,{s:16,c:PDF_GREY_COLOR,a:'center'}));
  const urls=pages.map(p=>p.cv.toDataURL('image/jpeg',0.82));
  return new Blob([jpegPDF(urls.map(u=>({jpg:dataUrlBytes(u),w:PDF_PAGE_WIDTH,h:PDF_PAGE_HEIGHT})))],{type:'application/pdf'})}
