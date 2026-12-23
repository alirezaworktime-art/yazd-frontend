/* ---------- pa8: «فقط روکش» on a tooth that gets an implant in the same plan is not charged twice (the implant already carries its crown) ---------- */
function crownImplantDuplicateTeeth(r){try{const S=r&&r.s,c=S&&S.crw,i=S&&S.imp;if(!c||!i)return [];return Object.keys(c.sel).filter(k=>c.sel[k]&&isTooth(k)&&i.sel[k])}catch(e){return []}}
function deductCrownsOnImplants(r,x,o){if(x&&x.id==='crw'){const d=crownImplantDuplicateTeeth(r).length;if(d&&x.price==='unit')o.flat=Math.max(0,o.flat-d*parseNumber(r.s.crw.price))}}

/* PDF price column of «فقط روکش» when some of its teeth have an implant; null = nothing to deduct */
function crownsOnImplantsPriceLines(r,x){if(!x||x.id!=='crw')return null;const d=crownImplantDuplicateTeeth(r);if(!d.length)return null;const s=r.s.crw,q=Math.max(0,getSectionQuantity(s,x)-d.length),u=parseNumber(s.price),L=[];
  if(q&&u){L.push({t:`${formatNumber(q)} واحد × ${formatNumber(u)}`,c:'#444',s:18});L.push({t:formatNumber(q*u),b:1})}L.push({t:`${formatNumber(d.length)} دندان با ایمپلنت همین طرح (روکش در ایمپلنت حساب شده)`,c:'#777',s:15});return L}

function showCrownsOnImplantsCalcLine(){try{if(!surgeryDay){const pv={s:getActiveSections()},d=crownImplantDuplicateTeeth(pv),el=document.getElementById('calc_crw');
  if(el&&d.length){const s=pv.s.crw,q=getSectionQuantity(s,PLAN_SECTION_BY_ID.crw),n=Math.max(0,q-d.length),u=parseNumber(s.price);el.innerHTML=(n?`${formatNumber(n)} واحد × ${formatNumber(u)} = <b>${formatNumber(n*u)}</b><br>`:'')+`<span class="note">${esc(toothTxt(d))}: ایمپلنت همین طرح است و روکشش در «پایه ایمپلنت» حساب شده؛ دوباره حساب نشد.</span>`}}}catch(e){}}
