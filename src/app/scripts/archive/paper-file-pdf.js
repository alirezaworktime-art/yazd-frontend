/* ---- PDF of a paper file: patient, performed treatments, costs (with discount), payments ---- */
/* (the paper-file branch of fullFilePDF: in finance/patch-pdf-pdf.js) */
async function a6Pdf(j){
  try{await Promise.race([logoReady,new Promise(z=>setTimeout(z,1500))])}catch(e){}
  try{await Promise.race([Promise.all([document.fonts.load(`400 20px Vazirmatn`),document.fonts.load(`700 20px Vazirmatn`),document.fonts.load(`800 20px Vazirmatn`)]),new Promise(z=>setTimeout(z,1500))])}catch(e){}
  const r=fromDoc(j.id,j.data||{}),a=j.data.arc,h=j.data.h||{},now=jalali(new Date()),fin=!j.nofin&&a.cost!=null;
  const meta={title:'پرونده‌ی بیمار (بایگانی کاغذی)',dateLine:'تاریخ گزارش: '+now.slash+(h.pfile?' · شماره‌ی پرونده‌ی کاغذی: '+faD(h.pfile):'')};
  const B=[],L=(a.lines||[]).slice().sort((x,y)=>String(x.day).localeCompare(String(y.day)));
B.push(ffTitle('درمان‌های انجام‌شده'));
  B.push(ffTbl(L.map(l=>{const b=l.k==='imp'||l.k==='sub'||l.k==='reimp'?arbBr(l):'';const lab=a6Lab(l)+b+(l.k==='sgd'?' ('+(A9.scan[l.scan||'U'])+')':'')+(l.teeth&&l.teeth.length&&l.k!=='imp'?' — '+toothTxt(l.teeth):'');return [jDay(l.day),lab,l.doc||''].concat(fin?[fa(l.n)+' × '+fa(l.price||0),fa(l.amt||0)]:[fa(l.n)])}),
    fin?[['تاریخ',0.12],['شرح درمان',0.4],['نام پزشک',0.18],['تعداد × تعرفه',0.17],['مبلغ کل',0.13]]:[['تاریخ',0.15],['شرح درمان',0.5],['نام پزشک',0.22],['تعداد',0.13]]));
  if(L.some(l=>l.sut)||a.other||a.note)B.push(textBlock('',[L.find(l=>l.sut)?'بخیه: '+(A6SUT[L.find(l=>l.sut).sut]||''):'',a.other?'درمان‌های دیگر: '+a.other:'',a.note?'توضیح: '+a.note:''].filter(Boolean)));
  if(fin){const P=(j.pays||[]).filter(p=>p.st!=='del'),paid=P.filter(p=>p.st==='ok'||(p.kind==='chq'&&p.st==='wait')).reduce((s,p)=>s+num(p.amount),0)-(j.refunds||[]).filter(x=>x.st==='paid').reduce((s,x)=>s+num(x.amount),0);
    const sum=[['هزینه‌ی کل',money(a.cost||0)]];if(a.dc)sum.push(['تخفیف سهم کلینیک',money(a.dc)]);if(a.dd)sum.push(['تخفیف سهم پزشک',money(a.dd)]);if(a.dc||a.dd)sum.push(['هزینه پس از تخفیف',money(a.net||0)]);
    if(a.imp)sum.push(['تسویه‌ی قبلی طبق پرونده',money(a.imp)]);sum.push(['جمع پرداخت‌ها',money(paid)]);const bal=(Number(j.total)||0)-paid;sum.push([bal<0?'بستانکاری بیمار':'مانده',money(Math.abs(bal))]);
    B.push(ffGap(16));B.push(ffTitle('هزینه‌ها'));B.push(impTable(sum,[['شرح',0.5],['مبلغ',0.5]]));
    if(P.length){B.push(ffGap(16));B.push(ffTitle('پرداخت‌ها'));B.push(ffTbl(P.slice().sort((x,y)=>String(x.at).localeCompare(String(y.at))).map(p=>[jd(p.at),a6PayK(p)+(p.pos&&posName(p.pos)?' · '+posName(p.pos):''),fa(p.amount||0),ffCut([p.kind==='chq'&&p.no?'شماره '+faD(p.no):'',p.kind==='chq'&&p.due?'سررسید '+ffDay(p.due):'',p.bank||'',a6NoteOf(p.note)].filter(Boolean).join(' · '),46)]),[['تاریخ',0.16],['نوع دریافت',0.3],['مبلغ (تومان)',0.18],['توضیح',0.36]]))}}
  try{(await buildNotesPdfBlocks(j)).forEach(b=>B.push(b))}catch(e){}
  const flat=[];B.forEach(b=>{if(b.parts)b.parts.forEach(x=>flat.push(x));else flat.push(b)});
  const pages=[];let pg,y;const bottom=PH-M-36;
  const start=first=>{const cv=document.createElement('canvas');cv.width=PW;cv.height=PH;const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,PW,PH);pg={cv,cx};pages.push(pg);y=M;const hb=first?headerBlock(r,meta):miniHeader(r,meta);hb.draw(cx,y);y+=hb.h};
  start(true);
  flat.forEach((b,i)=>{if(b.pageBreak){if(y>bottom-500)start(false);return}const nx=flat[i+1];if(b.keep&&nx&&y+b.h+Math.min(nx.h,160)>bottom)start(false);if(y+b.h>bottom){start(false);if(b.table){const t2=tableHead();t2.draw(pg.cx,y);y+=t2.h}}b.draw(pg.cx,y);y+=b.h});
  pages.forEach((p,i)=>T(p.cx,`صفحه ${fa(i+1)} از ${fa(pages.length)} · ${r.h.name||''}`,PW/2,PH-M+6,{s:16,c:GREY,a:'center'}));
  const urls=pages.map(p=>p.cv.toDataURL('image/jpeg',0.82));
  return new Blob([jpegPDF(urls.map(u=>({jpg:dataUrlBytes(u),w:PW,h:PH})))],{type:'application/pdf'})}
