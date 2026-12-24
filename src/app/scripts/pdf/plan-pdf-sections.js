/* a price line wider than the price column (e.g. «آنکاوری (پارت جراحی): …», «… (روکش در ایمپلنت حساب شد)») ran past the page edge:
   it is made smaller (down to 15px), and if still too wide, wrapped; lines that fit are drawn exactly as before */
function priceFit(L){const c=getPdfMeasureContext(),mw=PDF_COLUMNS.priceW-28,out=[];L.forEach(p=>{const o={s:p.s||20,w:p.b?800:400};if(measurePdfTextWidth(c,p.t,o)<=mw){out.push(p);return}
  for(let fs=o.s-1;fs>=15;fs--)if(measurePdfTextWidth(c,p.t,{s:fs,w:o.w})<=mw){out.push(Object.assign({},p,{s:fs}));return}
  wrapPdfText(c,p.t,mw,{s:15,w:o.w}).forEach(t=>out.push(Object.assign({},p,{t,s:15})))});return out}
/* the PDF price column of one section */
function priceLines(r,x){let L=crownsOnImplantsPriceLines(r,x)||sectionPriceLines(r,x);
  L=layOutPriceLines(r,x,L);
  L=addUncoveringPriceLine(r,x,L);
  L=splitSpecialBrandPriceLines(r,x,L);
  L=temporaryProsthesisPriceLines(r,x,L);
  return splitSpecialImplantTypePriceLines(r,x,L)}
function sectionPriceLines(r,x){const s=r.s[x.id],q=getSectionQuantity(s,x),L=[];if(!x.price)return L;
  if(x.price==='unit'){const u=parseNumber(s.price);if(q&&u){L.push({t:`${formatNumber(q)} ${x.kind==='quad'?'Q':'واحد'} × ${formatNumber(u)}`,c:'#444',s:18});L.push({t:formatNumber(q*u),b:1})}}
  else if(x.price==='flat'){const v=calcSectionTotals(r,x).flat;if(v)L.push({t:formatNumber(v),b:1})}
  else if(x.price==='aox'){const t=calcSectionTotals(r,x),Lg=!!s.isel['t:long'];if(Lg){if(t.flat)L.push({t:`پایه‌ها: ${formatNumber(t.flat)}`,c:'#444',s:17});if(t.pros)L.push({t:`پروتز: ${formatNumber(t.pros)}`,c:'#444',s:17})}else{if(q){const m=['U','L'].map(j=>getAllOnXBaseMix(s,j));const tot=k=>m.reduce((a,x)=>a+x[k],0);if(tot('p')){const kp=getKoreanImplantTariff(r),B=brandsFor(r).filter(b=>b.k==='it'||kp),one=B.length<2||(r.brand&&r.brand!=='ref'&&B.some(b=>b.k===r.brand));(one?B.filter(b=>B.length<2||b.k===r.brand):B).forEach(b=>L.push({t:`${B.length>1?b.n+' ':''}${formatNumber(tot('p'))} پلاس × ${formatNumber(b.k==='ko'?kp:parseNumber(s.ip.cb))}`,c:'#444',s:17}))}/* Italian; Korean too only when the plan allows it */ALL_ON_X_SPECIAL_BASES.forEach(([k,l,pk])=>{if(tot(k))L.push({t:`${formatNumber(tot(k))} ${l} × ${formatNumber(parseNumber(s.ip[pk]))}`,c:'#444',s:17})})}if(t.pros)L.push({t:`پروتز: ${formatNumber(getSectionQuantity(s,x))} پایه × ${formatNumber(parseNumber(s.price))}`,c:'#444',s:17})}{const KO=brandsFor(r).some(b=>b.k==='ko')&&!Lg,kb=KO&&r.brand==='ko'?(t.brand.ko||0):0,v=t.flat+kb+(t.pros||0);if(KO&&(!r.brand||r.brand==='ref')&&t.brand.ko){L.push({t:`ایتالیایی: ${formatNumber(v)}`,b:1,s:17});L.push({t:`کره‌ای: ${formatNumber(v+t.brand.ko)}`,b:1,s:17})}else if(v)L.push({t:formatNumber(v),b:1})}}
  else if(x.price==='items'){let sum=0;if(x.base){const bq=teethQty(s,x),u=parseNumber(s.price);if(bq&&u){sum+=bq*u;L.push({t:`جراحی: ${formatNumber(bq)}×${formatNumber(u)}`,c:'#444',s:17})}}x.items.forEach(it=>{if(isPricedPerQuadrant(x,it)){TOOTH_QUADRANTS.forEach(q=>{const iq=getItemQuantityInQuadrant(s,it,q),u=getQuadrantItemTariff(s,it,q);if(iq&&u){sum+=iq*u;L.push({t:`${it.l} ${q}: ${formatNumber(iq)}×${formatNumber(u)}`,c:'#444',s:17})}});return}const iq=itemQty(s,it),u=parseNumber(s.ip[it.k]);if(iq&&u){sum+=iq*u;L.push({t:`${it.l}: ${formatNumber(iq)}×${formatNumber(u)}`,c:'#444',s:17})}});if(sum)L.push({t:formatNumber(sum),b:1})}
  else{const rt0=calcSectionTotals(r,x),t=rt0.brand;if(x.id==='imp'&&rt0.pros){L.push({t:`روکش: ${formatNumber(q)}×${formatNumber(parseNumber(r.s.crw.price))}`,c:'#444',s:16});L.push({t:`= ${formatNumber(rt0.pros)}`,c:'#444',s:16})}if(x.prosJaw&&rt0.pros)/* the section's own prosthesis amount: none in a plan of implants only */L.push({t:`پروتز: ${formatNumber(chipSel(s))} فک × ${formatNumber(parseNumber(s.price))}`,c:'#444',s:17});if(q)L.push({t:`${formatNumber(q)} ${x.price==='implantBrand'?'پایه':'واحد'}`,c:'#444',s:17});BRANDS.forEach(b=>{if(t[b.k])L.push({t:`${b.n}: ${formatNumber(t[b.k])}`,b:b.k===r.brand,s:b.k===r.brand?19:17,c:b.k===r.brand?PDF_INK_COLOR:'#555'})})}
  return L}

