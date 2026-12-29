/* ---------- owner, 2026-11-17: «موارد خاص» in the implant row are priced by their own brand — each special tooth × the tariff of its brand group
   (e.g. Root), the other implants × the tariff of the plan's brand.
   Only a special row on a tooth that is selected in the implant row and whose brand is known counts. The split is shown as «count × tariff» in the
   form and in the PDF. Plans that are already finally approved keep the price they were approved with. ---------- */

const brandGroupByName=b=>/root|روت/i.test(b)?'rt':/jd/i.test(b)?'it':/avita|اویتا|آویتا/i.test(b)?'ir':/stra?uman|اشترومن|استرومن/i.test(b)?'sw':'';
/* the catalogue row of a name written in one piece: brand and system, else the brand alone, else a name that starts with the brand */
const findCatalogRowByName=(b,C)=>{b=normalizeBrandText(b);return b?C.find(c=>normalizeBrandText([c.b,c.sys].filter(Boolean).join(' '))===b)||C.find(c=>normalizeBrandText(c.b)===b)||C.find(c=>c.b&&b.startsWith(normalizeBrandText(c.b)+' ')):undefined};
/* the built-in group of a special row, from its name: the kinds of the list, the known names, then the catalogue. Never an added group: a group or a brand added or moved later must not move an agreed plan */
const implantBrandGroup=b=>{b=String(b||'').trim();if(!b)return '';const t=SPECIAL_IMPLANT_TYPES.find(x=>x[0]===b);if(t)return SPECIAL_IMPLANT_TYPE_NAMES[t[1]]?'':t[1];
  return brandGroupByName(b)||(findCatalogRowByName(b,((settings&&settings.catalog)||[]).filter(c=>c&&c.g&&!isOwnBrandGroup(c.g)))||{}).g||''};
/* a special row belongs to an added group only by the key stored when it was picked from the list (r.g) */
const getSpecialRowGroup=r=>isOwnBrandGroup(r&&r.g)?r.g:implantBrandGroup(r&&r.b);
const getSpecialRowType=r=>isOwnBrandGroup(r&&r.g)?'':detectSpecialImplantType(r&&r.b);
/* {n, by:{group:count}, sum} for the special rows that change the price */
function brandGroupImplantMix(s){const o={n:0,by:{},sum:0};try{if(!s||!s.ip||!s.ip.m43)return o;const seen={};(s.sp||[]).forEach(r=>{if(!r||!r.k||!isTooth(r.k)||!s.sel||!s.sel[r.k]||seen[r.k])return;const g=getSpecialRowGroup(r);if(!g||!parseNumber(s.bp[g]))return;seen[r.k]=1;o.n++;o.by[g]=(o.by[g]||0)+1;o.sum+=parseNumber(s.bp[g])})}catch(e){}return o}
/* which plans use this rule: every form that is not finally approved yet; an approved plan keeps the price it was approved with
   (the mark travels with the plan in imp.ip.m43) */
function markSpecialBrandPricing(S){try{S.imp.ip.m43='1'}catch(e){}}
function markOpenPlanSpecialBrandPricing(r){try{if(r&&r.status!=='confirmed'&&r.status!=='modified'){if(r.s&&r.s.imp)r.s.imp.ip.m43='1';if(r.s2&&r.s2.imp&&r.s2.imp.ip)r.s2.imp.ip.m43='1'}}catch(e){}}

const listSpecialImplantPriceParts=(s,M)=>Object.keys(M.by).map(g=>`${getBrandGroupName(g)} ${formatNumber(M.by[g])} × ${formatNumber(parseNumber(s.bp[g]))}`);
function applySpecialBrandTotals(r,x,o){try{if(x&&x.id==='imp'&&x.price==='brandUnit'&&r&&r.s&&r.s.imp){const s=r.s.imp,M=brandGroupImplantMix(s);
    if(M.n){BRANDS.forEach(b=>{o.brand[b.k]+=M.sum-M.n*parseNumber(s.bp[b.k])});o.m43={n:M.n,by:M.by,sum:M.sum}}}}catch(e){console.error('m43a',e)}}

