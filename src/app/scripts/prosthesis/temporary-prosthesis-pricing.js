/* temporary prosthesis — PMMA is chosen tooth by tooth, Essix and denture by jaw (upper / lower), each × its own
   tariff. The manager defines the tariffs in «تنظیمات»; the consultant can change them for one patient.
   (1) plan form «روکش موقت»: teeth = PMMA × price, «Essix — فک» and «دنچر — فک» chips × price per jaw (new forms; a plan that already has a
       temporary row keeps the old single price);
   (2) paper files: treatments «روکش موقت PMMA» (teeth), «روکش موقت Essix» and «روکش موقت دنچر» (jaw);
   (3) paper files «مراحل پروتز»: PMMA steps ask for the teeth, the Essix step for the jaw; every step has a default amount from the tariffs
       (per tooth / per jaw / per session) that can be typed over. */

const TEMPORARY_JAW_LABELS={U:'فک بالا',L:'فک پایین',B:'هر دو فک'},TEMPORARY_JAW_OPTIONS=['بالا','پایین'],LRM_temporaryProsthesisPricing='‎';
const PRT_temporaryProsthesisPricing=k=>{try{return parseNumber((((settings&&settings.prices)||{})[k]||{}).price)}catch(e){return 0}};

/* ===== (1) plan form ===== */
const TEMPORARY_CROWN_SECTION=PLAN_SECTION_BY_ID.tmp;
const hasTemporaryJawPrices=s=>!!(s&&s.ip&&s.ip.m43d);
const countTemporaryJaws=(s,g)=>TEMPORARY_JAW_OPTIONS.filter(o=>s.sel[g+':'+o]).length;
function temporaryProsthesisTotals(s){const pm=teethQty(s,TEMPORARY_CROWN_SECTION),es=countTemporaryJaws(s,1),dn=countTemporaryJaws(s,2),pp=parseNumber(s.price),pe=parseNumber(s.ip.es),pd=parseNumber(s.ip.dn);return {pm,es,dn,pp,pe,pd,sum:pm*pp+es*pe+dn*pd}}
function sync_temporaryProsthesisPricing(s){const c=temporaryProsthesisTotals(s);s.sel['0:PMMA']=c.pm>0;s.sel['0:Essix']=c.es>0;s.sel['0:دنچر']=c.dn>0;return c}
const isTemporarySectionUsed=v=>{if(!v||typeof v!=='object')return false;const sel=Array.isArray(v.sel)?v.sel:Object.keys(v.sel||{}).filter(k=>v.sel[k]);return sel.length>0||parseNumber((v.jc||{}).U)>0||parseNumber((v.jc||{}).L)>0||parseNumber(v.cnt)>0};
const mark_temporaryProsthesisPricing=s=>{try{if(s&&s.tmp&&s.tmp.ip){s.tmp.ip.m43d='1';if(!s.tmp.ip.es)s.tmp.ip.es=fmtInput(String(PRT_temporaryProsthesisPricing('tmp_es')||''));if(!s.tmp.ip.dn)s.tmp.ip.dn=fmtInput(String(PRT_temporaryProsthesisPricing('tmp_dn')||''))}}catch(e){}};
/* a plan that is not finally approved and has nothing in «روکش موقت» yet moves to the new way */
function markOpenPlanTemporaryProsthesisPricing(r){try{if(r&&r.status!=='confirmed'&&r.status!=='modified')[r.s,r.s2].concat(r.sx||[]).forEach(S=>{if(S&&S.tmp&&!hasTemporaryJawPrices(S.tmp)&&!isTemporarySectionUsed(S.tmp))mark_temporaryProsthesisPricing(S)})}catch(e){}}

function applyTemporaryProsthesisTotals(r,x,o){try{if(x&&x.id==='tmp'&&r&&r.s&&hasTemporaryJawPrices(r.s.tmp)){const c=sync_temporaryProsthesisPricing(r.s.tmp);o.flat=c.sum;o.m43d=c}}catch(e){console.error('m43d',e)}}

