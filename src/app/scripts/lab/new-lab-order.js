/* ===== new order (lab): center → its doctors, requester auto-filled, box ===== */
function labBoxOptionsHtml(sel){const B=((L5.boot||{}).boxes||[]).filter(b=>b.active||String(b.no)===String(sel));
  return '<option value="">— بدون جعبه —</option>'+B.map(b=>{const w=b.works||[];return `<option value="${esc(b.no)}"${String(b.no)===String(sel)?' selected':''}>${fa(b.no)} — ${w.length?'پر ('+fa(w.length)+'): '+esc(w.map(x=>'#'+l2No(x.no)+' '+x.name).join('، ')):'خالی'}${b.note?' · '+esc(b.note):''}</option>`}).join('')}
function labOrderDoctorInput(){return document.querySelector('#l4nSheet [data-h9f="doc"]')}
function autoFillLabOrderDoctor(){const N=L4N;if(!N||!LO||!LO.h9)return;const i=labOrderDoctorInput(),a=l5Acct(N.acct),K=a?l8KidsOf(a.id):[],v=(i?i.value:LO.h9.doc||'').trim();
  if(a&&!K.length){if(!v||v===N.autoDoc){LO.h9.doc=a.name;N.autoDoc=a.name;if(i)i.value=a.name}}else if(N.autoDoc&&v===N.autoDoc){LO.h9.doc='';N.autoDoc='';if(i)i.value=''}
  updateLabOrderDoctorList()}
function updateLabOrderDoctorList(){const N=L4N;if(!N)return;const a=l5Acct(N.acct),K=a?l8KidsOf(a.id):[],dl=$('h9Docs');
  if(dl)dl.innerHTML=(K.length?K.map(k=>k.name):clinicalNames(docList().concat([SURGEON()]))).map(x=>`<option value="${esc(x)}">`).join('');
  const h=$('l8acH');if(h)h.innerHTML=!a?(N.mode==='site'?'سفارش کلینیک خودمان؛ پزشک در «نام پزشک» برگه.':'مرکز / طرف حساب را انتخاب کنید.'):K.length?`پزشک‌های «${esc(a.name)}» (برای «نام پزشک»):<span class="l8docs">${K.map(k=>`<button type="button" class="chip" data-l8doc="${esc(k.name)}">${esc(k.name)}</button>`).join('')}</span>`:`«${esc(a.name)}» پزشک تعریف‌شده ندارد؛ نام مرکز «درخواست کننده» است.`}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-l8doc]');if(!t||!LO||!LO.h9)return;const i=labOrderDoctorInput();LO.h9.doc=t.dataset.l8doc;if(i)i.value=t.dataset.l8doc;if(L4N)L4N.autoDoc=''});
function fillLabOrderAccountSelectBase(){const N=L4N,s=$('l5nac');if(!N||!s)return;const cur=N.acct||'';
  s.innerHTML=`<option value="">${N.mode==='site'?'— طرف حساب کلینیک خودمان —':'— انتخاب مرکز / طرف حساب —'}</option>`+l8Centers(cur).map(a=>{const k=l8KidsOf(a.id).length;return `<option value="${esc(a.id)}"${a.id===cur?' selected':''}>${esc(a.name)}${a.kind==='clinic'?'':' (پزشک)'}${k?' · '+fa(k)+' پزشک':''}</option>`}).join('');s.value=cur;
  const g=s.closest('.grp');if(g){const sp=g.querySelector(':scope>span');if(sp)sp.textContent='مرکز / طرف حساب';if(!$('l8acH'))g.insertAdjacentHTML('beforeend','<small class="note l8hint" id="l8acH"></small>');
    if(!$('l8box'))g.insertAdjacentHTML('afterend',`<div class="grp l8boxg"><span>شماره جعبه <small class="meta">(چند کار می‌توانند در یک جعبه باشند)</small></span><select id="l8box" aria-label="شماره جعبه">${labBoxOptionsHtml(N.box||'')}</select></div>`)}
  const b=$('l8box');if(b)b.onchange=()=>{N.box=b.value};
  s.onchange=()=>{N.acct=s.value;const a=l5Acct(s.value),c=$('l4cl');if(a&&c&&!c.value)c.value=a.kind==='clinic'?a.name:(a.clinic||a.name);autoFillLabOrderDoctor()};
  const i=labOrderDoctorInput();if(i&&!i.dataset.l8)i.dataset.l8='1',i.addEventListener('input',()=>{if(L4N)L4N.autoDoc=''});
  updateLabOrderDoctorList();if(!(LO.h9.doc||'').trim())autoFillLabOrderDoctor()}
