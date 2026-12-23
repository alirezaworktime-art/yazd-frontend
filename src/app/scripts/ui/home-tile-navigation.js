/* renderTiles — layers: reception/patch-ux (the icon tiles; replaced the first archive/ui version) + reception/patch-walk (renderPi)
   + ui/ux5 (uxTileSync) + ui/ttl1 (app-bar title; signed out: only clean the sign-in page). TCOUNT and tIco live in reception/patch-ux. */
function renderTiles(){if(!ROLE){ttlLoginClean();return}
  let el=$('tiles');if(!el){el=document.createElement('div');el.id='tiles';el.className='hts';const w=document.querySelector('.wrap');if(w)w.insertBefore(el,w.firstChild);else el=null}
  if(el){const L=tileList(),C=TCOUNT[ROLE]||[];el.dataset.n=L.length;el.hidden=!ROLE||!L.length||TILE_HIDE;
  const v6=$('viewArc6'),cur=v6&&!v6.hidden&&L.some(t=>t.a6)?'arcp':TILE; /* the open paper-file form marks its own tile */
  el.innerHTML=L.map(t=>{const counted=C.includes(t.k),zero=counted&&!t.n;
    return `<button type="button" class="htile x tc-${t.c}${zero?' zero':''}${t.k==='q'?' hq':''}" data-tile="${t.k}" aria-current="${cur===t.k}" title="${esc(t.s||'')}"><span class="hi">${tIco(t.k)}</span><span class="hn">${t.n?fa(t.n):counted?'—':''}</span><span class="hl">${esc(t.l)}</span><span class="hs">${esc(t.s||'')}</span></button>`}).join('');
  tileHead(L)}
  try{renderPi()}catch(e){}
  try{uxTileSync()}catch(e){}
  ttlSet()}
let TILE_HIDE=false;
/* tileHead — layers: archive/ui base + appointments/appt1 (staff: the big booking buttons) + archive/fx2 (staff: list / week / month switch) */
function tileHead(L){const t=L.find(x=>x.k===TILE);document.querySelectorAll('.tilehd').forEach(h=>h.remove());
  const H=t&&(TILE_HD[ROLE]||{})[TILE],host=H&&(ROLE==='staff'?$('rAll'):$('viewQueue'));
  if(host){const acts={staff:{surg:'<button class="btn sm" type="button" data-rfab="book">+ اخذ نوبت جراحی</button>',chk:'<button class="btn sm" type="button" data-tnew="chks">+ نوبت چکاپ</button>',unc:'<button class="btn sm" type="button" data-tnew="uncover">+ نوبت انکاوری</button>',pros:'<button class="btn sm" type="button" data-tnew="impr">+ نوبت پروتز</button>'}}[ROLE]||{};
  const h=document.createElement('div');h.className='tilehd tc-'+t.c;h.innerHTML=`<h2><i></i>${esc(H)}${t.n?` <span class="tnow">(${fa(t.n)} مورد)</span>`:''}</h2><div class="acts">${acts[TILE]||''}</div>`;host.insertBefore(h,host.firstChild)}
  if(ROLE==='staff'){const h=document.querySelector('.tilehd');if(h){
  if(TILE==='surg'){const a=h.querySelector('.acts');if(a)a.innerHTML='<button class="btn main bkbig" type="button" data-rfab="book">📅 نوبت‌دهی</button>'}
  if(TILE==='bkd'){const a=h.querySelector('.acts');if(a)a.innerHTML='<button class="btn sm" type="button" data-rfab="book">📅 نوبت‌دهی</button><button class="btn sm ghost" type="button" data-bkdre="1">به‌روزرسانی</button>'}}}
  try{renderTileCalendarHeader()}catch(e){console.error('fx2',e)}}
