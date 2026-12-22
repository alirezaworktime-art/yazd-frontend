/* ---------- q7 (owner, 2026-11-10): (1) when the consultant picks one of the proposed plans the other plans are kept in the record («طرح‌های دیگر») instead of being deleted, with a «بازگرداندن» button;
   (2) in the consultant's totals the «ارجاع به مشاور» card becomes «ارجاع به پذیرش جهت نوبت‌دهی»: brand AND plan are chosen by reception on the surgery day (brand-later of pl10 + plan-later);
   (3) reception: «ارجاع به جراحی» first asks for the plan (sheet), then the brand (pl10 sheet). ---------- */
function archiveConsultantPlanChoice(n){try{const u=PK.undo||{};const all=[u.s||F.s].concat((u.sx&&u.sx.length)?u.sx:(u.s2?[u.s2]:[]));const mode=(u.alt||F.alt||{}).mode||'full';
  F.alts={at:new Date().toISOString(),pick:n,mode,text:(u.alt||F.alt||{}).text||'',plans:all.map((p,i)=>({no:i+1,s:p}))}}catch(e){}F.s2=null;F.sx=[];F.alt={mode:'none',text:''}}
function alternativePlanSumText(p){try{const T=totals({s:p,brand:F.brand,pay:F.pay});const B=brandsFor({s:p}),mn=Math.min(...B.map(b=>T.surg[b.k])),mx=Math.max(...B.map(b=>T.surg[b.k]));return (mn===mx?fa(mn):fa(mn)+' تا '+fa(mx))+(T.pros?' + پروتز '+fa(T.pros):'')}catch(e){return ''}}
function alternativePlansCardHtml(){const a=F&&F.alts;if(!a||!a.plans||!a.plans.length||(F.alt&&F.alt.mode!=='none'))return '';const can=ROLE==='consultant'&&!(typeof SURG!=='undefined'&&SURG);
  return `<section class="card" id="q7Alts"><h2>طرح‌های دیگر <span class="tag">بایگانی</span></h2><p class="note">طرح ${fa(a.pick||1)} انتخاب شد (${esc(jt?jt(a.at):'')})؛ بقیه‌ی طرح‌ها برای مراجعه نگه داشته شده‌اند.</p>${a.plans.map(p=>`<div class="q7p"><div><b>طرح ${fa(p.no)}${p.no===a.pick?' · انتخاب‌شده':''}</b><br><small>${esc(alternativePlanSumText(p.s))}</small></div></div>`).join('')}${a.text?`<p class="note">توضیح طرح جایگزین: ${esc(a.text)}</p>`:''}${can?`<div class="btns"><button type="button" class="btn sm ghost" id="q7Restore">بازگرداندن طرح‌ها به حالت انتخاب</button></div>`:''}</section>`}
function mountAlternativePlansCard(){try{if(!F||!F.h||(typeof SURG!=='undefined'&&SURG))return;const old=$('q7Alts');if(old)old.remove();const html=alternativePlansCardHtml();if(!html)return;const tc=$('totalsCard');if(tc)tc.insertAdjacentHTML('afterend',html)}catch(e){}}
{const _r=renderForm;renderForm=function(){const r=_r.apply(this,arguments);mountAlternativePlansCard();try{setupConsultantReferenceBrand()}catch(e){}return r}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#q7Restore');if(!t||!F||!F.alts)return;e.preventDefault();const a=F.alts,others=a.plans.filter(p=>p.no!==a.pick).map(p=>p.s);
  if(!others.length)return;F.sx=others;F.s2=null;F.alt={mode:a.mode==='text'?'full':(a.mode||'full'),text:a.text||''};delete F.alts;CUR=1;touch();renderForm();toast('طرح‌ها برگشتند؛ موقع ثبت نهایی دوباره پرسیده می‌شود.')},true);});
