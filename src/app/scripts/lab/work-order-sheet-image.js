/* the filled sheet as an image (A5) for the lab and the file */
/* drawWorkOrderSheetImage: base + voice (a line about the voice notes) + lab6 (brand per tooth, typed text under the sheet) */
async function drawWorkOrderSheetImage(){const H=labOrderDraft.h9,W=1240,Hh=1754,c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d'),F=getComputedStyle(document.body).fontFamily||'sans-serif';
  x.fillStyle='#fff';x.fillRect(0,0,W,Hh);x.direction='rtl';x.textBaseline='middle';const G='#1f4d3a',T=(t,X,Y,s,w,col,al)=>{x.font=`${w||400} ${s||28}px ${F}`;x.fillStyle=col||'#111';x.textAlign=al||'right';x.fillText(String(t||''),X,Y)};
  const C=(X,Y,on)=>{x.beginPath();x.arc(X,Y,15,0,7);x.strokeStyle='#a08a3c';x.lineWidth=2.5;x.stroke();if(on){x.beginPath();x.arc(X,Y,9,0,7);x.fillStyle=G;x.fill()}};
  const R=(X,Y,w,h)=>{x.strokeStyle=G;x.lineWidth=3;x.beginPath();x.roundRect?x.roundRect(X,Y,w,h,18):x.rect(X,Y,w,h);x.stroke()};
  T('لابراتوار تخصصی حانی',W-70,90,64,800,G);T('Hani Dental Laboratory',70,90,30,700,'#a08a3c','left');T('شماره: '+(H.no?toPersianDigits(H.no):'—'),70,140,26,400,'#9b1c1c','left');
  const fl=[['نام پزشک :',H.doc],['برند :',H.brand],['نام دستیار :',H.asst],['نام بیمار:',H.name],['شماره پرونده :',H.file],['تاریخ :',H.day],['رنگ کار :',H.shade],['سن بیمار :',H.age]];
  const mw=(t,s,w)=>{x.font=`${w||400} ${s}px ${F}`;return x.measureText(String(t||'')).width};
  fl.forEach(([l,v],i)=>{const col=i%2,row=Math.floor(i/2),X=col?W/2-30:W-70,Y=220+row*62;T(l,X,Y,30,800);T(v,X-mw(l,30,800)-18,Y,30,400,'#0b3b8c')});
  let y=480;T('عکس دهانی :',W-70,y,30,800);{let X=W-70-mw('عکس دهانی :',30,800)-40;[['دارد','yes'],['ندارد','no']].forEach(([l,k])=>{T(l,X,y,28);X-=mw(l,28)+28;C(X,y,H.photo===k);X-=60})}
  const line=(lbl,g,opts,Y)=>{R(50,Y-40,W-100,80);T(lbl,W-80,Y,30,800);const tot=opts.reduce((a,v)=>a+mw(v,26)+64,0),room=W-160-mw(lbl,30,800)-30,gap=Math.max(14,Math.min(70,(room-tot)/Math.max(1,opts.length-1)+14));let X=W-80-mw(lbl,30,800)-30;opts.forEach(v=>{T(v,X,Y,26);const w=mw(v,26);C(X-w-24,Y,(H[g]||[]).includes(v));X-=w+50+gap})};
  line('روکش دندانی :','crown',WORK_ORDER_OPTIONS.crown,y+=95);line('ایمپلنت :','imp',WORK_ORDER_OPTIONS.imp,y+=100);
  y+=70;R(50,y,W-100,330);T('روکش ایمپلنت :',W-80,y+40,30,800);T('Type',W-420,y+40,30,800,'#111','left');WORK_ORDER_OPTIONS.itype.forEach((v,i)=>{const Y=y+95+i*46;C(W-470,Y,H.itype.includes(v));T(v,W-500,Y,27,600,'#111','right')});
  T('material',260,y+40,30,800,'#111','left');WORK_ORDER_OPTIONS.imat.forEach((v,i)=>{const Y=y+95+i*46;C(140,Y,H.imat.includes(v));T(v,330,Y,27,600)});
  y+=380;const ch=(g,X0,lbl)=>{T(lbl,X0+265,y-30,28,800,g==='pon'?'#7a1f1f':G,'center');x.strokeStyle=G;x.lineWidth=5;x.beginPath();x.moveTo(X0,y+30);x.lineTo(X0+530,y+30);x.moveTo(X0+265,y-10);x.lineTo(X0+265,y+75);x.stroke();
    ['U','L'].forEach((j,ri)=>{const Y=ri?y+58:y+5;TOOTH_NUMBERS_FROM_BACK.forEach((n,i)=>{const kR=j+'R'+n,kL=j+'L'+(9-TOOTH_NUMBERS_FROM_BACK[i]);[[kR,X0+12+i*31,n],[kL,X0+280+i*31,9-TOOTH_NUMBERS_FROM_BACK[i]]].forEach(([k,X,nn])=>{const on=H[g].includes(k);if(on){x.beginPath();x.arc(X+8,Y,15,0,7);x.strokeStyle='#0b3b8c';x.lineWidth=3;x.stroke()}T(nn,X+8,Y,24,700,on?'#0b3b8c':'#a08a3c','center')})})})};
  ch('pon',70,'پونتیک');ch('base',W-600,'پایه');
  y+=150;T('توضیحات :',W-70,y,30,800);if(H.draw){const im=new Image();await new Promise(res=>{im.onload=res;im.onerror=res;im.src=H.draw});const bw=W-140,bh=Hh-y-60,s=Math.min(bw/im.width,bh/im.height);x.drawImage(im,70+(bw-im.width*s)/2,y+20,im.width*s,im.height*s)}
  else for(let i=1;i<7;i++){x.setLineDash([4,10]);x.strokeStyle='#999';x.lineWidth=2;x.beginPath();x.moveTo(70,y+i*70);x.lineTo(W-70,y+i*70);x.stroke();x.setLineDash([])}
  let f=await new Promise(res=>c.toBlob(b=>res(new File([b],'برگه-دستورکار-'+(H.name||'بیمار').replace(/[\\/:*?"<>|]/g,'')+'.png',{type:'image/png'})),'image/png'));
  {const n=listVoiceNoteFiles().length;if(n)try{const im=await createImageBitmap(f),c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);x.direction='rtl';x.textAlign='right';x.textBaseline='middle';
    x.font=`700 28px ${getComputedStyle(document.body).fontFamily}`;x.fillStyle='#0b3b8c';x.fillText('🎙 '+formatNumber(n)+' توضیح صوتی همراه این سفارش',im.width-70,im.height-50);
    f=await new Promise(res=>c.toBlob(b=>res(new File([b],f.name,{type:'image/png'})),'image/png'))}catch(e){}}
  try{const H=labOrderDraft&&labOrderDraft.h9,X=collectLabOrderExtraData(H),tb=Object.keys(X.tbrand);if(!X.txt&&!tb.length)return f;
  const im=await createImageBitmap(f),W=im.width,F=getComputedStyle(document.body).fontFamily||'sans-serif',m=document.createElement('canvas').getContext('2d');m.font=`400 28px ${F}`;
  const wrap=t=>{const out=[];String(t).split('\n').forEach(p=>{let ln='';p.split(/\s+/).forEach(w=>{const tt=ln?ln+' '+w:w;if(m.measureText(tt).width>W-140&&ln){out.push(ln);ln=w}else ln=tt});out.push(ln)});return out};
  const L=[];if(tb.length)L.push(['b','برند هر دندان:'],...wrap(tb.map(k=>convertToothKeyToFdi(k)+': '+X.tbrand[k]).join('   ')).map(s=>['t',s]));if(X.txt)L.push(['b','توضیحات تایپ‌شده:'],...wrap(X.txt).map(s=>['t',s]));
  const c=document.createElement('canvas');c.width=W;c.height=im.height+70+L.length*44;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,c.height);x.drawImage(im,0,0);
  x.direction='rtl';x.textAlign='right';x.textBaseline='middle';x.strokeStyle='#1f4d3a';x.lineWidth=3;x.beginPath();x.moveTo(50,im.height+12);x.lineTo(W-50,im.height+12);x.stroke();
  L.forEach(([k,s],i)=>{x.font=`${k==='b'?800:400} 28px ${F}`;x.fillStyle=k==='b'?'#111':'#0b3b8c';x.fillText(s,W-70,im.height+50+i*44)});
  return await new Promise(res=>c.toBlob(b=>res(new File([b],f.name,{type:'image/png'})),'image/png'))}catch(e){return f}}
