const JALALI_DATE_FORMAT=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{year:'numeric',month:'2-digit',day:'2-digit'}),jalaliDateCache=new Map();
function toJalaliDate(d){const k=d.getFullYear()*10000+d.getMonth()*100+d.getDate(),c=k===k?jalaliDateCache.get(k):null;if(c)return {dash:c.dash,slash:c.slash};const p={};JALALI_DATE_FORMAT.formatToParts(d).forEach(x=>p[x.type]=x.value);const r={dash:`${p.year}-${p.month}-${p.day}`,slash:`${p.year}/${p.month}/${p.day}`};if(k===k){if(jalaliDateCache.size>20000)jalaliDateCache.clear();jalaliDateCache.set(k,r)}return {dash:r.dash,slash:r.slash}}

const getTehranDayIso=(d)=>{try{if(!d){const n=Date.now();if(n-cachedTodayAt<1000)return cachedToday;cachedTodayAt=n;return cachedToday=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(n))}return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)}catch(e){return new Date().toISOString().slice(0,10)}};
const DAY_TIMESTAMP_CACHE=new Map(),getDayTimestamp=a=>{let v=DAY_TIMESTAMP_CACHE.get(a);if(v===undefined){if(DAY_TIMESTAMP_CACHE.size>5000)DAY_TIMESTAMP_CACHE.clear();DAY_TIMESTAMP_CACHE.set(a,v=Date.parse(a+'T00:00:00Z'))}return v};/* the lists compare the same few hundred days again and again */
const countDaysBetween=(a,b)=>Math.round((getDayTimestamp(a)-getDayTimestamp(b))/864e5);

/* dates */
const formatJalaliDateTime=iso=>{if(!iso)return '';try{const d=new Date(iso);return toJalaliDate(d).slash+' '+d.toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}};
const formatJalaliDate=iso=>{if(!iso)return '';try{return toJalaliDate(new Date(iso)).slash}catch(e){return ''}};

/* ---- dates: YYYY-MM-DD in Tehran ↔ Jalali ---- */
const addDays=(d,n)=>{const t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
const addMonths=(d,n)=>{const t=new Date(d+'T12:00:00Z');t.setUTCMonth(t.getUTCMonth()+n);return t.toISOString().slice(0,10)};
const formatJalaliDay=d=>{if(!d)return '';try{return toJalaliDate(new Date(d+'T12:00:00Z')).slash}catch(e){return d}};
const getWeekdayName=d=>{try{return new Intl.DateTimeFormat('fa-IR',{weekday:'long',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'))}catch(e){return ''}};
const getShortWeekdayName=d=>{try{return new Intl.DateTimeFormat('fa-IR',{weekday:'short',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'))}catch(e){return ''}};
function convertJalaliToGregorian(jy,jm,jd){jy+=1595;let days=-355668+(365*jy)+(~~(jy/33)*8)+~~(((jy%33)+3)/4)+jd+((jm<7)?(jm-1)*31:((jm-7)*30)+186);let gy=400*~~(days/146097);days%=146097;if(days>36524){gy+=100*~~(--days/36524);days%=36524;if(days>=365)days++}gy+=4*~~(days/1461);days%=1461;if(days>365){gy+=~~((days-1)/365);days=(days-1)%365}let gd=days+1;const sal=[0,31,((gy%4===0&&gy%100!==0)||(gy%400===0))?29:28,31,30,31,30,31,31,30,31,30,31];let gm=0;for(gm=0;gm<13&&gd>sal[gm];gm++)gd-=sal[gm];return [gy,gm,gd]}
/* Jalali date typed by the user → ISO day; '' when it is not a real day or lies outside 1971–2052 */
function parseJalaliDate(s){const m=toEnglishDigits(s||'').trim().match(/^(\d{2,4})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{1,2})$/);if(!m)return '';let y=+m[1];if(y<100)y+=1400;const mo=+m[2],d=+m[3];if(mo<1||mo>12||d<1||d>31||(mo>6&&d>30))return '';
  const [gy,gm,gd]=convertJalaliToGregorian(y,mo,d),iso=`${gy}-${String(gm).padStart(2,'0')}-${String(gd).padStart(2,'0')}`;const back=toEnglishDigits(formatJalaliDay(iso)).split('/').map(Number);return back[0]===y&&back[1]===mo&&back[2]===d&&!(+iso.slice(0,4)&&(+iso.slice(0,4)<1971||+iso.slice(0,4)>2052))?iso:''}

function buildDayHint(iso){if(!iso)return '';const n=countDaysBetween(iso,getTehranDayIso());return getWeekdayName(iso)+' · '+(n===0?'امروز':n===1?'فردا':n===-1?'دیروز':n>0?formatNumber(n)+' روز دیگر':formatNumber(-n)+' روز پیش')}
const PERSIAN_MONTH_NAMES=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];

const getJalaliDateParts=d=>toEnglishDigits(formatJalaliDay(d)).split('/').map(Number);
function getJalaliMonthBounds(d){const m=getJalaliDateParts(d)[1];let a=d,b=d;for(let i=0;i<32&&getJalaliDateParts(addDays(a,-1))[1]===m;i++)a=addDays(a,-1);for(let i=0;i<32&&getJalaliDateParts(addDays(b,1))[1]===m;i++)b=addDays(b,1);return [a,b]}

/* ---------- pros2: monthly jalali dates ---------- */
function addJalaliMonths(iso,n){if(!iso)return '';if(!n)return iso;const p=toEnglishDigits(formatJalaliDay(iso)).split('/').map(Number);let y=p[0],m=p[1]+n;while(m>12){m-=12;y++}const ml=m<=6?31:m<=11?30:(parseJalaliDate(y+'/12/30')&&toEnglishDigits(formatJalaliDay(parseJalaliDate(y+'/12/30'))).endsWith('/12/30')?30:29);return parseJalaliDate(y+'/'+m+'/'+Math.min(p[2],ml))}

const getTodayJalaliPersianDigits=()=>toJalaliDate(new Date(getTehranDayIso()+'T12:00:00')).slash;
