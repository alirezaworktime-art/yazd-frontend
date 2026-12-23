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
