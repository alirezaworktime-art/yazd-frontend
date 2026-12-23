var selectedImplantReason='new';
const IMPLANT_REASON_LABELS={new:'جديد',redo:'کاشت مجدد',fail:'فيل اوليه'};
/* updateImplantReasonButtons: base + ex1 (loan fixture / early failure rows: updateLoanAndFailureFields) + pk2 (re-implant first / second and its tariff: updateReimplantTariffUi) */
function updateImplantReasonButtons(){document.querySelectorAll('#impSheet [data-rs]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rs===selectedImplantReason));try{updateLoanAndFailureFields()}catch(e){}try{updateReimplantTariffUi()}catch(e){}}

/* ---------- pk2: surgery day — «کاشت مجدد» is «اول» or «دوم» and has a typed tariff per implant (default 0, owner's choice, same rule as the paper file / arc16);
   the consumables of that tooth stay at half price (ex1). Stored on the implant: m.ri (1|2), m.rp (toman). Accounting: service «کاشت مجدد» at the typed tariff (server). ---------- */
var reimplantDefaults={ri:1,rp:''};
const REIMPLANT_ROUND_LABELS={1:'کاشت مجدد اول',2:'کاشت مجدد دوم'};
const parsePositiveTariff=v=>{const n=Math.round(Number(toEnglishDigits(String(v==null?'':v)).replace(/[^\d.]/g,'')));return isFinite(n)&&n>0?n:0};
function updateReimplantTariffUi(){const w=$('pk2W');if(!w)return;w.hidden=selectedImplantReason!=='redo';w.querySelectorAll('[data-pk2ri]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.pk2ri)===Number(reimplantDefaults.ri))));const i=$('pk2_rp');if(i&&document.activeElement!==i)i.value=reimplantDefaults.rp?fmtInput(String(reimplantDefaults.rp)):''}
/* (updateImplantReasonButtons also redraws updateReimplantTariffUi: merged into finance/xl-implant-reason-per-fixture.js) */
function showReimplantOfImplant(k){try{const m=(surgeryDay&&surgeryDay.imp[k])||{};reimplantDefaults.ri=Number(m.ri)===2?2:1;reimplantDefaults.rp=parsePositiveTariff(m.rp)||'';updateReimplantTariffUi()}catch(e){}}

function saveReimplantOfImplant(){try{if(surgeryDay&&$('impSheet').hidden&&surgeryDay.imp[editedImplantTooth]){const m=surgeryDay.imp[editedImplantTooth];if(m.rs==='redo'){m.ri=reimplantDefaults.ri===2?2:1;m.rp=parsePositiveTariff(reimplantDefaults.rp)}else{delete m.ri;delete m.rp}renderImps()}}catch(e){}}

__onReady(()=>{document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#pk2W [data-pk2ri]');if(!b)return;e.preventDefault();reimplantDefaults.ri=Number(b.dataset.pk2ri)===2?2:1;updateReimplantTariffUi()},true);
document.addEventListener('input',e=>{const i=e.target;if(!i||i.id!=='pk2_rp')return;const v=fmtInput(i.value);if(v!==i.value)i.value=v;reimplantDefaults.rp=parsePositiveTariff(i.value)||''},true);});
const buildReimplantTagText=m=>m&&m.rs==='redo'?' · '+(REIMPLANT_ROUND_LABELS[Number(m.ri)]||REIMPLANT_ROUND_LABELS[1])+' · تعرفه '+formatNumber(parsePositiveTariff(m.rp))+' تومان':'';
function tagReimplants(){try{document.querySelectorAll('#sgImps [data-impedit]').forEach(b=>{const m=surgeryDay&&surgeryDay.imp[b.dataset.impedit];const t=buildReimplantTagText(m);if(t&&m&&m.b&&m.d&&m.l&&!b.querySelector('.pk2tag'))b.insertAdjacentHTML('beforeend','<small class="ex1tag pk2tag">'+esc(t)+'</small>')})}catch(e){}}

/* price: ex1 took the whole fixture off; the typed tariff comes back (consumables of the tooth stay at half) */
/* (the subtraction itself is in calcReimplantReduction, finance/ex1.js) */
/* the file and the surgery-day list: the label of a re-implant */
