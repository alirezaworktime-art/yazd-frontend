function headerBlock(r,meta){return {h:340,draw(cx,top){
  const lw=drawLogo(cx,C.L,top-2,96);T(cx,SET.clinic||'',C.R,top+20,{s:22,w:800});T(cx,SET.doctor||'',C.L+(lw?lw+14:0),top+20,{s:20,w:700,a:'left'});
  T(cx,meta.title||'طرح درمان ایمپلنت',PW/2,top+70,{s:42,w:800,a:'center'});T(cx,'(مشخصات فردی بیمار)',PW/2,top+112,{s:20,c:'#444',a:'center'});
  const y0=top+140,rowH=50,colW=(C.R-C.L)/3;box(cx,C.L,y0,C.R-C.L,rowH*3,null,RULE,1.2);cx.fillStyle='#bbb';cx.fillRect(C.L,y0+rowH,C.R-C.L,1);cx.fillRect(C.L,y0+2*rowH,C.R-C.L,1);
  const f=[['نام و نام خانوادگی',r.h.name],['کد ملی',r.h.nid],['سن',r.h.age],['تاریخ مراجعه',r.h.date],['موبایل',r.h.phone],['نام پزشک',r.h.doc],['پذیرنده',r.h.asst],['شهر',r.h.city],['تماس جهت هماهنگی',SET.phone]];
  f.forEach(([k,v],i)=>{const col=i%3,row=Math.floor(i/3),xr=C.R-col*colW-14,y=y0+row*rowH+rowH/2;T(cx,k+':',xr,y,{s:17,c:'#555'});const kw=measurePdfTextWidth(cx,k+':',{s:17});
    const val=faD(v||'—');let vs=22;while(measurePdfTextWidth(cx,val,{s:vs,w:800})>colW-kw-36&&vs>14)vs--;T(cx,val,xr-kw-10,y,{s:vs,w:800})});
  T(cx,meta.dateLine||('تاریخ تأیید طرح: '+(meta.jalali||'')),C.R,top+316,{s:18,w:700,c:'#333'})}}}
function miniHeader(r,meta){return {h:60,draw(cx,top){const lw=drawLogo(cx,C.L,top,40);T(cx,(meta.title||'طرح درمان ایمپلنت')+' · '+(r.h.name||''),C.R,top+20,{s:22,w:800});T(cx,meta.dateLine||('تاریخ تأیید: '+(meta.jalali||'')),C.L+(lw?lw+10:0),top+20,{s:18,a:'left',c:'#444'})}}}
function tableHead(){return {h:46,draw(cx,top){box(cx,C.L,top,C.R-C.L,46,'#e6e6e6',RULE,1.2);cx.fillStyle=RULE;cx.fillRect(C.labL,top,1.2,46);cx.fillRect(C.priceR,top,1.2,46);
  T(cx,'شرح درمان',C.R-14,top+23,{s:19,w:800});T(cx,'شماره دندان / توضیحات',(C.midL+C.midR)/2,top+23,{s:19,w:800,a:'center'});T(cx,'قیمت (تومان)',C.L+C.priceW/2,top+23,{s:19,w:800,a:'center'})}}}
/* keep: a page title never stays alone at the foot of a page — the layout moves it to the next page with the first lines of what follows */
function bigTitle(t){return {h:70,keep:true,draw(cx,top){box(cx,C.L,top+10,C.R-C.L,50,'#e9e9e9');T(cx,t,PW/2,top+36,{s:28,w:800,a:'center'})}}}

function textBlock(title,lines,o={}){const c=mctx(),ws=[];lines.forEach(l=>wrap(c,l,C.R-C.L-20,{s:19}).forEach(x=>ws.push(x)));return wrappedTextBlock(title,ws,o)}
/* a text of wrapped lines; cut(room) splits it so the first part fits in room (at least 2 lines on each side), for a text longer than the rest of the page
   (the consent): the layout draws the first part, starts a page and goes on with the rest — the text never runs over the page foot */
function wrappedTextBlock(title,ws,o){const th=title?40:8;
  return {h:th+ws.length*30+10,draw(cx,top){let y=top;if(title){T(cx,title,C.R,top+20,{s:21,w:800});y+=40}ws.forEach((l,i)=>T(cx,l,C.R-(o.indent||0),y+15+i*30,{s:19,c:o.c||INK}))},
    cut(room){const n=Math.floor((room-th-10)/30);if(n<2||n>ws.length-2)return null;return [wrappedTextBlock(title,ws.slice(0,n),o),wrappedTextBlock('',ws.slice(n),o)]}}}
