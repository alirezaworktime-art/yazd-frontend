/* ---------- state + helpers ---------- */
const financeState={sec:'xform',cat:null,pl:null,per:{},led:{acc:'1106',party:''},inv:null,pay:{t:'doctor'},rec:{}};
const FINANCE_SECTIONS=[['dash','داشبورد مالی'],['inv','صورتحساب‌ها'],['rcv','دریافت‌ها و چک‌ها'],['pay','پرداخت و خرید'],['chq','چک‌های پرداختنی'],['bank','بانک و صندوق'],['doc','سهم پزشکان'],['emp','حقوق پرسنل'],
  ['jrn','اسناد حسابداری'],['led','دفاتر و تراز'],['fs','صورت‌های مالی'],['prof','سود بیمار و پزشک'],['xl','گزارش‌های اکسل'],['bud','بودجه'],['tax','مالیات و بیمه'],['set','تنظیمات مالی']];
const getTodayJalaliEnglishDigits=()=>toEnglishDigits(toJalaliDate(new Date()).slash);
const getCurrentJalaliYearMonth=()=>{const [y,m]=getTodayJalaliEnglishDigits().split('/').map(Number);return [y,m]};
function getJalaliMonthRange(y,m){const from=parseJalaliDate(`${y}/${m}/1`),ny=m===12?y+1:y,nm=m===12?1:m+1,to=addDays(parseJalaliDate(`${ny}/${nm}/1`),-1);return {k:`${y}-${String(m).padStart(2,'0')}`,from,to,l:JALALI_MONTH_NAMES[m-1]+' '+formatNumber(y).replace(/٬/g,'')}}
const FINANCE_PERIOD_PRESETS=[['t','امروز'],['m','این ماه'],['pm','ماه قبل'],['q','سه ماه اخیر'],['y','امسال'],['a','همه']];
function getFinancePeriodRange(k){const [y,m]=getCurrentJalaliYearMonth(),td=getTehranDayIso();if(k==='t')return {from:td,to:td};if(k==='m'){const r=getJalaliMonthRange(y,m);return {from:r.from,to:td}}if(k==='pm'){const r=m===1?getJalaliMonthRange(y-1,12):getJalaliMonthRange(y,m-1);return {from:r.from,to:r.to}}
  if(k==='q')return {from:addDays(td,-90),to:td};if(k==='y')return {from:parseJalaliDate(`${y}/1/1`),to:td};return {from:'2000-01-01',to:td}}
function buildFinancePeriodPickerHtml(id,def){const p=financeState.per[id]||(financeState.per[id]=getFinancePeriodRange(def||'m'));return `<div class="fper" data-per="${id}"><label class="f">از<input data-pf="from" inputmode="numeric" value="${p.from>'2000-01-02'?esc(formatJalaliDay(p.from)):''}" placeholder="ابتدا"></label><label class="f">تا<input data-pf="to" inputmode="numeric" value="${esc(formatJalaliDay(p.to))}"></label>
  <span class="chips">${FINANCE_PERIOD_PRESETS.map(([k,l])=>`<button type="button" class="chip" data-perk="${id}:${k}">${l}</button>`).join('')}</span><button type="button" class="btn sm" data-pergo="${id}">نمایش</button></div>`}
