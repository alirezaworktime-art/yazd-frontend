/* ---------- tariff settings ---------- */
const unitLbl=x=>x.ul?' · '+x.ul:(x.price==='unit'||x.price==='brandUnit'?' · هر واحد':'');
/* the tariffs of the settings page (each added part has its own try) */
function renderPriceSettings(){const P=settings.prices||{};const inp=(k,v,b)=>`<input class="price" inputmode="numeric" data-tp="${k}" ${b?`data-tb="${b}"`:''} value="${esc(fmtInput(v))}">`;
  $('set_prices').innerHTML=PLAN_SECTIONS.filter(x=>x.price&&(x.price!=='implantBrand'||x.prosJaw)).map(x=>{const t=P[x.pk||x.id]||{},bp=t.bp||{};
    if(x.price==='aox'){const ib=((P.imp||{}).bp||{}).it;return `<div class="grp"><span>All on X کلاسیک · پروتز هر پایه (خودکار: قیمت روکش × ۱٫۷)</span><input class="price" id="set_aox_pros" readonly value="${esc(fmtInput(getAllOnXProsthesisTariff(P)))}"></div>`+x.xp.map(it=>`<div class="grp"><span>${it.l}</span>${inp(it.pk,(P[it.pk]||{}).price||it.def||ib)}</div>`).join('')}
    if(x.prosJaw)return `<div class="grp"><span>${x.t} · پروتز هر فک</span>${inp(x.id,t.price||x.def)}</div>`;
    if(x.price==='items')return (x.base?`<div class="grp"><span>${x.t} · قیمت جراحی هر واحد</span>${inp(x.id,t.price||x.def)}</div>`:'')+x.items.map(it=>`<div class="grp"><span>${x.t===it.l?'':x.t+' · '}${it.l} · ${it.ul||(it.type==='chips'?'هر طرف':'هر واحد')}</span>${inp(it.pk,(P[it.pk]||{}).price||it.def)}</div>`).join('');
    const extra=(x.items||[]).map(it=>`<div class="grp"><span>${it.l}</span>${inp(it.pk,(P[it.pk]||{}).price)}</div>`).join('');
    if(x.items)return `<div class="grp"><span>${x.t}${unitLbl(x)}</span>${inp(x.id,t.price)}</div>`+extra;
    const inner=x.price==='brandUnit'?`<div class="brands">${x.id==='imp'?listSettingsImplantGroups().map(g=>buildGroupTariffFieldHtml(g,bp[g.k])).join(''):BRANDS.map(b=>`<label class="f">${esc(b.n)}${inp(x.id,bp[b.k]||'',b.k)}</label>`).join('')}</div>`:inp(x.pk||x.id,t.price||(x.pk&&x.def));
    return `<div class="grp"><span>${x.t}${unitLbl(x)}${x.pros?' (پروتز)':''}</span>${inner}</div>`}).join('')+'<p class="note">اوردنچر از تعرفه‌ی «پایه ایمپلنت» هر برند حساب می‌شود.</p>';
  /* no anaesthesia tariff box here */
  try { const i = document.querySelector('#set_prices [data-tp="anes"]'); const g = i && i.closest('.grp'); if (g) g.remove() } catch (e) { }
  /* tariffs of the paper-file form (PAPER_FILE_TARIFFS) */
  try { const w = $('set_prices'), P = settings.prices || {}; if (w && !w.querySelector('[data-tp="arc_unc"]')) w.insertAdjacentHTML('beforeend', `<h4 class="a10ph">پرونده‌ی جا مانده</h4>` + PAPER_FILE_TARIFFS.map(([k, l, d]) => `<div class="grp"><span>${l}</span><input class="price" inputmode="numeric" data-tp="${k}" value="${esc(fmtInput((P[k] || {}).price || (d ? String(d) : '')))}"></div>`).join('')) } catch (e) { }
  /* CT scan and anaesthesia (paper file) tariffs */
  try { const w = $('set_prices'), P = settings.prices || {}; if (w) {
  [['cbct', 'CT scan / CBCT · هر مورد'], ['anes', 'زمان بیهوشی · پرونده‌ی کاغذی']].forEach(([k, l]) => { if (w.querySelector(`[data-tp="${k}"]`)) return; w.insertAdjacentHTML('beforeend', `<div class="grp"><span>${l}</span><input class="price" inputmode="numeric" data-tp="${k}" value="${esc(fmtInput((P[k] || {}).price || ''))}"></div>`) }) } } catch (e) { }
  /* a separate tariff for each level of a paper-file treatment (PAPER_FILE_LEVEL_TARIFFS) */
  try { const w = $('set_prices'), P = settings.prices || {}; if (w && !w.querySelector('[data-tp^="lv_"]'))
  w.insertAdjacentHTML('beforeend', `<h4 class="a10ph">پرونده‌ی جا مانده — تعرفه‌ی جدای هر سطح (خالی = همان تعرفه‌ی پایه)</h4>` + PAPER_FILE_LEVEL_TARIFFS.map(([k, l]) => `<div class="grp"><span>${l}</span><input class="price" inputmode="numeric" data-tp="${getLevelTariffKey(k)}" value="${esc(fmtInput((P[getLevelTariffKey(k)] || {}).price || ''))}" placeholder="همان پایه"></div>`).join('')) } catch (e) {}
  /* temporary prosthesis PMMA / Essix / denture and the default amounts of the prosthesis steps */
  try{const stepU=k=>PAPER_STEPS_WITH_TEETH[k]?'هر دندان':k==='essix'?'هر فک':'هر جلسه';const w=$('set_prices'),P=settings.prices||{};if(w&&!w.querySelector('[data-tp="tmp_es"]')){
  const inp=(k,l)=>`<div class="grp"><span>${l}</span><input class="price" inputmode="numeric" data-tp="${k}" value="${esc(fmtInput((P[k]||{}).price||''))}"></div>`;
  const t=w.querySelector('[data-tp="tmp"]'),g=t&&t.closest('.grp');
  if(g){const sp=g.querySelector('span');if(sp)sp.textContent='روکش موقت PMMA · هر واحد (پروتز)';g.insertAdjacentHTML('afterend',inp('tmp_es','روکش موقت Essix · هر فک (پروتز)')+inp('tmp_dn','روکش موقت دنچر · هر فک (پروتز)'))}
  w.insertAdjacentHTML('beforeend','<h4 class="a10ph">مراحل پروتز در پرونده‌ی جا مانده — پیش‌فرض مبلغ</h4>'+PAPER_PROSTHESIS_STEP_TYPES.map(([k,n])=>inp('pr_'+k,esc(n)+' · '+stepU(k))).join(''))}}catch(e){console.error('m43d set',e)}
  /* healing per implant for «فقط پایه ایمپلنت» patients */
  try { const el = $('set_prices'), P = settings.prices || {}; if (el && !el.querySelector('[data-tp="io_heal"]')) { const h = `<div class="grp"><span>هیلینگ · هر واحد</span><input class="price" inputmode="numeric" data-tp="io_heal" value="${esc(fmtInput((P.io_heal || {}).price || ''))}"></div>`;
    const n = el.querySelector('.note'); if (n) n.insertAdjacentHTML('beforebegin', h); else el.insertAdjacentHTML('beforeend', h) } } catch (e) { console.error('cl15 set', e) }
  /* the three «موارد خاص» implant tariffs */
  try { const el = $('set_prices'), P = settings.prices || {}; if (el && !el.querySelector('[data-tp="sp_z"]')) {
  const h = ['z', 'n', 't'].map(k => `<div class="grp"><span>پایه ایمپلنت · ${SPECIAL_IMPLANT_TYPE_NAMES[k]} (موارد خاص) · هر واحد</span><input class="price" inputmode="numeric" data-tp="sp_${k}" value="${esc(fmtInput((P['sp_' + k] || {}).price || ''))}" placeholder="خالی = تعرفه‌ی All on X ${SPECIAL_IMPLANT_TYPE_NAMES[k]}"></div>`).join('');
  const n = el.querySelector('.note'); if (n) n.insertAdjacentHTML('beforebegin', h); else el.insertAdjacentHTML('beforeend', h) } } catch (e) { console.error('m55a set', e) }}
