const M50_RT = 'ارجاع به پزشک دیگر';
/* leaveForm: removing the bar button is now part of the single definition in pdf/background-send-queue-doctor-never.js */
/* (2) */
const M48_GT='بیمار نیاز به مشاوره‌ی دندانپزشک عمومی دارد';
function canEditGeneralAnesthesia(){return ROLE==='doctor'||ROLE==='consultant'}
/* mountGeneralAnesthesiaCard = base + the m50b (3) layer (finance/m50b.js: «ارجاع به پزشک دیگر» in the same card); the m50b part runs after the base part,
   also when the base part removed the card */
function mountGeneralAnesthesiaCard(){try{const old=$('m48Gen'),ob=$('m48GenB');if(!F||!F.h||(typeof SURG!=='undefined'&&SURG)){if(old)old.remove();if(ob)ob.remove()}else{
  const on=!!F.h.gen,ro=!canEditGeneralAnesthesia(),h=`<section class="card" id="m48Gen"><h2>مشاوره‌ی عمومی <span class="tag">دندانپزشک عمومی</span></h2><label class="chk full"><input type="checkbox" id="m48GenC"${on?' checked':''}${ro?' disabled':''}> ${M48_GT}</label><p class="note">با زدن این گزینه، مشاور و پذیرش می‌بینند که باید برای بیمار وقت ویزیت با دندانپزشک عمومی گذاشته شود.</p><label class="f"${on?'':' hidden'}>برای چه کاری؟ (اختیاری)<input id="m48GenN" maxlength="200" value="${esc(F.h.genN||'')}" placeholder="مثلاً ترمیم، عصب‌کشی، جرم‌گیری"${ro?' disabled':''}></label></section>`;
  const tc=$('q5Card')||$('totalsCard');if(old)old.outerHTML=h;else if(tc)tc.insertAdjacentHTML('beforebegin',h);
  const sn=$('staffNote');if(on){const t=`<div class="m48genb" id="m48GenB">⚠ ${M48_GT}${ROLE==='consultant'?'<small>به پذیرش بگویید وقت ویزیت با دندانپزشک عمومی بدهد.</small>':''}<small class="m48gn">${esc(F.h.genN||'')}</small></div>`;if(ob)ob.outerHTML=t;else if(sn)sn.insertAdjacentHTML('afterend',t)}else if(ob)ob.remove()}}catch(e){console.error('m48a gen',e)}
  try { const card = $('m48Gen'), ob = $('m50RdB'); if (!card || !F || !F.h) { if (ob) ob.remove(); return }
  const on = !!F.h.rdoc, ro = !canEditGeneralAnesthesia(); const h2 = card.querySelector('h2'); if (h2 && h2.firstChild && h2.firstChild.nodeType === 3) h2.firstChild.textContent = 'مشاوره‌ی عمومی و ارجاع ';
  if (!card.querySelector('#m50RdC')) card.insertAdjacentHTML('beforeend', `<label class="chk full" style="margin-top:10px"><input type="checkbox" id="m50RdC"${on ? ' checked' : ''}${ro ? ' disabled' : ''}> ${M50_RT}</label><label class="f"${on ? '' : ' hidden'}>به کدام پزشک؟<input id="m50RdN" maxlength="80" value="${esc(F.h.rdocN || '')}" placeholder="نام پزشک را بنویسید"${ro ? ' disabled' : ''}></label>`);
  const sn = $('m48GenB') || $('staffNote'); if (on) { const t = `<div class="m48genb" id="m50RdB">↪ ${M50_RT}<small class="m50rn">${esc(F.h.rdocN || '')}</small></div>`; if (ob) ob.outerHTML = t; else if (sn) sn.insertAdjacentHTML('afterend', t) } else if (ob) ob.remove() } catch (e) { console.error('m50b rdoc', e) } }
__onReady(()=>{document.addEventListener('change',e=>{const t=e.target;if(!t||t.id!=='m48GenC'||!F||!F.h||!canEditGeneralAnesthesia())return;if(t.checked)F.h.gen=1;else{delete F.h.gen;delete F.h.genN}touch();mountGeneralAnesthesiaCard()});
document.addEventListener('input',e=>{const t=e.target;if(!t||t.id!=='m48GenN'||!F||!F.h||!canEditGeneralAnesthesia())return;F.h.genN=t.value.slice(0,200);touch();const s=document.querySelector('#m48GenB .m48gn');if(s)s.textContent=F.h.genN});});
/* patient file: the «general dentist» banner, «ارجاع به پزشک دیگر» above it, and in the comments tab the handwritten notes and the print button */
function renderFileGeneralAnesthesiaBadge(){if(!PF||!PF.j||PF.sess)return;const B=$('pfBody');if(!B)return;const j=PF.j,h=(j.data||{}).h||{};
  if(h.gen&&!B.querySelector('.m48genb')){B.insertAdjacentHTML('afterbegin',`<div class="m48genb">⚠ ${M48_GT}${ROLE==='staff'?'<small>یک نوبت «ویزیت» با دندانپزشک عمومی برای بیمار بگذارید.</small>':''}${h.genN?'<small>'+esc(h.genN)+'</small>':''}</div>`)}
  const L=B.querySelector('.m42bl');if(L){
  const pens=(j.notes||[]).filter(n=>n.kind==='pen'&&n.img),used=new Set();
  L.querySelectorAll('.m42bc').forEach(c=>{const p=c.querySelector('p'),sm=c.querySelector('small');if(!p||!/^\(نوشته‌ی دستی\)/.test(p.textContent||'')||c.querySelector('img'))return;const n=pens.find(n=>!used.has(n.id)&&sm&&(sm.textContent||'').indexOf(jt(n.at))===0);if(!n)return;used.add(n.id);const im=document.createElement('img');im.className='fxn-img';im.alt='نوشته‌ی دستی';im.src=n.img;c.appendChild(im)});
  if(!B.querySelector('#m48CmPrint'))L.insertAdjacentHTML('beforebegin','<div class="btns m48cmp"><button class="btn sm" type="button" id="m48CmPrint">🖨 چاپ همه‌ی توضیح‌ها</button></div>')}

  try { if (B && h.rdoc && !B.querySelector('.m50rdb')) B.insertAdjacentHTML('afterbegin', `<div class="m48genb m50rdb">↪ ${M50_RT}${h.rdocN ? '<small>' + esc(h.rdocN) + '</small>' : ''}</div>`) } catch (e) { } }
