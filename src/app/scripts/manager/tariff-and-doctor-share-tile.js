/* ---------- owner, 2026-11-17: manager cartable — tile «تعرفه و سهم پزشکان»: (1) patient tariff of every accounting service, (2) doctor share of
   every service for all doctors as «مبلغ» or «درصد», (3) exceptions for one doctor; implant surgery has a row per brand. First week: a change is also
   applied to today's automatic invoices; recorded amounts of earlier days stay fixed (owner). ---------- */
const doctorShareTariff={d:null,tab:'exc',who:'',busy:false};/* per-doctor tab first */
(function(){
const CAT={s:'جراحی',p:'پروتز',o:'سایر'};
__onReady(()=>{(function(){const b=document.createElement('button');b.type='button';b.id='m43Open';b.hidden=true;document.body.appendChild(b)})();});
const fromSet=n=>{try{return typeof isPlanTariffService==='function'&&isPlanTariffService(n)}catch(e){return false}};
const rule=(svc,payee)=>(doctorShareTariff.d.shares||[]).find(r=>r.svc===svc&&r.payee===payee)||null;
const feeOf=(svc,payee)=>{const f=(doctorShareTariff.d.fees||[]).find(x=>x.svc===svc&&x.payee===payee);return f?Number(f.amount)||0:0};
const amtOf=(r,price)=>r?(r.mode==='p'?Math.round((Number(price)||0)*(Number(r.val)||0)/100):Math.round(Number(r.val)||0)):0;
const docs=()=>(doctorShareTariff.d.payees||[]).filter(p=>p.active!==0&&p.kind==='doctor');
const svcs=()=>(doctorShareTariff.d.svc||[]).filter(s=>s.active!==0);
const grp=()=>{const B=doctorShareTariff.d.brandSvc||[],S=svcs(),isB=s=>B.some(n=>normalizePersonName(n)===normalizePersonName(s.name));return [['جراحی ایمپلنت به تفکیک برند',S.filter(isB).sort((a,b)=>B.findIndex(n=>normalizePersonName(n)===normalizePersonName(a.name))-B.findIndex(n=>normalizePersonName(n)===normalizePersonName(b.name)))]].concat(['s','p','o'].map(c=>[CAT[c],S.filter(s=>!isB(s)&&(s.cat||'o')===c)])).filter(g=>g[1].length)};
function sheet(){const s=createSheet('m43Sh','<div id="m43Body"></div>');s.dataset.asks='1';return s}
const valText=(m,v)=>m==='p'?percentText(v):toEnglishDigits(v).replace(/[^\d.]/g,'');
/* typed and not saved: a field differs from how draw() wrote it */
const unsaved=()=>{const b=$('m43Body');return !!b&&!!doctorShareTariff.d&&([...b.querySelectorAll('[data-m43v],[data-m43p]')].some(i=>i.value!==i.defaultValue)||[...b.querySelectorAll('[data-m43m]')].some(s=>s.selectedIndex!==Math.max(0,[...s.options].findIndex(o=>o.defaultSelected))))};
/* before the fields are drawn again or the window closes */
async function leave(go){if(unsaved()){if(doctorShareTariff.busy)return;const p=doctorShareTariff.tab==='exc'?docs().find(x=>x.id===doctorShareTariff.who):null;if(await askUnsavedDataAction({what:'تعرفه و سهم پزشکان',who:p?p.name:'',save})==='back')return}go()}
function tabs(){return `<div class="seg" role="group" aria-label="بخش" style="margin:10px 0"><button type="button" data-m43t="exc" aria-pressed="${doctorShareTariff.tab==='exc'}">سهم هر پزشک</button><button type="button" data-m43t="price" aria-pressed="${doctorShareTariff.tab==='price'}">تعرفه‌ی بیمار</button><button type="button" data-m43t="share" aria-pressed="${doctorShareTariff.tab==='share'}">سهم مشترک (اختیاری)</button></div>`}
function rowShare(s,payee){const r=rule(s.id,payee),def=payee==='*'?null:rule(s.id,'*'),clinic=s.rule==='clinic'&&normalizePersonName(s.name)!==normalizePersonName('پوینتیک');/* the pontic is clinic income with a share the manager sets */
  if(clinic)return `<tr><td>${esc(shownServiceName(s.name))}</td><td class="num">${Number(s.price)?formatNumber(Number(s.price)):'—'}</td><td colspan="3"><small class="note">خدمت کلینیک؛ سهم پزشک ندارد</small></td></tr>`;
  const hint=payee==='*'?(r?'':'<small class="note">بدون قاعده؛ مبلغ قبلی هر پزشک می‌ماند</small>'):(r?'':def?`<small class="note">طبق همه: ${def.mode==='p'?toPersianDigits(def.val)+'٪':formatNumber(def.val)} = ${formatNumber(amtOf(def,s.price))}</small>`:`<small class="note">الان: ${formatNumber(feeOf(s.id,payee))}</small>`);
  const out=r?formatNumber(amtOf(r,s.price)):(payee==='*'?'—':formatNumber(feeOf(s.id,payee)));
  return `<tr data-m43row="${esc(s.id)}"><td>${esc(shownServiceName(s.name))}</td><td class="num">${Number(s.price)?formatNumber(Number(s.price)):'<b class="late">تعرفه ندارد</b>'}</td>
    <td><select data-m43m aria-label="نوع سهم ${esc(shownServiceName(s.name))}"><option value="">${payee==='*'?'—':'بدون تغییر'}</option><option value="a"${r&&r.mode==='a'?' selected':''}>مبلغ (تومان)</option><option value="p"${r&&r.mode==='p'?' selected':''}>درصد</option></select></td>
    <td><input data-m43v inputmode="decimal" class="ltr" value="${r?(r.mode==='p'?String(r.val):formatNumber(r.val)):''}" aria-label="مقدار سهم ${esc(shownServiceName(s.name))}"></td><td class="num"><b data-m43o>${out}</b>${hint?'<span data-m43h><br>'+hint+'</span>':''}</td></tr>`}
/* the share of the uncovery day (each healing closed, server UNCOVERY_DAY_SHARE_SERVICE) is paid by its row here: a doctor without one gets nothing for that day */
function noUncoveryShareWarning(){const s=svcs().find(x=>x.name===doctorShareTariff.d.uncSvc),L=s?docs().filter(p=>!rule(s.id,p.id)&&!rule(s.id,'*')&&!feeOf(s.id,p.id)):[];return L.length?`<div class="banner" id="m43Unc"><b>سهم «${esc(shownServiceName(s.name))}» تعیین نشده:</b> ${esc(L.map(p=>p.name).join('، '))}. تا سهم این ردیف را ننویسید، برای هیلینگ‌هایی که روز آنکاوری می‌بندند سهمی حساب نمی‌شود.</div>`:''}
/* the surgery of a group added in the settings has no share until the manager writes it: its invoices are made with a share of 0 */
function noGroupShareWarning(){const L=(doctorShareTariff.d.newGroupSvc||[]).map(n=>svcs().find(s=>s.name===n)).filter(Boolean).map(s=>[s,docs().filter(p=>!rule(s.id,p.id)&&!rule(s.id,'*')&&!feeOf(s.id,p.id))]).filter(x=>x[1].length);return L.length?`<div class="banner" id="m43NewG"><b>سهم پزشک تعیین نشده:</b> ${L.map(([s,P])=>esc(shownServiceName(s.name))+(P.length===docs().length?'':' ('+esc(P.map(p=>p.name).join('، '))+')')).join('، ')}. تا سهم را ننویسید، سهم پزشک این جراحی‌ها صفر حساب می‌شود.</div>`:''}
function draw(){const b=$('m43Body');if(!b)return;if(!doctorShareTariff.d){b.innerHTML='<h3>تعرفه و سهم پزشکان</h3><p class="note">در حال خواندن…</p>';return}
  const D=docs();if(doctorShareTariff.who&&!D.some(p=>p.id===doctorShareTariff.who))doctorShareTariff.who='';if(!doctorShareTariff.who&&D.length)doctorShareTariff.who=D[0].id;const G=grp();let body='';
  if(doctorShareTariff.tab==='price')body=`<p class="note">تعرفه‌ای که از بیمار گرفته می‌شود. ردیف‌هایی که «از تنظیمات» دارند از تعرفه‌های فرم طرح درمان (کاشی «تنظیمات») می‌آیند و همان‌جا عوض می‌شوند؛ جراحی ایمپلنت برای هر برند ردیف خودش را دارد.</p>
    <div class="m43tw"><table><thead><tr><th>خدمت</th><th>تعرفه‌ی بیمار (تومان)</th></tr></thead><tbody>${G.map(([t,L])=>`<tr class="m43cat"><td colspan="2">${esc(t)}</td></tr>`+L.map(s=>`<tr><td>${esc(shownServiceName(s.name))}</td><td>${fromSet(s.name)?`<input class="price" disabled value="${Number(s.price)?formatNumber(Number(s.price)):''}"><small class="note">از تنظیمات</small>`:`<input class="price ltr" inputmode="numeric" data-m43p="${esc(s.id)}" value="${Number(s.price)?formatNumber(Number(s.price)):''}" aria-label="تعرفه‌ی ${esc(shownServiceName(s.name))}">`}</td></tr>`).join('')).join('')}</tbody></table></div>`;
  else{const payee=doctorShareTariff.tab==='exc'?doctorShareTariff.who:'*';
    body=(doctorShareTariff.tab==='exc'?`<p class="note">پزشک را انتخاب کنید و سهم او را برای هر خدمت بنویسید (مبلغ یا درصد). هر پزشک عدد خودش را دارد. ردیفی که دست نزنید همان مبلغ فعلی آن پزشک می‌ماند.</p><div class="chips" style="margin:6px 0">${D.map(p=>`<button type="button" class="chip" data-m43who="${esc(p.id)}" aria-pressed="${p.id===doctorShareTariff.who}">${esc(p.name)}${(doctorShareTariff.d.shares||[]).some(r=>r.payee===p.id)?' •':''}</button>`).join('')}</div>`
        :`<p class="note">اختیاری: اگر سهم یک خدمت برای همه‌ی پزشکان یکی است، اینجا یک بار بنویسید؛ عدد خودِ هر پزشک (بخش «سهم هر پزشک») بر این مقدم است. «مبلغ» = تومان برای هر واحد؛ «درصد» = درصدی از تعرفه‌ی بیمارِ همان خدمت (با عوض شدن تعرفه، سهم هم عوض می‌شود). ردیف بدون قاعده، مبلغ قبلی هر پزشک را نگه می‌دارد.</p>`)+
      (payee?`<div class="m43tw"><table><thead><tr><th>خدمت</th><th>تعرفه‌ی بیمار</th><th>نوع سهم</th><th>مقدار</th><th>سهم هر واحد (تومان)</th></tr></thead><tbody>${G.map(([t,L])=>`<tr class="m43cat"><td colspan="5">${esc(t)}</td></tr>`+L.map(s=>rowShare(s,payee)).join('')).join('')}</tbody></table></div>`:'<div class="empty">یک پزشک را انتخاب کنید.</div>')}
  const wk=Number(doctorShareTariff.d.weekLeft)||0;
  b.innerHTML=`<h3>تعرفه و سهم پزشکان</h3>${tabs()}${noUncoveryShareWarning()}${noGroupShareWarning()}${doctorShareTariff.tab==='price'?'':'<p class="note">پوینتیک، هیلینگ و آنکاوری روز جراحی درآمد کلینیک است و سهم پزشک ندارد.</p>'}${body}<div class="msg" id="m43Msg" role="alert"></div>
    <p class="note" id="m43Wk">${wk?`هفته‌ی اول راه‌اندازی (${formatNumber(wk)} روز مانده): هر تغییر روی صورتحساب‌های خودکار امروز هم اعمال می‌شود (${formatNumber(doctorShareTariff.d.autoInv||0)} صورتحساب).`:'تغییرها فقط روی کارهای تازه اثر می‌کند؛ مبلغ‌های ثبت‌شده‌ی روزهای قبل ثابت می‌ماند. برای اعمال روی صورتحساب‌های خودکار امروز دکمه‌ی زیر را بزنید.'}</p>
    <div class="btns"><button type="button" class="btn" id="m43Save">ذخیره</button>${wk?'':'<button type="button" class="btn ghost" id="m43Apply">اعمال روی صورتحساب‌های خودکار امروز</button>'}<button type="button" class="btn ghost" id="m43Close">بستن</button></div>`}
const msg=(t,k)=>{const m=$('m43Msg');if(m){m.className='msg '+(k||'');m.textContent=t}};
async function load(){const s=sheet();s.hidden=false;doctorShareTariff.d=null;draw();try{doctorShareTariff.d=await api('m43Get',{});draw()}catch(e){const b=$('m43Body');if(b)b.innerHTML=`<h3>تعرفه و سهم پزشکان</h3><p class="msg err">${esc(e.message)}</p><div class="btns"><button type="button" class="btn ghost" id="m43Close">بستن</button></div>`}}
function live(tr){try{const s=svcs().find(x=>x.id===tr.dataset.m43row),m=tr.querySelector('[data-m43m]').value,v=Number(valText(m,tr.querySelector('[data-m43v]').value))||0,o=tr.querySelector('[data-m43o]');const hn=tr.querySelector('[data-m43h]');if(hn)hn.hidden=!!m;if(s&&o&&m)o.textContent=formatNumber(amtOf({mode:m,val:v},s.price))}catch(e){}}
async function apply(){let after='',done=0,skip=0;for(let i=0;i<400;i++){msg(`در حال اعمال روی صورتحساب‌های امروز… ${formatNumber(done)} انجام شد`,'');const r=await api('m43Apply',{after},{timeout:60000});done+=r.done||0;skip+=r.skip||0;if(!r.next)break;after=r.next}return {done,skip}}
/* true = saved or nothing to save; otherwise the reason is in the window */
async function save(){if(doctorShareTariff.busy)return false;doctorShareTariff.busy=true;const bt=$('m43Save');if(bt)bt.disabled=true;try{let n=0,ch=false;
  if(doctorShareTariff.tab==='price'){for(const i of document.querySelectorAll('#m43Body [data-m43p]')){const s=doctorShareTariff.d.svc.find(x=>x.id===i.dataset.m43p),v=parseNumber(i.value);if(s&&v!==(Number(s.price)||0)){await api('m14Save',{t:'svc',x:Object.assign({},s,{price:v,active:s.active!==0})});n++;ch=true}}if(n)doctorShareTariff.d=await api('m43Get',{})}
  else{const payee=doctorShareTariff.tab==='exc'?doctorShareTariff.who:'*',rows=[];if(!payee){msg('یک پزشک را انتخاب کنید.','err');return}
    for(const tr of document.querySelectorAll('#m43Body [data-m43row]')){const svc=tr.dataset.m43row,m=tr.querySelector('[data-m43m]').value,raw=valText(m,tr.querySelector('[data-m43v]').value),r=rule(svc,payee);
      if(!m||raw===''){if(m&&raw===''){msg('برای ردیفی که «مبلغ» یا «درصد» دارد مقدار را بنویسید.','err');tr.querySelector('[data-m43v]').focus();return}if(r)rows.push({svc,payee,mode:'',val:''});continue}
      const v=Number(raw);if(!Number.isFinite(v)){msg('مقدار را درست بنویسید؛ فقط یک ممیز.','err');tr.querySelector('[data-m43v]').focus();return}if(m==='p'&&v>100){msg('درصد نمی‌تواند بیشتر از ۱۰۰ باشد.','err');tr.querySelector('[data-m43v]').focus();return}
      if(!r||r.mode!==m||Number(r.val)!==v)rows.push({svc,payee,mode:m,val:v})}
    if(rows.length){doctorShareTariff.d=await api('m43Save',{rows});n=rows.length;ch=true}}
  draw();if(!ch){msg('تغییری نبود.','ok');return true}
  if(Number(doctorShareTariff.d.weekLeft)>0&&Number(doctorShareTariff.d.autoInv)>0){const r=await apply();doctorShareTariff.d=await api('m43Get',{});draw();msg(`${formatNumber(n)} مورد ذخیره شد و روی ${formatNumber(r.done)} صورتحساب خودکار امروز اعمال شد${r.skip?' ('+formatNumber(r.skip)+' مورد دست نخورد: روز بسته یا صورتحساب دستی)':''}.`,'ok')}
  else msg(`${formatNumber(n)} مورد ذخیره شد؛ حسابداری و گزارش سهم پزشکان از همین استفاده می‌کنند.`,'ok');
  return true}
  catch(e){msg(e.message,'err')}finally{doctorShareTariff.busy=false;const b2=$('m43Save');if(b2)b2.disabled=false}}
__onReady(()=>{document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.id==='m43Open'){if(currentRole==='manager')load();return}
  if(!t.closest('#m43Sh'))return;
  if(t.dataset.m43t){const k=t.dataset.m43t;leave(()=>{doctorShareTariff.tab=k;draw()});return}
  if(t.dataset.m43who!==undefined){const k=t.dataset.m43who;leave(()=>{doctorShareTariff.who=k;draw()});return}
  if(t.id==='m43Close'){leave(()=>{$('m43Sh').hidden=true});return}
  if(t.id==='m43Save'){save();return}
  if(t.id==='m43Apply'){if(doctorShareTariff.busy)return;if(unsaved()){msg('اول تغییرها را «ذخیره» کنید.','err');return}const y=await askDialog({title:'اعمال روی صورتحساب‌های امروز',msg:`${formatNumber(doctorShareTariff.d.autoInv||0)} صورتحساب خودکار امروز با سهم امروز (و تعرفه‌ی طرح هر بیمار) دوباره ساخته می‌شود. صورتحساب‌های دستی، روزهای بسته‌شده و روزهای قبل دست نمی‌خورند. ادامه بدهم؟`,ok:'اعمال کن'});if(!y)return;doctorShareTariff.busy=true;t.disabled=true;try{const r=await apply();doctorShareTariff.d=await api('m43Get',{});draw();msg(`روی ${formatNumber(r.done)} صورتحساب اعمال شد${r.skip?' ('+formatNumber(r.skip)+' مورد دست نخورد)':''}.`,'ok')}catch(er){msg(er.message,'err')}finally{doctorShareTariff.busy=false}return}});
document.addEventListener('input',e=>{const tr=e.target.closest&&e.target.closest('#m43Body [data-m43row]');if(tr)live(tr)});
document.addEventListener('change',e=>{const tr=e.target.closest&&e.target.closest('#m43Body [data-m43row]');if(tr)live(tr)});});
})();
