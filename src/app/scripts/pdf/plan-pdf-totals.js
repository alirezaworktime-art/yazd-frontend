/* one table with a row per brand: only when the two tables by part cannot be made */
function brandTotalsTable(r,title){const T0=calcPlanTotals(r),eb=getEffectiveBrand(r),rows=needBrand(r)?brandsFor(r).map(b=>{const x=brandColumnParts(r,b.k,T0);return {b,s:x.S,p:x.P,t:x.S+x.P,c:cashFor(r,x.S,x.P)}}):[{b:{k:r.brand,n:'جمع کل درمان'},s:T0.surg[eb],p:T0.pros,t:T0.surg[eb]+T0.pros,c:cashFor(r,T0.surg[eb],T0.pros)}];if(!needBrand(r)&&!title)title='جمع کل درمان';const rh=44,h=44+rh*(rows.length+1)+10;
  return {h,draw(cx,top){drawPdfText(cx,title||'جمع کل درمان به تفکیک برند ایمپلنت',PDF_COLUMNS.R,top+20,{s:23,w:800});const y0=top+44,cols=[PDF_COLUMNS.R,PDF_COLUMNS.R-250,PDF_COLUMNS.R-470,PDF_COLUMNS.R-690,PDF_COLUMNS.R-900,PDF_COLUMNS.L];
    drawPdfBox(cx,PDF_COLUMNS.L,y0,PDF_COLUMNS.R-PDF_COLUMNS.L,rh,'#e6e6e6');['برند ایمپلنت','پارت جراحی','پارت پروتز','جمع کل','پیش‌پرداخت نقد'].forEach((t,i)=>drawPdfText(cx,t,cols[i]-14,y0+rh/2,{s:18,w:800}));
    rows.forEach((x,i)=>{const y=y0+rh*(i+1),on=x.b.k===r.brand;if(on)drawPdfBox(cx,PDF_COLUMNS.L,y,PDF_COLUMNS.R-PDF_COLUMNS.L,rh,PDF_FAINT_COLOR);
      drawPdfText(cx,x.b.n+(on?'  (انتخاب بیمار)':''),cols[0]-14,y+rh/2,{s:19,w:on?800:500});[x.s,x.p,x.t,x.c].forEach((v,j)=>drawPdfText(cx,formatNumber(v),cols[j+1]-14,y+rh/2,{s:j===2?21:19,w:j===2||on?800:400}))});
    drawPdfBox(cx,PDF_COLUMNS.L,y0,PDF_COLUMNS.R-PDF_COLUMNS.L,rh*(rows.length+1),null,PDF_RULE_COLOR,1.2);cols.slice(1,5).forEach(xx=>{cx.fillStyle='#bbb';cx.fillRect(xx,y0,1,rh*(rows.length+1))})}}}
/* surgery part per brand, prosthesis part once (the same for every brand); a row per brand there too when the parts differ by brand (brandColumnParts) */
function partTotalsTables(r,title){const T0=calcPlanTotals(r),p=r.pay||{},nb=needBrand(r),eb=getEffectiveBrand(r),P=T0.pros||0,n1=String(p.opt)==='1'?parseNumber(p.n1):1,n3=parseNumber(p.n3)||1;
  const brands=nb?brandsFor(r):[{k:eb,n:(BRANDS.find(b=>b.k===eb)||{}).n||'جمع'}];/* only the brands offered for this plan (All on X: Italian, + Korean when allowed) */
  const parts=brands.map(b=>Object.assign({b},nb?brandColumnParts(r,b.k,T0):{S:T0.surg[b.k]||0,P})),byBrand=parts.some(x=>x.P!==parts[0].P);
  const rows=parts.map(({b,S,P})=>({k:b.k,cells:[b.n+(nb&&b.k===r.brand?'  (انتخاب بیمار)':''),formatNumber(S),formatNumber(pdfCashAmount(r,S,P,'s')),pdfChequeCellText(r,S,getSurgeryCashFractionOrAmount(r),n1,p.opt)]}));
  const t1=pdfTableBlock(title||(nb?'الف) جراحی — به تفکیک برند ایمپلنت':'الف) جراحی'),['برند ایمپلنت','جمع پارت جراحی','پرداخت نقدی','چک‌ها'],rows,[200,240,240],row=>nb&&row.k===r.brand);
  if(!P)return t1;const S0=T0.surg[eb]||0;
  const t2=byBrand?pdfTableBlock('ب) پروتز — به تفکیک برند ایمپلنت',['برند ایمپلنت','جمع پارت پروتز','پرداخت نقدی','چک‌ها'],parts.map(x=>({k:x.b.k,cells:[x.b.n,formatNumber(x.P),formatNumber(pdfCashAmount(r,x.S,x.P,'p')),pdfChequeCellText(r,x.P,getProsthesisCashFractionOrAmount(r),n3,'',1)]})),[200,240,240],null)
    :pdfTableBlock('ب) پروتز — در همه‌ی برندها یکسان',['جمع پارت پروتز','پرداخت نقدی','چک‌ها'],[{cells:[formatNumber(P),formatNumber(pdfCashAmount(r,S0,P,'p')),pdfChequeCellText(r,P,getProsthesisCashFractionOrAmount(r),n3,'',1)]}],[300,300],null);
  return {h:t1.h+t2.h+6,draw(cx,top){t1.draw(cx,top);t2.draw(cx,top+t1.h+6)}}}
