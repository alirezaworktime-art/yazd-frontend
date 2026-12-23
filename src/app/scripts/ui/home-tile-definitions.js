/* ---------- ui: مربع‌های بزرگ + فهرست «همین الان» برای همه‌ی نقش‌ها ---------- */
let activeTile='';
const savedTileByRole=(()=>{try{return JSON.parse(localStorage.getItem('implantTile')||'{}')}catch(e){return {}}})();
const countDueTasks=(ks,h)=>receptionTasks.filter(t=>!t.done&&ks.includes(t.kind)&&countDaysBetween(t.due,getTehranDayIso())<=h).length;
const countTodayAppointments=f=>queueAppointments.filter(a=>a.st==='set'&&a.day===getTehranDayIso()&&f(a.kind)).length;
const SURGERY_APPOINTMENT_KINDS=['surg','tooth','soft'],CHECKUP_APPOINTMENT_KINDS=['chks','postop','suture','chkp','check'];
const listUndischargedPatients=()=>queueItems.filter(x=>x.sg&&x.sg.lastDay&&!x.sg.dis);/* m45b: no 60-day limit */
/* «مالی»: one page for the manager and the accountant; their older finance tiles are folded under «بیشتر ▾» */
const financeTile=()=>({k:'m1',c:'fin',l:'مالی',s:'دریافتی، بدهی بیماران، سهم پزشکان، سود',n:0,m1:1});
/* the folded tiles (open when the last used tile was one of them; «mrep» = the old reports tile, now inside «dash») and the «بیشتر / کمتر» button */
function financeMoreTiles(folded,lastTile){if(!financeOverview.more&&(folded.some(t=>t.k===lastTile)||(lastTile==='mrep'&&folded.some(t=>t.k==='dash'))))financeOverview.more=true;
  return [...(financeOverview.more?folded:[]),{k:'m1more',c:'set',l:financeOverview.more?'کمتر ▴':'بیشتر ▾',s:financeOverview.more?'پنهان کردن بخش‌های پیشرفته':folded.map(t=>t.l).join('، '),n:0,m1more:1}]}
