const DEFAULT_SET={recipient:'',clinic:'کلینیک دندانپزشکی شهید رهنمون',doctor:'دکتر سید مجتبی علویکیا · جراح فک و صورت',phone:'۰۹۱۲۰۰۰۰۰۰۱ (منتظری)',prices:{}};
let settings={...DEFAULT_SET};
/* a new form: the tariffs of the settings and the marks of the pricing rules that only new and open plans follow */
function blankSections(){const S=defaultPlanSections();
  markSpecialBrandPricing(S);
  mark_temporaryProsthesisPricing(S);
  fillSpecialImplantTariffs(S);
  markExtImplantStartPrice(S);
  return S}
function blankForm(){return {id:null,med:blankMed(),h:{date:toJalaliDate(new Date()).slash,doc:''},s:blankSections(),s2:null,alt:{mode:'none',text:''},brand:'ref',pay:{opt:'1',n1:'',m2:'',n3:'',disc:''},status:'new'}}
let planForm=null;   // the open plan form; filled at the start of core/start-app.js, when every section function exists
let currentPlanNumber=1; // which plan is on screen (1 or 2)
let archiveFiles=[];
let planFormDirty=false;
const getPlanView=(r,n)=>({s:n>=2?(((r.sx||[])[n-2])||r.s2||r.s):r.s,brand:r.brand,bn:r.bn,pay:r.pay});   // plan view used by calc + PDF
let surgeryDay=null; // surgery-day session being filled (sections + implants); null outside the surgery view
const getActiveSections=()=>surgeryDay?surgeryDay.s:(currentPlanNumber>=2&&planForm.sx&&planForm.sx[currentPlanNumber-2]?planForm.sx[currentPlanNumber-2]:planForm.s);                              // sections of the plan on screen
