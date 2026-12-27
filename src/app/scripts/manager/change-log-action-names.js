/* ---------- personal accounts + change log (manager) ---------- */
/* Persian name of every recorded action (change log and «عملکرد هر نفر») */
const ACTION_LABELS={prosSess:'جلسه‌ی پروتز',prosRef:'ارجاع به پزشک پروتز',labStart:'شروع کار لابراتوار',labStep:'مرحله‌ی لابراتوار',labFile:'فایل لابراتوار',labDefs:'تعریف‌های لابراتوار',save:'ذخیره‌ی طرح',toConsult:'ارسال به مشاور',
  confirm:'تأیید طرح',confirmForReferral:'امضا برای ارجاع به جراح',queueAdd:'پذیرش بیمار',queueUpdate:'ویرایش پذیرش',queueReopen:'ارسال به پزشک',queueDelete:'حذف از صف',queueOpen:'باز کردن از صف',toSurgery:'ارسال به جراحی',surgSave:'ثبت جلسه‌ی جراحی',
  settleDone:'تسویه‌ی اختلاف جراحی',payAdd:'ثبت پرداخت',paySet:'تغییر یا حذف پرداخت',prosSet:'مرحله‌ی پروتز',prosMap:'پایه و پونتیک',labNew:'سفارش لابراتوار',labSet:'تغییر سفارش لابراتوار',apptSave:'ثبت یا جابه‌جایی نوبت',
  apptSet:'وضعیت نوبت',taskDone:'کار پیگیری',undecided:'ثبت تصمیم‌نگرفته',undecidedSet:'نتیجه‌ی پیگیری طرح',patLink:'لینک بیمار',setFile:'فایل PDF طرح',setPhoto:'عکس بیمار',settings:'تغییر تنظیمات',invMove:'ورود یا خروج انبار',
  invItem:'قلم انبار',fileAdd:'افزودن عکس یا مدرک',fileDel:'حذف عکس یا مدرک',userSave:'حساب کاربری',intakeNew:'ساخت فرم آنلاین',intakeDel:'حذف فرم آنلاین',rxSave:'قالب نسخه',rxGive:'دستور و نسخه‌ی بیمار',
  wbSnooze:'پیگیری بازگشت بیمار',attMark:'ورود و خروج',attIps:'اینترنت کلینیک',expAdd:'ثبت هزینه',expDel:'حذف هزینه',cashClose:'بستن صندوق',cin:'ورود امانی',cset:'تسویه با تأمین‌کننده',consign:'امانی',loan:'امانت',
  loanret:'برگشت امانت',assets:'دارایی‌ها',assetSave:'ثبت دارایی',assetLog:'سابقه‌ی دارایی',assetEvent:'رویداد دارایی',kits:'کیت‌ها',kitSave:'ثبت کیت',kitOut:'خروج کیت',kitIn:'برگشت کیت',kitlog:'سابقه‌ی کیت',genNew:'ساخت داده',
  gen:'ساخت داده',chart:'نمودار',bookLost:'انصراف از نوبت',bookUndo:'برگرداندن انصراف',surgStop:'توقف درمان',discharge:'ترخیص',refundPay:'پرداخت استرداد',prosAct:'مرحله‌ی پروتز',lab4New:'سفارش لابراتوار',sendDoc:'ارسال به پزشک',
  apptRef:'ارجاع نوبت به پزشک',evUndo:'برگرداندن تغییر',fxFile:'پرونده‌ی جا مانده',fxNote:'توضیح پرونده',fxArc:'پرونده‌ی جا مانده',finSync:'همگام‌سازی حسابداری',finCatalog:'فهرست حسابداری',finCatSave:'تنظیمات حسابداری',
  finSuggest:'پیشنهاد صورتحساب',finInvSave:'ثبت صورتحساب',finInvVoid:'ابطال صورتحساب',finInvList:'فهرست صورتحساب‌ها',finMove:'دریافت / پرداخت',finChqo:'چک صادره',finChqoList:'چک‌های صادره',finDocVoid:'ابطال سند',
  finRec:'تطبیق بانکی',finJournal:'دفتر روزنامه',finTrial:'تراز',finLedger:'دفتر کل',finParties:'اشخاص',finPayee:'ذی‌نفع',finStatements:'صورت‌های مالی',finDash:'داشبورد مالی',finProfit:'سود',finXl:'دفتر اکسل',
  finXlForm:'فرم ثبت اکسل',finXlWork:'دفتر اکسل',finXlSheet:'برگه‌ی اکسل',finBudget:'بودجه',finTax:'مالیات و بیمه',finPayroll:'حقوق',finPayrollSave:'ثبت حقوق',ping:'ورود',invGet:'انبار',invFin:'خرید و بها',invReport:'گزارش انبار',
  mgrReport:'گزارش مدیریتی',invRecv:'رسید انبار',invCount:'انبارگردانی',invSup:'تأمین‌کننده',invBudget:'بودجه‌ی خرید',invPo:'سفارش خرید',inv3:'انبار (ورود، خروج، امانت)',list:'بایگانی',get:'دیدن پرونده',pdfFull:'PDF کامل پرونده',
  queue:'صف',fx5SurgCancel:'لغو جلسه‌ی جراحی',refundList:'استردادها',fx4Allow:'اجازه‌ی ادامه',fx4Refund:'استرداد',fx4RefundCancel:'لغو استرداد',posList:'کارتخوان‌ها',posSave:'ثبت کارتخوان',events:'تاریخچه',fileGet:'دیدن تصویر',
  userList:'کاربران',auditList:'سابقه‌ی تغییرات',prosList:'پروتزها',lab4Pats:'بیماران لابراتوار',lab4Find:'جست‌وجوی لابراتوار',lab5:'کار لابراتوار',labList:'سفارش‌های لابراتوار',labOrder:'سفارش لابراتوار',
  labRet:'برگشت کار لابراتوار',apptList:'نوبت‌ها',stats:'داشبورد',rxGet:'نسخه',winback:'بازگشت بیماران',attMe:'حضور',attReport:'گزارش حضور',perf:'عملکرد',cashDay:'صندوق روز',accReport:'گزارش حسابداری',
  fa1eBack:'ثبت سهم پزشک پرونده‌های کاغذی',pwShared:'رمز مشترک کارتابل',surgEdit:'ویرایش جلسه‌ی جراحی',surgFix:'اصلاح جلسه‌ی جراحی',surgCounts:'تعداد آنکاوری و هیلینگ',uncFix:'اصلاح هیلینگ‌های بسته‌شده',m43Save:'تعرفه و سهم پزشکان',m43Apply:'اعمال تعرفه روی صورتحساب‌های امروز',
  surgDrop:'حذف جلسه‌ی تکراری جراحی (مدیر)',
  m1Rep:'گزارش مالی و پرونده‌ها',invCat:'تطبیق قلم انبار با فهرست جراحی',m14Save:'خدمات و پزشکان حسابداری',m14Cat:'خدمات و پزشکان حسابداری',arc6Meta:'پرونده‌ی جا مانده',
  m61:'ادامه‌ی درمان پروتز',hlReturn:'عودت هیلینگ',cl15ChqMark:'علامت چک ثبت‌نشده',depEdit:'اصلاح بیعانه',payEdit:'اصلاح پرداخت',creditMove:'انتقال بستانکاری',
  m50PayMode:'روش پرداخت',rcmJoint:'تسویه‌ی مشترک',rcmRedo:'مبلغ کاشت مجدد',pl10Brand:'انتخاب برند',q7Plan:'انتخاب طرح در پذیرش',q9Allow:'ارجاع به جراحی بدون تسویه',
  m54Close:'بستن پرونده',m54Surg:'ثبت تکمیلی جراحی',fx7aLeft:'رفتن بیمار',fx7aName:'نام بیمار',td1Reshare:'بازسازی سهم پزشکان',sec6:'اصلاح سندهای پرداخت',
  fix5:'اصلاح تسویه‌ی تخفیف نقدی'};
