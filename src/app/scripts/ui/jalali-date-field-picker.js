/* ---- 4. Jalali date picker on every date field ---- */
var datePickerState=null;
const isDatePickerInput=el=>el&&el.tagName==='INPUT'&&(el.id==='rc_date'||el.dataset.jd!==undefined||el.dataset.v==='day'||/^[۰-۹0-9]{4}\/[۰-۹0-9]{2}\/[۰-۹0-9]{2}$/.test(((el.getAttribute('placeholder')||'').replace(/^مثلاً\s*/,'')).trim()));
function closeJalaliDatePicker(){if(datePickerState&&datePickerState.el)datePickerState.el.remove();datePickerState=null}
/* openJalaliDatePicker: base + arc6 (opens at the last date used, also when already open) */
function openJalaliDatePicker(inp){const cur=parseJalaliDate(inp.value||'');if(!(datePickerState&&datePickerState.inp===inp)){closeJalaliDatePicker();const el=document.createElement('div');el.className='fx2dp';el.setAttribute('role','dialog');el.setAttribute('aria-label','انتخاب تاریخ');document.body.appendChild(el);datePickerState={inp,el,anc:cur||getTehranDayIso(),sel:cur};drawJalaliDatePicker();positionJalaliDatePicker()}
  try{if(datePickerState&&datePickerState.inp===inp&&!parseJalaliDate(inp.value||'')&&inp.dataset.anc&&/^\d{4}-\d{2}-\d{2}$/.test(inp.dataset.anc)){datePickerState.anc=inp.dataset.anc;drawJalaliDatePicker();positionJalaliDatePicker()}}catch(e){}}
function positionJalaliDatePicker(){if(!datePickerState)return;const r=datePickerState.inp.getBoundingClientRect(),el=datePickerState.el,Z=(window.ZM?ZM():1),w=(el.offsetWidth||290)*Z,h=(el.offsetHeight||320)*Z;let top=r.bottom+6,left=r.right-w;if(left<6)left=6;if(left+w>innerWidth-6)left=innerWidth-w-6;if(top+h>innerHeight-6&&r.top-h-6>6)top=r.top-h-6;el.style.top=(top+scrollY)/Z+'px';el.style.left=(left+scrollX)/Z+'px'}
/* drawJalaliDatePicker — layers: archive/fx2 base + archive/arc6 (year / month selects, «type the date») + manager/m6 (the clear button) */
function drawJalaliDatePicker(){const S=datePickerState,[f,t]=getJalaliMonthBounds(S.anc),P=getJalaliDateParts(S.anc),td=getTehranDayIso(),s0=weekStart(f),D=[];for(let d=s0;d<=t||D.length%7;d=addDays(d,1))D.push(d);
  S.el.innerHTML=`<div class="fx2dpn"><button type="button" data-dpn="1" aria-label="ماه بعد">‹</button><b>${PERSIAN_MONTH_NAMES[P[1]-1]} ${toPersianDigits(String(P[0]))}</b><button type="button" data-dpn="-1" aria-label="ماه قبل">›</button></div>
   <div class="fx2dpy"><button type="button" data-dpy="-1">سال قبل</button><button type="button" data-dpt="1">امروز</button><button type="button" data-dpy="1">سال بعد</button></div>
   <div class="fx2dpw">${['ش','ی','د','س','چ','پ','ج'].map(x=>`<span>${x}</span>`).join('')}</div>
   <div class="fx2dpg">${D.map(d=>d<f||d>t?'<span></span>':`<button type="button" data-dpd="${d}" class="${d===td?'td ':''}${d===S.sel?'sel':''}" aria-label="${esc(formatJalaliDay(d))}">${formatNumber(getJalaliDateParts(d)[2])}</button>`).join('')}</div>`
  {const S=datePickerState;if(S&&S.el){const P=getJalaliDateParts(S.anc),Y=getJalaliDateParts(getTehranDayIso())[0],ys=[];for(let y=Y;y>=Y-40;y--)ys.push(y);
  const bar=document.createElement('div');bar.className='fx2dps';bar.innerHTML=`<select data-dpys aria-label="سال">${ys.map(y=>`<option value="${y}"${y===P[0]?' selected':''}>${toPersianDigits(String(y))}</option>`).join('')}</select><select data-dpms aria-label="ماه">${PERSIAN_MONTH_NAMES.map((n,i)=>`<option value="${i+1}"${i+1===P[1]?' selected':''}>${n}</option>`).join('')}</select>${S.inp&&S.inp.readOnly&&S.inp.dataset.a6ro?'<button type="button" data-dpkb="1">تایپ تاریخ</button>':''}`;
  S.el.insertBefore(bar,S.el.firstChild)}}
  try { const y = datePickerState && datePickerState.el.querySelector('.fx2dpy'); if (y && !y.querySelector('[data-dpc]')) y.insertAdjacentHTML('beforeend', '<button type="button" data-dpc="1">پاک کردن</button>') } catch (e) {}}
function pickJalaliDate(d){const S=datePickerState;if(!S)return;S.inp.value=formatJalaliDay(d);S.inp.dispatchEvent(new Event('input',{bubbles:true}));S.inp.dispatchEvent(new Event('change',{bubbles:true}));closeJalaliDatePicker()}
const shiftToJalaliMonthStart=(d,mo)=>{const P=getJalaliDateParts(d);let y=P[0],m=P[1]+mo;while(m>12){m-=12;y++}while(m<1){m+=12;y--}return parseJalaliDate(y+'/'+m+'/1')||d};
document.addEventListener('focusin',e=>{const t=e.target;if(isDatePickerInput(t))openJalaliDatePicker(t)});
document.addEventListener('click',e=>{const t=e.target;if(isDatePickerInput(t)){openJalaliDatePicker(t);return}if(!datePickerState)return;const b=t.closest&&t.closest('.fx2dp button');
  if(b){e.preventDefault();e.stopPropagation();const d=b.dataset;if(d.dpd){pickJalaliDate(d.dpd);return}if(d.dpn){datePickerState.anc=shiftToJalaliMonthStart(datePickerState.anc,Number(d.dpn));drawJalaliDatePicker();return}if(d.dpy){datePickerState.anc=shiftToJalaliMonthStart(datePickerState.anc,12*Number(d.dpy));drawJalaliDatePicker();return}if(d.dpt){datePickerState.anc=getTehranDayIso();drawJalaliDatePicker();return}return}
  if(!(t.closest&&t.closest('.fx2dp')))closeJalaliDatePicker()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&datePickerState){e.preventDefault();e.stopImmediatePropagation();closeJalaliDatePicker()}},true);
document.addEventListener('focusout',e=>{if(datePickerState&&e.target===datePickerState.inp)setTimeout(()=>{if(datePickerState&&document.activeElement!==datePickerState.inp&&!datePickerState.el.contains(document.activeElement)&&!datePickerState.el.matches(':hover'))closeJalaliDatePicker()},200)});
addEventListener('resize',()=>positionJalaliDatePicker());
addEventListener('scroll',()=>positionJalaliDatePicker(),true);
