function headerBlock(r,meta){return {h:340,draw(cx,top){
  const lw=drawLogo(cx,PDF_COLUMNS.L,top-2,96);drawPdfText(cx,settings.clinic||'',PDF_COLUMNS.R,top+20,{s:22,w:800});drawPdfText(cx,settings.doctor||'',PDF_COLUMNS.L+(lw?lw+14:0),top+20,{s:20,w:700,a:'left'});
  drawPdfText(cx,meta.title||'طرح درمان ایمپلنت',PDF_PAGE_WIDTH/2,top+70,{s:42,w:800,a:'center'});drawPdfText(cx,'(مشخصات فردی بیمار)',PDF_PAGE_WIDTH/2,top+112,{s:20,c:'#444',a:'center'});
  const y0=top+140,rowH=50,colW=(PDF_COLUMNS.R-PDF_COLUMNS.L)/3;drawPdfBox(cx,PDF_COLUMNS.L,y0,PDF_COLUMNS.R-PDF_COLUMNS.L,rowH*3,null,PDF_RULE_COLOR,1.2);cx.fillStyle='#bbb';cx.fillRect(PDF_COLUMNS.L,y0+rowH,PDF_COLUMNS.R-PDF_COLUMNS.L,1);cx.fillRect(PDF_COLUMNS.L,y0+2*rowH,PDF_COLUMNS.R-PDF_COLUMNS.L,1);
  const f=[['نام و نام خانوادگی',r.h.name],['کد ملی',r.h.nid],['سن',r.h.age],['تاریخ مراجعه',r.h.date],['موبایل',r.h.phone],['نام پزشک',r.h.doc],['پذیرنده',r.h.asst],['شهر',r.h.city],['تماس جهت هماهنگی',settings.phone]];
  f.forEach(([k,v],i)=>{const col=i%3,row=Math.floor(i/3),xr=PDF_COLUMNS.R-col*colW-14,y=y0+row*rowH+rowH/2;drawPdfText(cx,k+':',xr,y,{s:17,c:'#555'});const kw=measurePdfTextWidth(cx,k+':',{s:17});
    const val=toPersianDigits(v||'—');let vs=22;while(measurePdfTextWidth(cx,val,{s:vs,w:800})>colW-kw-36&&vs>14)vs--;drawPdfText(cx,val,xr-kw-10,y,{s:vs,w:800})});
  drawPdfText(cx,meta.dateLine||('تاریخ تأیید طرح: '+(meta.jalali||'')),PDF_COLUMNS.R,top+316,{s:18,w:700,c:'#333'})}}}
function miniHeader(r,meta){return {h:60,draw(cx,top){const lw=drawLogo(cx,PDF_COLUMNS.L,top,40);drawPdfText(cx,(meta.title||'طرح درمان ایمپلنت')+' · '+(r.h.name||''),PDF_COLUMNS.R,top+20,{s:22,w:800});drawPdfText(cx,meta.dateLine||('تاریخ تأیید: '+(meta.jalali||'')),PDF_COLUMNS.L+(lw?lw+10:0),top+20,{s:18,a:'left',c:'#444'})}}}
function tableHead(){return {h:46,draw(cx,top){drawPdfBox(cx,PDF_COLUMNS.L,top,PDF_COLUMNS.R-PDF_COLUMNS.L,46,'#e6e6e6',PDF_RULE_COLOR,1.2);cx.fillStyle=PDF_RULE_COLOR;cx.fillRect(PDF_COLUMNS.labL,top,1.2,46);cx.fillRect(PDF_COLUMNS.priceR,top,1.2,46);
  drawPdfText(cx,'شرح درمان',PDF_COLUMNS.R-14,top+23,{s:19,w:800});drawPdfText(cx,'شماره دندان / توضیحات',(PDF_COLUMNS.midL+PDF_COLUMNS.midR)/2,top+23,{s:19,w:800,a:'center'});drawPdfText(cx,'قیمت (تومان)',PDF_COLUMNS.L+PDF_COLUMNS.priceW/2,top+23,{s:19,w:800,a:'center'})}}}
/* keep: a page title never stays alone at the foot of a page — the layout moves it to the next page with the first lines of what follows */
function buildPdfTitleBlock(t){return {h:70,keep:true,draw(cx,top){drawPdfBox(cx,PDF_COLUMNS.L,top+10,PDF_COLUMNS.R-PDF_COLUMNS.L,50,'#e9e9e9');drawPdfText(cx,t,PDF_PAGE_WIDTH/2,top+36,{s:28,w:800,a:'center'})}}}

function textBlock(title,lines,o={}){const c=getPdfMeasureContext(),ws=[];lines.forEach(l=>wrapPdfText(c,l,PDF_COLUMNS.R-PDF_COLUMNS.L-20,{s:19}).forEach(x=>ws.push(x)));return wrappedTextBlock(title,ws,o)}
/* a text of wrapped lines; cut(room) splits it so the first part fits in room (at least 2 lines on each side), for a text longer than the rest of the page
   (the consent): the layout draws the first part, starts a page and goes on with the rest — the text never runs over the page foot */
function wrappedTextBlock(title,ws,o){const th=title?40:8;
  return {h:th+ws.length*30+10,draw(cx,top){let y=top;if(title){drawPdfText(cx,title,PDF_COLUMNS.R,top+20,{s:21,w:800});y+=40}ws.forEach((l,i)=>drawPdfText(cx,l,PDF_COLUMNS.R-(o.indent||0),y+15+i*30,{s:19,c:o.c||PDF_INK_COLOR}))},
    cut(room){const n=Math.floor((room-th-10)/30);if(n<2||n>ws.length-2)return null;return [wrappedTextBlock(title,ws.slice(0,n),o),wrappedTextBlock('',ws.slice(n),o)]}}}
