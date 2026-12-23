/* ---------- lab5 (owner, 2026-10-30): Hani sections in the lab cartable — side menu: میز کار، سفارشات، تعاریف، حسابداری (دفتر معین فاکتورها)،
   گزارشات جامع، تنظیمات عمومی، مدیریت فایل; order edit; file / tooth-count change notices ---------- */

const L5MENU=[
  {g:'',items:[['bench','میز کار']]},
  {g:'سفارش‌ها',items:[['o/new','کار تازه'],['o/all','همه‌ی سفارش‌ها'],['o/renewed','دوباره‌کاری‌ها'],['o/active','سفارش‌های در جریان'],['o/done','سفارش‌های تمام‌شده'],['o/edited','سفارش‌های تغییرکرده'],['o/del','سفارش‌های حذف‌شده'],['o/outs','کارهای بیرون‌سپرده']]},
  {g:'تنظیم‌های پایه',sup:1,items:[['d/wt','نوع کار'],['d/col','رنگ‌ها'],['d/dept','دپارتمان‌ها'],['d/proc','مسیرهای ساخت'],['d/staff','کارمندان'],['d/acct','مشتری‌ها (پزشک و کلینیک)'],['d/box','جعبه‌ها'],['d/plist','تعرفه‌ها']]},
  {g:'مالی',sup:1,items:[['a/ledger','صورت‌حساب مشتری‌ها']]},
  {g:'',sup:1,items:[['ev','نظارت'],['rep','گزارش‌ها'],['set','تنظیمات لابراتوار']]},
  {g:'',items:[['files','فایل‌ها']]}];
