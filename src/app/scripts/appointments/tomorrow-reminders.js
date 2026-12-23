/* 5. tomorrow's reminders on one sheet */
function remSheet(){const td=tDay(),tm=QAPPT.filter(a=>a.day===dAdd(td,1)&&a.st==='set'&&a.time).sort((a,b)=>a.time<b.time?-1:1);
  const nums=tm.filter(a=>a.phone).map(a=>toEn(a.phone));
  const s=mkSheet('remSheet',`<h3>یادآوری نوبت‌های فردا <small class="muted">(${fa(tm.length)} نوبت)</small></h3><p class="note">روی هر ردیف بزنید تا پیامک همان بیمار با متن آماده باز شود؛ بعد از برگشتن، ردیف سبز می‌شود.</p>
    <div class="list" id="remL">${tm.map(a=>{const sms=a.phone?smsLink(a.phone,apptMsg(a)):'';return `<div class="rmrow${a.sms?' ok':''}"><span class="tm">${faD(a.time)}</span><span class="nm">${esc(a.name)}<small>${esc(AKL[a.kind]||'')}</small></span>${sms?`<a class="btn sm${a.sms?' ghost':''}" href="${sms}" data-asms="${esc(a.id)}">${a.sms?'دوباره':'پیامک'}</a>`:'<span class="pill settle">بدون شماره</span>'}</div>`}).join('')||'<div class="empty">برای فردا نوبتی نیست.</div>'}</div>
    <div class="btns" style="flex-wrap:wrap">${nums.length?`<button class="btn ghost" type="button" id="remCopy">کپی همه‌ی شماره‌ها</button><button class="btn ghost" type="button" id="remAll">علامت «فرستاده شد» برای همه</button>`:''}<button class="btn ghost" type="button" id="remClose">بستن</button></div>`);
  s.hidden=false;s.dataset.nums=nums.join(',')}
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.hasAttribute('data-remgo')){e.preventDefault();e.stopImmediatePropagation();remSheet();return}
  if(t.id==='remClose'){$('remSheet').hidden=true;return}
  if(t.id==='remCopy'){try{await navigator.clipboard.writeText($('remSheet').dataset.nums.split(',').join('\n'));toast('شماره‌ها کپی شد.')}catch(x){toast('کپی ممکن نشد.',1)}return}
  if(t.id==='remAll'){t.disabled=true;const td=tDay(),tm=QAPPT.filter(a=>a.day===dAdd(td,1)&&a.st==='set'&&a.time&&!a.sms&&a.phone);let bad=0,er='';for(const a of tm){try{await api('apptSet',{aid:a.id,sms:1})}catch(x){bad++;er=x.message}}pollQ(true);if(bad){t.disabled=false;toast('علامت '+fa(bad)+' نوبت ثبت نشد: '+er,1);return}toast('همه علامت خوردند.');rcpDone('remSheet')}},true);
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#remL a[data-asms]');if(a){const r=a.closest('.rmrow');if(r)r.classList.add('ok')}});
