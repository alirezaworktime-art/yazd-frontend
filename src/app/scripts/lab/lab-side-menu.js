/* ---------- lab5 (owner, 2026-10-30): Hani sections in the lab cartable — side menu: میز کار، سفارشات، تعاریف، حسابداری (دفتر معین فاکتورها)،
   گزارشات جامع، تنظیمات عمومی، مدیریت فایل; order edit; file / tooth-count change notices ---------- */

const LAB_MENU_GROUPS=[
  {g:'',items:[['bench','میز کار']]},
  {g:'سفارش‌ها',items:[['o/new','کار تازه'],['o/all','همه‌ی سفارش‌ها'],['o/renewed','دوباره‌کاری‌ها'],['o/active','سفارش‌های در جریان'],['o/done','سفارش‌های تمام‌شده'],['o/edited','سفارش‌های تغییرکرده'],['o/del','سفارش‌های حذف‌شده'],['o/outs','کارهای بیرون‌سپرده']]},
  {g:'تنظیم‌های پایه',sup:1,items:[['d/wt','نوع کار'],['d/col','رنگ‌ها'],['d/dept','دپارتمان‌ها'],['d/proc','مسیرهای ساخت'],['d/staff','کارمندان'],['d/acct','مشتری‌ها (پزشک و کلینیک)'],['d/box','جعبه‌ها'],['d/plist','تعرفه‌ها']]},
  {g:'مالی',sup:1,items:[['a/ledger','صورت‌حساب مشتری‌ها']]},
  {g:'',sup:1,items:[['ev','نظارت'],['rep','گزارش‌ها'],['set','تنظیمات لابراتوار']]},
  {g:'',items:[['files','فایل‌ها']]}];