const L5T={bench:'میز کار','o/all':'همه‌ی سفارش‌ها','o/renewed':'دوباره‌کاری‌ها','o/active':'سفارش‌های در جریان','o/done':'سفارش‌های تمام‌شده','o/edited':'سفارش‌های تغییرکرده','d/wt':'نوع کار','d/col':'رنگ‌ها','d/dept':'دپارتمان‌ها','d/proc':'مسیرهای ساخت','d/staff':'کارمندان','d/acct':'مشتری‌ها (پزشک و کلینیک)','d/box':'جعبه‌ها','d/plist':'تعرفه‌ها','a/ledger':'صورت‌حساب مشتری‌ها',rep:'گزارش‌ها',set:'تنظیمات لابراتوار',files:'فایل‌ها','o/del':'سفارش‌های حذف‌شده',ev:'نظارت','o/outs':'کارهای بیرون‌سپرده','o/new':'کار تازه'};
const l5Sup=()=>!!((L2.me||{}).sup||((L5.boot||{}).me||{}).sup);
const l5N=v=>Number(toEn(String(v??'')).replace(/[,،٬\s]/g,''))||0;
const l5M=n=>fa(Math.round(Number(n)||0))+' '+esc(((L5.boot||{}).set||{}).currency||'ریال');
const l5Unit={tooth:'دندان',jaw:'فک',item:'عدد'};
const l5Acct=id=>((L5.boot||{}).accts||[]).find(a=>a.id===id);
const l5AcctOpts=(sel,all)=>((L5.boot||{}).accts||[]).filter(a=>a.active||a.id===sel||all).map(a=>`<option value="${esc(a.id)}"${a.id===sel?' selected':''}>${esc(a.name)}${a.clinic?' — '+esc(a.clinic):''}</option>`).join('');
const l5JDate=iso=>iso?jDay(iso):'';
const l5Csv=(name,rows)=>{const s='﻿'+rows.map(r=>r.map(c=>{const v=String(c??'');const v2=/^[=+\-@\t\r]/.test(v)?"'"+v:v;return /[",\n]/.test(v2)?'"'+v2.replace(/"/g,'""')+'"':v2}).join(',')).join('\n');downloadBlob(new Blob([s],{type:'text/csv;charset=utf-8'}),name+'.csv')};
async function loadLabBootData(force){if(L5.boot&&!force)return L5.boot;L5.boot=await api('lab5',{op:'boot'});return L5.boot}
/* side menu */
function l5Nav(){let n=$('l5Nav');const v=$('viewLab');if(!v)return;if(!n){n=document.createElement('nav');n.id='l5Nav';n.setAttribute('aria-label','منوی لابراتوار');v.insertBefore(n,v.firstChild)}
  const sup=l5Sup(),cur=L5.sec,cnt={bench:LB.items.filter(x=>['new','recv','making','redo'].includes(x.st)).length,'o/active':LB.items.filter(x=>['recv','making'].includes(x.st)).length,'o/renewed':LB.items.filter(x=>x.st==='redo').length};
  const wide=matchMedia('(min-width:1000px)').matches,open=wide||L5.navOpen;
  document.body.classList.toggle('l5navo',!wide&&!!open);const _nb=n.querySelector('.l5navb'),_st=_nb?_nb.scrollTop:0;n.innerHTML=`<button type="button" class="l5navt" id="l5NavT" aria-expanded="${open}">☰ منوی لابراتوار <small>${esc(L5T[cur]||'')}</small></button><div class="l5navb"${open?'':' hidden'}>${L5MENU.filter(g=>!g.sup||sup).map(g=>`<div class="l5g">${g.g?`<div class="l5gh">${esc(g.g)}</div>`:''}${g.items.map(([k,l])=>`<button type="button" class="l5it" data-l5sec="${k}" aria-current="${cur===k}">${esc(l)}${cnt[k]?`<span class="l5c">${fa(cnt[k])}</span>`:''}</button>`).join('')}</div>`).join('')}</div>`;const _nb2=n.querySelector('.l5navb');if(_nb2&&_st)_nb2.scrollTop=_st}
/* the ledger opens on the accounts list; a plain employee stays on the workbench */
function goToLabSection(k){if(isPlainLabEmployee())k='bench';if(k==='a/ledger')L6.mo={v:'accts'};if(k==='o/new'){openNewLabOrder();return}L5.sec=k;L5.navOpen=false;if(k==='bench'){try{goTile(TILE&&/^s_/.test(TILE)?TILE:'s_tryin')}catch(e){}}renderLab();try{if(!matchMedia('(min-width:1000px)').matches)window.scrollTo({top:0})}catch(e){}}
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
function renderLabSection(){if(ROLE!=='lab')return;
  showLabNewFileNotices();l5Nav();const h=document.querySelector('#viewLab .qhead h2');if(h)h.textContent=L5T[L5.sec]||'سفارش‌های لابراتوار';ttlSet();
  document.body.dataset.l5=L5.sec==='bench'?'bench':'sec';
  if(L5.sec==='bench'){renderLabWorkbench();return}
  try{renderTiles()}catch(e){}l4Fab();const L=$('lbList'),s=L5.sec;
  if(s==='ev'){if(L)renderLabEventMonitor(L);return}
  if(s.startsWith('o/'))return renderLabOrdersList(L,s.slice(2));
  if(s==='d/wt'||s==='d/col'||s==='d/dept'||s==='d/proc'){L2.dseg={'d/wt':'wt','d/col':'col','d/dept':'dept','d/proc':'proc'}[s];return renderLabDefinitionsView(L)}
  if(s==='d/staff')return renderLabStaffList(L);if(s==='d/acct')return l5Accts(L);if(s==='d/box')return renderLabBoxes(L);if(s==='d/plist')return renderLabPriceLists(L);
  if(s==='a/ledger')return l5Ledger(L);if(s==='rep')return l5Report(L);if(s==='set')return renderLabSettings(L);if(s==='files')return l5Files(L)}
/* the workbench; the plain cards of the stage are drawn first and stay when the workbench cannot be built. The field being typed in keeps its focus */
function renderLabWorkbench(){const a=document.activeElement,L=$('lbList'),aid=a&&a.id&&L&&L.contains(a)?a.id:'',pos=aid&&a.selectionStart!=null?a.selectionStart:null;
  renderLabStageCards();
  try{L.innerHTML=buildLabWorkbenchHtml();
  if(aid){const e=$(aid);if(e){e.focus();try{if(pos!=null)e.setSelectionRange(pos,pos)}catch(x){}}}}catch(e){}}
function refreshLabView(){if(ROLE==='lab'&&!$('viewLab').hidden&&L5.sec!=='bench')renderLab()}
/* clicks */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-l5sec],#l5NavT,[data-l5mine],[data-l5edit],[data-l5inv],[data-l5mkinv],[data-l5st],[data-l5ac],[data-l5led],[data-l5box],[data-l5pl],[data-l5pd],[data-l5fdl]');if(!t)return;
  if(t.id==='l5NavT'){L5.navOpen=!L5.navOpen;l5Nav();return}
  if(t.dataset.l5sec){goToLabSection(t.dataset.l5sec);return}
  if(t.dataset.l5mine!==undefined){L5.mine=t.dataset.l5mine==='1'?1:0;renderLab();return}
  if(t.dataset.l5edit){e.stopPropagation();openLabOrderEditor(t.dataset.l5edit);return}
  if(t.dataset.l5inv){openLabInvoice(t.dataset.l5inv);return}
  if(t.dataset.l5mkinv){t.disabled=true;api('lab5',{op:'inv',lid:t.dataset.l5mkinv}).then(j=>{openLabInvoice(j.id);refreshLabView()}).catch(x=>{alertMsg(x.message);t.disabled=false});return}
  if(t.dataset.l5st!==undefined){editLabStaffMember(t.dataset.l5st);return}
  if(t.dataset.l5ac!==undefined){editLabAccount(t.dataset.l5ac);return}
  if(t.dataset.l5led){L5.led.acct=t.dataset.l5led;if(L5.sec==='a/ledger')renderLab();else goToLabSection('a/ledger');return}
  if(t.dataset.l5box){editLabBox(t.dataset.l5box);return}
  if(t.dataset.l5pl!==undefined){editLabPriceList(t.dataset.l5pl);return}
  if(t.dataset.l5pd){if(!t.dataset.armed){t.dataset.armed=1;t.textContent='دوباره بزنید';return}api('lab5',{op:'payDel',id:t.dataset.l5pd}).then(()=>{forgetLabSends();toast('دریافتی حذف شد.');renderLab()}).catch(x=>alertMsg(x.message));return}
  if(t.dataset.l5fdl){downloadLabManagedFile(t.dataset.l5fdl,t);return}});
window.addEventListener('resize',()=>{if(ROLE==='lab'&&$('l5Nav'))l5Nav()});