/* a group tariff nobody touched here is not sent: it may have been changed or emptied meanwhile in the form of groups. Only the starting tariff of Root, shown but not stored yet, is sent */
const getStoredGroupTariff=i=>(((settings.prices||{})[i.dataset.tp]||{}).bp||{})[i.dataset.tb]||'';
const isRootTariffBox=i=>i.dataset.tp==='imp'&&i.dataset.tb==='rt';
const isGroupTariffChanged=i=>i.value!==i.defaultValue||(isRootTariffBox(i)&&!!i.value&&!getStoredGroupTariff(i));
/* the boxes nobody touched show the stored tariff, an emptied one too; a typed text stays */
const refreshGroupTariffBoxes=boxes=>boxes.forEach(i=>{const v=fmtInput(getStoredGroupTariff(i)||(isRootTariffBox(i)?'21000000':''));if(i.value===i.defaultValue)i.value=v;i.defaultValue=v});
const markGroupTariffsSaved=()=>{const L=[...document.querySelectorAll('#set_prices [data-tb]')];L.forEach(i=>{i.defaultValue=i.value});refreshGroupTariffBoxes(L)};
/* an added group is left without a tariff only in its own window: a box emptied here gets its tariff back and the user is told. '' = none was emptied */
function restoreEmptiedGroupTariffs(){const L=[...document.querySelectorAll('#set_prices [data-tb]')].filter(i=>/^g\d/.test(i.dataset.tb)&&i.value!==i.defaultValue&&!parseNumber(i.value)&&getStoredGroupTariff(i));L.forEach(i=>{i.value=i.defaultValue=fmtInput(getStoredGroupTariff(i))});
  return L.length?`تعرفه‌ی ${L.map(i=>'«'+getSettingsGroupName(i.dataset.tb)+'»').join(' و ')} این‌جا خالی نمی‌شود و برگشت. برای خالی کردن، در «گروه و برند ایمپلنت» دکمه‌ی «نام و تعرفه» همان گروه را بزنید. هنوز چیزی ذخیره نشده است.`:''}
