/* ---------- owner, 2026-11-17: «موارد خاص» in the implant row are priced by their own brand — each special tooth × the tariff of its brand group
   (e.g. Root), the other implants × the tariff of the plan's brand.
   Only a special row on a tooth that is selected in the implant row and whose brand is known counts. The split is shown as «count × tariff» in the
   form and in the PDF. Plans that are already finally approved keep the price they were approved with. ---------- */

const implantBrandGroup=b=>{b=String(b||'').trim();if(!b)return '';try{const C=settings.catalog||[];const c=C.find(c=>((c.b||'')+(c.sys?' '+c.sys:'')).trim()===b)||C.find(c=>c.b===b)||C.find(c=>c.b&&b.toLowerCase().startsWith(String(c.b).toLowerCase()+' '));if(c&&c.g)return c.g}catch(e){}
  return /root|روت/i.test(b)?'rt':/jd/i.test(b)?'it':/avita|اویتا|آویتا/i.test(b)?'ir':/stra?uman|اشترومن|استرومن/i.test(b)?'sw':''};
const getSpecialImplantGroupName=g=>{const b=BRANDS.find(x=>x.k===g);return b?b.n:g};
/* one special price per tooth, for both rules (price group here, kind in special-implant-types.js): the first row of a selected tooth whose price is known
   counts and a later row of that tooth is not priced. A zygoma / nasal / pterygoid row is known by its own tariff, any other row by the tariff of its
   price group. Rows: {ty, p} or {g, p}.
   Which plans follow it: the mark imp.ip.spone, put on with imp.ip.m43 while the plan is not finally approved. A plan approved without it keeps the count it
   was approved with: each rule with its own list of teeth already counted, so two rows on one tooth can both be priced */
const hasOneSpecialPricePerTooth=s=>!!(s&&s.ip&&s.ip.spone);
function listPricedSpecialRows(s){const L=[],seen={};(s.sp||[]).forEach(r=>{if(!r||!r.k||!isTooth(r.k)||!s.sel||!s.sel[r.k]||seen[r.k])return;
  const ty=detectSpecialImplantType(r.b);if(ty==='z'||ty==='n'||ty==='t'){const p=parseNumber(s.ip['sp'+ty]);if(p){seen[r.k]=1;L.push({ty,p});return}}
  const g=implantBrandGroup(r.b);if(!g||!parseNumber(s.bp[g]))return;seen[r.k]=1;L.push({g,p:parseNumber(s.bp[g])})});return L}
/* {n, by:{group:count}, sum} for the special rows that change the price */
function brandGroupImplantMix(s){const o={n:0,by:{},sum:0};try{if(!s||!s.ip||!s.ip.m43)return o;const add=(g,p)=>{o.n++;o.by[g]=(o.by[g]||0)+1;o.sum+=p};
  if(hasOneSpecialPricePerTooth(s)){listPricedSpecialRows(s).forEach(r=>{if(r.g)add(r.g,r.p)});return o}
  const seen={};(s.sp||[]).forEach(r=>{if(!r||!r.k||!isTooth(r.k)||!s.sel||!s.sel[r.k]||seen[r.k])return;const g=implantBrandGroup(r.b);if(!g||!parseNumber(s.bp[g]))return;seen[r.k]=1;add(g,parseNumber(s.bp[g]))})}catch(e){}return o}
/* which plans use this rule: every form that is not finally approved yet; an approved plan keeps the price it was approved with
   (the marks travel with the plan in imp.ip: m43, and spone for one special price per tooth) */
function markSpecialBrandPricing(S){try{S.imp.ip.m43='1';S.imp.ip.spone='1'}catch(e){}}
/* a third plan and after, and a plan put back from «طرح‌های دیگر» (consultant/alternative-plans.js; it was not the agreed one): one price per tooth where
   special rows are priced at all */
const markOneSpecialPricePerTooth=S=>{if(S&&S.imp&&S.imp.ip&&S.imp.ip.m43)S.imp.ip.spone='1'};
function markOpenPlanSpecialBrandPricing(r){try{if(r&&r.status!=='confirmed'&&r.status!=='modified'){if(r.s&&r.s.imp)markSpecialBrandPricing(r.s);if(r.s2&&r.s2.imp&&r.s2.imp.ip)markSpecialBrandPricing(r.s2);
  (r.sx||[]).forEach(markOneSpecialPricePerTooth)}}catch(e){}}