/* the home tiles of every role, in the order shown */
const ROLE_TILES={
  staff:()=>[
    {k:'plan',c:'plan',l:'طرح درمان امروز',s:'ارجاع به پزشک طرح درمان',n:queueItems.filter(x=>['waiting','reviewing','consult','consulting'].includes(x.queue)).length+onlineIntakeForms.filter(x=>x.st==='filled').length,view:'recep'},
    {k:'fol',c:'cons',l:'پیگیری‌ها',s:'تماس با بیماران',n:countDueTasks(['fol1','fol4','fol3','numb','week','pweek','collect','paylost','payok','afup'],0)+receptionTasks.filter(t=>!t.done&&t.kind==='book'&&t.info!=='cont'&&countDaysBetween(getTehranDayIso(),t.due)>30).length,view:'recep'},
    {k:'surg',c:'surg',l:'نوبت‌دهی',s:'نوبت‌های امروز و صف نوبت‌دهی',n:countTodayAppointments(k=>SURGERY_APPOINTMENT_KINDS.includes(k))+receptionTasks.filter(t=>!t.done&&t.kind==='book'&&(t.info==='cont'||countDaysBetween(getTehranDayIso(),t.due)<=30)).length,view:'recep'},
    {k:'bkd',c:'chk',l:'تقویم نوبت‌ها',s:'فهرست روزها، هفته و ماه',n:countBookedAppointments(),view:'recep'},
    {k:'sdone',c:'surg',l:'جراحی‌شده‌ی امروز',s:'دارو، مراقبت، تسویه، ترخیص',n:listUndischargedPatients().length+settlementQueue.length,view:'recep'},
    {k:'chk',c:'chk',l:'چکاپ و بخیه',s:'چکاپ جراحی و پروتز',n:countTodayAppointments(k=>CHECKUP_APPOINTMENT_KINDS.includes(k)||(!APPOINTMENT_KIND_GROUPS.sg.includes(k)&&!APPOINTMENT_KIND_GROUPS.pr.includes(k)&&!APPOINTMENT_KIND_GROUPS.cs.includes(k)&&!APPOINTMENT_KIND_GROUPS.cp.includes(k)))+countDueTasks(['suture'],1)+countDueRebookTasks('chk',1),view:'recep'},
    {k:'unc',c:'chk',l:'انکاوری',s:'۳ تا ۴ ماه بعد از جراحی',n:countTodayAppointments(k=>k==='uncover')+countDueTasks(['uncover','recall','aexam'],0)+countDueRebookTasks('unc',0),view:'recep'},
    {k:'pros',c:'pros',l:'نوبت پروتز',s:'قالب‌گیری، تست، تحویل',n:countTodayAppointments(k=>APPOINTMENT_KIND_GROUPS.pr.includes(k))+countDueTasks(['labready','impr','pcall','pfail','repair'],1)+countDueRebookTasks('pros',1)+idleProsthesisPatients.length+overdueLabOrders.length+missingLabOrderPatients.length,view:'recep'},
    {k:'arcp',c:'arch',l:'+ پرونده‌ی جا مانده',s:'ورود پرونده‌ی کاغذی بیماران قبلی',n:0,a6:1},
    {k:'arch',c:'arch',l:'بایگانی',s:'همه‌ی بیماران',n:0,tab:'tabList'}],
  doctor:()=>[
    {k:'plan',c:'plan',l:'طرح درمان امروز',s:'بیماران ارجاع‌شده از پذیرش',n:queueItems.filter(x=>x.queue==='waiting'||x.queue==='reviewing').length,tab:'tabQueue'},
    {k:'new',c:'plan',l:'طرح درمان جدید',s:'بدون پذیرش قبلی',n:0,tab:'tabNew',act:1},
    {k:'rx',c:'chk',l:'نسخه و دستورات',s:'قالب‌های بعد از جراحی',n:0,tab:'tabRx'},
    {k:'arch',c:'arch',l:'بایگانی',s:'همه‌ی طرح‌ها',n:0,tab:'tabList'}],
  consultant:()=>[
    {k:'cons',c:'cons',l:'مشاوره',s:'بیماران منتظر مشاور',n:queueItems.filter(x=>x.queue==='consult'||x.queue==='consulting'||x.settle==='pending').length+receptionTasks.filter(t=>!t.done&&t.kind==='reconf').length,tab:'tabQueue'},
    {k:'set',c:'set',l:'تنظیمات',s:'تعرفه‌ها و پزشکان',n:0,tab:'tabSet',act:1},
    {k:'arch',c:'arch',l:'بایگانی',s:'همه‌ی بیماران',n:0,tab:'tabList'}],
  surgery:()=>{const pros=countTodayAppointments(k=>APPOINTMENT_KIND_GROUPS.pr.includes(k))+prosthesisReferrals.length;/* today's appointments and the patients sent by reception */return [
    {k:'surg',c:'surg',l:'جراحی',s:'بیماران ارجاع‌شده برای جراحی',n:queueItems.filter(x=>x.queue==='surgery').length,tab:'tabQueue'},
    {k:'chk',c:'chk',l:'ویزیت و کشیدن بخیه',s:'نوبت‌های امروز',n:countTodayAppointments(k=>CHECKUP_APPOINTMENT_KINDS.includes(k)),tab:'tabQueue'},
    {k:'unc',c:'chk',l:'انکاوری',s:'نوبت‌های امروز',n:countTodayAppointments(k=>k==='uncover'),tab:'tabQueue'},
    {k:'pros',c:'pros',l:'پروتز',s:patientsNeedingLabOrder.length&&!pros?formatNumber(patientsNeedingLabOrder.length)+' سفارش لاب ثبت نشده':prosthesisReferrals.length?formatNumber(prosthesisReferrals.length)+' بیمار ارجاع‌شده':'نوبت‌های امروز و مراحل',n:pros+patientsNeedingLabOrder.length,tab:'tabPday'},
    {k:'cal',c:'chk',l:'تقویم',s:'نوبت‌های این هفته',n:0,tab:'tabCal'},
    {k:'arch',c:'arch',l:'بایگانی',s:'بیماران جراحی‌شده',n:0,tab:'tabList'}]},
  /* one tile per stage */
  lab:()=>LAB_STAGE_TABS.map(([k,l],i)=>({k:'s_'+k,c:['lab','surg','cons','pros'][i],l,s:'کارهای این مرحله',n:labBoard.items.filter(x=>isLabOrderActive(x)&&getLabOrderStage(x)===k).length,seg:'s_'+k})),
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
      {k:'fin',c:'fin',l:'حسابداری کامل',s:'اسناد، دفاتر، گزارش‌ها',n:0,fsec:'dash'}],savedTileByRole.accountant)],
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
      {k:'acc',c:'fin',l:'صندوق و هزینه',s:'حسابداری ساده',n:0,tab:'tabAcc'}],savedTileByRole.manager)]
};
/* the heading above the section of a tile */
const TILE_HEADINGS={staff:{plan:'بیماران امروز برای طرح درمان',fol:'پیگیری‌ها و تماس‌ها',surg:'نوبت‌دهی',sdone:'جراحی‌شده‌ی امروز',chk:'چکاپ و بخیه',unc:'انکاوری',pros:'نوبت پروتز',q:'',bkd:'تقویم نوبت‌ها',pay:'مالی بیماران — نام بیمار را جستجو کنید و «پرونده» را بزنید تا پرداخت‌هایش باز شود'},
  consultant:{cons:'بیماران منتظر مشاور',chq:'چک‌های سررسید (تا یک هفته‌ی آینده)',und:'بیماران مردد (طرح تأییدنشده)',pay:'مالی بیماران — نام بیمار را جستجو کنید و «پرونده» را بزنید تا پرداخت‌هایش باز شود'},
  surgery:{surg:'جراحی امروز',chk:'ویزیت و کشیدن بخیه — امروز',unc:'انکاوری — امروز'},
  doctor:{plan:'بیماران امروز برای طرح درمان'}};
/* the tiles of the signed-in role; the home tile first for the HOME_QUEUE_ROLES roles.
   noCount: the caller needs the tiles, not the number on «صف من» (counting builds all its rows) */
function tileList(noCount){const f=ROLE_TILES[currentRole],L=f?f():[];if(!HOME_QUEUE_ROLES[currentRole])return L;const n=noCount||currentRole==='manager'?0:listMyQueueItems().length;return [{k:'q',c:'q',l:currentRole==='manager'?'تابلو':'صف من',s:'',n,tab:'tabQueue',view:currentRole==='staff'?'recep':undefined}].concat(L)}
