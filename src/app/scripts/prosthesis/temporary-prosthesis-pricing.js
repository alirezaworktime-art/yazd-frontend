/* temporary prosthesis — PMMA is chosen tooth by tooth, Essix and denture by jaw (upper / lower), each × its own
   tariff. The manager defines the tariffs in «تنظیمات»; the consultant can change them for one patient.
   (1) plan form «روکش موقت»: teeth = PMMA × price, «Essix — فک» and «دنچر — فک» chips × price per jaw (new forms; a plan that already has a
       temporary row keeps the old single price);
   (2) paper files: treatments «روکش موقت PMMA» (teeth), «روکش موقت Essix» and «روکش موقت دنچر» (jaw);
   (3) paper files «مراحل پروتز»: PMMA steps ask for the teeth, the Essix step for the jaw; every step has a default amount from the tariffs
       (per tooth / per jaw / per session) that can be typed over. */

const JW_temporaryProsthesisPricing={U:'فک بالا',L:'فک پایین',B:'هر دو فک'},JO_temporaryProsthesisPricing=['بالا','پایین'],LRM_temporaryProsthesisPricing='‎';
const PRT_temporaryProsthesisPricing=k=>{try{return num((((SET&&SET.prices)||{})[k]||{}).price)}catch(e){return 0}};

/* ===== (1) plan form ===== */
const T_temporaryProsthesisPricing=SEC.tmp;
const hasTemporaryJawPrices=s=>!!(s&&s.ip&&s.ip.m43d);
const jw_temporaryProsthesisPricing=(s,g)=>JO_temporaryProsthesisPricing.filter(o=>s.sel[g+':'+o]).length;
function temporaryProsthesisTotals(s){const pm=teethQty(s,T_temporaryProsthesisPricing),es=jw_temporaryProsthesisPricing(s,1),dn=jw_temporaryProsthesisPricing(s,2),pp=num(s.price),pe=num(s.ip.es),pd=num(s.ip.dn);return {pm,es,dn,pp,pe,pd,sum:pm*pp+es*pe+dn*pd}}
function sync_temporaryProsthesisPricing(s){const c=temporaryProsthesisTotals(s);s.sel['0:PMMA']=c.pm>0;s.sel['0:Essix']=c.es>0;s.sel['0:دنچر']=c.dn>0;return c}
const used=v=>{if(!v||typeof v!=='object')return false;const sel=Array.isArray(v.sel)?v.sel:Object.keys(v.sel||{}).filter(k=>v.sel[k]);return sel.length>0||num((v.jc||{}).U)>0||num((v.jc||{}).L)>0||num(v.cnt)>0};
const mark_temporaryProsthesisPricing=s=>{try{if(s&&s.tmp&&s.tmp.ip){s.tmp.ip.m43d='1';if(!s.tmp.ip.es)s.tmp.ip.es=fmtInput(String(PRT_temporaryProsthesisPricing('tmp_es')||''));if(!s.tmp.ip.dn)s.tmp.ip.dn=fmtInput(String(PRT_temporaryProsthesisPricing('tmp_dn')||''))}}catch(e){}};
/* a plan that is not finally approved and has nothing in «روکش موقت» yet moves to the new way */
function markOpenPlanTemporaryProsthesisPricing(r){try{if(r&&r.status!=='confirmed'&&r.status!=='modified')[r.s,r.s2].concat(r.sx||[]).forEach(S=>{if(S&&S.tmp&&!hasTemporaryJawPrices(S.tmp)&&!used(S.tmp))mark_temporaryProsthesisPricing(S)})}catch(e){}}

function applyTemporaryProsthesisTotals(r,x,o){try{if(x&&x.id==='tmp'&&r&&r.s&&hasTemporaryJawPrices(r.s.tmp)){const c=sync_temporaryProsthesisPricing(r.s.tmp);o.flat=c.sum;o.m43d=c}}catch(e){console.error('m43d',e)}}

/* the plan form's chips of «روکش موقت»; null = the section has nothing special */
function temporaryProsthesisChipsHTML(x){try{if(x&&x.id==='tmp'&&x.groups&&x.groups.length===3){const s=AS().tmp;
    if(!hasTemporaryJawPrices(s))return chipGroupsHTML(Object.assign({},x,{groups:[x.groups[0]]}));
    const h=chipGroupsHTML(x),i=h.indexOf('<div class="grp">',5);return '<p class="note">PMMA: دندان‌ها را روی شکل بزنید (دندان‌به‌دندان). Essix و دنچر: فک را انتخاب کنید.</p>'+(i>0?h.slice(i):h)}}catch(e){console.error('m43d chips',e)}return null}

function addTemporaryProsthesisPriceInputs(x,h){try{if(x&&x.id==='tmp'&&h&&!SURG){const s=AS().tmp;if(hasTemporaryJawPrices(s)){
    h=h.replace('قیمت هر واحد','قیمت PMMA هر واحد');
    h='<div class="m43dp">'+h+`<label class="f">قیمت Essix هر فک<input class="price" inputmode="numeric" data-ip="tmp" data-ik="es" value="${esc(s.ip.es||'')}"></label><label class="f">قیمت دنچر هر فک<input class="price" inputmode="numeric" data-ip="tmp" data-ik="dn" value="${esc(s.ip.dn||'')}"></label></div><div class="calc" id="m43dCalc"></div>`}}}catch(e){console.error('m43d price',e)}return h}

const parts_temporaryProsthesisPricing=c=>[[c.pm,c.pp,'PMMA','واحد'],[c.es,c.pe,'Essix','فک'],[c.dn,c.pd,'دنچر','فک']].filter(a=>a[0]>0);
function showTemporaryProsthesisCalcLine(){try{const el=document.getElementById('m43dCalc');if(el&&typeof AS==='function'){const s=AS().tmp;if(hasTemporaryJawPrices(s)){const c=temporaryProsthesisTotals(s),P=parts_temporaryProsthesisPricing(c);
    el.innerHTML=P.length?P.map(a=>`${a[2]}: <bdi class="pl9m" dir="ltr">${fa(a[0])} × ${fa(a[1])}</bdi> = <b>${fa(a[0]*a[1])}</b>`).join(' · ')+(P.length>1?` · جمع <b>${fa(c.sum)}</b>`:''):''}}}catch(e){console.error('m43d calc',e)}}

function temporaryProsthesisPriceLines(r,x,L){try{if(x&&x.id==='tmp'&&r&&r.s&&hasTemporaryJawPrices(r.s.tmp)){const c=sync_temporaryProsthesisPricing(r.s.tmp),P=parts_temporaryProsthesisPricing(c);L=[];
    P.forEach(a=>{if(a[1])L.push({t:`${a[2]}: ${LRM_temporaryProsthesisPricing}${fa(a[0])} ${a[3]} × ${fa(a[1])}`,c:'#444',s:17})});if(c.sum)L.push({t:fa(c.sum),b:1});
    try{const cx=mctx(),W=C.priceW-28;L.forEach(o=>{let z=o.s||20;while(z>10&&measurePdfTextWidth(cx,o.t,{s:z,w:o.b?800:400})>W)z--;o.s=z})}catch(e){}}}catch(e){console.error('m43d pdf',e)}return L}

/* PDF: a plan on the old price shows only the old «نوع» line */
function isOldPriceTemporaryProsthesisRow(r,x){return !!(x&&x.id==='tmp'&&x.groups&&x.groups.length===3&&r&&r.s&&!hasTemporaryJawPrices(r.s.tmp))}
