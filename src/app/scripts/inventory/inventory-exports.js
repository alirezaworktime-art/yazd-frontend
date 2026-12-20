/* ---- exports: Excel (app xlsx builder), PDF (canvas pages → app jpegPDF), print (app printHTML) ---- */
function i2Title(){return I2D[INV2.rep].t}
function i2Info(){const j=INV2.res;return ['بازه: '+i2RangeTxt(j),'فیلترها: '+i2FiltSum(),'تهیه: '+(USERNAME||ROLE_LBL[ROLE]||'')+' · '+jalali(new Date()).slash+' '+new Date().toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'})]}
function i2Excel(){const S=I2TB.map(id=>ftSheet('i2'+id)).filter(Boolean);if(!S.length)return false;const inf=i2Info();S.forEach(s=>{s.sub=inf.join(' · ')});xlsx(S,i2Fn(i2Title()+' '+toEn(jalali(new Date()).dash)));return true}
function i2Print(){if(!I2TB.length)return false;printHTML(ftPrintDoc(I2TB.map(id=>'i2'+id),i2Title()));return true}
function i2Fit(c,s,w,o){s=String(s??'');if(measurePdfTextWidth(c,s,o)<=w)return s;while(s.length>1&&measurePdfTextWidth(c,s+'…',o)>w)s=s.slice(0,-1);return s+'…'}
async function i2PdfBuild(title,info,tabs,chart){
  try{await Promise.race([Promise.all([document.fonts.load(`400 20px Vazirmatn`),document.fonts.load(`800 20px Vazirmatn`)]),new Promise(z=>setTimeout(z,1200))])}catch(e){}
  const land=tabs.some(t=>t.cols.length>7),W=land?PH:PW,H=land?PW:PH,L=M,R=W-M,pages=[];let pg,y;const bottom=H-M-40,mc=mctx();
  const start=first=>{const cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,W,H);pg={cv,cx};pages.push(pg);y=M;
    if(first){const lw=drawLogo(cx,L,y-4,80);T(cx,SET.clinic||'',R,y+18,{s:24,w:800});T(cx,title,W/2,y+62,{s:34,w:800,a:'center'});y+=96;info.forEach(l=>{T(cx,l,R,y,{s:17,c:'#333'});y+=28});box(cx,L,y,R-L,2,'#0a7680');y+=16;void lw}
    else{drawLogo(cx,L,y,34);T(cx,title+(SET.clinic?' · '+SET.clinic:''),R,y+18,{s:19,w:800});y+=50}};
  start(true);
  for(const t of tabs){const fs=15,rh=30,cols=t.cols.map((c,i)=>{const num=c.t==='m'||c.t==='n'||c.t==='p',vals=t.rows.slice(0,300).map(r=>String(ftCell(c,r)));const w=Math.max(measurePdfTextWidth(mc,c.l,{s:fs,w:800}),...vals.map(v=>measurePdfTextWidth(mc,v,{s:fs})));return {c,num,w:Math.min(num?220:420,w+18)}});
    const tot=cols.reduce((a,x)=>a+x.w,0),sc=(R-L)/tot;cols.forEach(x=>{x.w*=sc});
    const head=()=>{let x=R;box(pg.cx,L,y,R-L,rh+6,'#e6f1f1','#999',1);cols.forEach(cc=>{T(pg.cx,i2Fit(pg.cx,cc.c.l,cc.w-8,{s:fs,w:800}),cc.num?x-cc.w+6:x-5,y+(rh+6)/2,{s:fs,w:800,a:cc.num?'left':'right'});x-=cc.w});y+=rh+6};
    if(y+80>bottom)start(false);T(pg.cx,t.title+(t.sub?' — '+t.sub:''),R,y+14,{s:19,w:800});y+=34;head();
    const sums=t.sum&&t.sum.length?t.cols.map(c=>t.sum.includes(c.k)?t.rows.reduce((a,r)=>a+(Number(c.v?c.v(r):r[c.k])||0),0):null):null;
    const rows=t.rows.map(r=>cols.map(cc=>String(ftCell(cc.c,r))));if(sums)rows.push(cols.map((cc,i)=>i===0?'جمع':sums[i]!==null?nf(sums[i]):''));
    if(!t.rows.length)rows.unshift(cols.map((cc,i)=>i===0?'موردی نیست.':''));
    rows.forEach((cells,ri)=>{if(y+rh>bottom){start(false);head()}const last=sums&&ri===rows.length-1;if(last||ri%2)box(pg.cx,L,y,R-L,rh,last?'#eeeeee':'#f8f8f8');let x=R;
      cells.forEach((v,ci)=>{const cc=cols[ci];T(pg.cx,i2Fit(pg.cx,v,cc.w-8,{s:fs,w:last?800:400}),cc.num?x-cc.w+6:x-5,y+rh/2,{s:fs,w:last?800:400,a:cc.num?'left':'right'});x-=cc.w});pg.cx.fillStyle='#ddd';pg.cx.fillRect(L,y+rh-1,R-L,1);y+=rh});y+=24}
  if(chart&&chart.bars.length){const bh=34,h=60+chart.bars.length*bh;if(y+Math.min(h,400)>bottom)start(false);T(pg.cx,chart.title,R,y+14,{s:19,w:800});y+=40;const mx=Math.max(1,...chart.bars.map(b=>b.v)),lw=220,bw=R-L-lw-200;
    chart.bars.forEach(b=>{if(y+bh>bottom)start(false);T(pg.cx,b.l,R,y+bh/2,{s:16});const w=Math.max(2,b.v/mx*bw);box(pg.cx,R-lw-w,y+6,w,bh-12,'#0a7680');T(pg.cx,nf(b.v),R-lw-w-10,y+bh/2,{s:15,a:'right'});y+=bh})}
  pages.forEach((p,i)=>T(p.cx,`صفحه ${fa(i+1)} از ${fa(pages.length)} · ${title}`,W/2,H-M+8,{s:15,c:GREY,a:'center'}));
  const urls=pages.map(p=>p.cv.toDataURL('image/jpeg',0.82));return new Blob([jpegPDF(urls.map(u=>({jpg:dataUrlBytes(u),w:W,h:H})),land)],{type:'application/pdf'})}
async function i2Pdf(){if(!I2TB.length)return false;const tabs=I2TB.map(id=>FTD['i2'+id]).filter(Boolean).map(d=>({title:d.title,sub:'',cols:d.cols,rows:d.rows,sum:d.sum}));
  const b=await i2PdfBuild(i2Title(),i2Info(),tabs,INV2.chart);downloadBlob(b,i2Fn(i2Title()+' '+toEn(jalali(new Date()).dash))+'.pdf');return true}
