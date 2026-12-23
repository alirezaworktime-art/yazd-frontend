/* ux8: (owner, 2026-11-05) error prevention — confirm irreversible one-tap actions, safer undo toast, money / date accuracy,
   stable ids on retry (no duplicates), warning before typed data is lost. Client only. */
var inputGuardState={ok:new WeakSet(),dirty:false,sid:{},cashDay:''};
const findConfirmPatientName=t=>{try{if(t.id==='acClose')return '';/* rev4: the cash box has no patient (the first <b> of its card is a KPI amount) */if(t.closest('#pfSheet')&&currentPatientFile&&currentPatientFile.j)return((currentPatientFile.j.data||{}).h||{}).name||currentPatientFile.j.name||'';const c=t.closest('.item,.qitem,.apc,.mqi,.card,tr,li');const b=c&&c.querySelector('.row1 b,.nm,b');return b?b.textContent.trim().replace(/\s+/g,' ').slice(0,50):''}catch(e){return ''}};
/* (1) confirmations: runs before every other click handler (window, capture); after «بله» the same click is replayed */
const CONFIRM_RULES=[
  {s:'button[data-ast="cancel"]',t:'لغو نوبت',m:'نوبت این بیمار لغو شود؟',ok:'بله، لغو شود'},
  {s:'button[data-ast="noshow"]',t:'بیمار نیامد',m:'برای این نوبت «نیامد» ثبت شود؟ برای بیمار کار پیگیری ساخته می‌شود.',ok:'بله، نیامد'},
  {s:'button[data-booklost]',t:'انصراف بیمار',m:'بیمار «انصراف داد» ثبت و به بایگانی برود؟ نوبت‌های جراحی آینده‌اش لغو می‌شود.',ok:'بله، انصراف داد'},
  {s:'[data-sdgo]',t:'ترخیص بیمار',m:'بیمار ترخیص شود؟',ok:'بله، ترخیص',danger:false},
  {s:'button[data-pyst="bounce"]',t:'برگشت چک',m:'این چک «برگشت خورد» ثبت شود؟ مبلغ دوباره بدهی بیمار می‌شود.',ok:'بله، برگشت خورد'},
  {s:'button[data-frc$=":bounce"]',t:'برگشت چک',m:'این چک «برگشت خورد» ثبت شود؟ مبلغ دوباره بدهی بیمار می‌شود و سند می‌خورد.',ok:'بله، برگشت خورد'},
  {s:'button[data-frc$=":ok"]',t:'وصول چک',m:'وصول این چک ثبت شود و به بانک برود؟',ok:'بله، وصول شد',danger:false},
  {s:'button[data-p2op="stop"]',t:'ادامه نمی‌دهد',m:'ثبت شود که بیمار درمان پروتز را ادامه نمی‌دهد؟ بیمار به «بازگشت بیماران» می‌رود.',ok:'بله، ادامه نمی‌دهد'},
  {s:'button[data-p2op="skip"]',t:'رد شدن از مرحله',m:'از این مرحله‌ی پروتز رد شوید؟',ok:'بله، رد شو',danger:false},
  {s:'#photoDel',t:'حذف عکس بیمار',m:'عکس بیمار حذف شود؟',ok:'بله، حذف شود'},
  {s:'button[data-uact]',t:'غیرفعال کردن کاربر',m:'این کاربر غیرفعال شود؟ دیگر نمی‌تواند وارد شود.',ok:'بله، غیرفعال شود',who:'کاربر',when:t=>{try{const u=accountsView.users.find(x=>x.id===t.dataset.uact);return !!(u&&u.active)}catch(e){return false}}},
  {s:'#tabOut',t:'خروج',m:'',ok:'خروج',when:t=>{try{const o=(pendingSendJobs||[]).filter(x=>!x.role||x.role===currentRole).length;t._ux8m=o?formatNumber(o)+' مورد هنوز به سرور نرسیده و تا ورود دوباره‌ی همین نقش روی همین دستگاه ارسال نمی‌شود. خارج می‌شوید؟':(inputGuardState.dirty?'چیزهایی که نوشته‌اید هنوز ثبت نشده و پاک می‌شود. خارج می‌شوید؟':'');return !!t._ux8m}catch(e){return false}}}
];
__onReady(()=>{window.addEventListener('click',async e=>{const el=e.target&&e.target.closest&&e.target;if(!el)return;let hit=null,t=null;
  for(const a of CONFIRM_RULES){const x=el.closest(a.s);if(x&&!x.disabled&&(!a.when||a.when(x))){hit=a;t=x;break}}
  if(!hit)return;if(inputGuardState.ok.has(t)){inputGuardState.ok.delete(t);return}
  if(t._ux8block){e.preventDefault();e.stopImmediatePropagation();t._ux8block=0;return}
  e.preventDefault();e.stopImmediatePropagation();
  const who=findConfirmPatientName(t);const yes=await askDialog({title:hit.t,who:who?((hit.who||'بیمار')+': '+who):'',msg:t._ux8m||hit.m,ok:hit.ok,cancel:'نه، برگرد',danger:hit.danger!==false});
  if(yes){inputGuardState.ok.add(t);if(t.id==='tabOut'){inputGuardState.dirty=false;try{planFormDirty=false}catch(x){}}t.click()}},true);});
/* the cash box closes only the day whose totals are on the screen, and asks with expected vs counted */
/* (UX8.cashDay is set in loadCash in reception/p5-online-intake-post-op.js) */
CONFIRM_RULES.push({s:'#acClose',t:'بستن صندوق',m:'',ok:'بله، صندوق بسته شود',danger:false,when:t=>{const m=$('acMsg'),v=$('ac_day').value.trim(),d=v?parseJalaliDate(v):getTehranDayIso();
  if(v&&!d){m.className='msg err';m.textContent='تاریخ صندوق درست نیست (مثل ۱۴۰۵/۰۸/۱۵).';t._ux8block=1;return true}
  if(inputGuardState.cashDay&&d!==inputGuardState.cashDay){m.className='msg err';m.textContent='تاریخ عوض شده؛ اول «نمایش» را بزنید تا جمع همان روز دیده شود، بعد ببندید.';t._ux8block=1;return true}
  /* rev4: with an entered opening the question shows it and the expected cash, and says when that opening makes a shortage (an opening far above the box) */
  const n=parseWholeNumber($('ac_cnt').value),k=typeof calcCashBoxOpening==='function'?calcCashBoxOpening():null,sh=k&&k.typed?k.x-n:0;
  t._ux8block=0;t._ux8m='صندوق روز '+formatJalaliDay(d)+' بسته شود؟ نقد شمرده‌شده: '+formatToman(n)+'.'+(k&&k.typed?' موجودی اول روز: '+formatToman(k.o)+'؛ نقد مورد انتظار: '+formatToman(k.x)+'.'+(sh>0?' با این موجودی اول روز صندوق '+formatToman(sh)+' کسری نشان می‌دهد؛ اگر موجودی اول روز را درست نشمرده‌اید، «نه، برگرد» را بزنید.':''):'')+' بعد از بستن فقط حسابدار می‌تواند دوباره ببندد.';return true}});
