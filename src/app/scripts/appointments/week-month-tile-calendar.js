/* ---- 3. reception: each section has its own week / month calendar ---- */
var FX2CV=(()=>{try{return JSON.parse(localStorage.getItem('implantFx2Cv')||'{}')}catch(e){return {}}})(),FX2A={};
const FX2T={plan:{ap:a=>a.kind==='visit'||kGrp(a.kind)==='ot',tk:[]},fol:{ap:()=>false,tk:['fol1','fol4','fol3','numb','week','pweek']},surg:{ap:a=>SG_K.includes(a.kind),tk:['book']},sdone:{ap:a=>SG_K.includes(a.kind)&&a.st==='done',tk:[]},chk:{ap:a=>kGrp(a.kind)==='ck',tk:['suture']},unc:{ap:a=>a.kind==='uncover',tk:['uncover','recall']},pros:{ap:a=>kGrp(a.kind)==='pr',tk:['labready','impr','pcall','pfail','repair']},/* cv3: */bkd:{ap:()=>true,tk:[]}};
const fx2Range=(m,anc)=>m==='month'?jMonth(anc):[weekStart(anc),dAdd(weekStart(anc),6)];
async function loadAppointmentsCached(from,to){const k=from+'|'+to,c=FX2A[k];if(c&&Date.now()-c.t<30000)return c.items;try{const j=await api('apptList',{from,to});FX2A={[k]:{t:Date.now(),items:j.items||[]}};return j.items||[]}catch(e){return c?c.items:[]}}
/* cv2: */function cv2Panel(st,m,from,to,A,T){const s=st.sel;if(!s||s<from||s>to)return '';
  const L=A.filter(a=>a.day===s).sort((x,y)=>(x.time||'99')<(y.time||'99')?-1:1),K=T.filter(t=>t.due===s);
  const stl=a=>a.st==='done'?'<span class="cv2s dn">انجام شد</span>':a.st==='noshow'?'<span class="cv2s ns">نیامد</span>':'<span class="cv2s">در انتظار</span>';
  const nm=(id,n)=>id?`<button type="button" class="nm" data-file="${esc(id)}" data-fname="${esc(n||'')}">${esc(n||'—')}</button>`:`<b>${esc(n||'—')}</b>`;
  const rows=L.map(a=>`<div class="cv2r"><span class="tm">${a.time?faD(a.time):'—'}</span><span>${nm(a.plan,a.name)}<br><small>${esc(AKL[a.kind]||a.kind||'')}${a.note?' · '+esc(a.note):''}</small></span>${stl(a)}${a.phone?`<a class="ph" href="tel:${esc(a.phone)}">${faD(a.phone)}</a>`:'<span></span>'}</div>`).join('');
  const tks=K.map(t=>`<div class="cv2r"><span class="tm">کار</span><span>${nm(t.plan,t.name)}<br><small>${esc((TLBL[t.kind]||[t.kind])[0])}</small></span><span></span><span></span></div>`).join('');
  return `<div class="cv2p" id="cv2P"><div class="cv2h"><b>${esc(wDayS(s))} ${esc(jDay(s))}</b><small>${fa(L.length)} نوبت${K.length?' · '+fa(K.length)+' کار':''}</small>${m==='month'?`<button type="button" class="btn sm ghost" data-fx2day="${s}">هفته‌ی این روز</button>`:''}${ROLE==='staff'&&s>=tDay()?`<button type="button" class="btn sm" data-bk1day="${s}">+ نوبت در این روز</button>`:''}<button type="button" class="btn sm ghost x" data-fx2sel="" aria-label="بستن">✕</button></div>${rows||tks?rows+tks:'<div class="empty">برای این روز نوبتی در این بخش ثبت نشده است.</div>'}</div>`}
