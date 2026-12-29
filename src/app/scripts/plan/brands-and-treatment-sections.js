/* ---------- model ---------- */
/* the implant price groups: the five built-in ones, then the groups the clinic adds in the settings (owner, 2026-12-29: own:1, keys g1, g2 …; off:1 = no longer offered,
   still named and priced where it was used). One array for the whole page, refreshed in place by syncBrandGroups when the settings arrive */
const BRANDS=[{k:'ir',n:'ایرانی'},{k:'ko',n:'کره‌ای'},{k:'it',n:'ایتالیایی'},{k:'sw',n:'سوئیسی'},{k:'rt',n:'Root'}];
const BUILT_IN_BRAND_GROUPS=BRANDS.slice();
const isOwnBrandGroup=k=>/^g\d+$/.test(String(k||''));
function syncBrandGroups(s){const L=(s&&Array.isArray(s.groups)?s.groups:[]).filter(g=>g&&isOwnBrandGroup(g.k)).map(g=>Object.assign({k:g.k,n:String(g.n||g.k),own:1},g.off?{off:1}:{}));
  const kept=BRANDS.filter(b=>b.own&&!L.some(g=>g.k===b.k)).map(b=>Object.assign({},b,{off:1}));/* used on this page but not in the settings it has now */
  BRANDS.splice(0,BRANDS.length,...BUILT_IN_BRAND_GROUPS,...L,...kept)}
/* a group key in a stored plan or session that these settings do not know yet: it gets its own place under its key, never another group's price */
function noteBrandGroup(k){if(isOwnBrandGroup(k)&&!BRANDS.some(b=>b.k===k))BRANDS.push({k,n:k,own:1,off:1})}
const isKnownBrandGroup=k=>isOwnBrandGroup(k)||BRANDS.some(b=>b.k===k);
const getBrandGroupName=k=>{const b=BRANDS.find(x=>x.k===k);return b?b.n:k&&k!=='ref'?k:''};
const compareBrandGroups=(a,b)=>BRANDS.findIndex(x=>x.k===a)-BRANDS.findIndex(x=>x.k===b);
/* today's tariff of an added group in the settings; 0 = not written yet */
const getOwnGroupTariff=k=>parseNumber(((((settings&&settings.prices)||{}).imp||{}).bp||{})[k]);
/* the groups offered for plan r: the five, and an added group that plan r has a price for (or that is the plan's own); without a plan, those with a tariff today that are not off */
function listOfferedBrandGroups(r){const bp=r&&r.s&&r.s.imp&&r.s.imp.bp;return BRANDS.filter(b=>!b.own||!!(r&&r.brand===b.k)||(bp?parseNumber(bp[b.k])>0:!b.off&&getOwnGroupTariff(b.k)>0))}
/* the price boxes of the plan form: also an added group with a tariff today that this plan has no price for */
const listPricedBrandGroups=r=>{const L=listOfferedBrandGroups(r);return BRANDS.filter(b=>L.includes(b)||(b.own&&!b.off&&getOwnGroupTariff(b.k)>0))};
/* an open plan (not agreed, no surgery yet) follows the settings when it is opened in the form: a group added since gets its tariff, one turned off goes unless the plan uses it. An agreed plan keeps only the prices it was agreed with */
const isAgreedPlanForm=r=>!!(r&&(r.status==='confirmed'||r.status==='modified'||r.paperOnly||((r.surg||{}).sessions||[]).length));
function refreshAddedGroupPrices(r){if(!r||isAgreedPlanForm(r))return false;let moved=false;
  [r.s].concat(r.sx||[]).forEach(S=>{if(!S||!S.imp)return;const bp=S.imp.bp;BRANDS.filter(b=>b.own).forEach(b=>{const now=parseNumber(bp[b.k]);
    if(b.off){if(now&&r.brand!==b.k&&!(S.imp.sp||[]).some(x=>getSpecialRowGroup(x)===b.k)){bp[b.k]='';moved=true}}
    else if(!now&&getOwnGroupTariff(b.k)){bp[b.k]=fmtInput(getOwnGroupTariff(b.k));moved=true}})});return moved}