function readFinancePeriod(id){const w=document.querySelector(`[data-per="${id}"]`);if(!w)return financeState.per[id];const f=parseJalaliDate(w.querySelector('[data-pf="from"]').value.trim())||'2000-01-01',t=parseJalaliDate(w.querySelector('[data-pf="to"]').value.trim())||getTehranDayIso();financeState.per[id]={from:f,to:t};return financeState.per[id]}
const describeFinancePeriod=id=>{const p=financeState.per[id]||{};return (p.from&&p.from>'2000-01-02'?'از '+formatJalaliDay(p.from)+' ':'')+'تا '+formatJalaliDay(p.to||getTehranDayIso())};
const buildMoneyInputHtml=(id,v,ph)=>`<input id="${id}" class="mny" inputmode="numeric" value="${v?formatNumber(v):''}" placeholder="${esc(ph||'')}">`;
const readMoneyInput=id=>{const e=$(id);return e?(parseInt(toEnglishDigits(e.value).replace(/[^\d]/g,''),10)||0):0};
const getAccountName=c=>{const a=(financeState.cat&&financeState.cat.accs||[]).find(x=>x.code===c);return a?a.name:c};
const leafAccs=f=>(financeState.cat.accs||[]).filter(a=>a.code.length>=4&&a.active&&(!f||f(a)));
const buildAccountOptionsHtml=(f,sel)=>leafAccs(f).map(a=>`<option value="${a.code}"${a.code===sel?' selected':''}>${a.code} — ${esc(a.name)}</option>`).join('');
const moneyAccs=()=>(financeState.cat.banks||[]).filter(b=>b.active);
const moneyOpts=sel=>moneyAccs().map(b=>`<option value="${b.acc}"${b.acc===sel?' selected':''}>${esc(b.name)}${b.accno?' · '+esc(b.accno):''}</option>`).join('');
/* the share of payee p for service s; another spelling of a doctor's name has the share of the person, as the server counts it (feesSame) */
const getPayeeShareAmount=(s,p)=>{const f=L=>Number(((L||[]).find(z=>z.svc===s&&z.payee===p)||{}).amount)||0;return f(financeState.cat.fees)||f(financeState.cat.feesSame)};
/* the payees a form offers: active, each person once (one: another spelling of a payee of the list) */
const isOfferedPayee=p=>!!p.active&&!p.one;
const getPayeeName=id=>((financeState.cat.payees||[]).find(p=>p.id===id)||{}).name||'';
const partyLbl=(p,n)=>{if(!p)return '';if(n)return n;if(p.startsWith('d:'))return getPayeeName(p.slice(2));if(p.startsWith('s:'))return ((financeState.cat.emps||[]).find(e=>e.id===p.slice(2))||{}).name||p;return p};
const JOURNAL_SOURCE_LABELS={inv:'صورتحساب',pay:'دریافت از بیمار',mpay:'پرداخت',exp:'هزینه',cash:'بستن صندوق',man:'سند دستی',open:'افتتاحیه',rcv:'دریافت',xfer:'انتقال',buy:'خرید',chqo:'صدور چک',chqp:'پاس چک',chqr:'برگشت چک صادره',pchq:'وصول / برگشت چک بیمار',pchr:'برگشت سند دوره‌ی بسته',hlr:'عودت هیلینگ',cdd:'تفاوت تخفیف نقدی',wvr:'بخشش در تسویه',payroll:'حقوق'};
async function loadFinanceCatalog(force){if(!financeState.cat||force){financeState.cat=await api('finCatalog')}return financeState.cat}
/* financeState.plq: the request on its way — a second caller waits for it */
async function loadFinancePatients(){if(!financeState.pl){if(!financeState.plq)financeState.plq=api('list').then(j=>{financeState.pl=(j.items||[]).map(x=>({id:x.id,name:x.name||'',nid:x.nid||'',phone:x.phone||'',fno:x.fno==null?'':String(x.fno)}))}).finally(()=>{financeState.plq=null});await financeState.plq}return financeState.pl}
/* the choices of a patient box: the browser narrows them by any part, so each has the name and all the numbers this cartable sees */
const getPatientOptionText=p=>[p.name,p.nid,p.fno?'پرونده '+p.fno:'',p.phone].filter(Boolean).join(' · ');
const buildPatientOptionsHtml=()=>(financeState.pl||[]).slice(0,4000).map(p=>`<option value="${esc(getPatientOptionText(p))}">`).join('');
/* the patient a box names for sure: a chosen line, the exact name, or a whole file number, national id or mobile — never a part of a number */
function listNamedPatients(text,redraw){const t=String(text||'').trim(),L=financeState.pl||[];let R=L.filter(x=>getPatientOptionText(x)===t);if(R.length)return R;R=L.filter(x=>x.name===t);if(R.length||!t)return R;
  const q=parsePatientSearch(t);if(!q)return [];R=L.filter(x=>rankPatientMatch(q,{fno:x.fno})===1);if(R.length||!q.digits)return R;
  if(needsServerNumberSearch(q)){const ids=lookUpWholeNumber(q.digits,redraw);return L.filter(x=>ids&&ids.has(x.id))}return L.filter(x=>rankPatientMatch(q,{nid:x.nid,phone:x.phone},true))}
function showFinanceMessage(t,bad){const m=$('finMsg');if(m){m.className='msg '+(bad?'err':'ok');m.textContent=t;if(t)m.scrollIntoView({block:'nearest'})}if(t)toast(t,bad)}

const parseMoneyText=s=>parseInt(toEnglishDigits(s||'').replace(/[^\d]/g,''),10)||0;
document.addEventListener('input',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('mny')){const n=parseMoneyText(t.value);const pos=t.value.length-t.selectionStart;t.value=n?formatNumber(n):'';try{t.setSelectionRange(t.value.length-pos,t.value.length-pos)}catch(x){}}});
/* a period with more lines than the server sends (finLedger skip / finJournal more): the older lines come first as one summed row, so the totals and the
   running balance are those of the whole period; for the journal a note says that rows are left out */
function ledgerLines(l){const s=l.skip;return s?[{skip:1,id:'',day:'',no:'',party:'',pname:'',src:'',rec:0,desc:formatNumber(s.n)+' ردیف قدیمی‌تر همین دوره (جمع)؛ برای دیدن آن‌ها بازه را کوتاه‌تر کنید',dr:s.dr,cr:s.cr}].concat(l.lines):l.lines}
const journalMoreNote=j=>j.more?`<p class="note late">${formatNumber(j.more)} سند قدیمی‌تر این دوره نیامده و در جمع‌ها نیست؛ بازه را کوتاه‌تر کنید.</p>`:'';
