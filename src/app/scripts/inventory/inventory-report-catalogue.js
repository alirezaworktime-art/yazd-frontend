/* ---------- inventory: receipts with supplier / invoice / price / date, returns, waste, stock count, purchase orders, reports ---------- */
const STOCK_MOVE_LABELS={in:'ورود (خرید)',out:'خروج',adj:'اصلاح / شمارش',use:'مصرف در جراحی',ret:'برگشت به تأمین‌کننده',waste:'ضایعات'};
const STOCK_GROUP_LABELS={fix:'فیکسچر (ایمپلنت)',hc:'هیلینگ و کاور',mem:'ممبران و تگ',graft:'پیوند استخوان',sut:'نخ بخیه',oth:'سایر مواد'};
const STOCK_BRAND_GROUP_LABELS={ir:'ایرانی',ko:'کره‌ای',it:'ایتالیایی',sw:'سوئیسی','?':'برند نامشخص','':'—',rt:'Root'};
const PURCHASE_ORDER_STATUS_LABELS={open:'باز',partial:'دریافت ناقص',received:'دریافت کامل',cancel:'لغو شده'};
const stockReportState={rep:'stock',per:null,f:{},fs:{},p:{},res:null,busy:false,cnt:{},cntQ:'',cntK:'',po:null,recv:null,mode:'',pick:false};
const canReadStockReports=()=>['inventory','manager','accountant'].includes(currentRole);
const canManageStock=()=>currentRole==='inventory';
const getSupplierName=id=>((inventoryState.sups||[]).find(s=>s.id===id)||{}).name||'';
const getStockItemLabelOrDeleted=it=>it?buildStockItemLabel(it):'قلم حذف‌شده';
const buildSafeFileName=s=>String(s||'report').replace(/[\\/:*?"<>|]+/g,' ').replace(/\s+/g,' ').trim();
const formatPercent=v=>v===null||v===undefined||v===''?'':toPersianDigits(String(Math.round(Number(v)*10)/10))+'٪';
/* ---- dates: Jalali presets (week starts Saturday) ---- */
const DATE_RANGE_PRESETS=[['t','امروز'],['y','دیروز'],['w','این هفته'],['pw','هفته‌ی قبل'],['m','این ماه'],['pm','ماه قبل'],['q3','سه ماه اخیر'],['q6','شش ماه اخیر'],['yr','امسال'],['py','سال قبل']];
function presetDateRange(k){const td=getTehranDayIso(),[y,m]=getCurrentJalaliYearMonth(),wd=(new Date(td+'T12:00:00Z').getUTCDay()+1)%7,ws=addDays(td,-wd);
  if(k==='t')return {from:td,to:td};if(k==='y'){const d=addDays(td,-1);return {from:d,to:d}}if(k==='w')return {from:ws,to:td};if(k==='pw')return {from:addDays(ws,-7),to:addDays(ws,-1)};
  if(k==='m')return {from:getJalaliMonthRange(y,m).from,to:td};if(k==='pm'){const r=m===1?getJalaliMonthRange(y-1,12):getJalaliMonthRange(y,m-1);return {from:r.from,to:r.to}}
  if(k==='q3')return {from:addDays(td,-89),to:td};if(k==='q6')return {from:addDays(td,-181),to:td};if(k==='yr')return {from:parseJalaliDate(`${y}/1/1`),to:td};
  if(k==='py')return {from:parseJalaliDate(`${y-1}/1/1`),to:addDays(parseJalaliDate(`${y}/1/1`),-1)};return null}
/* every Jalali month the period touches (the server takes periods of up to 1830 days, 62 months); the count only stops a loop on a broken date */
function listMonthsInRange(from,to){const out=[];let [y,m]=toEnglishDigits(formatJalaliDay(from)).split('/').map(Number);for(let k=0;k<1200;k++){const r=getJalaliMonthRange(y,m);if(!(r.from<=to))break;out.push({k:r.k,from:r.from<from?from:r.from,to:r.to>to?to:r.to,l:r.l});m++;if(m>12){m=1;y++}}return out}
const getJalaliMonthDashKey=d=>{const [y,m]=toEnglishDigits(formatJalaliDay(d)).split('/');return y+'-'+m};
const formatJalaliMonthLabel=k=>{const [y,m]=k.split('-').map(Number);return JALALI_MONTH_NAMES[m-1]+' '+formatNumber(y).replace(/٬/g,'')};
/* ---- report catalogue ---- */
const STOCK_ITEM_FILTERS=['item','kind','b','sys','d','l'];
const STOCK_REPORT_GROUPS=[
 ['موجودی',[['stock','موجودی فعلی','none',STOCK_ITEM_FILTERS],['asof','موجودی در تاریخ','asof',STOCK_ITEM_FILTERS],['kardex','کاردکس قلم','r',['item']],['low','زیر حد سفارش و تمام‌شده','none',STOCK_ITEM_FILTERS],['stale','اقلام راکد / کم‌گردش','none',STOCK_ITEM_FILTERS,['n','mode']],['age','سن موجودی (FIFO)','none',STOCK_ITEM_FILTERS]]],
 ['گردش',[['flow','گردش دوره (همه‌ی اقلام)','r',STOCK_ITEM_FILTERS],['daily','گردش روزانه','r',STOCK_ITEM_FILTERS.concat(['type','by'])],['monthly','روند مصرف ماهانه','r',STOCK_ITEM_FILTERS],['users','فعالیت کاربران انبار','r',STOCK_ITEM_FILTERS.concat(['type','by'])]]],
 ['خرید',[['buy','خرید','r',STOCK_ITEM_FILTERS.concat(['sup','by'])],['bysup','خرید به تفکیک تأمین‌کننده','r',STOCK_ITEM_FILTERS.concat(['sup'])],['price','تغییر قیمت خرید و مقایسه‌ی تأمین‌کننده‌ها','r',STOCK_ITEM_FILTERS.concat(['sup'])],['suggest','پیشنهاد خرید','none',STOCK_ITEM_FILTERS,['n','cover']],['bud','بودجه‌ی خرید در برابر خرید واقعی','r',STOCK_ITEM_FILTERS],['po','سفارش‌های خرید باز و دیرکرد','r',['sup']],['po3','تطبیق سه‌طرفه (سفارش، رسید، فاکتور)','r',STOCK_ITEM_FILTERS.concat(['sup'])],['lead','زمان تحویل و خوش‌قولی تأمین‌کننده','r',['sup']]]],
 ['مصرف',[['bypat','مصرف به تفکیک بیمار','r',STOCK_ITEM_FILTERS.concat(['doc'])],['bybrand','مصرف به تفکیک برند / سیستم / سایز','r',STOCK_ITEM_FILTERS,['g']],['bydoc','مصرف به تفکیک پزشک','r',STOCK_ITEM_FILTERS.concat(['doc'])],['pers','مصرف به ازای هر جراحی (پزشک)','r',STOCK_ITEM_FILTERS.concat(['doc'])],['abc','ABC (پارتو)','r',STOCK_ITEM_FILTERS],['margin','هزینه‌ی مواد و سود هر بیمار','r',STOCK_ITEM_FILTERS.concat(['doc']),['mg']],['fore','پیش‌بینی نیاز از نوبت‌های جراحی','none',[],['n']],['pva','طرح در برابر مصرف واقعی','r',['doc']]]],
 ['کنترل و حسابرسی',[['value','ارزش انبار و بهای مصرف (حسابداری)','r',STOCK_ITEM_FILTERS],['kpi','داشبورد شاخص‌ها','r',STOCK_ITEM_FILTERS],['count','اختلاف شمارش و انبارگردانی','r',STOCK_ITEM_FILTERS],['waste','ضایعات و برگشت از خرید','r',STOCK_ITEM_FILTERS.concat(['sup'])],['recon','تطبیق جراحی و انبار','r',['doc']],['so','تمام‌شدن هنگام جراحی','r',STOCK_ITEM_FILTERS.concat(['doc'])],['fail','نرخ شکست ایمپلنت','r',['b','doc','sup'],['fg']]]]];
const STOCK_REPORTS={};
STOCK_REPORT_GROUPS.forEach(([g,L])=>L.forEach(([k,t,rg,f,p])=>{STOCK_REPORTS[k]={k,t,g,rg,f,p:p||[]}}));