/* m1Rep carries several works: the row names the one that was done */
const REPORT_OP_LABELS={ptDel:'حذف کامل پرونده',ptRest:'برگرداندن پرونده‌ی حذف‌شده',drRxc:'کد رهگیری دارو',drMapSave:'جدول تطبیق گزارش پزشکان'};
/* lab5 carries the money works of the lab office too: the row names which one */
const LAB_MONEY_OP_LABELS={inv:'ردیف دفتر معین سفارش لابراتوار',mset:'تغییر ردیف دفتر معین لابراتوار',madd:'ردیف دستی دفتر معین لابراتوار',mdel:'حذف ردیف دستی دفتر معین لابراتوار',invSet:'برگه‌ی فاکتور ردیف لابراتوار',
  facMake:'صدور فاکتور لابراتوار',facSt:'تغییر فاکتور لابراتوار',facUnrow:'برگرداندن ردیف از فاکتور لابراتوار',facDel:'ابطال فاکتور لابراتوار',pay:'دریافتی لابراتوار',pay6:'دریافتی لابراتوار',payDel:'حذف دریافتی لابراتوار',
  ret:'مرجوع سفارش لابراتوار',retUndo:'لغو مرجوعی سفارش لابراتوار'};
function auditActionLabel(r){let s={};if(r.action==='m1Rep'||r.action==='lab5')try{s=JSON.parse(r.info||'{}')||{}}catch(e){}return (r.action==='m1Rep'?REPORT_OP_LABELS[s.op]:r.action==='lab5'?LAB_MONEY_OP_LABELS[s.op]:'')||ACTION_LABELS[r.action]||r.action}
