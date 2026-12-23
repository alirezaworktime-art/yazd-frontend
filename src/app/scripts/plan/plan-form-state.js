const DEFAULT_SET={recipient:'',clinic:'کلینیک دندانپزشکی شهید رهنمون',doctor:'دکتر سید مجتبی علویکیا · جراح فک و صورت',phone:'۰۹۱۲۰۰۰۰۰۰۱ (منتظری)',prices:{}};
let SET={...DEFAULT_SET};
/* a new form: the tariffs of the settings and the marks of the pricing rules that only new and open plans follow */
function blankSections(){const S=defaultPlanSections();
  markSpecialBrandPricing(S);
  mark_temporaryProsthesisPricing(S);
  fillSpecialImplantTariffs(S);
  return S}
function blankForm(){return {id:null,med:blankMed(),h:{date:jalali(new Date()).slash,doc:''},s:blankSections(),s2:null,alt:{mode:'none',text:''},brand:'ref',pay:{opt:'1',n1:'',m2:'',n3:'',disc:''},status:'new'}}
let F=null;   // the open plan form; filled at the start of core/boot.js, when every section function exists
let CUR=1; // which plan is on screen (1 or 2)
let ARCHIVE=[];
let dirty=false;
const PV=(r,n)=>({s:n>=2?(((r.sx||[])[n-2])||r.s2||r.s):r.s,brand:r.brand,pay:r.pay});   // plan view used by calc + PDF
let SURG=null; // surgery-day session being filled (sections + implants); null outside the surgery view
const AS=()=>SURG?SURG.s:(CUR>=2&&F.sx&&F.sx[CUR-2]?F.sx[CUR-2]:F.s);                              // sections of the plan on screen
