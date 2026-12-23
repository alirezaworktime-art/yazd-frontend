/* ---------- ui: مربع‌های بزرگ + فهرست «همین الان» برای همه‌ی نقش‌ها ---------- */
let TILE='';
const TSAVE=(()=>{try{return JSON.parse(localStorage.getItem('implantTile')||'{}')}catch(e){return {}}})();
const tOpen=(ks,h)=>TASKS.filter(t=>!t.done&&ks.includes(t.kind)&&dDiff(t.due,tDay())<=h).length;
const apToday=f=>QAPPT.filter(a=>a.st==='set'&&a.day===tDay()&&f(a.kind)).length;
const SG_K=['surg','tooth','soft'],CK_K=['chks','postop','suture','chkp','check'];
const sdItems=()=>QITEMS.filter(x=>x.sg&&x.sg.lastDay&&!x.sg.dis);/* m45b: no 60-day limit */
/* «مالی»: one page for the manager and the accountant; their older finance tiles are folded under «بیشتر ▾» */
const financeTile=()=>({k:'m1',c:'fin',l:'مالی',s:'دریافتی، بدهی بیماران، سهم پزشکان، سود',n:0,m1:1});
/* the folded tiles (open when the last used tile was one of them; «mrep» = the old reports tile, now inside «dash») and the «بیشتر / کمتر» button */
function financeMoreTiles(folded,lastTile){if(!M1.more&&(folded.some(t=>t.k===lastTile)||(lastTile==='mrep'&&folded.some(t=>t.k==='dash'))))M1.more=true;
  return [...(M1.more?folded:[]),{k:'m1more',c:'set',l:M1.more?'کمتر ▴':'بیشتر ▾',s:M1.more?'پنهان کردن بخش‌های پیشرفته':folded.map(t=>t.l).join('، '),n:0,m1more:1}]}
