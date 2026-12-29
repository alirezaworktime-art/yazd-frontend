/* ---------- settings: implant groups, brands and sizes (owner, 2026-12-29). Each group has one tariff (prices.imp.bp, the same value as in the tariffs above); a brand belongs to a
   group and takes its tariff. The consultant and the manager change one thing at a time (server action implantBrands), apart from «ذخیره تنظیمات». ver: the list on the screen; a save
   on an older one is refused and the fresh list is drawn, with what was typed kept in the window ---------- */
const implantBrandsForm={ver:'',edit:null,busy:false,error:''};
/* the five groups and the ones added in the settings, for the settings pages */
const listSettingsImplantGroups=()=>BRANDS.filter(b=>!/^g\d/.test(b.k)).map(b=>({k:b.k,n:b.n})).concat((settings.groups||[]).map(g=>({k:g.k,n:g.n,off:g.off?1:0,own:1})));
const getSettingsGroupName=k=>(listSettingsImplantGroups().find(g=>g.k===k)||{}).n||'';
const getSettingsGroupTariff=k=>parseNumber((((settings.prices||{}).imp||{}).bp||{})[k]||'')||(k==='rt'?21000000:0);
const formatSizeList=L=>(L||[]).map(x=>`<bdi dir="ltr">${esc(toPersianDigits(x))}</bdi>`).join('، ');
const parseSizeList=v=>[...new Set(String(v||'').split(/[,،\s]+/).map(x=>toEnglishDigits(x).replace('٫','.').trim()).filter(Boolean))];
function buildImplantBrandRowHtml(c,i){const ro=currentRole==='doctor';return `<li${c.off?' class="off"':''}><div><b><bdi dir="ltr">${esc([c.b,c.sys].filter(Boolean).join(' '))}</bdi></b>${c.off?'<span class="ibOff">پیشنهاد نمی‌شود</span>':''}<small>قطر ${formatSizeList(c.d)||'—'} · طول ${formatSizeList(c.l)||'—'}${(c.h||[]).length?' · کاور و هیلینگ '+formatSizeList(c.h):''}</small></div>
  ${ro?'':`<div class="ibActs"><button type="button" class="btn sm ghost" data-ibedit="${i}">ویرایش</button><button type="button" class="btn sm ghost" data-iboff="${i}">${c.off?'دوباره پیشنهاد شود':'پیشنهاد نشود'}</button></div>`}</li>`}
function buildImplantGroupHtml(g){const L=(settings.catalog||[]).map((c,i)=>[c,i]).filter(([c])=>(c.g||'')===g.k),v=g.k?getSettingsGroupTariff(g.k):0,ro=currentRole==='doctor';
  return `<section class="ibG${g.off?' off':''}"><header><div><b>${esc(g.n)}</b>${g.off?'<span class="ibOff">پیشنهاد نمی‌شود</span>':''}${!g.k?'<span class="ibNo">گروه این برندها را تعیین کنید.</span>':v?`<span>${formatNumber(v)} تومان</span>`:'<span class="ibNo">تعرفه ندارد؛ در طرح درمان نمی‌آید</span>'}</div>
    ${ro||!g.k?'':`<div class="ibActs"><button type="button" class="btn sm ghost" data-ibgroup="${esc(g.k)}">${g.own?'نام و تعرفه':'تعرفه'}</button>${g.own?`<button type="button" class="btn sm ghost" data-ibgoff="${esc(g.k)}">${g.off?'دوباره پیشنهاد شود':'پیشنهاد نشود'}</button>`:''}<button type="button" class="btn sm" data-ibnew="${esc(g.k)}">+ برند</button></div>`}</header>
    ${L.length?`<ul>${L.map(([c,i])=>buildImplantBrandRowHtml(c,i)).join('')}</ul>`:'<p class="note">هنوز برندی ندارد.</p>'}</section>`}
function renderImplantBrands(){const w=$('set_brands');if(!w)return;const G=listSettingsImplantGroups(),none=(settings.catalog||[]).some(c=>!G.some(g=>g.k===c.g));
  w.innerHTML=(none?buildImplantGroupHtml({k:'',n:'بدون گروه'}):'')+G.map(buildImplantGroupHtml).join('')+(currentRole==='doctor'?'':'<div class="btns"><button type="button" class="btn ghost" data-ibgroup="">+ گروه تازه</button></div>')+`<div class="msg${implantBrandsForm.error?' err':''}" id="ibListMsg" role="alert">${esc(implantBrandsForm.error)}</div>`}