/* the form: «count × tariff» per brand with the special ones apart */
function showSpecialBrandCalcLine(){try{const el=document.getElementById('calc_imp');if(el&&typeof getActiveSections==='function'){const S=getActiveSections(),s=S&&S.imp,M=s?brandGroupImplantMix(s):{n:0};
    if(M.n){const pv={s:S,brand:planForm.brand,pay:planForm.pay},x=PLAN_SECTION_BY_ID.imp,q=getSectionQuantity(s,x),rt=calcSectionTotals(pv,x),sp=listSpecialImplantPriceParts(s,M).join(' + ');
      el.innerHTML='<span class="pl9bl">'+listOfferedBrandGroups(pv).map(b=>`<span>${esc(b.n)}: <bdi class="pl9m" dir="ltr">${formatNumber(Math.max(0,q-M.n))} × ${formatNumber(parseNumber(s.bp[b.k]))}</bdi> + خاص${buildUncoverSuffix(pv,x)} = <b>${formatNumber(rt.brand[b.k])}</b></span>`).join('')+'</span>'+
        `<br><span class="m43sp">موارد خاص با تعرفه‌ی برند خودشان: <bdi dir="ltr">${esc(sp)}</bdi> = <b>${formatNumber(M.sum)}</b></span>`+(rt.pros?`<br>روکش روی پایه‌ها (پارت پروتز): <bdi class="pl9m" dir="ltr">${formatNumber(q)} × ${formatNumber(parseNumber(S.crw.price))}</bdi> = <b>${formatNumber(rt.pros)}</b>`:'')}}}catch(e){console.error('m43a calc',e)}}

/* a special row of an added group without a tariff in this plan is counted with the brand of the plan: said under the row, never silent */
function warnUnpricedSpecialGroups(){try{const el=document.getElementById('calc_imp'),s=el&&getActiveSections().imp;if(!s)return;const L=[...new Set((s.sp||[]).filter(r=>r&&s.sel[r.k]).map(getSpecialRowGroup).filter(g=>isOwnBrandGroup(g)&&!parseNumber(s.bp[g])))];
  if(L.length)el.insertAdjacentHTML('beforeend',`<br><span class="m43sp">تعرفه‌ی گروه ${esc(L.map(getBrandGroupName).join('، '))} نوشته نشده؛ این دندان‌ها فعلاً با برند طرح حساب شده‌اند.</span>`)}catch(e){console.error(e)}}

/* the PDF price column */
function splitSpecialBrandPriceLines(r,x,L){try{if(x&&x.id==='imp'&&Array.isArray(L)&&r&&r.s&&r.s.imp){const s=r.s.imp,M=brandGroupImplantMix(s);if(M.n){const q=getSectionQuantity(s,x),rt=calcSectionTotals(r,x),LRM='‎';let last=-1;
    L=L.map((o,i)=>{const b=BRANDS.find(b=>typeof o.t==='string'&&o.t.startsWith(b.n+': '));if(!b)return o;last=i;return Object.assign({},o,{t:`${b.n}: ${LRM}${formatNumber(Math.max(0,q-M.n))} × ${formatNumber(parseNumber(s.bp[b.k]))} + خاص${buildUncoverSuffix(r,x)} = ${formatNumber(rt.brand[b.k])}`})});
    if(last>=0){const add=listSpecialImplantPriceParts(s,M).map(t=>({t:'خاص: '+LRM+t,c:'#444',s:16}));L.splice(last+1,0,...add);
      try{const c=getPdfMeasureContext(),W=PDF_COLUMNS.priceW-28;L.forEach(o=>{let z=o.s||20;while(z>10&&measurePdfTextWidth(c,o.t,{s:z,w:o.b?800:400})>W)z--;o.s=z})}catch(e){}}}}}catch(e){console.error('m43a pdf',e)}return L}