function readPriceSettings(){const P={};document.querySelectorAll('#set_prices [data-tp]').forEach(i=>{const id=i.dataset.tp;P[id]=P[id]||{price:'',bp:{}};
  if(i.dataset.tb&&!isGroupTariffChanged(i))return;if(i.dataset.tb)P[id].bp[i.dataset.tb]=String(parseNumber(i.value)||'');else P[id].price=String(parseNumber(i.value)||'')});return P}

const getDefaultProsthesisDoctor=()=>(settings.prosDoc||'د. مرتضی پور');

/* ---- tariffs: each level of a paper-file treatment has its own tariff (empty = the base tariff of that treatment) ---- */
const PAPER_FILE_LEVEL_TARIFFS = [['ext2', 'کشیدن دندان ۲', 'ext'], ['ext3', 'کشیدن دندان ۳', 'ext'], ['gbr2', 'جراحی GBR ۲', 'gbr'], ['gbr3', 'جراحی GBR ۳', 'gbr'], ['sino2', 'سینوس لیفت باز ۲', 'sin_o'], ['sinc2', 'سینوس لیفت بسته ۲', 'sin_c'], ['alv2', 'آلوئولوپلاستی ۲', 'alv'], ['alv3', 'آلوئولوپلاستی ۳', 'alv'], ['hard2', 'جراحی نسج سخت ۲', 'hard'], ['hard3', 'جراحی نسج سخت ۳', 'hard'], ['tn2', 'جراحی دندان نهفته ۲', ''], ['tn3', 'جراحی دندان نهفته ۳', '']];
const getLevelTariffKey = k => 'lv_' + k.replace(/[23]$/, d => d === '2' ? 'b' : 'c'); /* the server keeps price keys of letters only */
