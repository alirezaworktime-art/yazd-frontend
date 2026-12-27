/* ---------- payment warning with a reason · collection tasks · consultant price quote · photos (camera / gallery / scanner, before–after) ---------- */
/* ---- payment warning: the server asks for a reason; the call is repeated with it ---- */
const INCOMPLETE_PAYMENT_STEP_LABELS={surg:'ارجاع به جراحی',dis:'ترخیص',deliv:'تحویل پروتز'};
function confirmIncompletePayment(short,step,msg){return new Promise(res=>{const s=openHtmlSheet('fx3AckSheet',`<h3>⚠ ${step==='surg'?'بیمار هنوز هیچ پولی نداده است':'پرداخت بیمار کامل نیست'}</h3>
  <p><b>${esc(INCOMPLETE_PAYMENT_STEP_LABELS[step]||'')}</b>: ${esc(msg)}${short?(step==='surg'?` طبق قرار پیش از جراحی <b>${formatNumber(short)} تومان</b> باید دریافت می‌شد.`:` <b>${formatNumber(short)} تومان</b> طبق قرار پرداخت هنوز دریافت یا با چک تعهد نشده.`):''}</p>
  <p class="note">اگر با وجود این ادامه می‌دهید، دلیل را بنویسید. دلیل و نام شما در تاریخچه‌ی پرونده ثبت می‌شود و برای پذیرش کار «وصول مانده» ساخته می‌شود.</p>
  <label class="f">دلیل ادامه (الزامی)<textarea id="fx3AckR" rows="3" maxlength="300" placeholder="مثلاً: بیمار فردا مانده را واریز می‌کند؛ هماهنگ با مدیر"></textarea></label><div class="msg" id="fx3AckM"></div>
  <div class="btns"><button class="btn" type="button" id="fx3AckGo" style="flex:1">ثبت دلیل و ادامه</button><button class="btn ghost" type="button" id="fx3AckNo">انصراف</button></div>`);
  const done=v=>{s.hidden=true;res(v)};$('fx3AckGo').onclick=()=>{const v=$('fx3AckR').value.trim();if(v.length<3){$('fx3AckM').className='msg err';$('fx3AckM').textContent='دلیل را بنویسید.';return}done(v)};$('fx3AckNo').onclick=()=>done('');setTimeout(()=>{try{$('fx3AckR').focus()}catch(e){}},60)})}
function addPaidPartsToConfirm(action,payload){
  if((action==='confirm'||action==='confirmForReferral')&&payload&&payload.record&&payload.record.data){try{const r=fromDoc(payload.record.id||'',payload.record.data),S0=getSurgeryPartTotal(r),P0=getProsthesisPartTotal(r),T=Number(payload.record.total)||planTotal(r)||0;payload.record.data.parts=splitSurgeryProsthesisPaid(r,S0,P0,T);try{const q=calcProposedPlanTotals(r);if(q)payload.record.data.q7t=q;else delete payload.record.data.q7t}catch(e){}}catch(e){}}}
async function askReasonForIncompletePayment(action,payload,opt,next){
  try{return await next(action,payload,opt)}catch(e){const m=/^ACK\|(\d+)\|(\w+)\|([\s\S]*)$/.exec((e&&e.message)||'');if(!m)throw e;
    const reason=await confirmIncompletePayment(Number(m[1]),m[2],m[3]);if(!reason)throw new Error(m[2]==='surg'?'ارجاع انجام نشد: بیمار هنوز هیچ پولی نداده است.':'انجام نشد: پرداخت بیمار کامل نیست.');
    return await next(action,Object.assign({},payload,{payAck:reason}),opt)}}

async function allowUnpaidStep(t){const id=t.dataset.fx4allow,step=t.dataset.fx4step;const reason=await confirmIncompletePayment(0,step,'پزشک می‌خواهد ادامه دهد.');if(!reason)return;t.disabled=true;
  try{const j=await api('fx4Allow',{id,step,reason});toast('ثبت شد؛ پزشک حالا می‌تواند ادامه دهد'+(j.short?' (برای مانده کار «وصول» ساخته شد).':'.'));pollQueue(true)}catch(err){alertMsg(err.message)}finally{t.disabled=false}}

/* reception sheet title; the consultant / manager can allow the referral of a patient who has paid nothing (with a reason) */
__onReady(()=>{document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('[data-pl10allow]'); if (!t) return; e.preventDefault(); e.stopImmediatePropagation();
  const v = await askDialog({ title: 'اجازه‌ی ارجاع بدون هیچ پرداخت', msg: 'این بیمار برای پارت جراحی هنوز هیچ پولی نداده است. با این اجازه منشی می‌تواند او را به جراح ارجاع دهد. دلیل در تاریخچه ثبت می‌شود.', fields: [{ k: 'reason', l: 'دلیل', req: 1, full: 1 }], ok: 'اجازه بده' }); if (!v || !v.reason) return;
  t.disabled = true; try { const r = await api('fx4Allow', { id: t.dataset.pl10allow, step: 'surg', reason: v.reason, sendId: uuid() }); toast('اجازه ثبت شد' + (r && r.short ? ' (' + formatNumber(r.short) + ' تومان مانده)' : '') + '.') } catch (err) { toast(err.message, 1) } finally { t.disabled = false } }, true);});
