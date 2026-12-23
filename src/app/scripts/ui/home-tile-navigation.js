/* renderTiles — layers: reception/patch-ux (the icon tiles; replaced the first archive/ui version) + reception/patch-walk (renderIdleProsthesisList)
   + ui/ux5 (updateTileStrip) + ui/ttl1 (app-bar title; signed out: only clean the sign-in page). TCOUNT and buildTileIconHtml live in reception/patch-ux. */
function renderTiles(){if(!currentRole){hideWorkspaceWhenSignedOut();return}
  let el=$('tiles');if(!el){el=document.createElement('div');el.id='tiles';el.className='hts';const w=document.querySelector('.wrap');if(w)w.insertBefore(el,w.firstChild);else el=null}
  if(el){const L=tileList(),C=COUNTED_TILES[currentRole]||[];el.dataset.n=L.length;el.hidden=!currentRole||!L.length||TILE_HIDE;
  const v6=$('viewArc6'),cur=v6&&!v6.hidden&&L.some(t=>t.a6)?'arcp':activeTile; /* the open paper-file form marks its own tile */
  el.innerHTML=L.map(t=>{const counted=C.includes(t.k),zero=counted&&!t.n;
    return `<button type="button" class="htile x tc-${t.c}${zero?' zero':''}${t.k==='q'?' hq':''}" data-tile="${t.k}" aria-current="${cur===t.k}" title="${esc(t.s||'')}"><span class="hi">${buildTileIconHtml(t.k)}</span><span class="hn">${t.n?formatNumber(t.n):counted?'—':''}</span><span class="hl">${esc(t.l)}</span><span class="hs">${esc(t.s||'')}</span></button>`}).join('');
  tileHead(L)}
  try{renderIdleProsthesisList()}catch(e){}
  try{updateTileStrip()}catch(e){}
  updateAppBarTitle()}
let TILE_HIDE=false;
/* tileHead — layers: archive/ui base + appointments/appt1 (staff: the big booking buttons) + archive/fx2 (staff: list / week / month switch) */
function tileHead(L){const t=L.find(x=>x.k===activeTile);document.querySelectorAll('.tilehd').forEach(h=>h.remove());
  const H=t&&(TILE_HEADINGS[currentRole]||{})[activeTile],host=H&&(currentRole==='staff'?$('rAll'):$('viewQueue'));
  if(host){const acts={staff:{surg:'<button class="btn sm" type="button" data-rfab="book">+ اخذ نوبت جراحی</button>',chk:'<button class="btn sm" type="button" data-tnew="chks">+ نوبت چکاپ</button>',unc:'<button class="btn sm" type="button" data-tnew="uncover">+ نوبت انکاوری</button>',pros:'<button class="btn sm" type="button" data-tnew="impr">+ نوبت پروتز</button>'}}[currentRole]||{};
  const h=document.createElement('div');h.className='tilehd tc-'+t.c;h.innerHTML=`<h2><i></i>${esc(H)}${t.n?` <span class="tnow">(${formatNumber(t.n)} مورد)</span>`:''}</h2><div class="acts">${acts[activeTile]||''}</div>`;host.insertBefore(h,host.firstChild)}
  if(currentRole==='staff'){const h=document.querySelector('.tilehd');if(h){
  if(activeTile==='surg'){const a=h.querySelector('.acts');if(a)a.innerHTML='<button class="btn main bkbig" type="button" data-rfab="book">📅 نوبت‌دهی</button>'}
  if(activeTile==='bkd'){const a=h.querySelector('.acts');if(a)a.innerHTML='<button class="btn sm" type="button" data-rfab="book">📅 نوبت‌دهی</button><button class="btn sm ghost" type="button" data-bkdre="1">به‌روزرسانی</button>'}}}
  try{renderTileCalendarHeader()}catch(e){console.error('fx2',e)}}
