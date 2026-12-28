/* staff: flatten the reception panes into one column and tag every section with its tile */
function tileInitStaff(){const v=$('viewRecep');if(!v||$('rAll'))return;
  const all=document.createElement('div');all.id='rAll';$('rTabs').insertAdjacentElement('afterend',all);
  const sec=(tiles,...nodes)=>{const w=document.createElement('div');w.className='rsec';w.dataset.tile=tiles;nodes.forEach(n=>n&&w.appendChild(n));all.appendChild(w);return w};
  const ex=v.querySelector('[data-rpane="ex"]');const wx=sec('plan');while(ex.firstChild)wx.appendChild(ex.firstChild);wx.querySelector('h2').textContent='بیماران طرح درمان امروز';
  const ap=v.querySelector('[data-rpane="ap"]');sec('surg chk unc pros',ap.querySelector('.qhead'));
  const S=id=>{const L=$(id);return L&&L.closest('.rsec')};
  const tag=(id,tiles)=>{const s=S(id);if(s){s.dataset.tile=tiles;all.appendChild(s)}};
  tag('raWs','surg');tag('raSg','surg');
  {const s=document.createElement('div');s.className='rsec';s.dataset.tile='bkd';s.innerHTML='<h3 class="rsh k-ck">نوبت‌های داده‌شده</h3><p class="note">نوبت‌های روزهای آینده به تفکیک روز و نوع کار. در روز نوبت، بیمار را با دکمه‌ی ارجاع به کارتابل پزشک بفرستید.</p><div class="rqf" id="bkdF"></div><div class="list" id="bkdList"><div data-tall hidden></div><div class="empty">در حال بارگذاری…</div></div>';all.appendChild(s)}
  const ck=document.createElement('div');ck.className='rsec';ck.dataset.tile='chk';ck.innerHTML='<h3 class="rsh k-ck">نوبت‌های چکاپ و بخیه</h3><div class="rqf" id="raCkF"></div><div class="list" id="raCk"></div>';all.appendChild(ck);
  const un=document.createElement('div');un.className='rsec';un.dataset.tile='unc';un.innerHTML='<h3 class="rsh k-sg">نوبت‌های انکاوری</h3><div class="list" id="raUnc"></div>';all.appendChild(un);
  tag('raPr','pros');tag('raOt','chk');
  const sd=document.createElement('div');sd.className='rsec';sd.dataset.tile='sdone';sd.innerHTML='<h3 class="rsh k-sg">ترخیص بیماران جراحی‌شده</h3><p class="note">برای هر بیمار تحویل نسخه و دستورات را ثبت کنید، تسویه و نوبت بعدی را بررسی کنید و «ترخیص» را بزنید.</p><div class="list" id="sdList"><div class="empty">موردی نیست.</div></div>';all.appendChild(sd);
  tag('setlList','sdone');tag('bkList','surg');tag('nbList','chk');
  const lr=document.createElement('div');lr.className='rsec';lr.dataset.tile='pros';lr.innerHTML='<h3 class="rsh k-pr">کار لابراتوار آماده است؛ نوبت تست یا تحویل</h3><div class="list" id="lrList"><div class="empty">موردی نیست.</div></div>';all.appendChild(lr);const pi=document.createElement('div');pi.className='rsec';pi.dataset.tile='pros';pi.innerHTML='<h3 class="rsh k-pr">پروتز بی‌نوبت و کار لابراتوار دیرکرده</h3><div class="list" id="piList"><div class="empty">موردی نیست.</div></div>';all.appendChild(pi);
  tag('ucList','unc');tag('bkOld','fol');tag('flList','fol');tag('fuList','fol');tag('fpList','fol');tag('fxColList','fol');
  v.querySelectorAll('.rpane').forEach(p=>p.remove());
  const nb=S('nbList');if(nb){nb.querySelector('.rsh').textContent='نوبت کشیدن بخیه'}}
/* consultant and surgery: tag the sections of the queue view */
function tileInitQueue(){const v=$('viewQueue');if(!v||v.dataset.tiled)return;v.dataset.tiled='1';
  const wrap=(ids,tile)=>{const first=$(ids[0]);if(!first)return;const w=document.createElement('div');w.dataset.tile=tile;first.parentNode.insertBefore(w,first);ids.forEach(id=>{const n=$(id);if(n)w.appendChild(n)})};
  const qh=v.querySelector('.qhead');const w=document.createElement('div');w.dataset.tile='cons plan surg';qh.parentNode.insertBefore(w,qh);w.appendChild(qh);w.appendChild($('qList'));w.insertBefore($('kpiStrip'),qh);$('qAppt').dataset.tile='surg chk unc';$('qWaitW').dataset.tile='surg';
  const cx=$('conxW');cx.dataset.tile='chq und';const H=[...cx.querySelectorAll(':scope>.qhead')];const w1=document.createElement('div');w1.dataset.tile='chq';cx.insertBefore(w1,H[0]);w1.appendChild(H[0]);w1.appendChild($('chqList'));const w2=document.createElement('div');w2.dataset.tile='und';cx.appendChild(w2);w2.appendChild(H[1]);w2.appendChild($('folList'))}
try{tileInitStaff();tileInitQueue()}catch(e){console.error(e)}

/* tiles fold into a strip after a section is chosen; a tap on the open section (or «همه‌ی بخش‌ها») unfolds them */
const tileStripState={tc:false,role:''};
function updateTileStrip(){if(tileStripState.role!==currentRole){tileStripState.role=currentRole;tileStripState.tc=false}const el=$('tiles');const on=!!(tileStripState.tc&&currentRole&&el&&!el.hidden&&activeTile);document.body.classList.toggle('ux2tc',on);
  if(el){el.querySelectorAll('.htile').forEach(b=>{const l=(b.querySelector('.hl,.tl')||{}).textContent||'',n=(b.querySelector('.hn,.tn')||{}).textContent||'';b.setAttribute('aria-label',l+(n&&n!=='—'?' ('+n+')':''));if(on)b.title=l+(n&&n!=='—'?' — '+n+' مورد':'')});
    let tt=$('ux2TT');if(!tt){tt=document.createElement('button');tt.type='button';tt.id='ux2TT';tt.textContent='همه‌ی بخش‌ها ▾';tt.setAttribute('aria-expanded','false')}if(tt.parentElement!==el)el.appendChild(tt)}}
document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('#tiles [data-tile],#ux2TT');if(!t)return;
  if(t.id==='ux2TT'||(document.body.classList.contains('ux2tc')&&t.getAttribute('aria-current')==='true')){e.preventDefault();e.stopImmediatePropagation();tileStripState.tc=false;updateTileStrip();return}
  tileStripState.tc=true;setTimeout(updateTileStrip,0)},true);
