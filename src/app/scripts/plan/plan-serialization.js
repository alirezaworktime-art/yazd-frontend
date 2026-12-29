/* ---------- serialization (db stores selections as arrays) ---------- */
const copySpecialRow=r=>Object.assign({k:r.k||'',b:r.b||'',d:r.d||'',l:r.l||''},isOwnBrandGroup(r.g)?{g:r.g}:{});/* g: the added price group picked for it */
const onKeys=m=>Object.keys(m||{}).filter(k=>m[k]);
/* an added group without a price is not written: a plan that does not use it is stored exactly as before */
const copyBrandPrices=bp=>Object.fromEntries(Object.entries(bp||{}).filter(([k,v])=>!isOwnBrandGroup(k)||parseNumber(v)));
function serializePlanSections(S){const s={};PLAN_SECTIONS.forEach(x=>{const v=S[x.id];s[x.id]={lock:1,lock2:1,sp:(v.sp||[]).filter(r=>r&&(r.k||r.b||r.d||r.l)).map(copySpecialRow),sel:onKeys(v.sel),text:v.text,price:v.price,bp:copyBrandPrices(v.bp),cnt:v.cnt,jc:{...v.jc},ip:{...v.ip},isel:onKeys(v.isel),icnt:{...v.icnt}}});
  try{const g=S&&getGbrTotals(S.gbr);if(g&&s.gbr&&clampGbrUnits(g.n)+clampGbrUnits(g.s)>0)s.gbr.gt=copyGbrTotals(g)}catch(e){}/* the GBR totals of a surgery session */
  return s}
const toSelectionKeys=a=>Array.isArray(a)?a:(a&&typeof a==='object'?onKeys(a):[]);
function storedSelections(d){const S=blankSections();PLAN_SECTIONS.forEach(x=>{let v=(d||{})[x.id];if(!v||typeof v!=='object')return;v=Object.assign({},v,{sel:toSelectionKeys(v.sel),isel:toSelectionKeys(v.isel)});const t=S[x.id];
  (v.sel||[]).forEach(k=>t.sel[k]=true);t.text=v.text||'';t.price=v.price||(x.base&&!v.lock?t.price:'');Object.keys(v.bp||{}).forEach(noteBrandGroup);BRANDS.forEach(b=>{if(b.own)t.bp[b.k]=''});/* an added group has only the price stored with the plan */Object.assign(t.bp,v.bp||{});t.cnt=v.cnt||'';Object.assign(t.jc,v.jc||{});
  Object.assign(t.ip,v.ip||{});(v.isel||[]).forEach(k=>t.isel[k]=true);Object.assign(t.icnt,v.icnt||{});t.sp=Array.isArray(v.sp)?v.sp.map(copySpecialRow):[];
  if(x.id==='vip'&&!v.lock2){const qs=new Set();(v.sel||[]).forEach(k=>{if(isTooth(k))qs.add(k.slice(0,2))});['U','L'].forEach(j=>{if(parseNumber((v.jc||{})[j]))[j+'R',j+'L'].forEach(q=>qs.add(q))});
    if(qs.size){if(parseNumber((v.icnt||{}).cgf))qs.forEach(q=>t.isel['cgf:'+q]=true);if(parseNumber((v.icnt||{}).mem))qs.forEach(q=>t.isel['mem:'+q]=true)}
    t.sel={};t.jc={U:'',L:''};t.icnt={}}
  if(x.id==='alv')(v.sel||[]).forEach(k=>{const m={'½ فک راست بالا':'q1','½ فک چپ بالا':'q2','½ فک چپ پایین':'q3','½ فک راست پایین':'q4'}[k.split(':')[1]];if(m){delete t.sel[k];t.sel[m]=true}});
  if(x.id==='surg'&&!(v.isel||[]).length)(v.sel||[]).forEach(k=>{const o=k.split(':')[1];if(o)t.isel['w:'+o]=true});
  if(x.id==='surg'){t.sel={};const QM={'بالا راست':'UR','بالا چپ':'UL','پایین راست':'LR','پایین چپ':'LL'};Object.keys(t.isel).forEach(k=>{const [ik,o]=k.split(':');if(QM[o]){const on=t.isel[k];delete t.isel[k];if(on)t.isel[ik+':'+QM[o]]=true}})}
  const clrJ=j=>Object.keys(t.sel).forEach(k=>{if(isTooth(k)&&(!j||k[0]===j))delete t.sel[k]});
  if(x.cnt==='jaws'&&!x.both&&parseNumber(t.cnt)&&!parseNumber(t.jc.U)&&!parseNumber(t.jc.L)){const n=parseNumber(t.cnt);t.jc.U=String(Math.min(x.jmax,n));t.jc.L=n>x.jmax?String(Math.min(x.jmax,n-x.jmax)):'';clrJ('')}
  if(x.cnt&&!x.both)t.cnt='';
  if(x.cnt)['U','L'].forEach(j=>{if(parseNumber(t.jc[j])){if(x.cnt==='jaws'&&!v.lock)t.jc[j]=String(Math.min(x.jmax,parseNumber(t.jc[j])+teethSel(t,j)));clrJ(j)}});
  if(x.excl)Object.keys(x.excl).forEach(k=>{if(t.isel[k]&&t.isel[x.excl[k]]&&k[0]==='c')t.isel[k]=false})});return S}
