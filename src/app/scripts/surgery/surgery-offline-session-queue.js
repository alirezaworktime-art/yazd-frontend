/* ---------- owner, 2026-11-17: (1) a surgery session that cannot reach the server (no internet) is kept on this device and sent by itself when the
   connection is back — same operation id, so it is never recorded twice; (2) a patient left in the surgery cartable from an earlier day is shown to
   reception / surgery with «امروز جراحی نشد» one tap away. ---------- */

const OFFLINE_SESSIONS_KEY='implantSgQ',STILL_RUNNING_ON_SERVER=/^هنوز در حال انجام است/,REFRESH_PAGE_PATTERN=/صفحه را تازه کنید و دوباره ثبت کنید/,NET_surgeryOfflineSessionQueue=/اتصال به سرور برقرار نشد|پاسخ سرور قابل خواندن نبود|Failed to fetch|NetworkError|Load failed|^aborted$/;
let offlineSurgerySessions=[];try{offlineSurgerySessions=JSON.parse(localStorage.getItem(OFFLINE_SESSIONS_KEY)||'[]')||[]}catch(e){offlineSurgerySessions=[]}if(!Array.isArray(offlineSurgerySessions))offlineSurgerySessions=[];offlineSurgerySessions.forEach(o=>{if(o&&(STILL_RUNNING_ON_SERVER.test(o.err||'')||(REFRESH_PAGE_PATTERN.test(o.err||'')&&!((o.p||{}).cnt&&Number((o.p||{}).exact)>=PLAN_TOTAL_MARK.exact&&Number(((o.p||{}).session||{}).gdp)===1))/* kept and refused under an older page, or counted with the rounded discount: this one counts it again */))delete o.err});
const saveOfflineSessions=()=>{try{localStorage.setItem(OFFLINE_SESSIONS_KEY,JSON.stringify(offlineSurgerySessions));return true}catch(e){return false}};
let RUN_surgeryOfflineSessionQueue=false,justQueuedSession=null,dismissedStuckKey='';
const getCurrentRole=()=>{try{return typeof currentRole!=='undefined'&&currentRole||''}catch(e){return ''}};
const convertTimeToTehranDay=t=>new Date((t||Date.now())+3.5*36e5).toISOString().slice(0,10);

/* a session is sent with the amount of the sessions and the plan its sheet was opened from. When one of them was changed meanwhile (uncovery count, a correction in the
   file; the payment moved to full cash or back, the plan agreed again) the server records nothing and says so (rc: this page can count again): the file is read again and the same session is sent, under the same operation id,
   with the page's own formula over the sessions as they are now — also a session kept on the device by an older page. Changed again and again: the last time
   without rc, the server adds the change itself, so the session is never left out */
const EARLIER_SESSION_CHANGED_PATTERN=/^جلسه‌های قبلی این بیمار در این فاصله اصلاح شده است/;
/* a session kept by an older page (no cnt) in the shape this page records: a plan with healing by units charges its units, a plan without healing none;
   a re-implant goes by the rule of now (rh 2, getReimplantRule) */
function olderSessionAsNow(ses,rec){const r=Object.assign({},ses,Number(ses.rh)?{rh:2}:{}),units=planImplantCount(restorePlanSections(r.s||{})),off=planHealingMark(rec.s)==='0';
  if(off){if(r.hl!=null||rec.s._io){r.hl=0;r.hlk=[]}}else if(planHealingByCount(rec.s)&&units>0){r.hlr=1;r.hl=units;delete r.hlk}
  return r}
/* a new session with a re-implanted base of All on X or an overdenture, of a page from before their rule: it gets the mark of the rule (ses.rhb), and a healing number that was all its
   implants is the automatic one of now. The server refuses it without the mark (sentWithoutReimplantedBaseRule) */
function sessionWithReimplantedBaseRule(ses){const S=restorePlanSections(ses.s||{});if(ses.arc||Number(ses.rhb)||!Number(ses.rh)||!listReimplantedJawBases(ses.imp,S).length)return ses;const r=Object.assign({},ses,{rhb:1});
  if(Number(r.hlr)&&!Number(r.hla)&&parseNumber(r.hl)===planImplantCount(S)){r.hla=1;r.hl=automaticSessionCounts(r,S).hs}return r}
/* a session of a page from before the discounts were counted by plan part, for a file recorded on that count: it gets the mark of the count, and a healing number
   that was all its implants is the automatic one of now */
