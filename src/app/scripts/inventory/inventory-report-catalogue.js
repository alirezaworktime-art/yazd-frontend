/* ---------- inv2: inventory v2 — receipts with supplier / invoice / price / date, returns, waste, stock count, purchase orders, reports ---------- */
const I2T={in:'ورود (خرید)',out:'خروج',adj:'اصلاح / شمارش',use:'مصرف در جراحی',ret:'برگشت به تأمین‌کننده',waste:'ضایعات'};
const I2G={fix:'فیکسچر (ایمپلنت)',hc:'هیلینگ و کاور',mem:'ممبران و تگ',graft:'پیوند استخوان',sut:'نخ بخیه',oth:'سایر مواد'};
const I2BG={ir:'ایرانی',ko:'کره‌ای',it:'ایتالیایی',sw:'سوئیسی','?':'برند نامشخص','':'—',rt:'Root'};
const I2PST={open:'باز',partial:'دریافت ناقص',received:'دریافت کامل',cancel:'لغو شده'};
const INV2={rep:'stock',per:null,f:{},fs:{},p:{},res:null,busy:false,cnt:{},cntQ:'',cntK:'',po:null,recv:null,mode:'',pick:false};
const i2Read=()=>['inventory','manager','accountant'].includes(ROLE);
const i2Write=()=>ROLE==='inventory';
const i2SupN=id=>((INV.sups||[]).find(s=>s.id===id)||{}).name||'';
const i2Lbl=it=>it?invLbl(it):'قلم حذف‌شده';
const i2Fn=s=>String(s||'report').replace(/[\\/:*?"<>|]+/g,' ').replace(/\s+/g,' ').trim();
const i2P=v=>v===null||v===undefined||v===''?'':faD(String(Math.round(Number(v)*10)/10))+'٪';
/* ---- dates: Jalali presets (week starts Saturday) ---- */
const I2PRE=[['t','امروز'],['y','دیروز'],['w','این هفته'],['pw','هفته‌ی قبل'],['m','این ماه'],['pm','ماه قبل'],['q3','سه ماه اخیر'],['q6','شش ماه اخیر'],['yr','امسال'],['py','سال قبل']];
function i2Range(k){const td=tDay(),[y,m]=jYM(),wd=(new Date(td+'T12:00:00Z').getUTCDay()+1)%7,ws=dAdd(td,-wd);
  if(k==='t')return {from:td,to:td};if(k==='y'){const d=dAdd(td,-1);return {from:d,to:d}}if(k==='w')return {from:ws,to:td};if(k==='pw')return {from:dAdd(ws,-7),to:dAdd(ws,-1)};
  if(k==='m')return {from:jmRange(y,m).from,to:td};if(k==='pm'){const r=m===1?jmRange(y-1,12):jmRange(y,m-1);return {from:r.from,to:r.to}}
  if(k==='q3')return {from:dAdd(td,-89),to:td};if(k==='q6')return {from:dAdd(td,-181),to:td};if(k==='yr')return {from:parseJ(`${y}/1/1`),to:td};
  if(k==='py')return {from:parseJ(`${y-1}/1/1`),to:dAdd(parseJ(`${y}/1/1`),-1)};return null}
function i2Months(from,to){const out=[];let [y,m]=toEn(jDay(from)).split('/').map(Number);for(let k=0;k<60;k++){const r=jmRange(y,m);if(r.from>to)break;out.push({k:r.k,from:r.from<from?from:r.from,to:r.to>to?to:r.to,l:r.l});m++;if(m>12){m=1;y++}}return out}
const i2Mon=d=>{const [y,m]=toEn(jDay(d)).split('/');return y+'-'+m};
const i2MonL=k=>{const [y,m]=k.split('-').map(Number);return FMON[m-1]+' '+fa(y).replace(/٬/g,'')};
/* ---- report catalogue ---- */
const I2F=['item','kind','b','sys','d','l'];
const I2R=[
 ['موجودی',[['stock','موجودی فعلی','none',I2F],['asof','موجودی در تاریخ','asof',I2F],['kardex','کاردکس قلم','r',['item']],['low','زیر حد سفارش و تمام‌شده','none',I2F],['stale','اقلام راکد / کم‌گردش','none',I2F,['n','mode']],['age','سن موجودی (FIFO)','none',I2F]]],
 ['گردش',[['flow','گردش دوره (همه‌ی اقلام)','r',I2F],['daily','گردش روزانه','r',I2F.concat(['type','by'])],['monthly','روند مصرف ماهانه','r',I2F],['users','فعالیت کاربران انبار','r',I2F.concat(['type','by'])]]],
 ['خرید',[['buy','خرید','r',I2F.concat(['sup','by'])],['bysup','خرید به تفکیک تأمین‌کننده','r',I2F.concat(['sup'])],['price','تغییر قیمت خرید و مقایسه‌ی تأمین‌کننده‌ها','r',I2F.concat(['sup'])],['suggest','پیشنهاد خرید','none',I2F,['n','cover']],['bud','بودجه‌ی خرید در برابر خرید واقعی','r',I2F],['po','سفارش‌های خرید باز و دیرکرد','r',['sup']],['po3','تطبیق سه‌طرفه (سفارش، رسید، فاکتور)','r',I2F.concat(['sup'])],['lead','زمان تحویل و خوش‌قولی تأمین‌کننده','r',['sup']]]],
 ['مصرف',[['bypat','مصرف به تفکیک بیمار','r',I2F.concat(['doc'])],['bybrand','مصرف به تفکیک برند / سیستم / سایز','r',I2F,['g']],['bydoc','مصرف به تفکیک پزشک','r',I2F.concat(['doc'])],['pers','مصرف به ازای هر جراحی (پزشک)','r',I2F.concat(['doc'])],['abc','ABC (پارتو)','r',I2F],['margin','هزینه‌ی مواد و سود هر بیمار','r',I2F.concat(['doc']),['mg']],['fore','پیش‌بینی نیاز از نوبت‌های جراحی','none',[],['n']],['pva','طرح در برابر مصرف واقعی','r',['doc']]]],
 ['کنترل و حسابرسی',[['value','ارزش انبار و بهای مصرف (حسابداری)','r',I2F],['kpi','داشبورد شاخص‌ها','r',I2F],['count','اختلاف شمارش و انبارگردانی','r',I2F],['waste','ضایعات و برگشت از خرید','r',I2F.concat(['sup'])],['recon','تطبیق جراحی و انبار','r',['doc']],['so','تمام‌شدن هنگام جراحی','r',I2F.concat(['doc'])],['fail','نرخ شکست ایمپلنت','r',['b','doc','sup'],['fg']]]]];
const I2D={};
I2R.forEach(([g,L])=>L.forEach(([k,t,rg,f,p])=>{I2D[k]={k,t,g,rg,f,p:p||[]}}));