/* the settings the server answered with: the list, the tariff boxes above and the mark of the list */
function takeImplantBrandsAnswer(j){if(!j||!j.settings)return;implantBrandsForm.ver=j.ver||'';applySettings(j.settings);renderImplantBrands();
  const bp=((settings.prices||{}).imp||{}).bp||{},boxes=[...document.querySelectorAll('#set_prices [data-tp="imp"][data-tb]')];
  if(listSettingsImplantGroups().some(g=>!boxes.some(i=>i.dataset.tb===g.k))){const w=boxes[0]&&boxes[0].closest('.brands');if(w)w.insertAdjacentHTML('beforeend',listSettingsImplantGroups().filter(g=>!boxes.some(i=>i.dataset.tb===g.k)).map(g=>buildGroupTariffFieldHtml(g,bp[g.k])).join(''))}
  boxes.forEach(i=>{const v=fmtInput(bp[i.dataset.tb]||'');if(v!==i.defaultValue&&i.value===i.defaultValue)i.value=v;if(v)i.defaultValue=v;const own=/^g\d/.test(i.dataset.tb)&&i.closest('label');if(own&&own.firstChild.nodeType===3)own.firstChild.nodeValue=getSettingsGroupName(i.dataset.tb)})}
const buildGroupTariffFieldHtml=(g,v)=>`<label class="f">${esc(g.n)}<input class="price" inputmode="numeric" data-tp="imp" data-tb="${esc(g.k)}" value="${esc(fmtInput(v||(g.k==='rt'?'21000000':'')))}"></label>`;
async function loadImplantBrands(){implantBrandsForm.error='';renderImplantBrands();if(currentRole!=='consultant'&&currentRole!=='manager')return;try{takeImplantBrandsAnswer(await api('implantBrands',{op:'list'}))}catch(e){implantBrandsForm.error=e.message;renderImplantBrands()}}
/* one change. true = saved. A change made meanwhile by someone else: the fresh list is taken, the text stays */
async function sendImplantBrandsChange(x){try{takeImplantBrandsAnswer(await api('implantBrands',Object.assign({ver:implantBrandsForm.ver},x)));return ''}catch(e){if(e.fresh)takeImplantBrandsAnswer(e.fresh);return e.message}}
/* the window of one group or one brand */
function openImplantBrandsWindow(edit){implantBrandsForm.edit=edit;const g=edit.k?listSettingsImplantGroups().find(x=>x.k===edit.k):null,c=edit.was||{g:edit.g||'',d:[],l:[],h:[]};
  const s=createSheet('ibSheet',edit.t==='group'?`<h3>${g?'گروه «'+esc(g.n)+'»':'گروه تازه'}</h3>
    ${g&&!g.own?'':`<label class="f">نام گروه<input id="ib_n" maxlength="30" value="${esc(g?g.n:'')}" placeholder="مثلاً ژاپنی"></label>`}
    <label class="f">تعرفه‌ی هر ایمپلنت (تومان)<input id="ib_p" class="price" inputmode="numeric" value="${g&&getSettingsGroupTariff(g.k)?esc(fmtInput(getSettingsGroupTariff(g.k))):''}"></label>
    <p class="note">همه‌ی برندهای این گروه با همین تعرفه حساب می‌شوند. طرح‌ها و جراحی‌های ثبت‌شده عوض نمی‌شوند.${g&&!g.own?'':' گروه بدون تعرفه در طرح درمان نمی‌آید.'}</p>`
   :`<h3>${edit.was?'ویرایش برند':'برند تازه'}</h3>
    <label class="f">گروه<select id="ib_g"><option value="">— انتخاب کنید —</option>${listSettingsImplantGroups().filter(x=>!x.off||x.k===c.g).map(x=>`<option value="${esc(x.k)}"${x.k===c.g?' selected':''}>${esc(x.n)}</option>`).join('')}</select></label><p class="note" id="ib_gp"></p>
    <label class="f">برند<input id="ib_b" dir="ltr" maxlength="60" value="${esc(c.b||'')}" placeholder="Dentium"></label>
    <label class="f">سیستم (اختیاری)<input id="ib_s" dir="ltr" maxlength="60" value="${esc(c.sys||'')}" placeholder="SuperLine"></label>
    <label class="f">قطرها<input id="ib_d" dir="ltr" value="${esc((c.d||[]).join('، '))}" placeholder="3.6، 4.0، 4.5"></label>
    <label class="f">طول‌ها<input id="ib_l" dir="ltr" value="${esc((c.l||[]).join('، '))}" placeholder="8، 10، 12"></label>
    <label class="f">سایزهای کاور و هیلینگ (اختیاری)<input id="ib_h" dir="ltr" value="${esc((c.h||[]).join('، '))}" placeholder="4.5×3، 4.5×4"></label>
    <p class="note">بین سایزها فاصله یا ویرگول بگذارید.</p>`);
  s.querySelector('.in').insertAdjacentHTML('beforeend','<div class="msg" id="ibMsg" role="alert"></div><div class="btns"><button type="button" class="btn" id="ibSave">ذخیره</button><button type="button" class="btn ghost" id="ibClose">بستن</button></div>');
  s.dataset.asks='1';s.hidden=false;showBrandGroupTariff();const f=s.querySelector('input:not([type=hidden])');if(f&&edit.t==='brand'&&!edit.was)f.focus()}