function sessionOnCountOfFile(ses,S){if(Number(ses.gdp)===1||!S.some(x=>x&&!x.arc)||!sessionsCountDiscountByPart(S))return ses;const r=Object.assign({},ses,{gdp:1}),A=automaticSessionCounts(r,restorePlanSections(r.s||{}));
  if(Number(r.hlr)&&!Number(r.hla)&&parseNumber(r.hl)===A.units){r.hl=A.hs;r.hla=1}return r}
/* send(action,payload,opt): the request without its offline step */
async function recordSurgerySession(p,opt,send){for(let i=0;i<3;i++){
    try{const r=await send('surgSave',Object.assign({},p,{rc:1}),opt);return i&&r?Object.assign(r,{counted:{actual:p.actual,planned:p.planned}}):r}catch(e){if(!EARLIER_SESSION_CHANGED_PATTERN.test((e&&e.message)||''))throw e}
    const j=await send('get',{id:p.id},opt),S=((j.surg||{}).sessions)||[],rec=fromDoc(p.id,j.data||{}),session=sessionOnCountOfFile(sessionWithReimplantedBaseRule(p.cnt?p.session:olderSessionAsNow(p.session,rec)),S);
    p=Object.assign({},p,{session},surgerySaveAmounts(rec,S.concat([session])),{pm:1,cnt:1,exact:countedExact(rec),seen:{s:surgerySessionMarks(S),v:rec._v}})}
  return send('surgSave',p,opt)}
/* the correction of a recorded session (surgFix, surgEdit): the healing price of the file is not the one it was counted with (its first healing, by the surgery
   login, which does not see the settings): the server writes the price into the plan and says so, and amounts(rec) counts the same sessions again with it. The same
   when the plan is not the one the sheet was opened with.
   Sessions corrected by others meanwhile are refused through seen, which stays as it was */
async function recordCorrectedSession(action,p,opt,send,amounts){
  try{return await send(action,Object.assign({},p,{rc:1}),opt)}catch(e){if(!EARLIER_SESSION_CHANGED_PATTERN.test((e&&e.message)||''))throw e}
  const j=await send('get',{id:p.id},opt);return send(action,Object.assign({},p,amounts(fromDoc(p.id,j.data||{}))),opt)}
async function keepSurgerySessionWhenOffline(action,payload,opt,next){
  if(action!=='surgSave'||!payload||!payload.id)return next(action,payload,opt);
  if(offlineSurgerySessions.some(o=>o.id===payload.id))throw new Error('یک جلسه‌ی این بیمار روی همین دستگاه منتظر ارسال است؛ اول باید همان ثبت شود.');
  try{if(navigator.onLine===false)throw new Error('اتصال به سرور برقرار نشد');return await recordSurgerySession(payload,opt,next)}
  catch(e){if(!NET_surgeryOfflineSessionQueue.test((e&&e.message)||''))throw e;
    const o={id:payload.id,name:'',n:(payload.session||{}).n||0,at:Date.now(),role:getCurrentRole(),p:payload};offlineSurgerySessions.push(o);
    if(!saveOfflineSessions()){offlineSurgerySessions=offlineSurgerySessions.filter(x=>x!==o);throw e}
    justQueuedSession=o;throw new Error('اینترنت قطع است؛ جلسه روی این دستگاه نگه داشته شد.')}}

function closeSheetOfUnsentSession(S,id,nm,keys){
  if(!justQueuedSession||justQueuedSession.id!==id)return;const o=justQueuedSession;justQueuedSession=null;o.name=nm;saveOfflineSessions();
  deleteSurgeryDraft(id,keys);try{dropConsultantPatientTab(id)}catch(e){}
  if(isSurgerySheetOnScreen(S)){try{surgeryDay.dirty=false;pendingSessionReview=null;$('sgRev').hidden=true;$('srMsg').textContent=''}catch(e){}
    try{showView('queue')}catch(e){}}else try{renderPatientTabsBar()}catch(e){}showOfflineSurgeryBar();
  try{toast('اینترنت قطع است. جلسه‌ی جراحی '+nm+' روی این دستگاه نگه داشته شد و با وصل شدن اینترنت خودکار ثبت می‌شود.',true)}catch(e){}}

