/* ===== work-order sheet: only one «ایمپلنت» option ===== */

window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-h9o]');if(!t||!labOrderDraft||!labOrderDraft.h9)return;if(t.dataset.h9o==='imp'&&!(labOrderDraft.h9.imp||[]).includes(t.dataset.v))labOrderDraft.h9.imp=[];const g=t.closest('[data-l8g]');if(g)g.classList.remove('l8miss')},true);
/* owner, 2026-12-27: the lab's own new work for a patient with a file: one option of «روکش دندانی / ایمپلنت», and for an implant work the material of
   «روکش ایمپلنت». Another clinic's patient and the doctors' order forms: nothing is required */
const REQUIRED_STAR='<b class="l8req" title="الزامی">*</b>';
function isStarredWorkOrder(){return currentRole==='lab'&&!!newLabOrder&&newLabOrder.mode==='site'}
function missingLabWorkOrderFields(H){if(!isStarredWorkOrder())return [];const m=[],imp=(H.imp||[]).length;if(!imp&&!(H.crown||[]).length)m.push({g:'work',l:'یکی از گزینه‌های «روکش دندانی» یا «ایمپلنت»'});if(imp&&!(H.imat||[]).length)m.push({g:'ic',l:'«مونولیتیک» یا «پرسلن»'});return m}
function buildMissingWorkOrderMessage(m){return 'در برگه‌ی دستور کار '+m.map(x=>x.l).join('، و ')+' را انتخاب کنید (الزامی است).'}
function markMissingLabWorkOrderFields(m){document.querySelectorAll('[data-l8g]').forEach(g=>g.classList.toggle('l8miss',m.some(x=>x.g===g.dataset.l8g)));const f=document.querySelector('.l8miss');if(f)f.scrollIntoView({block:'center',behavior:'smooth'})}
function checkLabWorkOrderComplete(msgId){try{if(typeof readWorkOrderFields==='function')readWorkOrderFields()}catch(e){}const H=labOrderDraft&&labOrderDraft.h9;if(!H)return true;const m=missingLabWorkOrderFields(H);if(!m.length)return true;markMissingLabWorkOrderFields(m);const el=$(msgId);if(el){el.className='msg err';el.textContent=buildMissingWorkOrderMessage(m)}else alertMsg(buildMissingWorkOrderMessage(m));return false}

function addLabOrderImplantChoices(action,body){try{if(body&&body.order&&typeof body.order==='object'&&(action==='labNew'||action==='lab4New'||action==='prosSess')&&labOrderDraft&&labOrderDraft.h9){const H=labOrderDraft.h9;Object.assign(body.order,{crown:(H.crown||[]).slice(0,1),implant:(H.imp||[]).slice(0,1),ctype:(H.itype||[]).slice(),cmat:(H.imat||[]).slice()})}
  if(action==='lab4New'&&body&&typeof newLabOrder!=='undefined'&&newLabOrder&&newLabOrder.box&&body.box===undefined)body.box=newLabOrder.box}catch(e){}}

/* 4: a second open lab order for the same step asks first */
async function confirmSecondOpenLabOrder(action, payload, opt, next) { try { return await next(action, payload, opt) } catch (e) { const m = action === 'labNew' ? /^DUP2\|([^|]*)\|([\s\S]*)$/.exec((e && e.message) || '') : null; if (!m) throw e;
  const ok = await askDialog({ title: 'سفارش باز در لابراتوار', msg: m[2], ok: 'بله، سفارش دیگری ثبت شود', cancel: 'نه، ثبت نشود' }); if (!ok) throw new Error('سفارش تازه ثبت نشد؛ سفارش شماره‌ی ' + m[1] + ' هنوز باز است.');
  return await next(action, Object.assign({}, payload || {}, { dup2: 1 }), opt) } }

let orderEditedBeforeLabStartAt=0;
async function confirmLabOrderDates(action,payload,opt,next){
  if(action!=='labNew'&&action!=='prosSess'&&action!=='labSet')return next(action,payload,opt);
  let p=payload;
  for(let i=0;i<4;i++){
    try{const r=await next(action,p,opt);if(action==='labSet'&&r&&r.edit0)orderEditedBeforeLabStartAt=Date.now();return r}
    catch(e){const m=/^(DUEPAST|SAMEDAY)\|([^|]*)\|([\s\S]*)$/.exec((e&&e.message)||'');if(!m)throw e;
      const due=m[1]==='DUEPAST';
      const ok=await askDialog({title:due?'تاریخ تحویل گذشته است':'قالب‌گیری در روز جراحی',msg:m[3],ok:due?'بله، همین تاریخ ثبت شود':'بله، امروز قالب گرفته شد',cancel:'نه، برمی‌گردم'});
      if(!ok)throw new Error(due?'ثبت نشد؛ تاریخ تحویل را اصلاح کنید.':'ثبت نشد.');
      p=Object.assign({},p||{},due?{duePast:1}:{sameDay:1})}}
  throw new Error('ثبت نشد؛ دوباره تلاش کنید.')}