/* (2) consultant: the «ref» card = reception decides (brand + plan) */
const q7PL=()=>!!(F&&F.pay&&F.pay.plater&&F.alt&&F.alt.mode!=='none');
function setupConsultantReferenceBrand(){if(ROLE!=='consultant')return;const bt=$('brandTotals');if(!bt)return;const rf=bt.querySelector('[data-brand="ref"]'),bl=bt.querySelector('[data-pl10bl]');if(bl)bl.hidden=true;if(!rf)return;
  const on=!!(F&&F.pay&&F.pay.blater&&F.brand==='ref');rf.innerHTML=`<small>برند و طرح</small><b>ارجاع به پذیرش جهت نوبت‌دهی</b><small>${F&&F.alt&&F.alt.mode!=='none'?'پذیرش روز جراحی برند و طرح بیمار را ثبت می‌کند':'پذیرش روز جراحی برند بیمار را ثبت می‌کند'}</small>`;rf.setAttribute('aria-pressed',String(on))}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#brandTotals [data-brand]');if(!t||!F||!F.pay||ROLE!=='consultant')return;
  if(t.dataset.brand==='ref'){e.preventDefault();e.stopImmediatePropagation();F.brand='ref';F.pay.blater=1;F.pay.plater=(F.alt&&F.alt.mode!=='none')?1:0;touch();recalc();try{addPlanBrandButton()}catch(x){}setupConsultantReferenceBrand();return}
  F.pay.plater=0},true);});
{const _r=recalc;recalc=function(){const r=_r.apply(this,arguments);try{setupConsultantReferenceBrand()}catch(e){}return r}}
/* plan-later skips the «which plan?» sheet at the final confirmation */
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#confirmBtn');if(!t||ROLE!=='consultant'||!q7PL()||t.dataset.picked)return;t.dataset.picked='1';setTimeout(()=>{try{delete t.dataset.picked}catch(x){}},0)},true);
/* the «which plan?» sheet also offers «پذیرش روز جراحی انتخاب می‌کند» (its button: in pkRender, finance/fin2.js) */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#q7Later');if(!t||!F||!F.pay)return;e.preventDefault();F.pay.plater=1;touch();$('pkSheet').hidden=true;const b=PK.btn;if(b){b.dataset.picked='1';b.click();delete b.dataset.picked}},true);});
/* fa1 J: «ارجاع به پذیرش» with full plans — the total of every plan (per brand the patient may get) goes with the confirmation (api, finance/fx3);
   at reception the server accepts only these amounts for the plan the patient picks; p = the plan has a prosthesis part (the cash discount of the
   consultant's terms may depend on it, discOn) */
function q7Tot(r){if(!(r&&r.pay&&r.pay.plater&&r.alt&&r.alt.mode==='full'&&r.sx&&r.sx.length))return null;
  const bs=r.brand&&r.brand!=='ref'?[r.brand]:brandsFor(PV(r,1)).map(b=>b.k);
  return [r.s].concat(r.sx).map(s=>planBrandAmounts(r,s,bs))}
function planBrandAmounts(r,s,bs){const t={},r2=Object.assign({},r,{s,sx:[],s2:null,alt:{mode:'none',text:''}});bs.forEach(k=>{t[k]=planTotal(Object.assign({},r2,{brand:k}))});let p=0;try{p=totals(PV(r2,1)).pros>0?1:0}catch(e){}return {t,p}}
/* the plan chosen, its brand still open: its amounts per brand, for a change of the treatment type */
function openBrandAmounts(r){return r&&r.brand==='ref'&&r.pay&&r.pay.blater&&!r.pay.plater?planBrandAmounts(r,r.s,BRANDS.map(b=>b.k)):undefined}
/* L-old-plan-choice (owner, 2026-12-01: «the amount must follow the final treatment plan»): a plan confirmed before fa1 J has no stored amounts
   (data.q7t); reception's page computes them from the stored plans with the same q7Tot, under the consultant's terms (pay.m50o while «نقدی کامل»),
   and sends them with the choice — the server takes them only for such a row */
function previousPlanPayment(r){if(!r||!r.pay)return null;const p=Object.assign({},r.pay),k0=r.pay.m50o;if(k0&&typeof k0==='object'){M50_K.forEach(k=>{if(k0[k]!==undefined)p[k]=k0[k];else delete p[k]});delete p.m50o}
  return q7Tot(Object.assign({},r,{pay:p,sx:(r.sx&&r.sx.length)?r.sx:(r.s2?[r.s2]:[])}))}