function warnSessionWaitsForInternet(x){if(!(x&&offlineSurgerySessions.some(o=>o.id===x.id)))return false;try{alertMsg('جلسه‌ی جراحی این بیمار روی همین دستگاه منتظر ارسال است. تا ثبت نشده، جلسه‌ی تازه باز نمی‌شود.')}catch(e){}return true}

async function sendOfflineSurgerySessions(force){if(RUN_surgeryOfflineSessionQueue||!offlineSurgerySessions.length)return showOfflineSurgeryBar();RUN_surgeryOfflineSessionQueue=true;showOfflineSurgeryBar();
  try{for(const o of offlineSurgerySessions.slice()){if(o.role&&o.role!==getCurrentRole())continue;if(o.err&&!force)continue;
    try{await recordSurgerySession(o.p,{timeout:15000,tries:1,prio:'bg'},(a,p,x)=>sendApiRequestAfterStep(keepSurgerySessionWhenOffline,a,p,x));offlineSurgerySessions=offlineSurgerySessions.filter(x=>x!==o);saveOfflineSessions();
      try{toast('جلسه‌ی جراحی '+(o.name||'')+' ثبت شد.')}catch(e){}try{pollQueue(true)}catch(e){}}
    catch(e){const m=(e&&e.message)||'خطا';if(NET_surgeryOfflineSessionQueue.test(m)||STILL_RUNNING_ON_SERVER.test(m)/* an attempt cut off by a server stop: free again after a minute */){o.tries=(o.tries||0)+1;delete o.err;saveOfflineSessions();break}o.err=m;saveOfflineSessions()}}}
  finally{RUN_surgeryOfflineSessionQueue=false;showOfflineSurgeryBar()}}
function describeOfflineSession(o){const s=(o.p&&o.p.session)||{},L=[];
  L.push('بیمار: '+(o.name||'—'));L.push('جلسه‌ی '+formatNumber(s.n||0)+' · '+(s.jalali||'')+' · جراح: '+(s.by||'—')+(s.asst?' · دستیار: '+s.asst:''));
  try{const used=PLAN_SECTIONS.filter(x=>isSectionUsed({s:s.s||{},brand:'ko',pay:{}},x));if(used.length){L.push('');L.push('کارهای این جلسه:');used.forEach(x=>L.push('• '+x.t+': '+(describePlanSection(s.s,x)||'—')))}}catch(e){}
  const ks=Object.keys(s.imp||{});if(ks.length){L.push('');L.push('ایمپلنت‌ها:');ks.forEach(k=>{let t=k,d='';try{t=toothTxt([k])}catch(e){}try{d=describeImplant(s.imp[k])}catch(e){const m=s.imp[k]||{};d=[m.b,m.d,m.l].filter(Boolean).join(' · ')}L.push('• '+t+' — '+d)})}
  (Array.isArray(s.oth)?s.oth:[]).forEach((x,i)=>L.push('• سایر: '+x.t+(x.amt?' — '+(typeof otherServiceAmountText==='function'?otherServiceAmountText(x,(s.othx||[])[i]):formatNumber(x.amt)+' تومان'):'')));
  L.push('');L.push(o.p.finish?'آخرین جلسه (پایان درمان جراحی)':'جراحی ادامه دارد');if(o.err){L.push('');L.push('پاسخ سرور: '+o.err)}return L.join('\n')}
function listStuckSurgeryPatients(){const r=getCurrentRole();if(!['staff','surgery','manager'].includes(r))return [];let L=[];try{L=typeof queueItems!=='undefined'&&Array.isArray(queueItems)?queueItems:[]}catch(e){}
  const td=convertTimeToTehranDay();return L.filter(x=>x&&x.queue==='surgery'&&x.surgAt&&convertTimeToTehranDay(Date.parse(x.surgAt))<td&&!offlineSurgerySessions.some(o=>o.id===x.id))}