/* a tap on a tile: first the tiles with their own page or window, then the question about an unsaved paper file, then the tile's section */
function goTile(k,opt={}){const t=tileList(1).find(x=>x.k===k);
  if(t&&t.dr){openDoctorsReportTile(opt);return}
  if(t&&t.m1more){M1.more=!M1.more;renderTiles();return}
  if(t&&t.m1){openFinanceOverviewTile(opt);return}
  if(k==='lev'&&ROLE==='manager'){openLabEventMonitorSheet();return}
  if(t&&t.a6){fxArcOpen(null);return}
  const v=$('viewArc6');if(A6&&A6.dirty&&v&&!v.hidden){uxAsk({title:'خروج بدون ذخیره',msg:'اطلاعاتی که در پرونده‌ی جا مانده وارد کرده‌اید ذخیره نمی‌شود.',ok:'خروج',danger:true}).then(y=>{if(y){A6=null;openTile(k,opt)}});return}
  openTile(k,opt)}
function openTile(k,opt){
  if(k==='q'&&ROLE!=='staff')openMyQueueTile(opt);else openTileSection(k,opt);
  try{if(ROLE==='manager')mrApply()}catch(e){}
  try{if(ROLE==='staff'&&TILE==='bkd'){bkdLoad(true);bkdRender()}}catch(e){}}
function openMyQueueTile(opt){TILE='q';TSAVE[ROLE]='q';try{localStorage.setItem('implantTile',JSON.stringify(TSAVE))}catch(e){}document.body.dataset.tile='q';if($('viewQueue').hidden)show('queue');else renderQ();renderTiles();if(!opt.keep)window.scrollTo(0,0)}
function openTileSection(k,opt={}){const L=tileList(1),t=L.find(x=>x.k===k)||L[0];if(!t)return;if(t.act){const b=$(t.tab);if(b)b.click();return}if(dirty&&!$('viewForm').hidden&&t.tab){$(t.tab).click();if(dirty&&!$('viewForm').hidden)return}TILE=t.k;TSAVE[ROLE]=TILE;try{localStorage.setItem('implantTile',JSON.stringify(TSAVE))}catch(e){}
  document.body.dataset.tile=TILE;
  if(t.view==='recep'){if($('viewRecep').hidden){show('recep');pollQ(true)}else renderQ()}
  else if(t.tab){const b=$(t.tab);if(b&&b.getAttribute('aria-current')!=='true')b.click()}
  else if(t.seg){if($('viewLab').hidden)$('tabLab').click();LB.seg=t.seg;try{renderLab()}catch(e){}}
  else if(t.iseg){if($('viewInv').hidden)$('tabInv').click();INV.seg=t.iseg;try{renderInv()}catch(e){}}
  else if(t.fsec){FIN.sec=t.fsec;FIN.due7=t.k==='chq';if($('viewFin').hidden)$('tabFin').click();else finRender()}
  renderTiles();tileEmpty();if(!opt.keep)window.scrollTo(0,0)}

function tileEmpty(){const host=ROLE==='staff'?$('rAll'):null;document.querySelectorAll('.tileEmpty').forEach(x=>x.remove());if(!host||!TILE||TILE==='q')return;
  const vis=[...host.querySelectorAll('[data-tile~="'+TILE+'"]')].filter(s=>!s.hidden&&s.querySelector('.list')&&getComputedStyle(s).display!=='none').length;
  if(!vis){const d=document.createElement('div');d.className='empty tileEmpty';d.textContent='در این بخش فعلاً کاری نیست.';host.appendChild(d)}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-tile].htile');if(t){goTile(t.dataset.tile);return}
  const n=e.target.closest&&e.target.closest('[data-tnew]');if(n&&ROLE==='staff'){openAppt({kind:n.dataset.tnew,grp:'all'});return}});
/* wrap the existing navigation so the tiles stay in sync */
function syncTilesWithView(v){try{TILE_HIDE=v==='login';const el=$('tiles');if(el)el.hidden=TILE_HIDE||!ROLE;if(v==='login'){TILE='';delete document.body.dataset.tile}
  if(v==='queue'||v==='recep'){const L=tileList(1),want=v==='recep'?(x=>x.view==='recep'):(x=>x.tab==='tabQueue'),cur=L.find(x=>x.k===TILE);if(!cur||!want(cur)){const t=L.find(want);if(t){TILE=t.k;document.body.dataset.tile=TILE;renderTiles();tileEmpty()}}}}catch(e){}}