/* (3) reception: plan sheet before the brand sheet */
function alternativePlansPrintSheet(snap){const id=snap.id,all=[{no:1,s:snap.s}].concat(((snap.sx&&snap.sx.length)?snap.sx:(snap.s2?[snap.s2]:[])).map((s,i)=>({no:i+2,s})));
  const sum=p=>{try{const r2=Object.assign({},snap,{s:p.s,sx:[],s2:null,alt:{mode:'none',text:''}});const T=totals(PV(r2,1));const B=brandsFor(PV(r2,1)),mn=Math.min(...B.map(b=>T.surg[b.k])),mx=Math.max(...B.map(b=>T.surg[b.k]));return {T,txt:(snap.brand&&snap.brand!=='ref'?'جمع '+fa(planTotal(r2)):'جراحی '+(mn===mx?fa(mn):fa(mn)+' تا '+fa(mx))+(T.pros?' · پروتز '+fa(T.pros):''))}}catch(e){return {txt:''}}};
  const s=mkSheet('q7PlSh',`<h3>طرح درمان بیمار · ${esc((snap.h||{}).name||'')}</h3><p class="note">مشاور «ارجاع به پذیرش» زده است. طرحی را که بیمار انتخاب کرده بزنید؛ بعد برند ایمپلنت پرسیده می‌شود.</p><div class="brand-totals q7pl">${all.map(p=>`<button type="button" class="tot" data-q7pick="${p.no}"><small>طرح</small><b>طرح ${fa(p.no)}</b><small>${esc(sum(p).txt)}</small></button>`).join('')}</div>${snap.alt&&snap.alt.text?`<p class="note">توضیح پزشک: ${esc(snap.alt.text)}</p>`:''}<div class="msg" id="q7PlMsg"></div><div class="btns"><button class="btn ghost" type="button" id="q7PlX">بعداً</button></div>`);s.hidden=false;
  s.onclick=async ev=>{const b=ev.target.closest('button');if(!b)return;if(b.id==='q7PlX'){s.hidden=true;return}const n=Number(b.dataset.q7pick);if(!n)return;const m=$('q7PlMsg');b.disabled=true;m.className='msg';m.textContent='در حال ثبت…';
    try{const p=all.find(x=>x.no===n),r2=Object.assign({},snap,{s:p.s,sx:[],s2:null,alt:{mode:'none',text:''}});let body={id,pick:n};if(snap.brand&&snap.brand!=='ref'){const T2=totals(PV(r2,1));body.total=planTotal(r2);body.parts={S:T2.surg[snap.brand]||0,P:T2.pros||0};if(typeof pl10O3==='function'&&pl10O3(r2))body.cash=pl10Cash(r2,T2.surg[snap.brand]||0,T2.pros||0)}
      if(n>=2){try{const q=previousPlanPayment(snap);if(q)body.q7t=q}catch(e){}}
      await api('q7Plan',body);s.hidden=true;toast('طرح '+fa(n)+' ثبت شد.');const j=await api('get',{id});openPostConfirm(fromDoc(id,j.data||{}))}catch(err){m.className='msg err';m.textContent=err.message;b.disabled=false}}
  /* m46b: under the plan buttons, the content of every plan (alternativePlansPrintSheet: base q7 + m46b) */
  try{const s=$('q7PlSh');if(s&&snap&&!s.querySelector('.m46bw')){
    const all=[{no:1,s:snap.s}].concat(((snap.sx&&snap.sx.length)?snap.sx:(snap.s2?[snap.s2]:[])).map((x,i)=>({no:i+2,s:x})));
    const h='<div class="m46bw"><p class="note">جزئیات هر طرح (برای انتخاب، دکمه‌ی همان طرح را در بالا بزنید):</p>'+all.map(p=>`<details class="m46bd" open><summary>طرح ${fa(p.no)}</summary><div class="pview">${planViewHTML(p.s)}</div></details>`).join('')+'</div>';
    const m=s.querySelector('#q7PlMsg');if(m)m.insertAdjacentHTML('beforebegin',h);const inn=s.querySelector('.in');if(inn)inn.classList.add('m46bin')}}catch(e){console.error('m46b',e)}}
{const _a=api;api=function(action,payload){const p=_a.apply(this,arguments);if(!(action==='toSurgery'||action==='sendDoc'||action==='apptSet'))return p;
  return Promise.resolve(p).catch(async e=>{if(ROLE==='staff'&&/طرح درمان بیمار هنوز انتخاب نشده/.test((e&&e.message)||'')&&payload&&payload.id){try{const j=await _a('get',{id:payload.id});if(j&&j.data&&j.data.pay&&j.data.pay.plater)setTimeout(()=>alternativePlansPrintSheet(fromDoc(payload.id,j.data)),350)}catch(x){}}throw e})}}
/* the archived plans travel with the record */
{const _f=fromDoc;fromDoc=function(id,d){const r=_f.apply(this,arguments);try{if(d&&d.alts&&Array.isArray(d.alts.plans))r.alts=Object.assign({},d.alts,{plans:d.alts.plans.map(p=>({no:p.no,s:secFrom(p.s)}))})}catch(e){}return r}}
