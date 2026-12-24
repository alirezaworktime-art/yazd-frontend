/* big number picker for «تعداد کل» */
let numberPickerSelect=null;
function openPick(pk){const sel=pk.querySelector('select');if(!sel||sel.disabled)return;numberPickerSelect=sel;
  const vals=[...sel.options].map(o=>o.value).filter(Boolean),cur=sel.value;const sec=pk.closest('[data-kind]');
  $('npTitle').textContent=pk.dataset.pick||'تعداد';$('npSub').textContent=sel.dataset.jc?'با انتخاب تعداد کل، دندان‌های همین فک قفل می‌شوند.':'';
  $('npGrid').className='npick'+(sec&&sec.dataset.kind==='pros'?' pros':'');
  $('npGrid').innerHTML=vals.map(v=>`<button type="button" data-npv="${v}" aria-pressed="${v===cur}">${formatNumber(v)}</button>`).join('');
  $('npClear').hidden=!cur;$('npSheet').hidden=false;const b=$('npGrid').querySelector('[aria-pressed="true"]')||$('npGrid').firstChild;b&&b.focus({preventScroll:true})}
function setPick(v){if(!numberPickerSelect)return;numberPickerSelect.value=v;numberPickerSelect.dispatchEvent(new Event('change',{bubbles:true}));numberPickerSelect=null;$('npSheet').hidden=true}
document.addEventListener('click',e=>{const pk=e.target.closest('[data-pick]');if(pk){e.preventDefault();openPick(pk);return}
  const nb=e.target.closest('[data-npv]');if(nb){setPick(nb.dataset.npv);return}
  if(e.target.id==='npClear'){setPick('');return}if(e.target.id==='npClose'||e.target.id==='npSheet'){numberPickerSelect=null;$('npSheet').hidden=true}});
document.addEventListener('keydown',e=>{const pk=e.target.closest&&e.target.closest('[data-pick]');if(pk&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openPick(pk)}
  if(e.key==='Escape'){document.querySelectorAll('.sheet:not([hidden])').forEach(x=>{if(x.id==='npSheet'||x.id==='impSheet'||x.id==='invSheet'||x.id==='invMvSheet'||x.id==='i2Sheet'){x.hidden=true;if(x.id==='invMvSheet'&&stockReportState.pick){stockReportState.pick=false;$('inSave').textContent='ثبت ورود'}}})}});