/* the plan form's chips of «روکش موقت»; null = the section has nothing special */
function temporaryProsthesisChipsHTML(x){try{if(x&&x.id==='tmp'&&x.groups&&x.groups.length===3){const s=getActiveSections().tmp;
    if(!hasTemporaryJawPrices(s))return chipGroupsHTML(Object.assign({},x,{groups:[x.groups[0]]}));
    const h=chipGroupsHTML(x),i=h.indexOf('<div class="grp">',5);return '<p class="note">PMMA: دندان‌ها را روی شکل بزنید (دندان‌به‌دندان). Essix و دنچر: فک را انتخاب کنید.</p>'+(i>0?h.slice(i):h)}}catch(e){console.error('m43d chips',e)}return null}

function addTemporaryProsthesisPriceInputs(x,h){try{if(x&&x.id==='tmp'&&h&&!surgeryDay){const s=getActiveSections().tmp;if(hasTemporaryJawPrices(s)){
    h=h.replace('قیمت هر واحد','قیمت PMMA هر واحد');
    h='<div class="m43dp">'+h+`<label class="f">قیمت Essix هر فک<input class="price" inputmode="numeric" data-ip="tmp" data-ik="es" value="${esc(s.ip.es||'')}"></label><label class="f">قیمت دنچر هر فک<input class="price" inputmode="numeric" data-ip="tmp" data-ik="dn" value="${esc(s.ip.dn||'')}"></label></div><div class="calc" id="m43dCalc"></div>`}}}catch(e){console.error('m43d price',e)}return h}

const parts_temporaryProsthesisPricing=c=>[[c.pm,c.pp,'PMMA','واحد'],[c.es,c.pe,'Essix','فک'],[c.dn,c.pd,'دنچر','فک']].filter(a=>a[0]>0);
function showTemporaryProsthesisCalcLine(){try{const el=document.getElementById('m43dCalc');if(el&&typeof getActiveSections==='function'){const s=getActiveSections().tmp;if(hasTemporaryJawPrices(s)){const c=temporaryProsthesisTotals(s),P=parts_temporaryProsthesisPricing(c);
    el.innerHTML=P.length?P.map(a=>`${a[2]}: <bdi class="pl9m" dir="ltr">${formatNumber(a[0])} × ${formatNumber(a[1])}</bdi> = <b>${formatNumber(a[0]*a[1])}</b>`).join(' · ')+(P.length>1?` · جمع <b>${formatNumber(c.sum)}</b>`:''):''}}}catch(e){console.error('m43d calc',e)}}

function temporaryProsthesisPriceLines(r,x,L){try{if(x&&x.id==='tmp'&&r&&r.s&&hasTemporaryJawPrices(r.s.tmp)){const c=sync_temporaryProsthesisPricing(r.s.tmp),P=parts_temporaryProsthesisPricing(c);L=[];
    P.forEach(a=>{if(a[1])L.push({t:`${a[2]}: ${LRM_temporaryProsthesisPricing}${formatNumber(a[0])} ${a[3]} × ${formatNumber(a[1])}`,c:'#444',s:17})});if(c.sum)L.push({t:formatNumber(c.sum),b:1});
    try{const cx=getPdfMeasureContext(),W=PDF_COLUMNS.priceW-28;L.forEach(o=>{let z=o.s||20;while(z>10&&measurePdfTextWidth(cx,o.t,{s:z,w:o.b?800:400})>W)z--;o.s=z})}catch(e){}}}catch(e){console.error('m43d pdf',e)}return L}

/* PDF: a plan on the old price shows only the old «نوع» line */
function isOldPriceTemporaryProsthesisRow(r,x){return !!(x&&x.id==='tmp'&&x.groups&&x.groups.length===3&&r&&r.s&&!hasTemporaryJawPrices(r.s.tmp))}
