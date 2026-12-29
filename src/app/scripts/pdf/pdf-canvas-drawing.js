/* ---------- PDF drawing ---------- */
const PDF_PAGE_WIDTH=1240,PDF_PAGE_HEIGHT=1754,PDF_PAGE_MARGIN=56,FONT='Vazirmatn, Tahoma, sans-serif';
const PDF_COLUMNS={R:PDF_PAGE_WIDTH-PDF_PAGE_MARGIN,L:PDF_PAGE_MARGIN,labW:235,priceW:255};
PDF_COLUMNS.labL=PDF_COLUMNS.R-PDF_COLUMNS.labW;
PDF_COLUMNS.priceR=PDF_COLUMNS.L+PDF_COLUMNS.priceW;
PDF_COLUMNS.midL=PDF_COLUMNS.priceR;
PDF_COLUMNS.midR=PDF_COLUMNS.labL;
PDF_COLUMNS.midW=PDF_COLUMNS.midR-PDF_COLUMNS.midL;
const PDF_INK_COLOR='#111',PDF_GREY_COLOR='#8a8a8a',PDF_RULE_COLOR='#555',PDF_FAINT_COLOR='#f1f1f1';
let pdfMeasureContext=null;
const getPdfMeasureContext=()=>pdfMeasureContext||(pdfMeasureContext=document.createElement('canvas').getContext('2d'));
function setPdfFont(c,o){c.font=`${o.w||400} ${o.s||21}px ${FONT}`}
function drawPdfText(c,str,X,Y,o={}){setPdfFont(c,o);c.fillStyle=o.c||PDF_INK_COLOR;c.textAlign=o.a||'right';c.direction='rtl';c.textBaseline='middle';c.fillText(str,X,Y)}
function measurePdfTextWidth(c,str,o={}){setPdfFont(c,o);c.direction='rtl';return c.measureText(str).width}
function wrapPdfText(c,str,maxW,o){const words=String(str).split(/\s+/).filter(Boolean),lines=[];let cur='';
  for(const w of words){const t=cur?cur+' '+w:w;if(measurePdfTextWidth(c,t,o)>maxW&&cur){lines.push(cur);cur=w}else cur=t}if(cur)lines.push(cur);return lines.length?lines:['']}
/* a text that fits its cell whole: on one line a little smaller than o.s, else on two lines (three only when it is very long). A left-to-right part (LRI … PDI) cut by a line end is closed there and opened again */
function fitPdfCellText(c,str,maxW,o){const fits=(L,s)=>L.every(t=>measurePdfTextWidth(c,t,{...o,s})<=maxW);for(let s=o.s;s>=14;s--)if(fits([str],s))return {lines:[str],s};
  let s=Math.min(16,o.s),lines=[];for(;;s--){lines=wrapPdfText(c,str,maxW,{...o,s});if(s<=7||(lines.length<=(s<9?3:2)&&fits(lines,s)))break}
  let open=false;return {s,lines:lines.map(t=>{const from=open;open=t.lastIndexOf('\u2066')>t.lastIndexOf('\u2069')||(open&&!t.includes('\u2069'));return (from?'\u2066':'')+t+(open?'\u2069':'')})}}
function drawPdfCellText(c,str,X,Y,maxW,o){const f=fitPdfCellText(c,str,maxW,o),n=f.lines.length,h=n>2?f.s+3:Math.round(f.s*1.45);f.lines.forEach((t,i)=>drawPdfText(c,t,X,Y+(i-(n-1)/2)*h,{...o,s:f.s}))}
function drawPdfBox(c,x,y,w,h,fill,stroke,lw=1.5){if(fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.strokeRect(x,y,w,h)}}
function drawPdfCheckbox(c,xR,yC,on){const s=20,x=xR-s,y=yC-s/2;if(on){drawPdfBox(c,x,y,s,s,PDF_INK_COLOR);c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(x+4,y+10);c.lineTo(x+8,y+15);c.lineTo(x+16,y+5);c.stroke()}else drawPdfBox(c,x,y,s,s,null,'#999',1.5)}
function drawPdfTooth(c,x,y,w,h,n,on){if(on){drawPdfBox(c,x,y,w,h,PDF_INK_COLOR);drawPdfText(c,formatNumber(n),x+w/2,y+h/2+1,{s:20,w:800,c:'#fff',a:'center'})}else{drawPdfBox(c,x,y,w,h,null,'#c4c4c4',1);drawPdfText(c,formatNumber(n),x+w/2,y+h/2+1,{s:18,c:'#a0a0a0',a:'center'})}}

function chipLine(c,items,maxW){const lines=[];let line=[],used=0;items.forEach(it=>{if(used+it.w>maxW&&line.length){lines.push(line);line=[];used=0}line.push(it);used+=it.w});if(line.length)lines.push(line);return lines}
function chipItems(c,groups,isOn){const out=[];groups.forEach((g,gi)=>{const ln=[];
  if(g.l)ln.push({label:g.l+':',w:measurePdfTextWidth(c,g.l+':',{w:700,s:19})+16});
  g.o.forEach(o=>{const on=isOn(gi,o),tx=toPersianDigits(o);ln.push({text:tx,on,w:28+measurePdfTextWidth(c,tx,{w:on?800:400,s:20})+26})});out.push(ln)});return out}
function drawChipLines(draws,lines,mh){lines.forEach((ln,li)=>{const yy=mh+li*36;
  draws.push((cx,top)=>{let cur=PDF_COLUMNS.midR-14;const y=top+14+yy+16;ln.forEach(it=>{if(it.label){drawPdfText(cx,it.label,cur,y,{s:19,w:700,c:'#333'});cur-=it.w}
    else if(it.note){drawPdfText(cx,it.note,cur,y,{s:19,w:700});cur-=it.w}
    else{drawPdfCheckbox(cx,cur,y,it.on);drawPdfText(cx,it.text,cur-28,y,{s:20,w:it.on?800:400,c:it.on?PDF_INK_COLOR:'#777'});cur-=it.w}})})});
  return lines.length*36}
/* the PDF logo is the login logo */const CLINIC_LOGO_IMAGE=new Image();
CLINIC_LOGO_IMAGE.src=(document.querySelector('img.hero-logo')||{}).src||'';
const logoReady=CLINIC_LOGO_IMAGE.decode?CLINIC_LOGO_IMAGE.decode().catch(()=>{}):Promise.resolve();
function drawLogo(cx,x,y,h){if(!CLINIC_LOGO_IMAGE.naturalWidth)return 0;const w=h*CLINIC_LOGO_IMAGE.naturalWidth/CLINIC_LOGO_IMAGE.naturalHeight;cx.drawImage(CLINIC_LOGO_IMAGE,x,y,w,h);return w}