function sectionRow(r,x){try{if(isOldPriceTemporaryProsthesisRow(r,x))return sectionRowBlock(r,Object.assign({},x,{groups:[x.groups[0]]}))}catch(e){}return sectionRowBlock(r,x)}
function sectionRowBlock(r,x){const c=getPdfMeasureContext(),s=r.s[x.id],sel=s.sel,pad=14,draws=[];let mh=0;const maxW=PDF_COLUMNS.midW-2*pad;
  if(x.n){const n=x.n,jl=60,gap=12;const cw=Math.min(40,Math.floor((PDF_COLUMNS.midW-2*pad-2*jl-gap)/(2*n))),ch=36;
    const gridW=cw*2*n+gap,gx=PDF_COLUMNS.midL+(PDF_COLUMNS.midW-gridW)/2;
    ['U','L'].forEach((j,ri)=>{const yo=ri*(ch+8);draws.push((cx,top)=>{const y=top+pad+yo;
      drawPdfText(cx,j==='U'?'بالا':'پایین',PDF_COLUMNS.midR-pad,y+ch/2,{s:18,w:700,c:'#333'});
      for(let i=0;i<n;i++){const k=n-i;drawPdfTooth(cx,gx+i*cw,y,cw-4,ch,k,!!sel[j+'R'+k])}
      cx.fillStyle=PDF_INK_COLOR;cx.fillRect(gx+n*cw+gap/2-3,y-3,2.5,ch+6);
      for(let i=0;i<n;i++){const k=i+1;drawPdfTooth(cx,gx+n*cw+gap+i*cw,y,cw-4,ch,k,!!sel[j+'L'+k])}})});
    draws.push((cx,top)=>{const y=top+pad+ch+4;cx.fillStyle='#999';cx.fillRect(gx,y-0.5,gridW-4,1)});
    mh=2*ch+8;
    const capY=mh;draws.push((cx,top)=>{const y=top+pad+capY+13;drawPdfText(cx,'راست بیمار',gx,y,{s:15,c:PDF_GREY_COLOR,a:'left'});drawPdfText(cx,'چپ بیمار',gx+gridW-4,y,{s:15,c:PDF_GREY_COLOR,a:'right'})});mh+=28;
    if(x.kind==='teeth'&&x.groups)mh+=drawChipLines(draws,chipLine(c,[].concat(...chipItems(c,x.groups,(gi,o)=>!!sel[gi+':'+o])),maxW),mh);
    const notes=[];
    if(x.cnt==='jaws')[['U','فک بالا'],['L','فک پایین']].forEach(([j,l])=>{if(parseNumber(s.jc[j]))notes.push(`تعداد کل ${l}: ${formatNumber(parseNumber(s.jc[j]))}`)});if(x.both&&parseNumber(s.cnt))notes.push(`مجموع دو فک: ${formatNumber(parseNumber(s.cnt))}`);
    if(x.cnt==='jaw')[['U','فک بالا'],['L','فک پایین']].forEach(([j,l])=>{if(parseNumber(s.jc[j]))notes.push(`Full EXT ${l}: ${formatNumber(parseNumber(s.jc[j]))} عدد`)});
    if(notes.length){const yy=mh;draws.push((cx,top)=>drawPdfText(cx,notes.join('   ·   '),PDF_COLUMNS.midR-pad,top+pad+yy+14,{s:19,w:800}));mh+=32}}
  if(x.id==='cbct'){const it=[{label:'نوع:',w:measurePdfTextWidth(c,'نوع:',{w:700,s:19})+16},...['CBCT','CT scan'].map(o=>{const on=(o==='CT scan')===!!s.isel['m:ct'];return {text:o,on,w:28+measurePdfTextWidth(c,o,{w:on?800:400,s:20})+26}})];
    [['z:1','CBCT زایگوما، تریگوئید و نازال'],['zs:1','CBCT ساب‌پریوستئال']].forEach(([zk,o])=>{if(s.isel[zk])it.push({text:o,on:true,w:28+measurePdfTextWidth(c,o,{w:800,s:20})+26})});mh+=drawChipLines(draws,chipLine(c,it,maxW),mh);
    if(s.isel['m:ct']){const yy=mh;draws.push((cx,top)=>drawPdfText(cx,CT_SCAN_ORDER_TEXT,PDF_COLUMNS.midR-pad,top+pad+yy+15,{s:19,w:700}));mh+=30}}
  if(x.kind==='quad'){const cxm=(PDF_COLUMNS.midL+PDF_COLUMNS.midR)/2,bw=70,bh=34,yy=mh;
    draws.push((cx,top)=>{const y0=top+pad+yy,yc=y0+bh+4;cx.fillStyle=PDF_INK_COLOR;cx.fillRect(cxm-1.5,y0,3,2*bh+8);cx.fillRect(cxm-2*bw,yc-1.5,4*bw,3);
      [['q1',-1,-1],['q2',1,-1],['q4',-1,1],['q3',1,1]].forEach(([k,dx,dy])=>{const on=!!sel[k],xc=cxm+dx*bw,ycc=yc+dy*(bh/2+2);
        drawPdfCheckbox(cx,xc+22,ycc,on);drawPdfText(cx,'Q',xc-6,ycc,{s:22,w:on?800:400,c:on?PDF_INK_COLOR:'#888',a:'center'})});
      drawPdfText(cx,'راست بیمار',cxm-2*bw-10,yc,{s:15,c:PDF_GREY_COLOR,a:'right'});drawPdfText(cx,'چپ بیمار',cxm+2*bw+10,yc,{s:15,c:PDF_GREY_COLOR,a:'left'})});
    mh+=2*bh+18}
  else if(x.kind==='chips'){mh+=drawChipLines(draws,[].concat(...chipItems(c,x.groups,(gi,o)=>!!sel[gi+':'+o]).map(g=>chipLine(c,g,maxW))),mh);
    if(x.price==='aox'){mh+=drawChipLines(draws,chipLine(c,chipItems(c,[{l:'نوع (ایتالیایی)',o:['کلاسیک','لانگ']}],(gi,o)=>(o==='لانگ')===!!s.isel['t:long'])[0],maxW),mh);
      if(s.isel['t:long']&&(s.ip.ln||'').trim())wrapPdfText(c,'توضیحات: '+s.ip.ln.trim(),maxW,{s:19}).forEach(ln=>{const yy=mh;draws.push((cx,top)=>drawPdfText(cx,ln,PDF_COLUMNS.midR-pad,top+pad+yy+15,{s:19}));mh+=30})}
    if(x.sgt){const th=Object.keys(sel).filter(k=>sel[k]&&isTooth(k));if(th.length)wrapPdfText(c,'محل پایه‌ها: '+toothTxt(th),maxW,{s:19,w:700}).forEach(ln=>{const yy=mh;draws.push((cx,top)=>drawPdfText(cx,ln,PDF_COLUMNS.midR-pad,top+pad+yy+15,{s:19,w:700}));mh+=30})}}
  else if(x.kind==='items'&&x.items.every(it=>it.type==='quad')){const bw=46,bh=30,yy=mh,n=x.items.length;
    x.items.forEach((it,ii)=>{const cxm=PDF_COLUMNS.midR-(PDF_COLUMNS.midW/n)*(ii+.5);draws.push((cx,top)=>{const y0=top+pad+yy;
      drawPdfText(cx,it.l,cxm,y0+14,{s:19,w:800,a:'center'});const yt=y0+34,yc=yt+bh+4;cx.fillStyle=PDF_INK_COLOR;cx.fillRect(cxm-1.5,yt,3,2*bh+8);cx.fillRect(cxm-2*bw,yc-1.5,4*bw,3);
      [['UR',-1,-1],['UL',1,-1],['LR',-1,1],['LL',1,1]].forEach(([q,dx,dy])=>{const on=!!s.isel[it.k+':'+q],xc=cxm+dx*bw,ycc=yc+dy*(bh/2+2);
        drawPdfCheckbox(cx,xc+32,ycc,on);const tt=on&&it.tn?listSelectedItemTeeth(s,it,q).map(z=>formatNumber(z.slice(2))).join(','):'';drawPdfText(cx,q+(on&&it.qn?' ×'+formatNumber(parseNumber(s.icnt[it.k+':'+q])||1):'')+(tt?' '+tt:''),xc-14,ycc,{s:tt?15:19,w:on?800:400,c:on?PDF_INK_COLOR:'#888',a:'center'})})})});
    mh+=34+2*bh+16}
  else if(x.kind==='items'){const lines=[];x.items.forEach(it=>{
      if(it.type==='chips')lines.push(...chipLine(c,chipItems(c,[{l:it.l,o:it.o}],(gi,o)=>!!s.isel[it.k+':'+o])[0],maxW));
      else{const v=parseNumber(s.icnt[it.k]),tx=`${it.l}: ${v?formatNumber(v)+' عدد':'—'}`;lines.push([{note:tx,w:measurePdfTextWidth(c,tx,{s:19,w:700})+48}])}});
    mh+=drawChipLines(draws,lines,mh)}
  if(x.id==='imp'&&(s.sp||[]).length){(s.sp||[]).forEach(r=>{const t='مورد خاص — '+(r.k?(isTooth(r.k)?toothTxt([r.k]):QUADRANT_NAMES[r.k]||r.k)+': ':'')+[r.b,r.d?'Ø'+r.d:'',r.l?'طول '+r.l:''].filter(Boolean).join('، ');
    wrapPdfText(c,t,maxW,{s:19,w:700}).forEach(ln=>{const yy=mh;draws.push((cx,top)=>drawPdfText(cx,ln,PDF_COLUMNS.midR-pad,top+pad+yy+15,{s:19,w:700}));mh+=30})})}
  if(x.text&&s.text){const lines=wrapPdfText(c,`${x.text}: ${s.text}`,maxW,{s:20,w:500});lines.forEach((ln,i)=>{const yy=mh+i*30;draws.push((cx,top)=>drawPdfText(cx,ln,PDF_COLUMNS.midR-pad,top+pad+yy+15,{s:20,w:500}))});mh+=lines.length*30}
  else if(x.kind==='none'){draws.push((cx,top)=>drawPdfText(cx,'—',PDF_COLUMNS.midR-pad,top+pad+15,{s:20,c:PDF_GREY_COLOR}));mh+=30}
  const pl=priceFit(priceLines(r,x)),ph=pl.length*28;
  const lab=wrapPdfText(c,x.t,PDF_COLUMNS.labW-2*pad,{s:21,w:800}),lh=lab.length*30+(x.pros?24:0);
  const h=Math.max(52,mh+2*pad,ph+2*pad,lh+2*pad);
  return {h,table:true,draw(cx,top){
    drawPdfBox(cx,PDF_COLUMNS.L,top,PDF_COLUMNS.R-PDF_COLUMNS.L,h,null,PDF_RULE_COLOR,1.2);cx.fillStyle=PDF_RULE_COLOR;cx.fillRect(PDF_COLUMNS.labL,top,1.2,h);cx.fillRect(PDF_COLUMNS.priceR,top,1.2,h);
    const ly=top+h/2-(lh)/2;lab.forEach((ln,i)=>drawPdfText(cx,ln,PDF_COLUMNS.R-pad,ly+15+i*30,{s:21,w:800}));
    if(x.pros)drawPdfText(cx,'(پارت پروتز)',PDF_COLUMNS.R-pad,ly+lab.length*30+10,{s:15,c:PDF_GREY_COLOR});
    draws.forEach(d=>d(cx,top));
    const py=top+h/2-ph/2;if(pl.length)pl.forEach((p,i)=>drawPdfText(cx,p.t,PDF_COLUMNS.priceR-pad,py+14+i*28,{s:p.s||20,w:p.b?800:400,c:p.c||PDF_INK_COLOR}));
    else drawPdfText(cx,'—',PDF_COLUMNS.L+PDF_COLUMNS.priceW/2,top+h/2,{s:20,c:'#bbb',a:'center'})}}}