const LAB_SECTION_TITLES={bench:'میز کار','o/all':'همه‌ی سفارش‌ها','o/renewed':'دوباره‌کاری‌ها','o/active':'سفارش‌های در جریان','o/done':'سفارش‌های تمام‌شده','o/edited':'سفارش‌های تغییرکرده','d/wt':'نوع کار','d/col':'رنگ‌ها','d/dept':'دپارتمان‌ها','d/proc':'مسیرهای ساخت','d/staff':'کارمندان','d/acct':'مشتری‌ها (پزشک و کلینیک)','d/box':'جعبه‌ها','d/plist':'تعرفه‌ها','a/ledger':'صورت‌حساب مشتری‌ها',rep:'گزارش‌ها',set:'تنظیمات لابراتوار',files:'فایل‌ها','o/del':'سفارش‌های حذف‌شده',ev:'نظارت','o/outs':'کارهای بیرون‌سپرده','o/new':'کار تازه'};
const isLabSupervisor=()=>!!((labWorkflow.me||{}).sup||((labOrSessionState.boot||{}).me||{}).sup);
const parseLabNumber=v=>Number(toEnglishDigits(String(v??'')).replace(/[,،٬\s]/g,''))||0;
const formatLabMoney=n=>formatNumber(Math.round(Number(n)||0))+' '+esc(((labOrSessionState.boot||{}).set||{}).currency||'ریال');
const labPriceUnitLabels={tooth:'دندان',jaw:'فک',item:'عدد'};
const findLabAccount=id=>((labOrSessionState.boot||{}).accts||[]).find(a=>a.id===id);
const buildLabAccountOptionsHtml=(sel,all)=>((labOrSessionState.boot||{}).accts||[]).filter(a=>a.active||a.id===sel||all).map(a=>`<option value="${esc(a.id)}"${a.id===sel?' selected':''}>${esc(a.name)}${a.clinic?' — '+esc(a.clinic):''}</option>`).join('');
const formatLabDate=iso=>iso?formatJalaliDay(iso):'';
const downloadCsvFile=(name,rows)=>{const s='﻿'+rows.map(r=>r.map(c=>{const v=String(c??'');const v2=/^[=+\-@\t\r]/.test(v)?"'"+v:v;return /[",\n]/.test(v2)?'"'+v2.replace(/"/g,'""')+'"':v2}).join(',')).join('\n');downloadBlob(new Blob([s],{type:'text/csv;charset=utf-8'}),name+'.csv')};
async function loadLabBootData(force){if(labOrSessionState.boot&&!force)return labOrSessionState.boot;labOrSessionState.boot=await api('lab5',{op:'boot'});return labOrSessionState.boot}
/* side menu */
function renderLabSideMenu(){let n=$('l5Nav');const v=$('viewLab');if(!v)return;if(!n){n=document.createElement('nav');n.id='l5Nav';n.setAttribute('aria-label','منوی لابراتوار');v.insertBefore(n,v.firstChild)}
  const sup=isLabSupervisor(),cur=labOrSessionState.sec,cnt={bench:labBoard.items.filter(x=>['new','recv','making','redo'].includes(x.st)).length,'o/active':labBoard.items.filter(x=>['recv','making'].includes(x.st)).length,'o/renewed':labBoard.items.filter(x=>x.st==='redo').length};
  const wide=matchMedia('(min-width:1000px)').matches,open=wide||labOrSessionState.navOpen;
  document.body.classList.toggle('l5navo',!wide&&!!open);const _nb=n.querySelector('.l5navb'),_st=_nb?_nb.scrollTop:0;n.innerHTML=`<button type="button" class="l5navt" id="l5NavT" aria-expanded="${open}">☰ منوی لابراتوار <small>${esc(LAB_SECTION_TITLES[cur]||'')}</small></button><div class="l5navb"${open?'':' hidden'}>${LAB_MENU_GROUPS.filter(g=>!g.sup||sup).map(g=>`<div class="l5g">${g.g?`<div class="l5gh">${esc(g.g)}</div>`:''}${g.items.map(([k,l])=>`<button type="button" class="l5it" data-l5sec="${k}" aria-current="${cur===k}">${esc(l)}${cnt[k]?`<span class="l5c">${formatNumber(cnt[k])}</span>`:''}</button>`).join('')}</div>`).join('')}</div>`;const _nb2=n.querySelector('.l5navb');if(_nb2&&_st)_nb2.scrollTop=_st}
/* the ledger opens on the accounts list; a plain employee stays on the workbench */
function goToLabSection(k){if(isPlainLabEmployee())k='bench';if(k==='a/ledger')labTablesState.mo={v:'accts'};if(k==='o/new'){openNewLabOrder();return}labOrSessionState.sec=k;labOrSessionState.navOpen=false;if(k==='bench'){try{openRoleTile(activeTile&&/^s_/.test(activeTile)?activeTile:'s_tryin')}catch(e){}}renderLab();try{if(!matchMedia('(min-width:1000px)').matches)window.scrollTo({top:0})}catch(e){}}
/* the lab page: the open section, then what is added to it once it is drawn (the clean-up steps also run for the other roles) */
function renderLab(){limitEmployeeToOwnWork();
  markLabWorkbenchOpen();
  const drawn=renderLabSection();
  addLabRowDetailsWhenDrawn(drawn);
  try{renderLabPatientSearchBar();addLabTableFilters()}catch(e){}
  return drawn}
/* account numbers and outsourcing badges are put in the tables of the section, twice because some sections load their rows; an open picker of a redrawn list closes */
function addLabRowDetailsWhenDrawn(drawn){closePickerOfRedrawnList();Promise.resolve(drawn).then(()=>{setTimeout(decorateLabAccountRows,60);setTimeout(decorateLabAccountRows,700);
  setTimeout(decorateLabOutsourceButtons,40);setTimeout(decorateLabOutsourceButtons,600);closePickerOfRedrawnList();setTimeout(closePickerOfRedrawnList,300)})}
function renderLabSection(){if(currentRole!=='lab')return;
  showLabNewFileNotices();renderLabSideMenu();const h=document.querySelector('#viewLab .qhead h2');if(h)h.textContent=LAB_SECTION_TITLES[labOrSessionState.sec]||'سفارش‌های لابراتوار';updateAppBarTitle();
  document.body.dataset.l5=labOrSessionState.sec==='bench'?'bench':'sec';
  if(labOrSessionState.sec==='bench'){renderLabWorkbench();return}
  try{renderTiles()}catch(e){}ensureLabFloatingButtons();const L=$('lbList'),s=labOrSessionState.sec;
  if(s==='ev'){if(L)renderLabEventMonitor(L);return}
  if(s.startsWith('o/'))return renderLabOrdersList(L,s.slice(2));
  if(s==='d/wt'||s==='d/col'||s==='d/dept'||s==='d/proc'){labWorkflow.dseg={'d/wt':'wt','d/col':'col','d/dept':'dept','d/proc':'proc'}[s];return renderLabDefinitionsView(L)}
  if(s==='d/staff')return renderLabStaffList(L);if(s==='d/acct')return renderLabAccountsList(L);if(s==='d/box')return renderLabBoxes(L);if(s==='d/plist')return renderLabPriceLists(L);
  if(s==='a/ledger')return renderLabLedgerSection(L);if(s==='rep')return renderLabReport(L);if(s==='set')return renderLabSettings(L);if(s==='files')return renderLabFileManager(L)}
/* the workbench; the plain cards of the stage are drawn first and stay when the workbench cannot be built. The field being typed in keeps its focus */
function renderLabWorkbench(){const a=document.activeElement,L=$('lbList'),aid=a&&a.id&&L&&L.contains(a)?a.id:'',pos=aid&&a.selectionStart!=null?a.selectionStart:null;
  renderLabStageCards();
  try{L.innerHTML=buildLabWorkbenchHtml();
  if(aid){const e=$(aid);if(e){e.focus();try{if(pos!=null)e.setSelectionRange(pos,pos)}catch(x){}}}}catch(e){}}
function refreshLabView(){if(currentRole==='lab'&&!$('viewLab').hidden&&labOrSessionState.sec!=='bench')renderLab()}
/* clicks */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-l5sec],#l5NavT,[data-l5mine],[data-l5edit],[data-l5inv],[data-l5mkinv],[data-l5st],[data-l5ac],[data-l5led],[data-l5box],[data-l5pl],[data-l5pd],[data-l5fdl]');if(!t)return;
  if(t.id==='l5NavT'){labOrSessionState.navOpen=!labOrSessionState.navOpen;renderLabSideMenu();return}
  if(t.dataset.l5sec){goToLabSection(t.dataset.l5sec);return}
  if(t.dataset.l5mine!==undefined){labOrSessionState.mine=t.dataset.l5mine==='1'?1:0;renderLab();return}
  if(t.dataset.l5edit){e.stopPropagation();openLabOrderEditor(t.dataset.l5edit);return}
  if(t.dataset.l5inv){openLabInvoice(t.dataset.l5inv);return}
  if(t.dataset.l5mkinv){t.disabled=true;api('lab5',{op:'inv',lid:t.dataset.l5mkinv}).then(j=>{openLabInvoice(j.id);refreshLabView()}).catch(x=>{alertMsg(x.message);t.disabled=false});return}
  if(t.dataset.l5st!==undefined){editLabStaffMember(t.dataset.l5st);return}
  if(t.dataset.l5ac!==undefined){editLabAccount(t.dataset.l5ac);return}
  if(t.dataset.l5led){labOrSessionState.led.acct=t.dataset.l5led;if(labOrSessionState.sec==='a/ledger')renderLab();else goToLabSection('a/ledger');return}
  if(t.dataset.l5box){editLabBox(t.dataset.l5box);return}
  if(t.dataset.l5pl!==undefined){editLabPriceList(t.dataset.l5pl);return}
  if(t.dataset.l5pd){if(!t.dataset.armed){t.dataset.armed=1;t.textContent='دوباره بزنید';return}api('lab5',{op:'payDel',id:t.dataset.l5pd}).then(()=>{forgetLabSends();toast('دریافتی حذف شد.');renderLab()}).catch(x=>alertMsg(x.message));return}
  if(t.dataset.l5fdl){downloadLabManagedFile(t.dataset.l5fdl,t);return}});
window.addEventListener('resize',()=>{if(currentRole==='lab'&&$('l5Nav'))renderLabSideMenu()});
