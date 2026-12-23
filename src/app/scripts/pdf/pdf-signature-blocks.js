function signBlock(sig,fp){if(fp&&fp.img)return buildSignatureFingerprintBlock(sig,fp);return {h:150,draw(cx,top){const w=(PDF_COLUMNS.R-PDF_COLUMNS.L-30)/2;[['امضای بیمار',PDF_COLUMNS.R],['مهر و امضای کلینیک',PDF_COLUMNS.R-w-30]].forEach(([t,xr],i)=>{drawPdfBox(cx,xr-w,top+20,w,110,null,'#999',1.2);drawPdfText(cx,t,xr-14,top+42,{s:18,c:'#555'});if(!i&&sig){const ih=74,iw=Math.min(w-30,ih*sig.width/sig.height);cx.drawImage(sig,xr-w+14,top+50,iw,iw*sig.height/sig.width)}})}}}
function consentSign(r,sig,meta,fp){const o=buildConsentSignatureBlock(r,sig,meta);return addGuardianSignLine(r,fp&&fp.img?addFingerprintToConsentSign(o,fp):o)}
/* a patient whose parent / guardian signs: that name above the signature boxes */
function addGuardianSignLine(r,o){const g=r&&r.h&&r.h.guard;if(!g||!g.name)return o;
  return {h:o.h+34,draw(cx,top){drawPdfText(cx,'امضاکننده: ولی / قیم بیمار — '+g.name+(g.rel?' ('+g.rel+')':''),PDF_COLUMNS.R,top+24,{s:19,w:700});o.draw(cx,top+34)}}}

function buildConsentSignatureBlock(r,sig,meta){return {h:200,draw(cx,top){drawPdfText(cx,'نام و نام خانوادگی بیمار: '+(r.h.name||''),PDF_COLUMNS.R,top+30,{s:20,w:700});drawPdfText(cx,'تاریخ: '+(meta.jalali||''),PDF_COLUMNS.L+200,top+30,{s:20,w:700,a:'left'});const w=420;drawPdfBox(cx,PDF_COLUMNS.R-w,top+56,w,130,null,'#999',1.2);drawPdfText(cx,'امضای بیمار',PDF_COLUMNS.R-14,top+78,{s:18,c:'#555'});if(sig){const ih=96,iw=Math.min(w-30,ih*sig.width/sig.height);cx.drawImage(sig,PDF_COLUMNS.R-w+14,top+86,iw,iw*sig.height/sig.width)}}}}
/* with a fingerprint (r.fprint) the patient's box gets it next to the signature, labelled «اثر انگشت» (aspect kept); without one the two blocks above are drawn as they are */
function fitFingerprintSize(im,mh,mw){let h=mh,w=h*im.width/im.height;if(w>mw){w=mw;h=w*im.height/im.width}return {w,h}}
function buildSignatureFingerprintBlock(sig,fp){const bh=170;return {h:210,draw(cx,top){const w=(PDF_COLUMNS.R-PDF_COLUMNS.L-30)/2;[['امضای بیمار',PDF_COLUMNS.R],['مهر و امضای کلینیک',PDF_COLUMNS.R-w-30]].forEach(([t,xr])=>{drawPdfBox(cx,xr-w,top+20,w,bh,null,'#999',1.2);drawPdfText(cx,t,xr-14,top+42,{s:18,c:'#555'})});
  const xl=PDF_COLUMNS.R-w,im=fp.img,z=fitFingerprintSize(im,110,150),lb='اثر انگشت',cw=Math.max(z.w,measurePdfTextWidth(cx,lb,{s:16}),fp.f?measurePdfTextWidth(cx,fp.f,{s:14}):0)+20,sx=xl+cw+8,mx=xl+4+cw/2;
  cx.strokeStyle='#cfcfcf';cx.lineWidth=1;cx.beginPath();cx.moveTo(sx,top+30);cx.lineTo(sx,top+20+bh-10);cx.stroke();
  drawPdfText(cx,lb,mx,top+42,{s:16,c:'#555',a:'center'});cx.drawImage(im,mx-z.w/2,top+54+(110-z.h)/2,z.w,z.h);drawPdfBox(cx,mx-z.w/2,top+54+(110-z.h)/2,z.w,z.h,null,'#d6d6d6',1);
  if(fp.f)drawPdfText(cx,fp.f,mx,top+178,{s:14,c:'#777',a:'center'});
  if(sig){const ih=110,iw=Math.min((PDF_COLUMNS.R-14)-(sx+14),ih*sig.width/sig.height);cx.drawImage(sig,sx+14,top+56,iw,iw*sig.height/sig.width)}}}}
function addFingerprintToConsentSign(o,fp){return {h:o.h,draw(cx,top){o.draw(cx,top);const im=fp.img,z=fitFingerprintSize(im,88,140),lb='اثر انگشت'+(fp.f?' ('+fp.f+')':''),bw=Math.max(z.w,measurePdfTextWidth(cx,lb,{s:16}))+28,xr=PDF_COLUMNS.R-420-16;
  drawPdfBox(cx,xr-bw,top+56,bw,130,null,'#999',1.2);drawPdfText(cx,lb,xr-14,top+78,{s:16,c:'#555'});const x=xr-bw/2-z.w/2,y=top+92+(88-z.h)/2;cx.drawImage(im,x,y,z.w,z.h);drawPdfBox(cx,x,y,z.w,z.h,null,'#d6d6d6',1)}}}