function buildMedicalHistoryPdfBlock(r){const c=getPdfMeasureContext(),L=listMedicalNotes(r.med),pad=14,maxW=PDF_COLUMNS.R-PDF_COLUMNS.L-2*pad,lines=[];
  (L.length?L:['مورد خاصی گزارش نشده است.']).forEach(t=>wrapPdfText(c,'• '+t,maxW,{s:19,w:L.length?700:400}).forEach(x=>lines.push(x)));
  const h=46+lines.length*30+pad;
  return {h:h+12,draw(cx,top){drawPdfBox(cx,PDF_COLUMNS.L,top,PDF_COLUMNS.R-PDF_COLUMNS.L,40,'#e6e6e6',PDF_RULE_COLOR,1.2);drawPdfText(cx,'وضعیت عمومی بیمار',PDF_COLUMNS.R-pad,top+20,{s:19,w:800});
    drawPdfBox(cx,PDF_COLUMNS.L,top+40,PDF_COLUMNS.R-PDF_COLUMNS.L,h-40,null,PDF_RULE_COLOR,1.2);lines.forEach((ln,i)=>drawPdfText(cx,ln,PDF_COLUMNS.R-pad,top+40+pad+12+i*30,{s:19,w:L.length?700:400,c:L.length?PDF_INK_COLOR:'#555'}))}}}
