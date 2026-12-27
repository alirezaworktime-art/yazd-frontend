/* ---------- hist: recorded patient history tab ---------- */
const HISTORY_CATEGORY_LABELS={all:'همه',plan:'طرح و پذیرش',fin:'مالی',appt:'نوبت و پیگیری',surg:'جراحی',pros:'پروتز و لابراتوار',file:'فایل و لینک'};
/* localizeRecordedText: a stored line as the page writes it — dates, times, amounts, counts and tooth codes only (sizes, brands and cheque numbers stay as they are); what is stored does not change */
const localizeRecordedText=t=>String(t||'').replace('EXT IMPLANT (کشیدن و کاشت فوری)','EXT IMPLANT')/* its name before 2026-12-27 */.replace(/\d{4}-\d{2}-\d{2}/g,m=>{try{return formatJalaliDay(m)||m}catch(e){return m}})
  .replace(/\b\d{1,2}:\d{2}\b/g,m=>toPersianDigits(m))
  .replace(/\d{1,3}(?:,\d{3})+|\d+(?= تومان)/g,m=>formatNumber(Number(m.replace(/,/g,''))))
  .replace(/((?:مبلغ|هزینه|کلینیک|پزشک|طبق پرونده|←) )([1-9]\d{3,}|0)(?![\d\/.,])/g,(m,a,n)=>a+formatNumber(Number(n)))
  .replace(/جلسه‌ی جراحی \d+|\d+(?= (?:دندان|افزوده|ویرایش|حذف)(?![آ-ی]))/g,m=>toPersianDigits(m))
  .replace(/\b[UL][RL][1-8]\b(?:\s*[،,]\s*[UL][RL][1-8]\b)*/g,m=>toothTxt(m.match(/[UL][RL][1-8]/g)));
let historyFilter='all';const formatHistoryText=t=>esc(localizeRecordedText(t));
/* the title of the last change in the file header. Reception, prosthesis money closed: an event of that money (its title or, in an older line, its detail names the part) is told without its amount */
function lastChangeText(j,e){const t=localizeRecordedText(e.title);if(!isProsthesisMoneyHidden(j)||!/بابت پروتز/.test(e.title+' '+(e.detail||'')))return t;const s=t.replace(/\s*[۰-۹٬,\d]+ تومان/g,'');return /بابت پروتز/.test(s)?s:s+' بابت پروتز'}
function buildPatientHistoryHtml(j){const E=(currentPatientFile&&currentPatientFile.ev)||null;if(!E)return '<div class="empty">در حال بارگذاری تاریخچه…</div>';
  const L=E.filter(e=>historyFilter==='all'||e.cat===historyFilter);
  const chips=Object.keys(HISTORY_CATEGORY_LABELS).map(k=>`<button type="button" class="chip" data-evf="${k}" aria-pressed="${historyFilter===k}">${HISTORY_CATEGORY_LABELS[k]}${k!=='all'?' <small>'+formatNumber(E.filter(e=>e.cat===k).length)+'</small>':''}</button>`).join('');
  let day='';const rows=L.map(e=>{const d=formatJalaliDate(e.at),hd=d!==day?`<div class="evday">${esc(d)}</div>`:'';day=d;
    return hd+`<div class="evrow${e.undone?' undone':''}"><span class="evt">${esc(formatTehranTime(e.at))}</span><div class="evb"><div class="evtitle">${formatHistoryText(e.title)}${e.undone?' <span class="pill settle">برگردانده شد</span>':''}</div>${e.detail?`<div class="evdet">${formatHistoryText(e.detail)}</div>`:''}<div class="evwho">${esc(e.who||'')}</div></div>${e.canUndo?`<button class="btn sm ghost" type="button" data-evundo="${esc(e.id)}">برگرداندن</button>`:''}</div>`}).join('');
  return `<div class="chips evchips">${chips}</div><div class="evlist">${rows||'<div class="empty">هنوز رویدادی ثبت نشده.</div>'}</div>`}
function loadPatientHistory(){if(!currentPatientFile)return;const id=currentPatientFile.id;api('events',{id}).then(j=>{if(currentPatientFile&&currentPatientFile.id===id){currentPatientFile.ev=j.items||[];if(currentPatientFile.tab==='hist'){renderFile();return}const n=$('pfEvN');if(n)n.textContent=formatNumber(currentPatientFile.ev.length);
  /* the warning of an unrecorded deposit gets the reason of the refusal (event depmiss) once the history is here */
  try{const tb0=document.querySelector('#pfBody .pftabs');if(tb0&&currentPatientFile.j){const w=buildDepositWarningHtml(id,currentPatientFile.j),o=$('pfDepW');if(o&&w)o.outerHTML=w;else if(w)(document.querySelector('#pfBody .evlast')||tb0).insertAdjacentHTML('beforebegin',w)}}catch(x){}
  const e0=currentPatientFile.ev[0],tb=document.querySelector('#pfBody .pftabs');if(e0&&tb&&!document.querySelector('#pfBody .evlast')){const d=document.createElement('div');d.className='evlast';d.textContent=`آخرین تغییر: ${lastChangeText(currentPatientFile.j,e0)} · ${formatJalaliDateTime(e0.at)}${e0.who?' · '+e0.who:''}`;tb.before(d)}}}).catch(()=>{if(currentPatientFile&&currentPatientFile.id===id){currentPatientFile.ev=[];if(currentPatientFile.tab==='hist')renderFile()}})}
document.addEventListener('click',async e=>{const c=e.target.closest&&e.target.closest('[data-evf]');if(c){historyFilter=c.dataset.evf;renderFile();return}
  const t=e.target.closest&&e.target.closest('button[data-evundo]');if(!t)return;if(!confirmBySecondTap(t,'برگردانده شود؟ دوباره بزنید'))return;t.disabled=true;
  try{const j=await api('evUndo',{eid:t.dataset.evundo,by:($('rc_asst')||{}).value||ROLE_LBL[currentRole]||''});toast('برگردانده شد: '+(j.title||''));currentPatientFile.ev=null;refreshFile();loadPatientHistory();pollQueue(true)}catch(err){toast(err.message,1);t.disabled=false}},true);
