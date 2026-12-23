/* ---- 4. Jalali date picker on every date field ---- */
var FX2DP=null;
const fx2IsDate=el=>el&&el.tagName==='INPUT'&&(el.id==='rc_date'||el.dataset.jd!==undefined||el.dataset.v==='day'||/^[۰-۹0-9]{4}\/[۰-۹0-9]{2}\/[۰-۹0-9]{2}$/.test(((el.getAttribute('placeholder')||'').replace(/^مثلاً\s*/,'')).trim()));
function closeJalaliDatePicker(){if(FX2DP&&FX2DP.el)FX2DP.el.remove();FX2DP=null}
/* openJalaliDatePicker: base + arc6 (opens at the last date used, also when already open) */
function openJalaliDatePicker(inp){const cur=parseJ(inp.value||'');if(!(FX2DP&&FX2DP.inp===inp)){closeJalaliDatePicker();const el=document.createElement('div');el.className='fx2dp';el.setAttribute('role','dialog');el.setAttribute('aria-label','انتخاب تاریخ');document.body.appendChild(el);FX2DP={inp,el,anc:cur||tDay(),sel:cur};drawJalaliDatePicker();positionJalaliDatePicker()}
  try{if(FX2DP&&FX2DP.inp===inp&&!parseJ(inp.value||'')&&inp.dataset.anc&&/^\d{4}-\d{2}-\d{2}$/.test(inp.dataset.anc)){FX2DP.anc=inp.dataset.anc;drawJalaliDatePicker();positionJalaliDatePicker()}}catch(e){}}
function positionJalaliDatePicker(){if(!FX2DP)return;const r=FX2DP.inp.getBoundingClientRect(),el=FX2DP.el,Z=(window.ZM?ZM():1),w=(el.offsetWidth||290)*Z,h=(el.offsetHeight||320)*Z;let top=r.bottom+6,left=r.right-w;if(left<6)left=6;if(left+w>innerWidth-6)left=innerWidth-w-6;if(top+h>innerHeight-6&&r.top-h-6>6)top=r.top-h-6;el.style.top=(top+scrollY)/Z+'px';el.style.left=(left+scrollX)/Z+'px'}
/* drawJalaliDatePicker — layers: archive/fx2 base + archive/arc6 (year / month selects, «type the date») + manager/m6 (the clear button) */
function drawJalaliDatePicker(){const S=FX2DP,[f,t]=jMonth(S.anc),P=jParts(S.anc),td=tDay(),s0=weekStart(f),D=[];for(let d=s0;d<=t||D.length%7;d=dAdd(d,1))D.push(d);
  S.el.innerHTML=`<div class="fx2dpn"><button type="button" data-dpn="1" aria-label="ماه بعد">‹</button><b>${JMN[P[1]-1]} ${faD(String(P[0]))}</b><button type="button" data-dpn="-1" aria-label="ماه قبل">›</button></div>
   <div class="fx2dpy"><button type="button" data-dpy="-1">سال قبل</button><button type="button" data-dpt="1">امروز</button><button type="button" data-dpy="1">سال بعد</button></div>
   <div class="fx2dpw">${['ش','ی','د','س','چ','پ','ج'].map(x=>`<span>${x}</span>`).join('')}</div>
   <div class="fx2dpg">${D.map(d=>d<f||d>t?'<span></span>':`<button type="button" data-dpd="${d}" class="${d===td?'td ':''}${d===S.sel?'sel':''}" aria-label="${esc(jDay(d))}">${fa(jParts(d)[2])}</button>`).join('')}</div>`
  {const S=FX2DP;if(S&&S.el){const P=jParts(S.anc),Y=jParts(tDay())[0],ys=[];for(let y=Y;y>=Y-40;y--)ys.push(y);
  const bar=document.createElement('div');bar.className='fx2dps';bar.innerHTML=`<select data-dpys aria-label="سال">${ys.map(y=>`<option value="${y}"${y===P[0]?' selected':''}>${faD(String(y))}</option>`).join('')}</select><select data-dpms aria-label="ماه">${JMN.map((n,i)=>`<option value="${i+1}"${i+1===P[1]?' selected':''}>${n}</option>`).join('')}</select>${S.inp&&S.inp.readOnly&&S.inp.dataset.a6ro?'<button type="button" data-dpkb="1">تایپ تاریخ</button>':''}`;
  S.el.insertBefore(bar,S.el.firstChild)}}
  try { const y = FX2DP && FX2DP.el.querySelector('.fx2dpy'); if (y && !y.querySelector('[data-dpc]')) y.insertAdjacentHTML('beforeend', '<button type="button" data-dpc="1">پاک کردن</button>') } catch (e) {}}
function pickJalaliDate(d){const S=FX2DP;if(!S)return;S.inp.value=jDay(d);S.inp.dispatchEvent(new Event('input',{bubbles:true}));S.inp.dispatchEvent(new Event('change',{bubbles:true}));closeJalaliDatePicker()}
const fx2JAdd=(d,mo)=>{const P=jParts(d);let y=P[0],m=P[1]+mo;while(m>12){m-=12;y++}while(m<1){m+=12;y--}return parseJ(y+'/'+m+'/1')||d};
document.addEventListener('focusin',e=>{const t=e.target;if(fx2IsDate(t))openJalaliDatePicker(t)});
document.addEventListener('click',e=>{const t=e.target;if(fx2IsDate(t)){openJalaliDatePicker(t);return}if(!FX2DP)return;const b=t.closest&&t.closest('.fx2dp button');
  if(b){e.preventDefault();e.stopPropagation();const d=b.dataset;if(d.dpd){pickJalaliDate(d.dpd);return}if(d.dpn){FX2DP.anc=fx2JAdd(FX2DP.anc,Number(d.dpn));drawJalaliDatePicker();return}if(d.dpy){FX2DP.anc=fx2JAdd(FX2DP.anc,12*Number(d.dpy));drawJalaliDatePicker();return}if(d.dpt){FX2DP.anc=tDay();drawJalaliDatePicker();return}return}
  if(!(t.closest&&t.closest('.fx2dp')))closeJalaliDatePicker()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&FX2DP){e.preventDefault();e.stopImmediatePropagation();closeJalaliDatePicker()}},true);
document.addEventListener('focusout',e=>{if(FX2DP&&e.target===FX2DP.inp)setTimeout(()=>{if(FX2DP&&document.activeElement!==FX2DP.inp&&!FX2DP.el.contains(document.activeElement)&&!FX2DP.el.matches(':hover'))closeJalaliDatePicker()},200)});
addEventListener('resize',()=>positionJalaliDatePicker());
addEventListener('scroll',()=>positionJalaliDatePicker(),true);
