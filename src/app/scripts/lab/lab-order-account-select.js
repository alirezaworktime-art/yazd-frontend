/* new order: account + colour rule */
function addLabAccountToOrder(action,body){if(action==='lab4New'&&L4N&&L4N.acct&&body&&!body.acct)body.acct=L4N.acct}
function requireLabBoxNumber(action,body){if(action==='labStart'&&body&&Number(((L5.boot||{}).set||{}).box_required)&&!body.from&&!String(body.box||'').trim())throw new Error('شماره جعبه را بنویسید (در تنظیمات الزامی است).')}

/* ===== new order (lab): center → its doctors, requester auto-filled, box ===== */
function labBoxOptionsHtml(sel){const B=((L5.boot||{}).boxes||[]).filter(b=>b.active||String(b.no)===String(sel));
  return '<option value="">— بدون جعبه —</option>'+B.map(b=>{const w=b.works||[];return `<option value="${esc(b.no)}"${String(b.no)===String(sel)?' selected':''}>${fa(b.no)} — ${w.length?'پر ('+fa(w.length)+'): '+esc(w.map(x=>'#'+l2No(x.no)+' '+x.name).join('، ')):'خالی'}${b.note?' · '+esc(b.note):''}</option>`}).join('')}
function labOrderDoctorInput(){return document.querySelector('#l4nSheet [data-h9f="doc"]')}
function autoFillLabOrderDoctor(){const N=L4N;if(!N||!LO||!LO.h9)return;const i=labOrderDoctorInput(),a=l5Acct(N.acct),K=a?l8KidsOf(a.id):[],v=(i?i.value:LO.h9.doc||'').trim();
  if(a&&!K.length){if(!v||v===N.autoDoc){LO.h9.doc=a.name;N.autoDoc=a.name;if(i)i.value=a.name}}else if(N.autoDoc&&v===N.autoDoc){LO.h9.doc='';N.autoDoc='';if(i)i.value=''}
  updateLabOrderDoctorList()}
function updateLabOrderDoctorList(){const N=L4N;if(!N)return;const a=l5Acct(N.acct),K=a?l8KidsOf(a.id):[],dl=$('h9Docs');
  if(dl)dl.innerHTML=(K.length?K.map(k=>k.name):clinicalNames(docList().concat([SURGEON()]))).map(x=>`<option value="${esc(x)}">`).join('');
  const h=$('l8acH');if(h)h.innerHTML=!a?(N.mode==='site'?'سفارش کلینیک خودمان؛ پزشک در «نام پزشک» برگه.':'مرکز / طرف حساب را انتخاب کنید.'):K.length?`پزشک‌های «${esc(a.name)}» (برای «نام پزشک»):<span class="l8docs">${K.map(k=>`<button type="button" class="chip" data-l8doc="${esc(k.name)}">${esc(k.name)}</button>`).join('')}</span>`:`«${esc(a.name)}» پزشک تعریف‌شده ندارد؛ نام مرکز «درخواست کننده» است.`;
  try{renderLabClinicDoctorSelect()}catch(e){}}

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
