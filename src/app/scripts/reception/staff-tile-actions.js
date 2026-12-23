/* (3) reception «کارهای الان»: merged into renderNow (appointments/views-polling.js) */
/* booking tiles: one time control — امروز | فردا | هفته | ماه; the calendar tile keeps فهرست | هفته | ماه + «تقویم کامل» */
const BOOKING_TILES={surg:1,chk:1,unc:1,pros:1};
function updateStaffTileActions(){if(currentRole!=='staff')return;const h=$('rAll')&&$('rAll').querySelector('.tilehd');if(!h)return;const a=h.querySelector('.acts');if(!a)return;
  if(BOOKING_TILES[activeTile]){const cv=a.querySelector('.fx2cv');if(!cv)return;const m=(tileCalendarViews[activeTile]||{}).m||'list',L=cv.querySelector('[data-fx2cv="list"]:not([data-ux6rad])');
    if(L)L.outerHTML='<button type="button" data-fx2cv="list" data-ux6rad="t">امروز</button><button type="button" data-fx2cv="list" data-ux6rad="f">فردا</button>';
    cv.querySelectorAll('[data-fx2cv]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ux6rad?(m==='list'&&receptionDayChoice===b.dataset.ux6rad):b.dataset.fx2cv===m)))}
  if(activeTile==='bkd'&&!a.querySelector('[data-ux6cal]'))a.insertAdjacentHTML('beforeend','<button class="btn sm ghost" type="button" data-gocal data-cmode="week" data-ux6cal="1">تقویم کامل</button>')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ux6rad]');if(!b||currentRole!=='staff')return;receptionDayChoice=b.dataset.ux6rad;try{renderRecepAppts()}catch(x){}},true);
/* «طرح درمان دوباره» (appointment cards, follow-ups): straight to the plan doctor; the general «ارجاع به پزشک…» keeps the purpose picker */
window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-ux6plan][data-todoc]');if(!t)return;e.preventDefault();e.stopImmediatePropagation();sendToDoctor(t.dataset.todoc,t.dataset.tdn,t.dataset.tdp)},true);
