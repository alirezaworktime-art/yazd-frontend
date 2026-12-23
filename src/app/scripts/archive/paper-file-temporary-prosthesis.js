/* ===== (2) paper files: PMMA / Essix / denture as treatments ===== */
const isJ_temporaryProsthesisPricing=l=>l&&(l.k==='esx'||l.k==='dnt');
const jn_temporaryProsthesisPricing=l=>l.scan==='B'?2:1;
/* ===== (3) «مراحل پروتز»: default amount of a step ===== */
const prosthesisStepUnits=l=>A13_TEETH[l.ty]?(l.teeth||[]).length:l.ty==='essix'?(l.scan==='B'?2:l.scan?1:0):1;
const prosthesisStepDefaultPrice=l=>{if(!l||!l.ty||l.redo)return 0;return PRT_temporaryProsthesisPricing('pr_'+l.ty)*prosthesisStepUnits(l)};
function readTemporaryProsthesisJaws(S){try{(S.lines||[]).forEach(l=>{if(isJ_temporaryProsthesisPricing(l)){l.scan=JW_temporaryProsthesisPricing[l.scan]?l.scan:(num(l.n)>=2?'B':'U');l.n=jn_temporaryProsthesisPricing(l)}if(l.k==='pros')l.pm=1})}catch(e){}}

const chips=(l,v)=>`<div class="chips" role="group">${['U','L','B'].map(s=>`<button type="button" class="chip" data-m43scan="${s}" data-l="${l.id}" aria-pressed="${v===s}">${JW_temporaryProsthesisPricing[s]}</button>`).join('')}</div>`;
function showTemporaryProsthesisJaw(h,l){try{
  if(isJ_temporaryProsthesisPricing(l))h=h.replace(/<label class="f a6n">[\s\S]*?<\/label>/,`<div class="grp m43jw"><span>کدام فک * — مبلغ برای ${fa(jn_temporaryProsthesisPricing(l))} فک</span>${chips(l,l.scan||'U')}</div>`).replace('تعرفه‌ی هر واحد (تومان)','تعرفه‌ی هر فک (تومان)');
  else if(l&&l.k==='pros'&&l.ty==='essix')h=h.replace('<div class="a6sut">',`<div class="grp m43jw"><span>Essix برای کدام فک${l.m43new?' *':''}</span>${chips(l,l.scan||'')}</div><div class="a6sut">`)}catch(e){console.error('m43d line',e)}return h}

/* a new step follows the tariff until an amount is typed */
function fill(){(A6&&A6.lines||[]).forEach(l=>{if(l.k!=='pros'||l.pm||l.redo)return;const d=prosthesisStepDefaultPrice(l);if(d>0||l.pa){l.price=d;l.pa=d}})}

const re_temporaryProsthesisPricing=()=>{const sc=window.scrollY;a6Render();window.scrollTo(0,sc)};
__onReady(()=>{window.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('button');if(!t||!A6)return;const d=t.dataset;
  if(d.m43scan){const l=a6L(d.l);if(!l)return;e.preventDefault();e.stopImmediatePropagation();l.scan=(l.k==='pros'&&l.scan===d.m43scan&&!l.m43new)?'':d.m43scan;if(isJ_temporaryProsthesisPricing(l))l.n=jn_temporaryProsthesisPricing(l);A6.dirty=true;re_temporaryProsthesisPricing();return}
  if(d.a6defp){const l=a6L(d.a6defp);if(l&&l.k==='pros'){l.pm=0;l.pa=1}}},true);
document.addEventListener('input',e=>{const i=e.target;if(!i||!i.dataset||i.dataset.a6f!=='price'||!A6)return;const l=a6L(i.dataset.l);if(l&&l.k==='pros')l.pm=1},true);});

function essixJawsChosen(){try{const m=$('a6Msg');for(const l of (A6&&A6.lines||[])){if(l.k==='pros'&&l.ty==='essix'&&l.m43new&&!JW_temporaryProsthesisPricing[l.scan]){m.className='msg err';m.textContent='مراحل پروتز (قالب‌گیری Essix): فک را انتخاب کنید.';const n=document.querySelector(`.a6l[data-l="${l.id}"]`);if(n)n.scrollIntoView({behavior:'smooth',block:'center'});return false}}}catch(e){}return true}

function addPaperFileTemporaryProsthesis(action,payload){try{if(action==='fxArc'&&payload&&payload.arc&&payload.arc.v6&&A6)(payload.arc.lines||[]).forEach(x=>{const l=A6.lines.find(y=>y.id===x.id);if(!l)return;
  if(isJ_temporaryProsthesisPricing(l)){x.scan=l.scan||'U';x.n=jn_temporaryProsthesisPricing(l);x.teeth=[]}else if(l.k==='pros'&&l.ty==='essix'&&JW_temporaryProsthesisPricing[l.scan])x.scan=l.scan})}catch(e){}}