/* a stored plan keeps the pricing rules it was made with: without its mark it stays on the old price */
function keepSpecialBrandPricingMark(S,d){try{S.imp.ip.m43=(d&&d.imp&&d.imp.ip&&d.imp.ip.m43)?'1':''}catch(e){}}
function keepOldTemporaryProsthesisPrice(S,d){try{const v=d&&d.tmp;if(v&&typeof v==='object'&&!(v.ip&&v.ip.m43d)){S.tmp.ip.m43d='';S.tmp.ip.es='';S.tmp.ip.dn=''}}catch(e){}}
function restoreSpecialImplantTariffs(S,d){try{const ip=(d&&d.imp&&d.imp.ip)||{};['z','n','t'].forEach(k=>{if(ip['sp'+k]!==undefined&&ip['sp'+k]!=='')S.imp.ip['sp'+k]=fmtInput(ip['sp'+k])})}catch(e){}}
function restoreGbrTotals(S,d){try{const g=d&&d.gbr&&getGbrTotals(d.gbr);if(g&&S.gbr)S.gbr.gt=copyGbrTotals(g)}catch(e){}}
function restorePlanSections(d){const S=storedSelections(d);
  keepSpecialBrandPricingMark(S,d);
  keepOldTemporaryProsthesisPrice(S,d);
  restoreSpecialImplantTariffs(S,d);
  restoreGbrTotals(S,d);
  keepExtImplantStartMark(S,d);
  return S}

/* the plan as stored: price quote, the version (_v), the surgery difference (sgDiff) and the archived plans «طرح‌های دیگر» (alts) */
function toDoc(r){const o={h:{...r.h},med:normalizeMedicalHistory(r.med),s:serializePlanSections(r.s),s2:r.alt.mode==='full'&&r.sx&&r.sx[0]?serializePlanSections(r.sx[0]):null,sx:r.alt.mode==='full'&&r.sx?r.sx.map(serializePlanSections):[],alt:{...r.alt},brand:r.brand,pay:{...r.pay},status:r.status==='new'?'draft':r.status};
  ['jalali','confirmedAt','pdfName','emailStatus','emailTo','emailError','emailedAt','edits','createdAt','note'].forEach(k=>{if(r[k]!==undefined)o[k]=r[k]});
  if(r.bn&&r.bn.b&&r.brand&&r.brand!=='ref')o.bn={b:r.bn.b,sys:r.bn.sys||''};
  if(r&&r.quote)o.quote=r.quote;
  if(r&&typeof r._v==='string')o._v=r._v;if(r&&r._sgd)o.sgDiff=r._sgd;
  try{if(r&&r.alts&&r.alts.plans)o.alts=Object.assign({},r.alts,{plans:r.alts.plans.map(p=>({no:p.no,s:serializePlanSections(p.s)}))})}catch(e){}
  return o}