/* the exact brands of a group in the catalogue (brand and system), those turned off left out */
function listGroupBrands(k){const L=[];((settings&&settings.catalog)||[]).forEach(c=>{if(c&&c.g===k&&c.b&&!c.off&&!L.some(x=>x.b===c.b&&x.sys===(c.sys||'')))L.push({b:c.b,sys:c.sys||''})});return L}
/* r.bn = the exact brand the patient chose inside the group of r.brand (optional; the amounts depend only on the group). Another group clears it */
function setPlanBrand(r,k){if(r.brand!==k)delete r.bn;r.brand=k}
/* in an open plan a brand that is now in another group is dropped; an agreed plan keeps the brand it was agreed with */
const readPlanExactBrand=(d,k)=>{const b=d&&d.bn;if(!b||typeof b!=='object'||!b.b||!k||k==='ref')return null;const n={b:String(b.b),sys:String(b.sys||'')};if(d.status==='confirmed'||d.status==='modified'||d.ctot!=null)return n;const c=((settings&&settings.catalog)||[]).find(c=>c&&buildImplantSystemKey(c.b,c.sys)===buildImplantSystemKey(n.b,n.sys));return c&&c.g&&c.g!==k?null:n};
const exactBrandText=r=>r&&r.bn&&r.bn.b?[r.bn.b,r.bn.sys].filter(Boolean).join(' '):'';
/* the brand of plan r in words: its group, and the exact brand when one was chosen */
const planBrandText=r=>[getBrandGroupName(r.brand),exactBrandText(r)].filter(Boolean).join(' · ');
/* owner, 2026-12-14: a plan with All on X may only be Italian or Korean; brandsFor(r) = the brands offered / compared for plan r */
const getSurgerySheetSurgeon=()=>{try{return ((document.getElementById('sg_by')||{}).value||'').trim()||getDefaultSurgeon()}catch(e){return ''}};/* nobody named = the default surgeon *//* the surgeon of the surgery-day sheet */
const ALL_ON_X_BRANDS=['it','ko'];
const hasAllOnX=r=>{try{const s=r&&r.s&&r.s.aox;return !!(s&&PLAN_SECTION_BY_ID.aox&&(getSectionQuantity(s,PLAN_SECTION_BY_ID.aox)||chipSel(s)))}catch(e){return false}};
/* owner, 2026-12-17: All on X is Italian only, unless the doctor ticks «کره‌ای هم مجاز» in the plan's All on X card (s.aox.isel['ko:ok']);
   then Italian and Korean are both offered and priced. An older plan that already chose Korean keeps Korean. */
const isKoreanAllOnXAllowed=r=>{try{const s=r&&r.s&&r.s.aox;return !!(s&&s.isel&&s.isel['ko:ok'])||!!(r&&r.brand==='ko')}catch(e){return false}};
const brandsFor=r=>hasAllOnX(r)?BRANDS.filter(b=>b.k==='it'||(b.k==='ko'&&isKoreanAllOnXAllowed(r))):listOfferedBrandGroups(r);
const buildBrandAmounts=f=>Object.fromEntries(BRANDS.map(b=>[b.k,f?f(b.k):0]));
/* kinds: teeth (Palmer chart; optional cnt:'jaws' (تعداد کل) / cnt:'jaw' (Full EXT): per-jaw count that REPLACES and locks manual tooth selection in that jaw; optional groups = extra chips)
          chips · items (sub-items each with its own price: chips per side, or a count select) · none
   price: unit (qty × price) · flat · brandUnit (qty × brand price) · implantBrand (implants × implant brand price) · items */