/* the home tiles of every role, in the order shown */
const TILES={
  staff:()=>[
    {k:'plan',c:'plan',l:'طرح درمان امروز',s:'ارجاع به پزشک طرح درمان',n:QITEMS.filter(x=>['waiting','reviewing','consult','consulting'].includes(x.queue)).length+QINT.filter(x=>x.st==='filled').length,view:'recep'},
    {k:'fol',c:'cons',l:'پیگیری‌ها',s:'تماس با بیماران',n:tOpen(['fol1','fol4','fol3','numb','week','pweek','collect','paylost','payok','afup'],0)+TASKS.filter(t=>!t.done&&t.kind==='book'&&t.info!=='cont'&&dDiff(tDay(),t.due)>30).length,view:'recep'},
    {k:'surg',c:'surg',l:'نوبت‌دهی',s:'نوبت‌های امروز و صف نوبت‌دهی',n:apToday(k=>SG_K.includes(k))+TASKS.filter(t=>!t.done&&t.kind==='book'&&(t.info==='cont'||dDiff(tDay(),t.due)<=30)).length,view:'recep'},
    {k:'bkd',c:'chk',l:'تقویم نوبت‌ها',s:'فهرست روزها، هفته و ماه',n:bkdCount(),view:'recep'},
    {k:'sdone',c:'surg',l:'جراحی‌شده‌ی امروز',s:'دارو، مراقبت، تسویه، ترخیص',n:sdItems().length+QSET.length,view:'recep'},
    {k:'chk',c:'chk',l:'چکاپ و بخیه',s:'چکاپ جراحی و پروتز',n:apToday(k=>CK_K.includes(k)||(!AGRP.sg.includes(k)&&!AGRP.pr.includes(k)&&!AGRP.cs.includes(k)&&!AGRP.cp.includes(k)))+tOpen(['suture'],1)+tOpenR('chk',1),view:'recep'},
    {k:'unc',c:'chk',l:'انکاوری',s:'۳ تا ۴ ماه بعد از جراحی',n:apToday(k=>k==='uncover')+tOpen(['uncover','recall','aexam'],0)+tOpenR('unc',0),view:'recep'},
    {k:'pros',c:'pros',l:'نوبت پروتز',s:'قالب‌گیری، تست، تحویل',n:apToday(k=>AGRP.pr.includes(k))+tOpen(['labready','impr','pcall','pfail','repair'],1)+tOpenR('pros',1)+QPIDLE.length+QLAB.length+QF6.length,view:'recep'},
    {k:'arcp',c:'arch',l:'+ پرونده‌ی جا مانده',s:'ورود پرونده‌ی کاغذی بیماران قبلی',n:0,a6:1},
    {k:'arch',c:'arch',l:'بایگانی',s:'همه‌ی بیماران',n:0,tab:'tabList'}],
  doctor:()=>[
    {k:'plan',c:'plan',l:'طرح درمان امروز',s:'بیماران ارجاع‌شده از پذیرش',n:QITEMS.filter(x=>x.queue==='waiting'||x.queue==='reviewing').length,tab:'tabQueue'},
    {k:'new',c:'plan',l:'طرح درمان جدید',s:'بدون پذیرش قبلی',n:0,tab:'tabNew',act:1},
    {k:'rx',c:'chk',l:'نسخه و دستورات',s:'قالب‌های بعد از جراحی',n:0,tab:'tabRx'},
    {k:'arch',c:'arch',l:'بایگانی',s:'همه‌ی طرح‌ها',n:0,tab:'tabList'}],
  consultant:()=>[
    {k:'cons',c:'cons',l:'مشاوره',s:'بیماران منتظر مشاور',n:QITEMS.filter(x=>x.queue==='consult'||x.queue==='consulting'||x.settle==='pending').length+TASKS.filter(t=>!t.done&&t.kind==='reconf').length,tab:'tabQueue'},
    {k:'set',c:'set',l:'تنظیمات',s:'تعرفه‌ها و پزشکان',n:0,tab:'tabSet',act:1},
    {k:'arch',c:'arch',l:'بایگانی',s:'همه‌ی بیماران',n:0,tab:'tabList'}],
  surgery:()=>{const pros=apToday(k=>AGRP.pr.includes(k))+QPREF.length;/* today's appointments and the patients sent by reception */return [
    {k:'surg',c:'surg',l:'جراحی',s:'بیماران ارجاع‌شده برای جراحی',n:QITEMS.filter(x=>x.queue==='surgery').length,tab:'tabQueue'},
    {k:'chk',c:'chk',l:'ویزیت و کشیدن بخیه',s:'نوبت‌های امروز',n:apToday(k=>CK_K.includes(k)),tab:'tabQueue'},
    {k:'unc',c:'chk',l:'انکاوری',s:'نوبت‌های امروز',n:apToday(k=>k==='uncover'),tab:'tabQueue'},
    {k:'pros',c:'pros',l:'پروتز',s:QLABN.length&&!pros?fa(QLABN.length)+' سفارش لاب ثبت نشده':QPREF.length?fa(QPREF.length)+' بیمار ارجاع‌شده':'نوبت‌های امروز و مراحل',n:pros+QLABN.length,tab:'tabPday'},
    {k:'cal',c:'chk',l:'تقویم',s:'نوبت‌های این هفته',n:0,tab:'tabCal'},
    {k:'arch',c:'arch',l:'بایگانی',s:'بیماران جراحی‌شده',n:0,tab:'tabList'}]},
  /* one tile per stage */
  lab:()=>L4T.map(([k,l],i)=>({k:'s_'+k,c:['lab','surg','cons','pros'][i],l,s:'کارهای این مرحله',n:LB.items.filter(x=>l4Act(x)&&l4F(x)===k).length,seg:'s_'+k})),
  inventory:()=>[
    {k:'fix',c:'surg',l:'فیکسچرها',s:'ایمپلنت‌ها',n:0,iseg:'fix'},
    {k:'acc',c:'pros',l:'هیلینگ، کاور و مواد',s:'مصرفی',n:0,iseg:'acc'},
    {k:'log',c:'arch',l:'گردش انبار',s:'ورود و خروج',n:0,iseg:'log'},
    {k:'cnt',c:'chk',l:'انبارگردانی',s:'شمارش و اختلاف',n:0,iseg:'cnt'},
    {k:'po',c:'fin',l:'سفارش خرید',s:'سفارش، دریافت، تطبیق',n:0,iseg:'po'},
    {k:'rep',c:'plan',l:'گزارش‌ها',s:'موجودی، خرید، مصرف',n:0,iseg:'rep'},
    {k:'ifin',c:'fin',l:'خرید و بها',s:'تأمین‌کنندگان، بهای مصرف و اقلام',n:0,iseg:'ifin'},
    {k:'icat',c:'plan',l:'تطبیق با فهرست جراحی',s:'اقلام خارج از فهرست ایمپلنت‌ها',n:0,iseg:'icat'},
    {k:'nt3',c:'plan',l:'توضیحات بیمار',s:'جستجوی بیمار، دیدن و نوشتن توضیح',n:0}],
  accountant:()=>[
    financeTile(),
    {k:'inv',c:'set',l:'انبار و گزارش‌ها',s:'ارزش انبار، خرید، مصرف',n:0,iseg:'rep'},
    {k:'arch',c:'arch',l:'بایگانی',s:'همه‌ی بیماران',n:0,tab:'tabList'},
    ...financeMoreTiles([
      {k:'xl',c:'fin',l:'دفتر اکسل',s:'فرم ثبت، محاسبات، تعرفه‌ها، گزارش‌ها',n:0,fsec:'xform'},
      {k:'chq',c:'fin',l:'چک‌های سررسید',s:'تا یک هفته‌ی آینده',n:0,fsec:'rcv'},
      {k:'fin',c:'fin',l:'حسابداری کامل',s:'اسناد، دفاتر، گزارش‌ها',n:0,fsec:'dash'}],TSAVE.accountant)],
  manager:()=>[
    financeTile(),
    {k:'dr',c:'fin',l:'گزارش پزشکان',s:'کارکرد روزانه، کارکرد به ریز، تجمیعی و قابل پرداخت هر پزشک',n:0,dr:1},
    {k:'m43',c:'cons',l:'تعرفه و سهم پزشکان',s:'تعرفه‌ی بیمار · سهم پزشک هر خدمت',n:0,act:1,tab:'m43Open'},
    {k:'inv',c:'set',l:'انبار و گزارش‌ها',s:'موجودی، خرید، مصرف',n:0,iseg:'rep'},
    {k:'users',c:'set',l:'کاربران و حضور',s:'حساب‌ها و سابقه',n:0,tab:'tabUsers'},
    {k:'cal',c:'chk',l:'تقویم',s:'نوبت‌ها',n:0,tab:'tabCal'},
    {k:'pros',c:'pros',l:'پروتز و لابراتوار',s:'تابلوی مراحل',n:0,tab:'tabPros'},
    {k:'set',c:'set',l:'تنظیمات',s:'تعرفه‌ها، پزشکان، رضایت‌نامه',n:0,tab:'tabSet',act:1},
    {k:'arch',c:'arch',l:'بایگانی',s:'همه‌ی بیماران (فقط‌خواندنی)',n:0,tab:'tabList'},
    {k:'lev',c:'pros',l:'نظارت لابراتوار',s:'چه کسی، چه کاری، چه زمانی',n:0},
    ...financeMoreTiles([
      {k:'dash',c:'plan',l:'داشبورد و گزارش‌ها',s:'عملکرد کلینیک و گزارش‌های مدیریتی',n:0,tab:'tabDash'},
      {k:'fin',c:'fin',l:'حسابداری کامل',s:'اسناد و گزارش‌ها',n:0,tab:'tabFin'},
      {k:'acc',c:'fin',l:'صندوق و هزینه',s:'حسابداری ساده',n:0,tab:'tabAcc'}],TSAVE.manager)]
};
/* the heading above the section of a tile */
const TILE_HD={staff:{plan:'بیماران امروز برای طرح درمان',fol:'پیگیری‌ها و تماس‌ها',surg:'نوبت‌دهی',sdone:'جراحی‌شده‌ی امروز',chk:'چکاپ و بخیه',unc:'انکاوری',pros:'نوبت پروتز',q:'',bkd:'تقویم نوبت‌ها',pay:'مالی بیماران — نام بیمار را جستجو کنید و «پرونده» را بزنید تا پرداخت‌هایش باز شود'},
  consultant:{cons:'بیماران منتظر مشاور',chq:'چک‌های سررسید (تا یک هفته‌ی آینده)',und:'بیماران مردد (طرح تأییدنشده)',pay:'مالی بیماران — نام بیمار را جستجو کنید و «پرونده» را بزنید تا پرداخت‌هایش باز شود'},
  surgery:{surg:'جراحی امروز',chk:'ویزیت و کشیدن بخیه — امروز',unc:'انکاوری — امروز'},
  doctor:{plan:'بیماران امروز برای طرح درمان'}};
/* the tiles of the signed-in role; the home tile first for the MQ_HOME roles.
   noCount: the caller needs the tiles, not the number on «صف من» (counting builds all its rows) */
function tileList(noCount){const f=TILES[ROLE],L=f?f():[];if(!MQ_HOME[ROLE])return L;const n=noCount||ROLE==='manager'?0:mqItems().length;return [{k:'q',c:'q',l:ROLE==='manager'?'تابلو':'صف من',s:'',n,tab:'tabQueue',view:ROLE==='staff'?'recep':undefined}].concat(L)}
