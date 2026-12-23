/* ---------- m40 (owner, 2026-11-17): a plain lab employee (not supervisor, not reception) gets a cartable of his own work only: «برای من آمده», «نیمه‌تمام»,
   «تمام‌کرده‌ام». No side menu, no lists of other orders, no search over the lab, no money. The server enforces the same limits. ---------- */

const employeeCartableState={tile:'',done:null,days:30,busy:false,ver:''};
const isPlainLabEmployee=()=>{try{const me=(typeof labWorkflow!=='undefined'&&labWorkflow&&labWorkflow.me)||null;return typeof currentRole!=='undefined'&&currentRole==='lab'&&!!me&&!!me.id&&me.id!=='shared'&&!me.sup&&!me.recep}catch(e){return false}};
/* lab15 #2: «پذیرش کار تازه» adds the tile of the new works of the whole lab (they start them) */
const EMPLOYEE_CARTABLE_TILES={n_new:['کار تازه','دریافت و شروع کار','lapis'],m_new:['برای من آمده','هنوز شروع نکرده‌اید','lapis'],m_do:['نیمه‌تمام','شروع کرده‌اید و تمام نشده','accent'],m_done:['تمام‌کرده‌ام','','ok']};
async function loadEmployeeFinishedWork(days){if(employeeCartableState.busy)return;employeeCartableState.busy=true;try{const j=await api('lab5',{op:'m40mine',days});employeeCartableState.done=j.items||[];employeeCartableState.days=days;employeeCartableState.err=''}catch(e){employeeCartableState.err=(e&&e.message)||'خطا';if(!employeeCartableState.done)employeeCartableState.done=[]}finally{employeeCartableState.busy=false;try{if(labOrSessionState.sec==='bench')renderLab()}catch(e){}}}
function doneCard(x){const id=escapeTextOrEmpty(x.lid);let cross='';try{cross=x.teeth&&x.teeth.length?buildToothCrossHtml(x.teeth):''}catch(e){}
  return `<article class="m40d"><b class="m36no tnum">#${formatLabOrderNumber(x.no)}</b><div class="m40m"><b>${escapeTextOrEmpty(x.name||'')}</b><span class="meta">${escapeTextOrEmpty(x.dname||'')}${x.part?' ('+escapeTextOrEmpty(x.part)+')':''} · پایان: ${escapeTextOrEmpty(formatJalaliDay(String(x.at||'').slice(0,10))||'—')}${x.wt?' · '+escapeTextOrEmpty(x.wt):''}</span></div>${cross}<span class="pill ${x.st==='done'?'ok':x.st==='cancel'||x.del?'bad':'wait'}">${x.del?'حذف‌شده':x.st==='done'?'تحویل شده':x.st==='cancel'?'لغو شده':x.st==='ready'?'آماده‌ی خروج':'در لابراتوار'}</span><button type="button" class="btn ghost" data-l4open="${id}">برگه و فایل‌ها</button></article>`}

