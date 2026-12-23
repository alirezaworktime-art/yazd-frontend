/* one table with a row per brand: only when the two tables by part cannot be made */
function brandTotalsTable(r,title){const T0=totals(r),eb=effBrand(r),rows=needBrand(r)?brandsFor(r).map(b=>({b,s:T0.surg[b.k],p:T0.pros,t:T0.surg[b.k]+T0.pros,c:cashFor(r,T0.surg[b.k],T0.pros)})):[{b:{k:r.brand,n:'جمع کل درمان'},s:T0.surg[eb],p:T0.pros,t:T0.surg[eb]+T0.pros,c:cashFor(r,T0.surg[eb],T0.pros)}];if(!needBrand(r)&&!title)title='جمع کل درمان';const rh=44,h=44+rh*(rows.length+1)+10;
  return {h,draw(cx,top){T(cx,title||'جمع کل درمان به تفکیک برند ایمپلنت',C.R,top+20,{s:23,w:800});const y0=top+44,cols=[C.R,C.R-250,C.R-470,C.R-690,C.R-900,C.L];
    box(cx,C.L,y0,C.R-C.L,rh,'#e6e6e6');['برند ایمپلنت','پارت جراحی','پارت پروتز','جمع کل','پیش‌پرداخت نقد'].forEach((t,i)=>T(cx,t,cols[i]-14,y0+rh/2,{s:18,w:800}));
    rows.forEach((x,i)=>{const y=y0+rh*(i+1),on=x.b.k===r.brand;if(on)box(cx,C.L,y,C.R-C.L,rh,FAINT);
      T(cx,x.b.n+(on?'  (انتخاب بیمار)':''),cols[0]-14,y+rh/2,{s:19,w:on?800:500});[x.s,x.p,x.t,x.c].forEach((v,j)=>T(cx,fa(v),cols[j+1]-14,y+rh/2,{s:j===2?21:19,w:j===2||on?800:400}))});
    box(cx,C.L,y0,C.R-C.L,rh*(rows.length+1),null,RULE,1.2);cols.slice(1,5).forEach(xx=>{cx.fillStyle='#bbb';cx.fillRect(xx,y0,1,rh*(rows.length+1))})}}}
/* surgery part per brand, prosthesis part once (the same for every brand) */
function partTotalsTables(r,title){const T0=totals(r),p=r.pay||{},nb=needBrand(r),eb=effBrand(r),P=T0.pros||0,n1=String(p.opt)==='1'?num(p.n1):1,n3=num(p.n3)||1;
  const brands=nb?brandsFor(r):[{k:eb,n:(BRANDS.find(b=>b.k===eb)||{}).n||'جمع'}];/* td2 #3: only the brands offered for this plan (All on X: Italian, + Korean when allowed) */
  const rows=brands.map(b=>{const S=T0.surg[b.k]||0;return {k:b.k,cells:[b.n+(nb&&b.k===r.brand?'  (انتخاب بیمار)':''),fa(S),fa(pdfCashAmount(r,S,P,'s')),pdfChequeCellText(r,S,fracS(r),n1,p.opt)]}});
  const t1=pdfTableBlock(title||(nb?'الف) جراحی — به تفکیک برند ایمپلنت':'الف) جراحی'),['برند ایمپلنت','جمع پارت جراحی','پرداخت نقدی','چک‌ها'],rows,[200,240,240],row=>nb&&row.k===r.brand);
  if(!P)return t1;const S0=T0.surg[eb]||0;
  const t2=pdfTableBlock('ب) پروتز — در همه‌ی برندها یکسان',['جمع پارت پروتز','پرداخت نقدی','چک‌ها'],[{cells:[fa(P),fa(pdfCashAmount(r,S0,P,'p')),pdfChequeCellText(r,P,fracP(r),n3,'',1)]}],[300,300],null);
  return {h:t1.h+t2.h+6,draw(cx,top){t1.draw(cx,top);t2.draw(cx,top+t1.h+6)}}}
function totalsBlock(r, title) { let b; try { b = partTotalsTables(r, title) } catch (e) { b = brandTotalsTable(r, title) }
  try { if (b && totals(r).pros > 0) { const h0 = b.h, d0 = b.draw; return { h: h0 + 34, draw(cx, top) { d0.call(this, cx, top); T(cx, 'قیمت روکش‌ها به قیمت روز محاسبه خواهند شد.', C.R, top + h0 + 14, { s: 18, w: 700 }) } } } } catch (e) { } return b }

/* the cash share of the other brands; with an agreed percent (payment option 3) it is that percent of the surgery part, without cheques */
function otherBrandsCashLine(r){const t=`برای سایر برندها هم پیش‌پرداخت: ${fa(pctS(r))}٪ پارت جراحی + ${fa(pctP(r))}٪ پارت پروتز (ستون پرداخت نقدی).`;
  try{return pl10O3(r)?`برای سایر برندها هم: ${fa(pl10Pct(r))}٪ پارت جراحی نقد قبل از جراحی (ستون پرداخت نقدی)؛ بقیه بدون چک تا روز قالب‌گیری.`:t}catch(e){return t}}
/* «شرایط پرداخت»: only what the tables above it do not show */
function payBlock(r){const L=[];try{if(needBrand(r))L.push(otherBrandsCashLine(r));{const d=payBlockDates(r);if(d)L.push(d)}
  const T=totals(r);if(T.sgd)L.push(`گاید جراحی: ${PK1_J[T.sgd.j]} — ${fa(T.sgd.n)} × ${fa(T.sgd.a)} = ${fa(T.sgd.amt)} تومان (در پارت جراحی منظور شده)`);
  if(T.gd)L.push(`تخفیف کلی: ${fa(T.gd.d)} تومان از ${PK1_W[T.gd.w]}${T.gd.dS&&T.gd.dP?` (پارت جراحی ${fa(T.gd.dS)} · پارت پروتز ${fa(T.gd.dP)})`:''}${T.gd.why?' — دلیل: '+T.gd.why:''} (در مبالغ بالا کسر شده)`)}catch(e){}
  if(!L.length)return {h:0,draw(){}};return textBlock('شرایط پرداخت',L)}