function totalsBlock(r, title) { let b; try { b = partTotalsTables(r, title) } catch (e) { b = brandTotalsTable(r, title) }
  try { if (b && calcPlanTotals(r).pros > 0) { const h0 = b.h, d0 = b.draw; return { h: h0 + 34, draw(cx, top) { d0.call(this, cx, top); drawPdfText(cx, 'قیمت روکش‌ها به قیمت روز محاسبه خواهند شد.', PDF_COLUMNS.R, top + h0 + 14, { s: 18, w: 700 }) } } } } catch (e) { } return b }

/* the cash share of the other brands; with an agreed percent (payment option 3) it is that percent of the surgery part, without cheques */
function otherBrandsCashLine(r){const t=`برای سایر برندها هم پیش‌پرداخت: ${formatNumber(getSurgeryCashPercent(r))}٪ پارت جراحی + ${formatNumber(getProsthesisCashPercent(r))}٪ پارت پروتز (ستون پرداخت نقدی).`;
  try{return isPartialCashOption(r)?`برای سایر برندها هم: ${formatPlainPercent(getPartialCashPercent(r))}٪ پارت جراحی نقد قبل از جراحی (ستون پرداخت نقدی)؛ بقیه بدون چک تا روز قالب‌گیری.`:t}catch(e){return t}}
/* «شرایط پرداخت»: only what the tables above it do not show */
function buildPaymentTermsPdfBlock(r){const L=[];try{if(needBrand(r))L.push(otherBrandsCashLine(r));{const d=buildChequeDatesText(r);if(d)L.push(d)}
  {const D=needBrand(r)&&r.brand==='ref'?null:surgeryCashDiscountParts(r);if(D)L.push(`${cashDiscountLabel(D.pct)}: ${formatNumber(D.disc)} تومان از ${SURGERY_COST_LABEL} (${formatNumber(D.gross)})؛ ${SURGERY_PAYABLE_LABEL}: ${formatNumber(D.net)} تومان`)}
  const T=calcPlanTotals(r);if(T.sgd)L.push(`گاید جراحی: ${SURGICAL_GUIDE_JAW_LABELS[T.sgd.j]} — ${formatNumber(T.sgd.n)} × ${formatNumber(T.sgd.a)} = ${formatNumber(T.sgd.amt)} تومان (در پارت جراحی منظور شده)`);
  /* its split between the two parts is printed only when it is one split: with the brand not chosen each brand has its own (the tables above) */
  if(T.gd)L.push(`تخفیف کلی: ${formatNumber(T.gd.d)} تومان از ${DISCOUNT_SHARE_LABELS[T.gd.w]}${T.gd.dS&&T.gd.dP&&!(needBrand(r)&&brandsFor(r).some(b=>brandColumnParts(r,b.k,T).P!==T.pros))?` (پارت جراحی ${formatNumber(T.gd.dS)} · پارت پروتز ${formatNumber(T.gd.dP)})`:''}${T.gd.why?' — دلیل: '+T.gd.why:''} (در مبالغ بالا کسر شده)`)}catch(e){}
  if(!L.length)return {h:0,draw(){}};return textBlock('شرایط پرداخت',L)}
