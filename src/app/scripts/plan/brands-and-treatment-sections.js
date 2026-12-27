/* ---------- model ---------- */
const BRANDS=[{k:'ir',n:'ایرانی'},{k:'ko',n:'کره‌ای'},{k:'it',n:'ایتالیایی'},{k:'sw',n:'سوئیسی'},{k:'rt',n:'Root'}];
/* owner, 2026-12-14: a plan with All on X may only be Italian or Korean; brandsFor(r) = the brands offered / compared for plan r */
const getSurgerySheetSurgeon=()=>{try{return ((document.getElementById('sg_by')||{}).value||'').trim()||getDefaultSurgeon()}catch(e){return ''}};/* nobody named = the default surgeon *//* the surgeon of the surgery-day sheet */
const ALL_ON_X_BRANDS=['it','ko'];
const hasAllOnX=r=>{try{const s=r&&r.s&&r.s.aox;return !!(s&&PLAN_SECTION_BY_ID.aox&&(getSectionQuantity(s,PLAN_SECTION_BY_ID.aox)||chipSel(s)))}catch(e){return false}};
/* owner, 2026-12-17: All on X is Italian only, unless the doctor ticks «کره‌ای هم مجاز» in the plan's All on X card (s.aox.isel['ko:ok']);
   then Italian and Korean are both offered and priced. An older plan that already chose Korean keeps Korean. */
const isKoreanAllOnXAllowed=r=>{try{const s=r&&r.s&&r.s.aox;return !!(s&&s.isel&&s.isel['ko:ok'])||!!(r&&r.brand==='ko')}catch(e){return false}};
const brandsFor=r=>hasAllOnX(r)?BRANDS.filter(b=>b.k==='it'||(b.k==='ko'&&isKoreanAllOnXAllowed(r))):BRANDS;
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