function showOfflineSurgeryBar(){let el=document.getElementById('m38Bar');if(!el){el=document.createElement('div');el.id='m38Bar';document.body.appendChild(el)}
  const r=getCurrentRole(),H=[];
  const pend=offlineSurgerySessions.filter(o=>!o.err),bad=offlineSurgerySessions.filter(o=>o.err);
  if(pend.length){const mine=pend.every(o=>!o.role||o.role===r);
    H.push(`<div class="m38n" role="status"><span><b>${formatNumber(pend.length)} جلسه‌ی جراحی روی این دستگاه منتظر اینترنت است</b> (${pend.map(o=>esc(o.name||'—')).join('، ')}). ${mine?'با وصل شدن اینترنت خودکار ثبت می‌شود؛ تا آن موقع داده‌های مرورگر این دستگاه را پاک نکنید.':'برای ارسال، روی همین دستگاه با ورود «جراحی» وارد شوید.'}</span>${mine?`<button type="button" class="p" data-m38="go"${RUN_surgeryOfflineSessionQueue?' disabled':''}>${RUN_surgeryOfflineSessionQueue?'در حال ارسال…':'الان ارسال کن'}</button>`:''}<button type="button" data-m38="det" data-i="${offlineSurgerySessions.indexOf(pend[0])}">جزئیات</button></div>`)}
  bad.forEach(o=>H.push(`<div class="m38n err" role="alert"><span><b>جلسه‌ی جراحی ${esc(o.name||'')} ثبت نشد:</b> ${esc(o.err)}</span><button type="button" data-m38="det" data-i="${offlineSurgerySessions.indexOf(o)}">جزئیات</button><button type="button" class="p" data-m38="retry" data-i="${offlineSurgerySessions.indexOf(o)}">دوباره تلاش</button><button type="button" data-m38="del" data-i="${offlineSurgerySessions.indexOf(o)}">حذف</button></div>`));
  const S=listStuckSurgeryPatients(),sig=S.map(x=>x.id).join(',');
  if(S.length&&sig!==dismissedStuckKey)S.slice(0,4).forEach((x,i)=>H.push(`<div class="m38n stk"><span><b>${esc(x.name||'')}</b> از ${esc(toJalaliDate(new Date(Date.parse(x.surgAt))).slash)} در کارتابل جراحی مانده و جلسه‌ای برایش ثبت نشده است.${S.length>4&&i===3?' (و '+formatNumber(S.length-4)+' بیمار دیگر)':''}</span><button type="button" class="p" data-fx5sc="${esc(x.id)}">امروز جراحی نشد</button>${i===0?'<button type="button" data-m38="later">بعداً</button>':''}</div>`));
  const h=H.join('');if(el._h!==h){el.innerHTML=h;el._h=h}el.hidden=!h;el.dataset.sig=sig;try{placeBottomLayers()}catch(e){}}
__onReady(()=>{document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-m38]');if(!t)return;e.preventDefault();const k=t.dataset.m38,o=offlineSurgerySessions[Number(t.dataset.i)];
  if(k==='go'){sendOfflineSurgerySessions(true);return}
  if(k==='later'){dismissedStuckKey=document.getElementById('m38Bar').dataset.sig||'';showOfflineSurgeryBar();return}
  if(!o)return;
  if(k==='retry'){if(DUPLICATE_SESSION_PATTERN.test(o.err||'')&&!o.p.dupOk){/* the same yes as on the surgery day; the yes is a new operation */if(!await askDuplicateSession(o.err)||!offlineSurgerySessions.includes(o))return;o.p=Object.assign({},o.p,{dupOk:1,sendId:uuid()})}delete o.err;saveOfflineSessions();sendOfflineSurgerySessions(true);return}
  if(k==='det'){const s=openHtmlSheet('m38Det',`<h3>جلسه‌ی جراحیِ ثبت‌نشده</h3><pre id="m38DetT"></pre><div class="btns"><button class="btn ghost" type="button" id="m38DetX" style="flex:1">بستن</button></div>`);$('m38DetT').textContent=describeOfflineSession(o);$('m38DetX').onclick=()=>{s.hidden=true};return}
  if(k==='del'){const ok=await confirmDialog('این جلسه از این دستگاه پاک می‌شود و در پرونده ثبت نمی‌شود. اگر جراحی انجام شده، اول «جزئیات» را ببینید و جلسه را دوباره وارد کنید.','پاک شود',true,'حذف جلسه‌ی ثبت‌نشده');if(!ok)return;offlineSurgerySessions=offlineSurgerySessions.filter(x=>x!==o);saveOfflineSessions();showOfflineSurgeryBar()}});
window.addEventListener('online',()=>setTimeout(()=>sendOfflineSurgerySessions(false),1500));
setInterval(()=>{if(offlineSurgerySessions.some(o=>!o.err))sendOfflineSurgerySessions(false);else showOfflineSurgeryBar()},20000);
setTimeout(()=>sendOfflineSurgerySessions(false),4000);});