/* a stored plan record as an open form; an open plan (not finally approved) moves to the present pricing rules */
function fromDoc(id,d){const r=readPlanRecord(id,d);
  try{markPlanImplantOnly(r)}catch(e){}
  restoreArchivedPlans(r,d);
  markOpenPlanSpecialBrandPricing(r);
  markOpenPlanTemporaryProsthesisPricing(r);
  return r}
function readPlanRecord(id,d){const r=blankForm();r.id=id;Object.assign(r.h,d.h||{});r.med=normalizeMedicalHistory(d.med);r.brand=d.brand||(d.s?'ko':'ref');noteBrandGroup(r.brand);{const b=readPlanExactBrand(d,r.brand);if(b)r.bn=b}Object.assign(r.pay,d.pay||{});r.status=d.status||'draft';
  r.s=restorePlanSections(d.s);r.alt=Object.assign({mode:'none',text:''},d.alt||{});r.sx=r.alt.mode==='full'?(Array.isArray(d.sx)&&d.sx.length?d.sx:(d.s2?[d.s2]:[])).map(restorePlanSections):[];r.s2=r.sx[0]||null;if(r.alt.mode==='full'&&!r.sx.length)r.alt.mode='none';
  ['jalali','confirmedAt','pdfName','emailStatus','emailTo','emailError','emailedAt','edits','createdAt','note'].forEach(k=>{if(d[k]!==undefined)r[k]=d[k]});
  if(d&&d.quote)r.quote=d.quote;
  if(d&&d.arc&&d.h&&d.h.arc&&!d.fx4c&&d.ctot==null)r.paperOnly=1;/* a paper file without a plan confirmed on this site, at most a draft (the server's isPlanAgreed) */
  if(d&&typeof d._v==='string')r._v=d._v;if(d&&d._discountTurnsExact)r._discountTurnsExact=1;
  return r}
const BRAND_SEC=['imp','ovd'];
/* a plan view needs a brand choice when more than one brand is offered for it (All on X: Italian only, or Italian / Korean with «کره‌ای هم مجاز») */
const needBrand=r=>[getPlanView(r,1)].concat(r.alt&&r.alt.mode==='full'?(r.sx||(r.s2?[r.s2]:[])).map((s,i)=>getPlanView(r,i+2)):[]).some(p=>brandsFor(p).length>1&&(BRAND_SEC.some(id=>isSectionUsed(p,PLAN_SECTION_BY_ID[id]))||hasAllOnX(p)));
/* a brand the plan no longer offers (e.g. «ایرانی» kept on an All on X plan) is never used: the cheapest offered brand instead */
const getEffectiveBrand=r=>{const B=brandsFor(r);if(r.brand&&r.brand!=='ref'&&B.some(b=>b.k===r.brand))return r.brand;const T0=calcPlanTotals(r);return B.filter(b=>!b.own).reduce((a,b)=>T0.surg[b.k]<T0.surg[a]?b.k:a,B[0].k)};/* only of the built-in groups, as on the server (plans/brand-chosen-later.js): a group added in the settings does not move a plan whose brand is not chosen */
const planTotal=r=>{const T0=calcPlanTotals(getPlanView(r,1)),S=T0.surg[getEffectiveBrand(getPlanView(r,1))],g=S+T0.pros;let d=0;try{d=discAmt(r,cashDiscBase(getPlanView(r,1),S))}catch(e){}return g-d};
/* the version the server returns travels with the form and its queue item */
async function saveRecord(r){const d=toDoc(r);d.updatedAt=new Date().toISOString();
  const j=await api('save',{record:{id:r.id,data:d,name:(r.h.name||'').trim(),nid:r.h.nid||'',status:d.status,total:planTotal(r),...PLAN_TOTAL_MARK}});
  r.id=j.id;planFormDirty=false;deletePlanDraft(r.id);const q=queueItems.find(v=>v.id===r.id);if(q){if(q.status==='queued')q.status='draft';q.data=d}
  try{if(j&&typeof j.ver==='string'){r._v=j.ver;const q=queueItems.find(v=>v.id===r.id);if(q&&q.data)q.data._v=j.ver}}catch(e){}
  return j}
