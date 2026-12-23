/* ---------- q8: (owner, 2026-11-10) patient PDF — (a) surgery table: brand · surgery part · cash · cheques; (b) prosthesis table: prosthesis part · cash · cheques
   (the prosthesis part is the same for every brand); (c) «مهر و امضای کلینیک» instead of the doctor's; (d) one-month validity note; (e) receipts from the patient (deposit, cash, cheques). ---------- */
/* pdfChequeCellText / pdfCashAmount: q8 base + o3s (option 3: pct% of the surgery part, no cheques) */
function pdfChequeCellText(r,S,frac,n,opt,isP){try{if(pl10O3(r))return S?'بدون چک — مانده تا روز قالب‌گیری':'—'}catch(e){}try{if(!S)return '—';if(!isP&&discOn(r))return '—';if(String(opt)==='3')return 'بدون چک — مانده روز قالب‌گیری';const x=splitPay(S,frac,n||1);if(!x.rest)return '—';const g=[];x.am.forEach(v=>{const l=g[g.length-1];if(l&&l[0]===v)l[1]++;else g.push([v,1])});return g.map(([v,k])=>k>1?`${fa(k)} چک هر کدام ${fa(v)}`:`یک چک ${fa(v)}`).join(' و ')}catch(e){return ''}}
function pdfCashAmount(r,S,P,which){try{if(pl10O3(r))return which==='s'?o3sCash(r,S):0}catch(e){}try{if(which==='s'){if(!S)return 0;const c=splitPay(S,fracS(r),1).c;return discOn(r)?S-planCashDisc(r,S):c}if(!P)return 0;const c=splitPay(P,fracP(r),1).c;return c}catch(e){return 0}}
function pdfTableBlock(title,heads,rows,colsW,bold){const rh=44,h=44+rh*(rows.length+1)+12;return {h,draw(cx,top){T(cx,title,C.R,top+20,{s:22,w:800});const y0=top+44,cols=[C.R];colsW.forEach(w=>cols.push(cols[cols.length-1]-w));cols.push(C.L);
  box(cx,C.L,y0,C.R-C.L,rh,'#e6e6e6');heads.forEach((t,i)=>T(cx,t,cols[i]-14,y0+rh/2,{s:18,w:800}));
  rows.forEach((row,i)=>{const y=y0+rh*(i+1),on=!!(bold&&bold(row,i));if(on)box(cx,C.L,y,C.R-C.L,rh,FAINT);row.cells.forEach((v,j)=>{const c=mctx();const maxW=cols[j]-cols[j+1]-24;const lines=typeof v==='string'&&v.length>22?wrap(c,v,maxW,{s:16}):[String(v)];lines.slice(0,2).forEach((ln,k)=>T(cx,ln,cols[j]-14,y+rh/2+(lines.length>1?(k?12:-10):0),{s:lines.length>1?15:(j===0?19:18),w:on?800:(j===0?700:400)}))})});
  box(cx,C.L,y0,C.R-C.L,rh*(rows.length+1),null,RULE,1.2);cols.slice(1,-1).forEach(xx=>{cx.fillStyle='#bbb';cx.fillRect(xx,y0,1,rh*(rows.length+1))})}}}

/* the text block under the tables keeps only what the tables do not show (other-brand prepayment, cheque dates, guide, global discount) */

/* receipts: the payments recorded in the file (archive PDF) or the deposit taken at the consultation */
function pdfReceiptsRows(r){try{const P=(r.pays||[]).filter(p=>p&&p.st!=='del'&&p.kind!=='tr'&&Number(p.amount)>0);const L=[];
  const tr=(r.pays||[]).filter(p=>p&&p.st==='ok'&&p.kind==='tr').reduce((a,p)=>a+(Number(p.amount)||0),0);/* credit moved from / to another file (owner 2026-12-20): not money received */
  if(P.length||tr){const sum=f=>P.filter(f).reduce((a,p)=>a+(Number(p.amount)||0),0);const dep=sum(p=>p.kind!=='chq'&&/بیعانه/.test(p.note||'')),cash=sum(p=>p.kind!=='chq'&&!/بیعانه/.test(p.note||'')),ok=sum(p=>p.kind==='chq'&&p.st==='ok'),wait=sum(p=>p.kind==='chq'&&p.st==='wait'),bn=sum(p=>p.kind==='chq'&&p.st==='bounce');
    if(dep)L.push('بیعانه: '+fa(dep)+' تومان');if(cash)L.push('نقد / کارتخوان / واریز: '+fa(cash)+' تومان');if(ok)L.push('چک‌های وصول‌شده: '+fa(ok)+' تومان');if(wait)L.push('چک‌های در جریان: '+fa(wait)+' تومان'+(()=>{const d=P.filter(p=>p.kind==='chq'&&p.st==='wait'&&p.due).map(p=>jDay(p.due));return d.length?' (سررسید: '+d.join('، ')+')':''})());if(bn)L.push('چک برگشتی: '+fa(bn)+' تومان');
    if(tr)L.push((tr>0?'انتقال از پرونده‌ی دیگر: ':'انتقال به پرونده‌ی دیگر: ')+fa(Math.abs(tr))+' تومان');
    L.push('جمع دریافتی: '+fa(dep+cash+ok+tr)+' تومان'+(wait?' + '+fa(wait)+' چک در جریان':''))}
  else{const rcv=num((r.pay||{}).rcv);if(rcv>0)L.push('بیعانه‌ی روز مشاوره: '+fa(rcv)+' تومان'+((r.pay||{}).via?' ('+({cash:'اسکناس',pos:'کارتخوان',xfer:'کارت‌به‌کارت / واریز'})[r.pay.via]+')':''))}
  if(!L.length)return null;return textBlock('دریافتی‌ها از بیمار',L)}catch(e){return null}}
/* fetchRecord (payments): merged into surgery/archive.js */