/* a tap on a tile: first the tiles with their own page or window, then the question about an unsaved paper file, then the tile's section */
function openRoleTile(k,opt={}){const t=tileList(1).find(x=>x.k===k);
  if(t&&t.dr){openDoctorsReportTile(opt);return}
  if(t&&t.m1more){financeOverview.more=!financeOverview.more;renderTiles();return}
  if(t&&t.m1){openFinanceOverviewTile(opt);return}
  if(k==='lev'&&currentRole==='manager'){openLabEventMonitorSheet();return}
  if(t&&t.a6){openPaperFile(null);return}
  const v=$('viewArc6');if(paperFile&&paperFile.dirty&&v&&!v.hidden){askDialog({title:'خروج بدون ذخیره',msg:'اطلاعاتی که در پرونده‌ی جا مانده وارد کرده‌اید ذخیره نمی‌شود.',ok:'خروج',danger:true}).then(y=>{if(y){paperFile=null;openTile(k,opt)}});return}
  openTile(k,opt)}
function openTile(k,opt){
  if(k==='q'&&currentRole!=='staff')openMyQueueTile(opt);else openTileSection(k,opt);
  try{if(currentRole==='manager')toggleReportsPage()}catch(e){}
  try{if(currentRole==='staff'&&activeTile==='bkd'){loadBookedAppointments(true);renderBookedAppointments()}}catch(e){}}
function openMyQueueTile(opt){activeTile='q';savedTileByRole[currentRole]='q';try{localStorage.setItem('implantTile',JSON.stringify(savedTileByRole))}catch(e){}document.body.dataset.tile='q';if($('viewQueue').hidden)showView('queue');else renderQueue();renderTiles();if(!opt.keep)window.scrollTo(0,0)}
function openTileSection(k,opt={}){const L=tileList(1),t=L.find(x=>x.k===k)||L[0];if(!t)return;if(t.act){const b=$(t.tab);if(b)b.click();return}if(planFormDirty&&!$('viewForm').hidden&&t.tab){$(t.tab).click();if(planFormDirty&&!$('viewForm').hidden)return}activeTile=t.k;savedTileByRole[currentRole]=activeTile;try{localStorage.setItem('implantTile',JSON.stringify(savedTileByRole))}catch(e){}
  document.body.dataset.tile=activeTile;
  if(t.view==='recep'){if($('viewRecep').hidden){showView('recep');pollQueue(true)}else renderQueue()}
  else if(t.tab){const b=$(t.tab);if(b&&b.getAttribute('aria-current')!=='true')b.click()}
  else if(t.seg){if($('viewLab').hidden)$('tabLab').click();labBoard.seg=t.seg;try{renderLab()}catch(e){}}
  else if(t.iseg){if($('viewInv').hidden)$('tabInv').click();inventoryState.seg=t.iseg;try{renderInv()}catch(e){}}
  else if(t.fsec){financeState.sec=t.fsec;financeState.due7=t.k==='chq';if($('viewFin').hidden)$('tabFin').click();else renderFinancePanel()}
  renderTiles();tileEmpty();if(!opt.keep)window.scrollTo(0,0)}

function tileEmpty(){const host=currentRole==='staff'?$('rAll'):null;document.querySelectorAll('.tileEmpty').forEach(x=>x.remove());if(!host||!activeTile||activeTile==='q')return;
  const vis=[...host.querySelectorAll('[data-tile~="'+activeTile+'"]')].filter(s=>!s.hidden&&s.querySelector('.list')&&getComputedStyle(s).display!=='none').length;
  if(!vis){const d=document.createElement('div');d.className='empty tileEmpty';d.textContent='در این بخش فعلاً کاری نیست.';host.appendChild(d)}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-tile].htile');if(t){openRoleTile(t.dataset.tile);return}
  const n=e.target.closest&&e.target.closest('[data-tnew]');if(n&&currentRole==='staff'){openAppt({kind:n.dataset.tnew,grp:'all'});return}});
/* wrap the existing navigation so the tiles stay in sync */
function syncTilesWithView(v){try{TILE_HIDE=v==='login';const el=$('tiles');if(el)el.hidden=TILE_HIDE||!currentRole;if(v==='login'){activeTile='';delete document.body.dataset.tile}
  if(v==='queue'||v==='recep'){const L=tileList(1),want=v==='recep'?(x=>x.view==='recep'):(x=>x.tab==='tabQueue'),cur=L.find(x=>x.k===activeTile);if(!cur||!want(cur)){const t=L.find(want);if(t){activeTile=t.k;document.body.dataset.tile=activeTile;renderTiles();tileEmpty()}}}}catch(e){}}