async function renderTileCalendar(){const host=$('rAll'),box=$('fx2Cal');if(!box||!host)return;const k=TILE,st=FX2CV[k]||{},m=st.m;if(!m||m==='list'||!FX2T[k])return;
  const anc=st.a||tDay(),[from,to]=fx2Range(m,anc),def=FX2T[k],A=(await loadAppointmentsCached(from,to)).filter(a=>a.st!=='cancel'&&def.ap(a)),T=(TASKS||[]).filter(t=>!t.done&&def.tk.includes(t.kind)&&t.due>=from&&t.due<=to);
  if(!$('fx2Cal')||TILE!==k)return;
  const by={};A.forEach(a=>(by[a.day]=by[a.day]||[]).push({t:a.time||'',h:`${a.time?faD(a.time)+' ':''}${esc(a.name||'')} · ${esc(AKL[a.kind]||a.kind)}`,id:a.plan,n:a.name,c:'k-'+kGrp(a.kind)+(a.st==='done'?' dn':a.st==='noshow'?' ns':'')}));
  T.forEach(t=>(by[t.due]=by[t.due]||[]).push({t:'99',h:`${esc(t.name||'')} · ${esc((TLBL[t.kind]||[t.kind])[0])}`,id:t.plan,n:t.name,c:'tk'}));
  Object.values(by).forEach(L=>L.sort((x,y)=>x.t<y.t?-1:1));
  const it=x=>`<button type="button" class="fx2i ${x.c}"${x.id?` data-file="${esc(x.id)}" data-fname="${esc(x.n||'')}"`:''}>${x.h}</button>`,td=tDay();
  const day=(d,max)=>{const L=by[d]||[],sh=max?L.slice(0,max):L;return `<div class="fx2d${d===td?' td':''}${d<from||d>to?' out':''}${d===st.sel?' sel':''}"${d>=from&&d<=to?` data-fx2sel="${d}" role="button" tabindex="0" title="لیست بیماران این روز"`:''}><div class="fx2dh"><b>${fa(jParts(d)[2])}</b>${m==='week'?` <small>${esc(wDayS(d))}</small>`:''}${L.length?` <em>${fa(L.length)}</em>`:''}</div>${sh.map(it).join('')}${max&&L.length>max?`<small class="more">+${fa(L.length-max)}</small>`:''}</div>`};
  const P=jParts(anc),title=m==='month'?JMN[P[1]-1]+' '+faD(String(P[0])):'هفته‌ی '+jDay(from)+' تا '+jDay(to);
  let grid='';if(m==='week'){const D=[];for(let i=0;i<7;i++)D.push(dAdd(from,i));grid=`<div class="fx2g wk">${D.map(d=>day(d,0)).join('')}</div>`}
  else{const s0=weekStart(from),D=[];for(let d=s0;d<=to||D.length%7;d=dAdd(d,1))D.push(d);grid=`<div class="fx2wh">${['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'].map(x=>`<span>${x}</span>`).join('')}</div><div class="fx2g mo">${D.map(d=>day(d,3)).join('')}</div>`}
  box.innerHTML=`<div class="fx2nav"><button class="btn sm ghost" type="button" data-fx2nav="-1" aria-label="قبلی">‹ قبلی</button><b>${esc(title)}</b><button class="btn sm ghost" type="button" data-fx2nav="1" aria-label="بعدی">بعدی ›</button><button class="btn sm ghost" type="button" data-fx2nav="0">امروز</button><small>${fa(A.length)} نوبت${T.length?' · '+fa(T.length)+' کار':''}</small></div>${grid}${cv2Panel(st,m,from,to,A,T)}${def.tk.length&&to>dAdd(td,60)?'<p class="note">کارهای بیشتر از ۶۰ روز بعد اینجا نمی‌آیند.</p>':''}`}
/* renderTileCalendarHeader — layers: archive/fx2 base + ui/ux6 (updateStaffTileActions, also when there is no head) */
function renderTileCalendarHeader(){const host=$('rAll');document.body.removeAttribute('data-fx2cal');const old=$('fx2Cal');if(old)old.remove();
  const h=ROLE==='staff'&&host&&FX2T[TILE]?host.querySelector('.tilehd'):null;
  if(h){const m=(FX2CV[TILE]||{}).m||'list',a=h.querySelector('.acts');
  if(a&&!a.querySelector('.fx2cv'))a.insertAdjacentHTML('afterbegin',`<span class="seg fx2cv" role="group" aria-label="نمایش">${[['list','فهرست'],['week','هفته'],['month','ماه']].map(([k,l])=>`<button type="button" data-fx2cv="${k}" aria-pressed="${m===k}">${l}</button>`).join('')}</span>`);
  /* cv1: */if(a)a.querySelectorAll('[data-fx2cv]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fx2cv===m)));
  if(m!=='list'){document.body.dataset.fx2cal='1';const c=document.createElement('div');c.id='fx2Cal';c.className='fx2cal';c.innerHTML='<div class="empty">در حال بارگذاری تقویم…</div>';h.after(c);renderTileCalendar()}}
  try{updateStaffTileActions()}catch(e){}}
function setTileCalendarView(o){FX2CV[TILE]=Object.assign({},FX2CV[TILE]||{},o);try{localStorage.setItem('implantFx2Cv',JSON.stringify(FX2CV))}catch(e){}renderTileCalendarHeader()}
/* clicks */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-fx2cv],[data-fx2nav],[data-fx2day],#fx2VAdd,[data-fx2vrm],[data-fx2sel]');if(!t)return;if(t.dataset.fx2sel!==undefined&&t.dataset.fx2sel&&e.target.closest('.fx2i,a'))return;e.preventDefault();e.stopPropagation();const d=t.dataset;
  if(d.fx2cv){setTileCalendarView({m:d.fx2cv});return}
  if(d.fx2nav!==undefined){const st=FX2CV[TILE]||{},n=Number(d.fx2nav),a=st.a||tDay();setTileCalendarView({a:n===0?tDay():st.m==='month'?fx2JAdd(a,n):dAdd(a,7*n)});return}
  if(d.fx2day){setTileCalendarView({m:'week',a:d.fx2day,sel:d.fx2day});return}
  if(d.fx2sel!==undefined){const cur=(FX2CV[TILE]||{}).sel;setTileCalendarView({sel:d.fx2sel&&d.fx2sel!==cur?d.fx2sel:''});if(d.fx2sel&&d.fx2sel!==cur)setTimeout(()=>{const p=$('cv2P');if(p)p.scrollIntoView({behavior:'smooth',block:'nearest'})},80);return}
  if(t.id==='fx2VAdd'){fxArcRead();FXA.visits=(FXA.visits||[]).concat([{}]);fxArcRender();return}
  if(d.fx2vrm!==undefined){fxArcRead();FXA.visits.splice(Number(d.fx2vrm),1);fxArcRender();return}},true);
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const t=e.target.closest&&e.target.closest('[data-fx2day]');if(t){e.preventDefault();setTileCalendarView({m:'week',a:t.dataset.fx2day})}});
