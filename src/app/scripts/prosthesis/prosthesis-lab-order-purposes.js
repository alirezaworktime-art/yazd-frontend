/* ---------- prosthesis and lab flow: order purposes by path, incl. «پروتز موقت»; the doctor's name for clinical decisions by reception / consultant;
   confirmation for a delivery with no lab order ---------- */
const LAB_PURPOSE_FALLBACK_LABELS={tryin:'رزین پیچ‌شونده',rabt:'رزین اباتمنت',deliv:'کار نهایی',abut:'اباتمنت',frame:'فریم (برای تست)',bite:'موم و بایت',jig:'جیگ (برای تست)',tmp:'پروتز موقت'};
const LAB_PURPOSES_BY_PATH={fix:['tryin','rabt','deliv','abut'],tmp1:['tryin','rabt','deliv','abut'],aox:['frame','tryin','deliv'],ovd:['bite','tryin','deliv']};
function listAllowedLabOrderPurposes(j){const pr=(j&&j.pros)||{};if(!pr.stage)return ['tryin','rabt','deliv','abut'];const t=getProsthesisWorkType(pr),a=(LAB_PURPOSES_BY_PATH[t]||LAB_PURPOSES_BY_PATH.fix).slice();return pr.stage==='tmpx'?['tmp']:pr.stage==='tmpd'?['tmp'].concat(a):a}
/* key → label of the purposes a lab order of this patient may have, in the order of the path */
function labOrderPurposes(j){const P={};listAllowedLabOrderPurposes(j).forEach(k=>{P[k]=LAB_ORDER_PURPOSES[k]||LAB_PURPOSE_FALLBACK_LABELS[k]||k});return P}
/* the purpose a new order starts with: the only possible one, or the piece the lab stage waits for; else the doctor picks it */
function startingLabOrderPurpose(j){const pr=(j&&j.pros)||{},allowed=listAllowedLabOrderPurposes(j);if(allowed.length===1)return allowed[0];return pr.stage==='lab'&&pr.after&&LAB_ORDER_PURPOSES[pr.after]&&allowed.includes(pr.after)?pr.after:''}

function listDecisionDoctors(){const n=v=>String(v||'').replace('سید مجتبی ','').trim();return clinicalNames([getDefaultProsthesisDoctor(),getDefaultSurgeon(),...listAssistantDoctors(),...listClinicDoctors()].filter((v,i,a)=>v&&a.findIndex(x=>n(x)===n(v))===i))}
function askDecisionDoctor(note){return new Promise(res=>{const docs=listDecisionDoctors();let pick='';
  const s=openHtmlSheet('f7cDocSheet',`<h3>کدام پزشک این تصمیم را گرفت؟</h3><p class="note">${note||'«تأیید»، «اصلاح»، «شکست ایمپلنت» و تصمیم بعد از آن با ورود منشی یا مشاور فقط با نام پزشک ثبت می‌شود.'}</p><div class="chips">${docs.map(d=>`<button type="button" class="chip" data-f7cd="${esc(d)}" aria-pressed="false">${esc(d)}</button>`).join('')}</div><label class="f">پزشک دیگر<input id="f7cDocOther" placeholder="نام پزشک" autocomplete="off"></label><div class="msg" id="f7cDocMsg"></div><div class="btns"><button class="btn" type="button" id="f7cDocGo" style="flex:1">ثبت</button><button class="btn ghost" type="button" id="f7cDocNo">انصراف</button></div>`);
  let over=false;const done=v=>{if(over)return;over=true;s.hidden=true;res(v)};
  s.querySelectorAll('[data-f7cd]').forEach(b=>b.onclick=()=>{pick=b.dataset.f7cd;s.querySelectorAll('[data-f7cd]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('f7cDocOther').value=''});
  $('f7cDocGo').onclick=()=>{const v=($('f7cDocOther').value||'').trim()||pick;if(v.length<2){const m=$('f7cDocMsg');m.className='msg err';m.textContent='نام پزشک را انتخاب کنید.';return}done(v)};
  $('f7cDocNo').onclick=()=>done('');s.addEventListener('click',e=>{if(e.target===s)done('')});
  new MutationObserver((ms,ob)=>{if(s.hidden){ob.disconnect();done('')}}).observe(s,{attributes:true,attributeFilter:['hidden']})})}
function confirmDeliveryWithoutLabOrder(msg){return new Promise(res=>{const s=openHtmlSheet('f7cNoLabSheet',`<h3>⚠ سفارش لابراتوار ثبت نشده</h3><p>${esc(msg)}</p><div class="btns"><button class="btn" type="button" id="f7cNlGo" style="flex:1">بله، تحویل شد</button><button class="btn ghost" type="button" id="f7cNlNo">انصراف</button></div>`);
  let over=false;const done=v=>{if(over)return;over=true;s.hidden=true;res(v)};$('f7cNlGo').onclick=()=>done(true);$('f7cNlNo').onclick=()=>done(false);
  new MutationObserver((ms,ob)=>{if(s.hidden){ob.disconnect();done(false)}}).observe(s,{attributes:true,attributeFilter:['hidden']})})}
async function confirmProsthesisStepResult(action,payload,opt,next){
  if(action==='prosAct'&&['staff','consultant'].includes(currentRole)&&payload&&['ok','redo','fail','fdec'].includes(payload.op)&&!payload.doc){let d=listDecisionDoctors().includes(payload.by)?payload.by:'';if(!d)d=await askDecisionDoctor();if(!d)throw new Error('ثبت نشد؛ نام پزشک انتخاب نشد.');payload=Object.assign({},payload,{doc:d})}
  /* the decision after a failure carries a name: with the shared password of the doctors it is asked (owner, 2026-12-24) */
  else if(action==='prosAct'&&payload&&payload.op==='fdec'){let d=getCurrentUserLabel();if(!d||d===ROLE_LBL[currentRole])d=await askDecisionDoctor('تصمیم با نام پزشک در سابقه می‌ماند.');if(!d)throw new Error('ثبت نشد؛ نام پزشک انتخاب نشد.');payload=Object.assign({},payload,{by:d})}
  try{return await next(action,payload,opt)}catch(e){const m=/^F7NOLAB\|([\s\S]*)$/.exec((e&&e.message)||'');if(!m)throw e;
    if(!(await confirmDeliveryWithoutLabOrder(m[1])))throw new Error('تحویل ثبت نشد.');return await next(action,Object.assign({},payload||{},{noLabAck:1}),opt)}}
