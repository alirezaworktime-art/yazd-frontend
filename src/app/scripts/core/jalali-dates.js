const JFMT=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{year:'numeric',month:'2-digit',day:'2-digit'}),JMEMO=new Map();
function jalali(d){const k=d.getFullYear()*10000+d.getMonth()*100+d.getDate(),c=k===k?JMEMO.get(k):null;if(c)return {dash:c.dash,slash:c.slash};const p={};JFMT.formatToParts(d).forEach(x=>p[x.type]=x.value);const r={dash:`${p.year}-${p.month}-${p.day}`,slash:`${p.year}/${p.month}/${p.day}`};if(k===k){if(JMEMO.size>20000)JMEMO.clear();JMEMO.set(k,r)}return {dash:r.dash,slash:r.slash}}

const tDay=(d)=>{try{if(!d){const n=Date.now();if(n-TDT<1000)return TDV;TDT=n;return TDV=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(n))}return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)}catch(e){return new Date().toISOString().slice(0,10)}};
const DAY_MS=new Map(),dayMs=a=>{let v=DAY_MS.get(a);if(v===undefined){if(DAY_MS.size>5000)DAY_MS.clear();DAY_MS.set(a,v=Date.parse(a+'T00:00:00Z'))}return v};/* the lists compare the same few hundred days again and again */
const dDiff=(a,b)=>Math.round((dayMs(a)-dayMs(b))/864e5);

/* dates */
const jt=iso=>{if(!iso)return '';try{const d=new Date(iso);return jalali(d).slash+' '+d.toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}};
const jd=iso=>{if(!iso)return '';try{return jalali(new Date(iso)).slash}catch(e){return ''}};

/* ---- dates: YYYY-MM-DD in Tehran ↔ Jalali ---- */
const dAdd=(d,n)=>{const t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
const mAdd=(d,n)=>{const t=new Date(d+'T12:00:00Z');t.setUTCMonth(t.getUTCMonth()+n);return t.toISOString().slice(0,10)};
const jDay=d=>{if(!d)return '';try{return jalali(new Date(d+'T12:00:00Z')).slash}catch(e){return d}};
const wDay=d=>{try{return new Intl.DateTimeFormat('fa-IR',{weekday:'long',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'))}catch(e){return ''}};
const wDayS=d=>{try{return new Intl.DateTimeFormat('fa-IR',{weekday:'short',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'))}catch(e){return ''}};
function j2g(jy,jm,jd){jy+=1595;let days=-355668+(365*jy)+(~~(jy/33)*8)+~~(((jy%33)+3)/4)+jd+((jm<7)?(jm-1)*31:((jm-7)*30)+186);let gy=400*~~(days/146097);days%=146097;if(days>36524){gy+=100*~~(--days/36524);days%=36524;if(days>=365)days++}gy+=4*~~(days/1461);days%=1461;if(days>365){gy+=~~((days-1)/365);days=(days-1)%365}let gd=days+1;const sal=[0,31,((gy%4===0&&gy%100!==0)||(gy%400===0))?29:28,31,30,31,30,31,31,30,31,30,31];let gm=0;for(gm=0;gm<13&&gd>sal[gm];gm++)gd-=sal[gm];return [gy,gm,gd]}
/* Jalali date typed by the user → ISO day; '' when it is not a real day or lies outside 1971–2052 */
function parseJ(s){const m=toEn(s||'').trim().match(/^(\d{2,4})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{1,2})$/);if(!m)return '';let y=+m[1];if(y<100)y+=1400;const mo=+m[2],d=+m[3];if(mo<1||mo>12||d<1||d>31||(mo>6&&d>30))return '';
  const [gy,gm,gd]=j2g(y,mo,d),iso=`${gy}-${String(gm).padStart(2,'0')}-${String(gd).padStart(2,'0')}`;const back=toEn(jDay(iso)).split('/').map(Number);return back[0]===y&&back[1]===mo&&back[2]===d&&!(+iso.slice(0,4)&&(+iso.slice(0,4)<1971||+iso.slice(0,4)>2052))?iso:''}

function dayHint(iso){if(!iso)return '';const n=dDiff(iso,tDay());return wDay(iso)+' · '+(n===0?'امروز':n===1?'فردا':n===-1?'دیروز':n>0?fa(n)+' روز دیگر':fa(-n)+' روز پیش')}
const JMN=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];

const jParts=d=>toEn(jDay(d)).split('/').map(Number);
function jMonth(d){const m=jParts(d)[1];let a=d,b=d;for(let i=0;i<32&&jParts(dAdd(a,-1))[1]===m;i++)a=dAdd(a,-1);for(let i=0;i<32&&jParts(dAdd(b,1))[1]===m;i++)b=dAdd(b,1);return [a,b]}

/* ---------- pros2: monthly jalali dates ---------- */
function jAddM(iso,n){if(!iso)return '';if(!n)return iso;const p=toEn(jDay(iso)).split('/').map(Number);let y=p[0],m=p[1]+n;while(m>12){m-=12;y++}const ml=m<=6?31:m<=11?30:(parseJ(y+'/12/30')&&toEn(jDay(parseJ(y+'/12/30'))).endsWith('/12/30')?30:29);return parseJ(y+'/'+m+'/'+Math.min(p[2],ml))}

const todayJ=()=>jalali(new Date(tDay()+'T12:00:00')).slash;
