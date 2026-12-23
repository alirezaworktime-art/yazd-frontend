/* ---------- m41 (owner, 2026-11-17): (1) the save / close buttons of a long page are repeated in a dock at the bottom of the screen while the real ones
   are out of sight (the dock only presses the real button); in long windows the button row stays at the bottom; (2) paper files: the balance shown while
   typing is the one the server will store, and a line under «مانده‌ی بدهی طبق پرونده» says what the field means. ---------- */
/* the message bar (#m38Bar) stands above whatever is fixed at the bottom of the page (--dockh), the page is longer by its height (--m38h),
   and the toast stands above both, or above the button row of the open window when that row is where the toast would stand (--toastb);
   a window drawn over the toast (z-index above 20) does not move it */
function getMessageBarHeight(){const b=document.getElementById('m38Bar');return b&&!b.hidden?b.getBoundingClientRect().height:0}
function placeBottomLayers(){const Z=window.ZM?ZM():1,B=document.body.style,set=(k,v)=>{v=Math.round(v/Z)+'px';if(B.getPropertyValue(k)===v)return false;B.setProperty(k,v);return true};
  const top=e=>{const r=e&&e.getClientRects().length?e.getBoundingClientRect():null;return r&&r.height&&r.bottom>=innerHeight-24&&r.top>0?innerHeight-r.top:0};
  const dh=Math.max(0,...['m41Dock','rFab','formBar','l4Fab'].map(id=>top(document.getElementById(id))));set('--dockh',dh);const bh=getMessageBarHeight(),moved=set('--m38h',bh);
  const row=[...document.querySelectorAll('.sheet:not([hidden])>.in>.btns:last-child,.sheet:not([hidden])>.in>:is(section,form):last-child>.btns:last-child')].filter(e=>e.getClientRects().length&&!(Number(getComputedStyle(e.closest('.sheet')).zIndex)>20)).pop(),q=row&&row.getBoundingClientRect();
  set('--toastb',q&&q.bottom>innerHeight-160*Z?Math.max(92*Z,innerHeight-q.top+8*Z):Math.max(92*Z,dh+8*Z)+bh);if(moved)refitSurgerySideLists()}
/* the surgery-day side lists end above the dock: refit them when it shows or hides */
function refitSurgerySideLists(){try{if(typeof positionSurgeryPickers==='function')positionSurgeryPickers()}catch(e){}}
(function(){
const VIEWS=['viewSurg','viewArc6','viewForm','viewPros','viewRx','viewUsers','viewAcc','viewInv'];
const KEY=/ثبت|ذخیره|ارسال|تأیید|تایید/;let cur=null,sig='';
function find(){if([...document.querySelectorAll('.sheet')].some(s=>!s.hidden))return null;
  const v=VIEWS.map(id=>document.getElementById(id)).find(e=>e&&!e.hidden&&e.offsetParent!==null);if(!v)return null;
  const PH=document.documentElement.scrollHeight-getMessageBarHeight();if(PH<innerHeight*1.35)return null;
  const rows=[...v.querySelectorAll('.btns')].filter(r=>r.offsetParent!==null&&!r.closest('.sheet,#m41Dock,details:not([open])')&&[...r.querySelectorAll('button')].some(b=>b.offsetParent!==null&&!b.disabled&&KEY.test(b.textContent)&&!b.classList.contains('ghost')&&!b.classList.contains('sm')));
  if(!rows.length)return null;let best=rows[0],by=-1;rows.forEach(r=>{const y=r.getBoundingClientRect().top+scrollY;if(y>by){by=y;best=r}});
  const pad=document.body.classList.contains('m41dock')?84:0;if(by<PH-pad-Math.max(700,innerHeight)-400)return null;return best}
function tick(){fitDock();placeBottomLayers()}
function fitDock(){let d=document.getElementById('m41Dock');const row=find();let show=false,B=[];
  if(row){const r=row.getBoundingClientRect();show=r.top>innerHeight-8-getMessageBarHeight()||r.bottom<0;B=[...row.querySelectorAll('button')].filter(b=>b.offsetParent!==null)}
  if(!show){if(d&&!d.hidden){d.hidden=true;document.body.classList.remove('m41dock');refitSurgerySideLists()}cur=null;sig='';return}
  if(!d){d=document.createElement('div');d.id='m41Dock';d.setAttribute('role','toolbar');d.setAttribute('aria-label','دکمه‌های ثبت');document.body.appendChild(d)}
  const s=B.map(b=>b.className+'|'+b.textContent.trim()+'|'+b.disabled).join('~');
  if(s!==sig||cur!==row){sig=s;cur=row;d.innerHTML=B.map((b,i)=>`<button type="button" class="${esc(b.className)}" data-m41i="${i}"${b.disabled?' disabled':''}>${esc(b.textContent.trim())}</button>`).join('')}
  if(d.hidden||!document.body.classList.contains('m41dock')){d.hidden=false;document.body.classList.add('m41dock');refitSurgerySideLists()}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#m41Dock [data-m41i]');if(!t||!cur)return;e.preventDefault();
  const b=[...cur.querySelectorAll('button')].filter(x=>x.offsetParent!==null)[Number(t.dataset.m41i)];if(b&&!b.disabled)b.click();setTimeout(tick,60)});});
let T=0;const later=()=>{clearTimeout(T);T=setTimeout(()=>{try{tick()}catch(e){console.error('m41',e)}},80)};
__onReady(()=>{addEventListener('scroll',later,{passive:true});addEventListener('resize',later);});
const start=()=>{new MutationObserver(later).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','disabled']});later()};
__onReady(()=>{if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();});
})();
