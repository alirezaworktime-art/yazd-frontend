/* boxes: pick several empty ones and delete them together */
function addLabBoxBulkDelete(L){if(!isLabSupervisor()||!L)return;const bar=L.querySelector('.l8bxbar');if(bar&&!bar.querySelector('[data-m26bd]'))bar.insertAdjacentHTML('beforeend','<button type="button" class="btn sm ghost" data-m26ba="1">انتخاب خالی‌ها</button><button type="button" class="btn sm ghost danger" data-m26bd="1" disabled>حذف انتخاب‌شده‌ها</button>');
  L.querySelectorAll('.l8bx:not(.on)').forEach(x=>{const h=x.querySelector('.l8bxh'),ed=x.querySelector('[data-l5box]');if(!h||!ed||h.querySelector('.m26bc'))return;h.insertAdjacentHTML('afterbegin',`<input type="checkbox" class="m26bc" value="${esc(ed.dataset.l5box)}" aria-label="انتخاب جعبه ${esc(formatNumber(ed.dataset.l5box))}">`)})}

const listSelectedLabBoxes=()=>[...document.querySelectorAll('#viewLab .m26bc:checked')].filter(c=>!c.closest('.l8bx').hidden).map(c=>c.value);
const updateDeleteBoxesButton=()=>{const b=document.querySelector('#viewLab [data-m26bd]');if(b){const n=listSelectedLabBoxes().length;b.disabled=!n;b.textContent=n?`حذف انتخاب‌شده‌ها (${formatNumber(n)})`:'حذف انتخاب‌شده‌ها'}};
__onReady(()=>{document.addEventListener('change',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('m26bc'))updateDeleteBoxesButton()});
document.addEventListener('click',async e=>{const t=e.target&&e.target.closest&&e.target.closest('[data-m26ba],[data-m26bd]');if(!t)return;
  if(t.dataset.m26ba){const C=[...document.querySelectorAll('#viewLab .m26bc')].filter(c=>!c.closest('.l8bx').hidden),all=C.length&&C.every(c=>c.checked);C.forEach(c=>c.checked=!all);updateDeleteBoxesButton();return}
  const nos=listSelectedLabBoxes();if(!nos.length)return;const ok=await askDialog({title:'حذف جعبه‌ها',msg:formatNumber(nos.length)+' جعبه‌ی خالی از فهرست حذف شود؟',ok:'بله، حذف شود',cancel:'نه',danger:1});if(!ok)return;
  try{const j=await api('lab5',{op:'boxDelMany',nos});toast(formatNumber(j.n)+' جعبه حذف شد.'+((j.busy||[]).length?' '+formatNumber(j.busy.length)+' جعبه کار باز داشت و ماند.':''));renderLab()}catch(e2){toast(e2.message,1)}});});