/* a copy kept aside and put back on its file (plan/stale-plan-draft.js) is counted as the file is: by the present rule while the plan is not agreed (whatever
   the page that made the copy counted), by the agreed plan's own mark after */
function takeSpecialPriceRuleOfFile(r,file){try{if(file.status!=='confirmed'&&file.status!=='modified'){markOpenPlanSpecialBrandPricing(r);return}
  const F=[file.s].concat(file.sx||[]);[r.s].concat(r.sx||[]).forEach((S,i)=>{const o=F[i]||F[0];if(S&&S.imp&&S.imp.ip)S.imp.ip.spone=hasOneSpecialPricePerTooth(o&&o.imp)?'1':''})}catch(e){}}

const listSpecialImplantPriceParts=(s,M)=>Object.keys(M.by).map(g=>`${getSpecialImplantGroupName(g)} ${formatNumber(M.by[g])} × ${formatNumber(parseNumber(s.bp[g]))}`);
function applySpecialBrandTotals(r,x,o){try{if(x&&x.id==='imp'&&x.price==='brandUnit'&&r&&r.s&&r.s.imp){const s=r.s.imp,M=brandGroupImplantMix(s);
    if(M.n){BRANDS.forEach(b=>{o.brand[b.k]+=M.sum-M.n*parseNumber(s.bp[b.k])});o.m43={n:M.n,by:M.by,sum:M.sum}}}}catch(e){console.error('m43a',e)}}

/* the form: «count × tariff» per brand with the special ones apart */
function showSpecialBrandCalcLine(){try{const el=document.getElementById('calc_imp');if(el&&typeof getActiveSections==='function'){const S=getActiveSections(),s=S&&S.imp,M=s?brandGroupImplantMix(s):{n:0};
    if(M.n){const pv={s:S,brand:planForm.brand,pay:planForm.pay},x=PLAN_SECTION_BY_ID.imp,q=getSectionQuantity(s,x),rt=calcSectionTotals(pv,x),sp=listSpecialImplantPriceParts(s,M).join(' + ');
      el.innerHTML='<span class="pl9bl">'+BRANDS.map(b=>`<span>${b.n}: <bdi class="pl9m" dir="ltr">${formatNumber(Math.max(0,q-M.n))} × ${formatNumber(parseNumber(s.bp[b.k]))}</bdi> + خاص${buildUncoverSuffix(pv,x)} = <b>${formatNumber(rt.brand[b.k])}</b></span>`).join('')+'</span>'+
        `<br><span class="m43sp">موارد خاص با تعرفه‌ی برند خودشان: <bdi dir="ltr">${esc(sp)}</bdi> = <b>${formatNumber(M.sum)}</b></span>`+(rt.pros?`<br>روکش روی پایه‌ها (پارت پروتز): <bdi class="pl9m" dir="ltr">${formatNumber(q)} × ${formatNumber(parseNumber(S.crw.price))}</bdi> = <b>${formatNumber(rt.pros)}</b>`:'')}}}catch(e){console.error('m43a calc',e)}}

/* the PDF price column */
function splitSpecialBrandPriceLines(r,x,L){try{if(x&&x.id==='imp'&&Array.isArray(L)&&r&&r.s&&r.s.imp){const s=r.s.imp,M=brandGroupImplantMix(s);if(M.n){const q=getSectionQuantity(s,x),rt=calcSectionTotals(r,x),LRM='‎';let last=-1;
    L=L.map((o,i)=>{const b=BRANDS.find(b=>typeof o.t==='string'&&o.t.startsWith(b.n+': '));if(!b)return o;last=i;return Object.assign({},o,{t:`${b.n}: ${LRM}${formatNumber(Math.max(0,q-M.n))} × ${formatNumber(parseNumber(s.bp[b.k]))} + خاص${buildUncoverSuffix(r,x)} = ${formatNumber(rt.brand[b.k])}`})});
    if(last>=0){const add=listSpecialImplantPriceParts(s,M).map(t=>({t:'خاص: '+LRM+t,c:'#444',s:16}));L.splice(last+1,0,...add);
      try{const c=getPdfMeasureContext(),W=PDF_COLUMNS.priceW-28;L.forEach(o=>{let z=o.s||20;while(z>10&&measurePdfTextWidth(c,o.t,{s:z,w:o.b?800:400})>W)z--;o.s=z})}catch(e){}}}}}catch(e){console.error('m43a pdf',e)}return L}