/* under the group of a brand: the tariff it takes */
function showBrandGroupTariff(){const s=$('ib_g'),n=$('ib_gp');if(!s||!n)return;const v=s.value?getSettingsGroupTariff(s.value):0;n.className=s.value&&!v?'note ibNo':'note';n.textContent=!s.value?'تعرفه‌ی برند از گروهش می‌آید.':v?`تعرفه: ${formatNumber(v)} تومان`:'این گروه تعرفه ندارد؛ تا تعرفه‌اش را ننویسید در طرح درمان نمی‌آید.'}
function hasUnsavedImplantBrandText(){const s=$('ibSheet');return !!s&&!s.hidden&&([...s.querySelectorAll('input')].some(i=>i.value!==i.defaultValue)||[...s.querySelectorAll('select')].some(x=>x.selectedIndex!==Math.max(0,[...x.options].findIndex(o=>o.defaultSelected))))}
async function saveImplantBrandsWindow(){const E=implantBrandsForm.edit,b=$('ibSave'),m=$('ibMsg');if(!E||implantBrandsForm.busy)return false;const v=id=>($(id)||{value:''}).value.trim();
  const x=E.t==='group'?{op:'saveGroup',k:E.k||'',n:v('ib_n'),price:String(parseNumber(v('ib_p'))||'')}:{op:'saveBrand',...(E.was?{was:{b:E.was.b,sys:E.was.sys||''}}:{}),x:{g:v('ib_g'),b:v('ib_b'),sys:v('ib_s'),d:parseSizeList(v('ib_d')),l:parseSizeList(v('ib_l')),h:parseSizeList(v('ib_h'))}};
  implantBrandsForm.busy=true;b.disabled=true;m.className='msg';m.textContent='در حال ذخیره…';const err=await sendImplantBrandsChange(x);implantBrandsForm.busy=false;b.disabled=false;
  if(err){m.className='msg err';m.textContent=err;return false}$('ibSheet').hidden=true;toast('ذخیره شد.');return true}
async function closeImplantBrandsWindow(){if(implantBrandsForm.busy)return;if(hasUnsavedImplantBrandText()&&await askUnsavedDataAction({what:implantBrandsForm.edit.t==='group'?'گروه ایمپلنت':'برند ایمپلنت',who:'',save:saveImplantBrandsWindow})==='back')return;$('ibSheet').hidden=true}
async function switchImplantOffer(x,btn){if(implantBrandsForm.busy)return;implantBrandsForm.busy=true;btn.disabled=true;const err=await sendImplantBrandsChange(Object.assign({op:'off'},x));implantBrandsForm.busy=false;implantBrandsForm.error=err;renderImplantBrands();if(!err)toast('ذخیره شد.')}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;const d=t.dataset,C=settings.catalog||[];
  if(t.id==='tabSet'){loadImplantBrands();return}
  if(t.id==='ibSave'){saveImplantBrandsWindow();return}
  if(t.id==='ibClose'){closeImplantBrandsWindow();return}
  if(d.ibgroup!==undefined)openImplantBrandsWindow({t:'group',k:d.ibgroup});
  else if(d.ibnew!==undefined)openImplantBrandsWindow({t:'brand',g:d.ibnew});
  else if(d.ibedit!==undefined&&C[d.ibedit])openImplantBrandsWindow({t:'brand',was:C[d.ibedit]});
  else if(d.iboff!==undefined&&C[d.iboff])switchImplantOffer({b:C[d.iboff].b,sys:C[d.iboff].sys||'',off:C[d.iboff].off?0:1},t);
  else if(d.ibgoff!==undefined){const g=(settings.groups||[]).find(x=>x.k===d.ibgoff);if(g)switchImplantOffer({k:g.k,off:g.off?0:1},t)}});
 document.addEventListener('input',e=>{const t=e.target;if(t.id==='ib_p')t.value=fmtInput(t.value);if(t.closest&&t.closest('#ibSheet')&&$('ibMsg'))$('ibMsg').textContent=''}); /* a corrected field takes its message away */
 document.addEventListener('change',e=>{if(e.target.id==='ib_g')showBrandGroupTariff()})});