/* the cartable of a plain employee */
function buildEmployeeCartableHtml(){
  const R=collectReferralBenchRows().filter(REFERRAL_BENCH_FILTERS.mine),me=labWorkflow.me||{},A=collectReferralBenchRows().filter(REFERRAL_BENCH_FILTERS.new),nw=!!me.nw,n={n_new:A.length,m_new:R.filter(REFERRAL_BENCH_FILTERS.m_new).length,m_do:R.filter(REFERRAL_BENCH_FILTERS.m_do).length,m_done:employeeCartableState.done?employeeCartableState.done.length:null};
  if(employeeCartableState.done===null&&!employeeCartableState.busy)setTimeout(()=>loadEmployeeFinishedWork(30),0);
  const tile=EMPLOYEE_CARTABLE_TILES[employeeCartableState.tile]&&(nw||employeeCartableState.tile!=='n_new')?employeeCartableState.tile:(nw&&n.n_new?'n_new':n.m_new?'m_new':n.m_do?'m_do':'m_new');
  const q=toEnglishDigits(String(referralBenchState.q||'').trim()).toLowerCase(),hit=(no,name)=>toEnglishDigits([formatLabOrderNumber(no),no,name].join(' ')).toLowerCase().includes(q);
  const tiles=Object.keys(EMPLOYEE_CARTABLE_TILES).filter(k=>nw||k!=='n_new').map(k=>{const[l,s,c]=EMPLOYEE_CARTABLE_TILES[k],on=tile===k,sub=k==='m_done'?(employeeCartableState.days?formatNumber(employeeCartableState.days)+' روز اخیر':'همه'):s;return `<button type="button" class="m36tile m36c-${c}${on?' on':''}" data-m40tile="${k}" aria-pressed="${on}"><span class="m36n">${n[k]===null?'…':formatNumber(n[k])}</span><span class="m36l">${l}</span><span class="m36s">${sub}</span></button>`}).join('');
  let body='',cnt=0;
  if(tile==='m_done'){const D=(employeeCartableState.done||[]).filter(x=>!q||hit(x.no,x.name));cnt=D.length;
    body=(employeeCartableState.err?`<div class="qwarn">${escapeTextOrEmpty(employeeCartableState.err)}</div>`:'')+(D.slice(0,400).map(doneCard).join('')||`<div class="empty m36empty">${employeeCartableState.done===null||employeeCartableState.busy?'در حال خواندن…':'در این بازه کاری را تمام نکرده‌اید.'}</div>`)+(employeeCartableState.days?`<div class="m40more"><button type="button" class="btn ghost" data-m40old="1"${employeeCartableState.busy?' disabled':''}>نمایش قدیمی‌ترها</button></div>`:'')}
  else{const P=(tile==='n_new'?A:R.filter(REFERRAL_BENCH_FILTERS[tile])).filter(r=>!q||hit(r.x.no,r.x.name));cnt=P.length;body=P.slice(0,200).map(renderLabWorkbenchCard).join('')||`<div class="empty m36empty">${tile==='n_new'?'کار تازه‌ای نیامده است.':tile==='m_new'?'کار تازه‌ای به شما ارجاع نشده است.':'کار نیمه‌تمامی ندارید.'}</div>`}
  const late=R.filter(REFERRAL_BENCH_FILTERS.m_late).length;
  return `<div class="m36"><div class="m36top"><div><h2 class="m36h">کارهای من</h2><div class="meta">${escapeTextOrEmpty(me.name||'')} · ${nw?'کارهای تازه و ':'فقط '}کارهایی که به شما ارجاع شده${late?` · <b style="color:var(--bad)">${formatNumber(late)} کار از مهلت گذشته</b>`:''}</div></div>
    <div class="m36tools"><input id="m36q" value="${escapeTextOrEmpty(referralBenchState.q||'')}" placeholder="جست‌وجو در کارهای من: شماره یا نام بیمار" aria-label="جست‌وجو در کارهای من"></div></div>
    <div class="m36tiles">${tiles}</div><h3 class="m36sec">${escapeTextOrEmpty(q?'نتیجه‌ی جست‌وجو در «'+EMPLOYEE_CARTABLE_TILES[tile][0]+'»':EMPLOYEE_CARTABLE_TILES[tile][0])} <span class="meta">— ${formatNumber(cnt)} کار</span></h3>${body}</div>`}

__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-m40tile],[data-m40old]');if(!t)return;
  if(t.dataset.m40old){loadEmployeeFinishedWork(0);return}
  employeeCartableState.tile=t.dataset.m40tile;referralBenchState.q='';if(employeeCartableState.tile==='m_done')loadEmployeeFinishedWork(employeeCartableState.days);else renderLab()});});
/* stay on the workbench; hide what is not his */
function limitEmployeeToOwnWork(){let p=false;try{p=isPlainLabEmployee();document.body.classList.toggle('m40plain',p);if(p&&labOrSessionState.sec!=='bench')labOrSessionState.sec='bench'}catch(e){}
  try{if(p){const v=String((typeof labBoard!=='undefined'&&labBoard&&labBoard.ver)||'');if(employeeCartableState.ver&&v!==employeeCartableState.ver&&employeeCartableState.done!==null&&!employeeCartableState.busy)setTimeout(()=>loadEmployeeFinishedWork(employeeCartableState.days),0);employeeCartableState.ver=v}else if(employeeCartableState.done){employeeCartableState.done=null;employeeCartableState.tile=''}}catch(e){}}