const PLAN_SECTIONS=[
 {id:'ext',t:'نسج سخت (کشیدن دندان)',kind:'teeth',n:8,price:'unit',cnt:'jaw',jmax:16},
 {id:'exi',t:'EXT IMPLANT',kind:'teeth',n:8,price:'unit',ul:'هر دندان',def:'2000000',pk:'exi_start'},/* extraction with an immediate implant; the implant of the tooth is priced in its own row. def = the price per tooth a plan starts with (owner, 2026-12-27: 2,000,000), pk = the settings tariff that changes it (a key of its own: the amount kept under «exi» is from before that decision and is not read); the doctor may change it in each plan (plan/ext-implant-price.js) */
 {id:'imp',t:'پایه ایمپلنت',kind:'teeth',n:7,price:'brandUnit',cnt:'jaws',jmax:14,text:'توضیحات'},
 {id:'pon',t:'پایه پونتیک',kind:'teeth',n:7,price:'unit',cnt:'jaws',jmax:14},
 {id:'gbr',t:'جراحی GBR',kind:'teeth',n:7,price:'unit',cnt:'jaws',jmax:14,both:true},
 {id:'sin',t:'سینوس لیفت',kind:'items',price:'items',two:true,items:[{k:'o',l:'سینوس باز',type:'chips',o:['چپ','راست'],pk:'sin_o'},{k:'c',l:'سینوس بسته',type:'chips',o:['چپ','راست'],pk:'sin_c'}],excl:{'o:راست':'c:راست','c:راست':'o:راست','o:چپ':'c:چپ','c:چپ':'o:چپ'}},
 {id:'alv',t:'آلوئولوپلاستی',kind:'quad',price:'unit',ul:'هر Q'},
 {id:'surg',t:'جراحی دندان نهفته',kind:'items',price:'items',two:true,items:[{k:'c',l:'جراحی نیش نهفته',type:'quad',pk:'surg_c',ul:'هر دندان',tn:7},{k:'w',l:'جراحی عقل نهفته',type:'quad',pk:'surg_w',ul:'هر دندان'}]},
 {id:'aox',t:'All on X',sgt:7,kind:'chips',groups:[{l:'فک بالا',o:['4','5','6','7','8'],single:true},{l:'فک پایین',o:['4','5','6','7','8'],single:true}],price:'aox',prosJaw:true,def:'19000000',
   xp:[{k:'cb',pk:'aox_cb',l:'All on X · هر پایه پلاس (ایتالیایی)'},{k:'mz',pk:'aox_z',l:'All on X · هر پایه زایگوما'},{k:'mt',pk:'aox_t',l:'All on X · هر پایه تریگوئید'},{k:'mn',pk:'aox_n',l:'All on X · هر پایه نازال'}]},
 {id:'vip',t:'جراحی VIP / GBR',kind:'items',price:'items',two:true,items:[{k:'cgf',l:'CGF',type:'quad',qn:8,pk:'vip_cgf',ul:'هر عدد'},{k:'mem',l:'ممبران و تگ',type:'quad',qn:8,pk:'vip_mem',ul:'هر عدد'}]},
 {id:'crw',t:'فقط روکش',kind:'teeth',n:7,price:'unit',cnt:'jaws',jmax:14,pros:true},
 {id:'ram',t:'پیوند استخوان بلاک راموس',kind:'teeth',n:7,price:'unit',cnt:'jaws',jmax:14},
 {id:'sub',t:'ایمپلنت ساب‌پریوستئال',kind:'teeth',n:7,price:'unit',cnt:'jaws',jmax:14},
 {id:'ovd',t:'اوردنچر',sgt:7,kind:'chips',groups:[{l:'فک بالا، تعداد پایه',o:['2','3','4','5'],single:true},{l:'فک پایین، تعداد پایه',o:['2','3','4','5'],single:true}],price:'implantBrand',prosJaw:true,def:'45000000'},
 {id:'fgg',t:'FGG و وستیبولوپلاستی',kind:'chips',groups:[{l:'فک بالا',o:['⅓ خلف راست','⅓ قدام','⅓ خلف چپ']},{l:'فک پایین',o:['⅓ خلف راست','⅓ قدام','⅓ خلف چپ']}],text:'زمان',price:'unit'},
 {id:'tmp',t:'روکش موقت',kind:'teeth',n:7,cnt:'jaws',jmax:14,groups:[{l:'نوع',o:['دنچر','Essix','PMMA']},{l:'Essix — فک',o:['بالا','پایین']},{l:'دنچر — فک',o:['بالا','پایین']}],price:'unit',pros:false},
 {id:'cbct',t:'CT scan',kind:'quad',items:[{k:'z',l:'CBCT زایگوما، تریگوئید و نازال',type:'toggle'},{k:'zs',l:'CBCT ساب‌پریوستئال',type:'toggle'}]},
 {id:'cons',t:'رضایت‌نامه',kind:'chips',groups:[{o:['نزدیک به عصب','دندان سالم','بیهوشی']}]},
 {id:'anes',t:'بیهوشی / سدیشن',kind:'none',text:'مدت',price:'flat',items:[{k:'ga',l:'بیهوشی عمومی',type:'toggle',pk:'anes_ga'},{k:'sd',l:'سدیشن',type:'toggle',pk:'anes_sd'}]}
];
const PLAN_SECTION_BY_ID=Object.fromEntries(PLAN_SECTIONS.map(x=>[x.id,x]));