/* fillLabOrderAccountSelect layer 1 (was app/scripts/lab/lab-new-order-clinic-doctor.js) */
function fillLabOrderAccountSelect() { const r = fillLabOrderAccountSelectBase.apply(this, arguments); try { const s = $('l5nac'), N = L4N; if (s && N) {
    const sp = s.closest('.grp') && s.closest('.grp').querySelector(':scope>span'); if (sp) sp.textContent = '۱. کلینیک';
    const cur = N.acct || '', C = l8Centers(cur), cl = C.filter(a => a.kind === 'clinic'), dr = C.filter(a => a.kind !== 'clinic');
    s.innerHTML = `<option value="">${N.mode === 'site' ? '— کلینیک خودمان —' : '— انتخاب کلینیک —'}</option>` + cl.map(a => `<option value="${esc(a.id)}"${a.id === cur ? ' selected' : ''}>${esc(a.name)}</option>`).join('') + (dr.length ? `<optgroup label="پزشک بدون کلینیک">${dr.map(a => `<option value="${esc(a.id)}"${a.id === cur ? ' selected' : ''}>${esc(a.name)}</option>`).join('')}</optgroup>` : ''); s.value = cur;
    const old = s.onchange; s.onchange = function () { const x = old ? old.apply(this, arguments) : undefined; renderLabClinicDoctorSelect(); return x };
    const h = $('l8acH'); if (h) h.hidden = true; renderLabClinicDoctorSelect() } } catch (e) { console.error('lab15 new order', e) } return r }

/* ===== work-order sheet: «ایمپلنت» (one) and «روکش ایمپلنت» Type + material are required ===== */
(function(){const _h=workOrderSheetHtml;workOrderSheetHtml=function(){let h=_h.apply(this,arguments);const st='';/* lab15 #6: no required marks */
  h=h.replace('<div class="h9box"><span class="h9bl">ایمپلنت :</span>',`<div class="h9box" data-l8g="imp"><span class="h9bl">ایمپلنت : ${st}<small class="l8rq">یک گزینه</small></span>`)
    .replace('<div class="h9box h9ic"><span class="h9bl">روکش ایمپلنت :</span>',`<div class="h9box h9ic" data-l8g="ic"><span class="h9bl">روکش ایمپلنت : ${st}</span>`)
    .replace('<b dir="ltr">Type</b>',`<b dir="ltr">Type</b>${st}`).replace('<b dir="ltr">material</b>',`<b dir="ltr">material</b>${st}`);return h}})();
window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-h9o]');if(!t||!LO||!LO.h9)return;if(t.dataset.h9o==='imp'&&!(LO.h9.imp||[]).includes(t.dataset.v))LO.h9.imp=[];const g=t.closest('[data-l8g]');if(g)g.classList.remove('l8miss')},true);
function missingLabWorkOrderFields(H){return [];/* lab15 #6: nothing is required */const m=[];if(!(H.imp||[]).length)m.push({g:'imp',l:'«ایمپلنت»'});if(!(H.itype||[]).length)m.push({g:'ic',l:'«روکش ایمپلنت — Type»'});if(!(H.imat||[]).length)m.push({g:'ic',l:'«روکش ایمپلنت — material»'});return m}
function labWorkOrderMissingMessage(m){return 'در برگه‌ی دستور کار '+m.map(x=>x.l).join('، ')+' را انتخاب کنید (الزامی است).'}
function markMissingLabWorkOrderFields(m){document.querySelectorAll('[data-l8g]').forEach(g=>g.classList.toggle('l8miss',m.some(x=>x.g===g.dataset.l8g)));const f=document.querySelector('.l8miss');if(f)f.scrollIntoView({block:'center',behavior:'smooth'})}
function checkLabWorkOrderComplete(msgId){try{if(typeof readWorkOrderFields==='function')readWorkOrderFields()}catch(e){}const H=LO&&LO.h9;if(!H)return true;const m=missingLabWorkOrderFields(H);if(!m.length)return true;markMissingLabWorkOrderFields(m);const el=$(msgId);if(el){el.className='msg err';el.textContent=labWorkOrderMissingMessage(m)}else alertMsg(labWorkOrderMissingMessage(m));return false}
(function(){const _s=loSend;loSend=async function(t){if(LO&&LO.h9&&!checkLabWorkOrderComplete('loMsg'))return;return _s.apply(this,arguments)}})();
(function(){const _s=submitProsthesisSession;submitProsthesisSession=async function(withLab,b){if(withLab&&LO&&LO.h9&&!checkLabWorkOrderComplete('l5Msg'))return;return _s.apply(this,arguments)}})();
(function(){const _a=api;api=function(action,body){try{if(body&&body.order&&typeof body.order==='object'&&(action==='labNew'||action==='lab4New'||action==='prosSess')&&LO&&LO.h9){const H=LO.h9;Object.assign(body.order,{implant:(H.imp||[]).slice(0,1),ctype:(H.itype||[]).slice(),cmat:(H.imat||[]).slice()})}
  if(action==='lab4New'&&body&&typeof L4N!=='undefined'&&L4N&&L4N.box&&body.box===undefined)body.box=L4N.box}catch(e){}return _a.apply(this,arguments)}})();

