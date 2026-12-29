/* «ارجاع به پذیرش» with full plans — the total of every plan (per brand the patient may get) goes with the confirmation;
   at reception the server accepts only these amounts for the plan the patient picks; p = the plan has a prosthesis part (the cash discount of the
   consultant's terms may depend on it, discOn) */
function calcProposedPlanTotals(r){if(!(r&&r.pay&&r.pay.plater&&r.alt&&r.alt.mode==='full'&&r.sx&&r.sx.length))return null;
  const bs=r.brand&&r.brand!=='ref'?[r.brand]:brandsFor(getPlanView(r,1)).map(b=>b.k);
  return [r.s].concat(r.sx).map(s=>planBrandAmounts(r,s,bs))}
function planBrandAmounts(r,s,bs){const t={},r2=Object.assign({},r,{s,sx:[],s2:null,alt:{mode:'none',text:''}});bs.forEach(k=>{t[k]=planTotal(Object.assign({},r2,{brand:k}))});let p=0;try{p=calcPlanTotals(getPlanView(r2,1)).pros>0?1:0}catch(e){}return {t,p}}
/* the plan chosen, its brand still open: its amounts per brand, for a change of the treatment type */
function openBrandAmounts(r){return r&&r.brand==='ref'&&r.pay&&r.pay.blater&&!r.pay.plater?planBrandAmounts(r,r.s,listOfferedBrandGroups(r).map(b=>b.k)):undefined}
/* (owner, 2026-12-01: «the amount must follow the final treatment plan»): an older plan has no stored amounts
   (data.q7t); reception's page computes them from the stored plans with the same calcProposedPlanTotals, under the consultant's terms (pay.m50o while «نقدی کامل»),
   and sends them with the choice — the server takes them only for such a row */
function previousPlanPayment(r){if(!r||!r.pay)return null;return calcProposedPlanTotals(Object.assign({},r,{pay:consultantPayTerms(r.pay),sx:(r.sx&&r.sx.length)?r.sx:(r.s2?[r.s2]:[])}))}
/* reception: plan sheet before the brand sheet */
function alternativePlansPrintSheet(snap){const id=snap.id,all=[{no:1,s:snap.s}].concat(((snap.sx&&snap.sx.length)?snap.sx:(snap.s2?[snap.s2]:[])).map((s,i)=>({no:i+2,s})));
  /* reception sees the surgery amount of each plan; «علی‌الحساب پارت پروتز» adds the prosthesis amount. What is sent is the same */let prosOpen=false;
  const sum=p=>{try{const r2=Object.assign({},snap,{s:p.s,sx:[],s2:null,alt:{mode:'none',text:''}});const T=calcPlanTotals(getPlanView(r2,1));const B=brandsFor(getPlanView(r2,1)),mn=Math.min(...B.map(b=>T.surg[b.k])),mx=Math.max(...B.map(b=>T.surg[b.k]));const one=snap.brand&&snap.brand!=='ref'?planTotal(r2):0;return {T,txt:(one?T.pros?'جراحی '+formatNumber(one-T.pros):'جمع '+formatNumber(one):'جراحی '+(mn===mx?formatNumber(mn):formatNumber(mn)+' تا '+formatNumber(mx))+(T.pros?prosOpen?' · پروتز '+formatNumber(T.pros):' · پروتز جدا':''))}}catch(e){return {txt:''}}};
  const s=createSheet('q7PlSh',`<h3>طرح درمان بیمار · ${esc((snap.h||{}).name||'')}</h3><p class="note">مشاور «ارجاع به پذیرش» زده است. طرحی را که بیمار انتخاب کرده بزنید؛ بعد برند ایمپلنت پرسیده می‌شود.</p><div class="brand-totals q7pl">${all.map(p=>`<button type="button" class="tot" data-q7pick="${p.no}"><small>طرح</small><b>طرح ${formatNumber(p.no)}</b><small data-q7sum>${esc(sum(p).txt)}</small></button>`).join('')}</div>${all.some(p=>(sum(p).T||{}).pros)?`<div class="prosopt">${buildProsthesisMoneyButtonHtml('id="q7Pros"',false)}</div>`:''}${snap.alt&&snap.alt.text?`<p class="note">توضیح پزشک: ${esc(snap.alt.text)}</p>`:''}<div class="msg" id="q7PlMsg"></div><div class="btns"><button class="btn ghost" type="button" id="q7PlX">بعداً</button></div>`);s.hidden=false;
  s.onclick=async ev=>{const b=ev.target.closest('button');if(!b)return;if(b.id==='q7PlX'){s.hidden=true;return}if(b.id==='q7Pros'){prosOpen=!prosOpen;b.setAttribute('aria-expanded',prosOpen);s.querySelectorAll('[data-q7sum]').forEach((e,i)=>{e.textContent=sum(all[i]).txt});return}const n=Number(b.dataset.q7pick);if(!n)return;const m=$('q7PlMsg');b.disabled=true;m.className='msg';m.textContent='در حال ثبت…';
    try{const p=all.find(x=>x.no===n),r2=Object.assign({},snap,{s:p.s,sx:[],s2:null,alt:{mode:'none',text:''}});let body={id,pick:n};if(snap.brand&&snap.brand!=='ref'){const T2=calcPlanTotals(getPlanView(r2,1));body.total=planTotal(r2);body.parts={S:T2.surg[snap.brand]||0,P:T2.pros||0}}
      if(n>=2){try{const q=previousPlanPayment(snap);if(q)Object.assign(body,{q7t:q},PLAN_TOTAL_MARK)}catch(e){}}
      await api('q7Plan',body);s.hidden=true;toast('طرح '+formatNumber(n)+' ثبت شد.');const j=await api('get',{id});openPostConfirm(fromDoc(id,j.data||{}))}catch(err){m.className='msg err';m.textContent=err.message;b.disabled=false}}
  /* under the plan buttons, the content of every plan */
  try{const s=$('q7PlSh');if(s&&snap&&!s.querySelector('.m46bw')){
    const all=[{no:1,s:snap.s}].concat(((snap.sx&&snap.sx.length)?snap.sx:(snap.s2?[snap.s2]:[])).map((x,i)=>({no:i+2,s:x})));
    const h='<div class="m46bw"><p class="note">جزئیات هر طرح (برای انتخاب، دکمه‌ی همان طرح را در بالا بزنید):</p>'+all.map(p=>`<details class="m46bd" open><summary>طرح ${formatNumber(p.no)}</summary><div class="pview">${planViewHTML(p.s)}</div></details>`).join('')+'</div>';
    const m=s.querySelector('#q7PlMsg');if(m)m.insertAdjacentHTML('beforebegin',h);const inn=s.querySelector('.in');if(inn)inn.classList.add('m46bin')}}catch(e){console.error('m46b',e)}}
function openPlanChoiceWhenPlanMissing(action,payload,opt,next){const p=next(action,payload,opt);if(!(action==='toSurgery'||action==='sendDoc'||action==='apptSet'))return p;
  return Promise.resolve(p).catch(async e=>{if(currentRole==='staff'&&/طرح درمان بیمار هنوز انتخاب نشده/.test((e&&e.message)||'')&&payload&&payload.id){try{const j=await next('get',{id:payload.id});if(j&&j.data&&j.data.pay&&j.data.pay.plater)setTimeout(()=>alternativePlansPrintSheet(fromDoc(payload.id,j.data)),350)}catch(x){}}throw e})}
