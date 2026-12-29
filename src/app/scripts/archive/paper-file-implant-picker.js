/* owner, 2026-11-05: paper (archive) file — implant brand and size for each tooth: tapping a tooth opens a small
   window (brand → diameter → length; all three required); the tariff comes from each brand's group (Iranian / Korean /
   Italian / Swiss) and can be changed per group. On save, a mixed session is sent as one line per brand group (server
   unchanged: one tariff per line); on opening, those lines are joined again into one session. */
var implantPickerState={p:null,last:null};
const getCatalogSystemLabel=c=>c.sys?c.b+' '+c.sys:c.b;
const findCatalogSystem=b=>{b=normalizeBrandText(b);if(!b)return null;return (listCatalogSystems()||[]).find(c=>normalizeBrandText(getCatalogSystemLabel(c))===b)||(listCatalogSystems()||[]).find(c=>normalizeBrandText(c.b)===b)||null};
const getCatalogBrandGroup=b=>{const c=findCatalogSystem(b);return c&&isKnownBrandGroup(c.g)?c.g:guessBrandGroupFromName(b)};
const getDefaultImplantTariff=g=>{const P=((settings&&settings.prices)||{}).imp||{},bp=P.bp||{};return parseNumber(isOwnBrandGroup(g)?bp[g]:bp[g]||bp.ko)};/* an added group without a tariff has none, never the Korean one */
const getImplantLineTariff=(l,g)=>+l.ri>0?(l.gp&&l.gp[g]!=null&&l.gp[g]!==''?parseNumber(l.gp[g]):0):l.gp&&l.gp[g]!=null&&l.gp[g]!==''?parseNumber(l.gp[g]):getDefaultImplantTariff(g);
/* m.g: the group a tooth was picked or stored with; a brand moved to another group later does not take it along */
const groupTeethByBrandGroup=l=>{const o={};(l.teeth||[]).forEach(t=>{const m=(l.imp||{})[t]||{};const g=m.b?(isKnownBrandGroup(m.g)?m.g:getCatalogBrandGroup(m.b)):'';(o[g]=o[g]||[]).push(t)});return o};
const calcImplantLineAmount=l=>{if(typeof overdentureImplantsAmount==='function'){const v=overdentureImplantsAmount(l);if(v!=null)return v}if(!l||l.k!=='imp')return parseNumber(l&&l.n)*parseNumber(l&&l.price);let s=0;const G=groupTeethByBrandGroup(l),fp=l.fp!=null&&l.fp!==''?parseNumber(l.fp):null;for(const g in G)s+=G[g].reduce((a,t)=>a+(fp!==null&&((l.imp||{})[t]||{}).f?fp:(g?getImplantLineTariff(l,g):0)),0);return s};/* «فیل اولیه» tariff */
const listTeethMissingImplantDetails=l=>(l.teeth||[]).filter(t=>{const m=(l.imp||{})[t]||{};return !m.b||!m.d||!m.l});
/* a stored line has one tariff, so all its teeth stay in one group: the group of its id, else (the first line of a session has none) the group stored with a tooth or the one of its brand today,
   unless a sibling line of the session (S) has that group at another tariff: two stored tariffs are never made one */
const STORED_LINE_GROUP=/-(ir|ko|it|sw|rt|g\d+)$/;
function getStoredLineGroup(l,S){const own=(String(l.id).match(STORED_LINE_GROUP)||[])[1];if(own)return own;const M=(l.teeth||[]).map(t=>(l.imp||{})[t]).filter(m=>m&&m.b);if(!M.length)return '';
  const taken=S.filter(x=>x!==l&&parseNumber(x.price)!==parseNumber(l.price)).map(x=>(String(x.id).match(STORED_LINE_GROUP)||[])[1]),free=g=>g&&!taken.includes(g);
  return [(M.find(m=>isKnownBrandGroup(m.g))||{}).g,getCatalogBrandGroup(M[0].b),brandGroupByName(M[0].b)||'ko',...BRANDS.map(b=>b.k)].find(free)||getCatalogBrandGroup(M[0].b)}
/* opening a file: join the per-group lines of one session (same day, doctor, suture) back into one */
function joinImplantSessions(S){try{const out=[],by={};
  const baseId=l=>String(l.id).replace(STORED_LINE_GROUP,''),keyOf=l=>baseId(l)+'|'+[l.day,l.doc,l.sut||'',+l.ri||0].join('|');
  S.lines.forEach(l=>{if(l.k!=='imp'){out.push(l);return}l.imp=l.imp||{};(l.teeth||[]).forEach(t=>{const m=l.imp[t]=l.imp[t]||{};if(!m.b&&l.b)m.b=l.b});
    const key=keyOf(l),g=getStoredLineGroup(l,S.lines.filter(x=>x.k==='imp'&&keyOf(x)===key));if(g)l.teeth.forEach(t=>{if(l.imp[t].b)l.imp[t].g=g});
    let base=by[key];if(!base){base=Object.assign({},l,{id:baseId(l),teeth:[],imp:{},gp:{}});by[key]=base;out.push(base)}
    (l.teeth||[]).forEach(t=>{if(!base.teeth.includes(t)){base.teeth.push(t);base.imp[t]=l.imp[t]}});
    if(g){base.gp[g]=parseNumber(l.price);if(String(l.id)===base.id)base.idg=g}base.n=base.teeth.length});
  S.lines=out}catch(e){}}

/* the implant session: per-tooth brand/size chips and one tariff box per brand group */
function showImplantBrandsAndTariffs(h,l){if(l.k!=='imp')return h;try{
  h=h.replace(/<label class="f">برند<input data-a6f="b"[^>]*><\/label>/,'');
  h=h.replace(/<div class="a6dl">[\s\S]*?<\/span><\/div>/,'');
  const miss=listTeethMissingImplantDetails(l),G=groupTeethByBrandGroup(l),money=canSeePaperMoney();
  const chips=l.teeth.length?`<div class="arbl">${l.teeth.map(t=>{const m=(l.imp||{})[t]||{},ok=m.b&&m.d&&m.l;return `<button type="button" class="arbc${ok?'':' bad'}" data-arbt="${t}" data-l="${l.id}"><b>${esc(toothTxt([t]))}</b> ${ok?esc(m.b)+' · '+toPersianDigits(String(m.d))+'×'+toPersianDigits(String(m.l)):'برند و سایز را بزنید'}</button>`}).join('')}</div>`:'';
  const pr=money?`<div class="arbp">${Object.keys(G).filter(Boolean).sort(compareBrandGroups).map(g=>{const p=getImplantLineTariff(l,g),d=getDefaultImplantTariff(g);return `<label class="f">تعرفه‌ی ایمپلنت ${esc(getBrandGroupName(g))} (هر عدد، تومان)<input data-arbgp="${g}" data-l="${l.id}" inputmode="numeric" class="price" value="${esc(fmtInput(String(p)))}"><small class="a6def">${formatNumber(G[g].length)} عدد = <b data-arbga="${l.id}-${g}">${formatNumber(G[g].length*p)}</b>${p!==d?' · پیش‌فرض '+formatNumber(d)+' <button type="button" class="lnk" data-arbdef="'+g+'" data-l="'+l.id+'">برگرداندن</button>':''}</small></label>`}).join('')}<div class="a6amt"><span>مبلغ</span><b data-arbamt="${l.id}">${formatNumber(calcImplantLineAmount(l))}</b></div></div>`:'';
  h=h.replace(/<label class="f">تعرفه‌ی هر واحد \(تومان\)[\s\S]*?<\/b><\/div>/,'');
  h=h.replace('<div class="a6sut">',`${chips}${miss.length&&l.teeth.length?'<p class="note arbm">برای '+formatNumber(miss.length)+' دندان برند و سایز ثبت نشده؛ روی آن بزنید.</p>':''}${pr}<div class="a6sut">`);
  h=h.replace('دندان‌ها را بزنید','روی هر دندان بزنید و برند و سایزش را انتخاب کنید')}catch(e){}return h}

/* the group of the brand picked for a tooth; the brand it already had (orig) keeps its group */
const getPickedBrandGroup=(b,orig)=>orig&&isKnownBrandGroup(orig.g)&&normalizeBrandText(orig.b)===normalizeBrandText(b)?orig.g:getCatalogBrandGroup(b);
/* the line under the chosen brand: its group and today's tariff */
function pickedBrandNote(b,orig){if(!b)return 'برند را انتخاب کنید.';const g=getPickedBrandGroup(b,orig),p=getDefaultImplantTariff(g);return 'برند: <b>'+esc(b)+'</b> · گروه '+esc(getBrandGroupName(g))+(p||!isOwnBrandGroup(g)?' · تعرفه '+formatNumber(p)+' تومان':' · تعرفه ندارد')}
/* the small window */
/* the small window of one tooth: brand, size, initial failure and the second fixture after a failed one */
function openImplantPicker(l,t){const m=(l.imp||{})[t]||{},last=implantPickerState.last||{};const b=m.b||last.b||'';const c=findCatalogSystem(b);
  implantPickerState.p={lid:l.id,t,had:l.teeth.includes(t),b,c,d:m.d||'',len:m.l||'',ob:c||!b?'':b};renderImplantPicker();
  try { if (implantPickerState.p) { implantPickerState.p.f = isInitiallyFailedImplant(l, t); implantPickerState.p.orig = (l.imp || {})[t]; implantPickerState.p.m3 = 1; renderImplantPicker() } } catch (e) {}
  showSecondFixtureChoice(l,t)}

/* the tooth window: success / initial failure and the second fixture after a failure.
   Both rows need the picker state, so the early return without it covers them too. */
function renderImplantPicker(){const P=implantPickerState.p;if(!P)return;const C=listCatalogSystems()||[],c=P.c,chip=(on,attr,txt)=>`<button type="button" class="chip" ${attr} aria-pressed="${!!on}">${esc(txt)}</button>`;
  const br=BRANDS.map(b=>b.k).concat(['']).map(g=>{const L=C.filter(x=>(isKnownBrandGroup(x.g)?x.g:'')===g&&(isCatalogSystemOffered(x)||x===c));if(!L.length)return '';return `<div class="arbg"><span>${g?esc(getBrandGroupName(g)):'سایر'}</span><div class="chips">${L.map(x=>chip(c===x,`data-arbb="${esc(getCatalogSystemLabel(x))}"`,getCatalogSystemLabel(x))).join('')}</div></div>`}).join('');
  const ds=c?c.d:[],ls=c?(listLengthsForDiameter(c,P.d)||[]):[];
  const dRow=`<div class="arbg"><span>قطر</span><div class="chips">${ds.map(d=>chip(P.d===d,`data-arbd="${esc(d)}"`,toPersianDigits(String(d)))).join('')}<input class="arbi" data-arbdi="1" inputmode="decimal" placeholder="سایر" value="${esc(ds.includes(P.d)?'':P.d)}" aria-label="قطر دیگر"></div></div>`;
  const lRow=`<div class="arbg"><span>طول</span><div class="chips">${ls.map(x=>chip(P.len===x,`data-arbl="${esc(x)}"`,toPersianDigits(String(x)))).join('')}<input class="arbi" data-arbli="1" inputmode="decimal" placeholder="سایر" value="${esc(ls.includes(P.len)?'':P.len)}" aria-label="طول دیگر"></div></div>`;
  const s=createSheet('arbSh',`<h3>دندان ${esc(toothTxt([P.t]))} — برند و سایز ایمپلنت</h3>${br}<div class="arbg"><span>برند دیگر</span><div class="chips"><input class="arbi w" data-arbbi="1" placeholder="نام برند" value="${esc(P.ob)}"></div></div>
    ${dRow}${lRow}<p class="note">${pickedBrandNote(P.b,P.orig)}</p><div class="msg" id="arbMsg" role="alert"></div>
    <div class="btns"><button type="button" class="btn" id="arbOk">ثبت</button>${P.had?'<button type="button" class="btn ghost danger" id="arbDel">برداشتن این دندان</button>':''}<button type="button" class="btn ghost" id="arbNo">انصراف</button></div>`);
  s.hidden=false;s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');
  try { const s = $('arbSh'), P = implantPickerState.p; if (s && P && !s.querySelector('[data-m3f]')) { const m = s.querySelector('#arbMsg');
    if (m) m.insertAdjacentHTML('beforebegin', `<div class="arbg m3row"><span>وضعیت</span><div class="chips"><button type="button" class="chip" data-m3f="0" aria-pressed="${!P.f}">کاشت موفق</button><button type="button" class="chip" data-m3f="1" aria-pressed="${!!P.f}">فیل اولیه</button></div></div>`) } } catch (e) {}
  try{const s=$('arbSh'),P=implantPickerState.p;if(s&&P&&P.m44l&&!s.querySelector('#m44bRow')){const m=s.querySelector('#arbMsg');
    if(m)m.insertAdjacentHTML('beforebegin',`<div class="arbg m44brow" id="m44bRow"${P.f?'':' hidden'}><span>بعد از فیل، روی همین دندان دوباره کاشته شد؟</span><div class="chips"><button type="button" class="chip" data-m44b="0" aria-pressed="${!P.m44}">نه</button><button type="button" class="chip" data-m44b="1" aria-pressed="${!!P.m44}">بله، فیکسچر دوم کاشته شد</button></div><small class="note">با «ثبت»، پنجره‌ی برند و سایز فیکسچر دوم باز می‌شود؛ فیکسچر دوم ردیف جدا با تعرفه‌ی خودش می‌شود.</small></div>`)}}catch(e){}}
/* closing keeps the initial-failure mark of a changed tooth and opens the window of the second fixture when it was asked for */
function closeImplantPicker(){const closing=readClosingTooth();
  try { const P = implantPickerState.p; if (P && P.m3) { const l = findPaperLine(P.lid), m = l && l.imp && l.imp[P.t]; if (m && m !== P.orig) { if (P.f) m.f = 1; else delete m.f } } } catch (e) {}
  const s=$('arbSh');if(s)s.hidden=true;implantPickerState.p=null;
  finishSecondFixture(closing)}

function rerenderPaperKeepingScroll(){const sc=window.scrollY;renderPaperFileEditor();window.scrollTo(0,sc)}
__onReady(()=>{window.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('button');if(!t||!paperFile)return;const d=t.dataset;
  if(d.a6t||d.arbt){const l=findPaperLine(d.l);if(!l||l.k!=='imp')return;e.preventDefault();e.stopImmediatePropagation();openImplantPicker(l,d.a6t||d.arbt);return}
  if(d.arbdef){const l=findPaperLine(d.l);if(!l)return;e.preventDefault();e.stopImmediatePropagation();l.gp=l.gp||{};delete l.gp[d.arbdef];paperFile.dirty=true;rerenderPaperKeepingScroll();return}
  if(!t.closest('#arbSh'))return;const P=implantPickerState.p;if(!P)return;e.preventDefault();e.stopImmediatePropagation();
  if(d.arbb!==undefined){P.b=d.arbb;P.c=findCatalogSystem(P.b);P.ob='';const c=P.c;if(c&&P.d&&!c.d.includes(P.d)){P.d='';P.len=''}if(c&&P.len&&!(listLengthsForDiameter(c,P.d)||[]).includes(P.len))P.len='';renderImplantPicker();return}
  if(d.arbd!==undefined){P.d=d.arbd;if(P.c&&P.len&&!(listLengthsForDiameter(P.c,P.d)||[]).includes(P.len))P.len='';renderImplantPicker();return}
  if(d.arbl!==undefined){P.len=d.arbl;renderImplantPicker();return}
  if(t.id==='arbNo'){closeImplantPicker();return}
  const l=findPaperLine(P.lid);if(!l){closeImplantPicker();return}
  if(t.id==='arbDel'){l.teeth=l.teeth.filter(x=>x!==P.t);if(l.imp)delete l.imp[P.t];l.n=l.teeth.length;paperFile.dirty=true;closeImplantPicker();rerenderPaperKeepingScroll();return}
  if(t.id==='arbOk'){const m=$('arbMsg'),bad=x=>{m.className='msg err';m.textContent=x};const dd=toEnglishDigits(String(P.d||'')).trim(),ll=toEnglishDigits(String(P.len||'')).trim();
    if(!P.b)return bad('برند را انتخاب کنید.');if(!/^\d+(\.\d+)?$/.test(dd))return bad('قطر را انتخاب کنید یا درست بنویسید (مثل ۴.۵).');if(!/^\d+(\.\d+)?$/.test(ll))return bad('طول را انتخاب کنید یا درست بنویسید (مثل ۱۰).');
    l.imp=l.imp||{};l.imp[P.t]={b:P.b,d:dd,l:ll,g:getPickedBrandGroup(P.b,P.orig)};if(!l.teeth.includes(P.t))l.teeth.push(P.t);l.n=l.teeth.length;implantPickerState.last={b:P.b};paperFile.dirty=true;closeImplantPicker();rerenderPaperKeepingScroll();return}},true);
document.addEventListener('input',e=>{const i=e.target;if(!i||!i.dataset||!paperFile)return;const d=i.dataset,P=implantPickerState.p;
  if(d.arbgp){const l=findPaperLine(d.l);if(!l)return;if(e.type==='input')i.value=fmtInput(i.value);l.gp=l.gp||{};l.gp[d.arbgp]=parseNumber(i.value);paperFile.dirty=true;const G=groupTeethByBrandGroup(l);const x=document.querySelector(`[data-arbga="${l.id}-${d.arbgp}"]`);if(x)x.textContent=formatNumber((G[d.arbgp]||[]).length*parseNumber(i.value));const a=document.querySelector(`[data-arbamt="${l.id}"]`);if(a)a.textContent=formatNumber(calcImplantLineAmount(l));try{updatePaperMoneyTotals()}catch(x){}return}
  if(!P)return;if(d.arbbi){P.ob=i.value.trim();P.b=P.ob;P.c=findCatalogSystem(P.b);const n=$('arbSh').querySelector('.note');if(n)n.innerHTML=pickedBrandNote(P.b,P.orig);$('arbSh').querySelectorAll('[data-arbb]').forEach(b=>b.setAttribute('aria-pressed','false'));return}
  if(d.arbdi){P.d=toEnglishDigits(i.value.trim());$('arbSh').querySelectorAll('[data-arbd]').forEach(b=>b.setAttribute('aria-pressed','false'));return}
  if(d.arbli){P.len=toEnglishDigits(i.value.trim());$('arbSh').querySelectorAll('[data-arbl]').forEach(b=>b.setAttribute('aria-pressed','false'));return}},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&implantPickerState.p){closeImplantPicker()}});});
/* save: every implant tooth needs brand and size; a mixed session goes to the server as one line per brand group */
function implantBrandsChosen(){try{for(const l of (paperFile&&paperFile.lines||[])){if(l.k!=='imp')continue;const miss=listTeethMissingImplantDetails(l);if(miss.length){const m=$('a6Msg');m.className='msg err';m.textContent='پایه ایمپلنت: برای دندان '+toothTxt(miss)+' برند، قطر و طول را انتخاب کنید (روی دندان بزنید).';const n=document.querySelector(`[data-arbt="${miss[0]}"][data-l="${l.id}"]`);if(n)n.scrollIntoView({behavior:'smooth',block:'center'});return false}
    const g=getPaperFileTreatmentScope()==='p'||+l.ri>0?'':Object.keys(groupTeethByBrandGroup(l)).find(g=>isOwnBrandGroup(g)&&!getDefaultImplantTariff(g)&&!(l.gp&&l.gp[g]!=null&&l.gp[g]!==''));
    if(g){const m=$('a6Msg');m.className='msg err';m.textContent='گروه «'+getBrandGroupName(g)+'» تعرفه ندارد. تعرفه‌ی آن را در همین پرونده یا در تنظیمات بنویسید.';return false}}}catch(e){}return true}

function splitPaperFileImplantsByBrand(action,payload){try{if(action==='fxArc'&&payload&&payload.arc&&payload.arc.v6&&paperFile){const out=[];
  for(const x of payload.arc.lines||[]){const l=x.k==='imp'&&paperFile.lines.find(y=>y.id===x.id);if(!l){out.push(x);continue}
    const G=groupTeethByBrandGroup(l),gs=Object.keys(G).sort(compareBrandGroups),first=gs.includes(l.idg)?l.idg:gs[0];/* the line that had the plain id keeps it, so the server finds what it has recorded for it */
    gs.forEach(g=>{const T=G[g];out.push(Object.assign({},x,{id:g===first?x.id:(String(x.id).slice(0,36)+'-'+(g||'xx')),teeth:T,n:T.length,price:g?getImplantLineTariff(l,g):0,imp:Object.fromEntries(T.map(t=>{const m=(l.imp||{})[t]||{};return [t,Object.assign({b:m.b||'',d:m.d||'',l:m.l||''},isOwnBrandGroup(g)?{g}:{},m.f?{f:1}:{})]}))}))})}
  payload.arc.lines=out}}catch(e){}}

/* the brands of the session and its initial failures; r = the text (empty without brands) */
function buildImplantBrandSummary(l,html){const I=l.imp||{},T=(l.teeth||[]).filter(t=>I[t]&&I[t].b);if(!T.length)return '';const s=T.map(t=>toothTxt([t])+' '+I[t].b+(I[t].d&&I[t].l?' '+toPersianDigits(String(I[t].d))+'×'+toPersianDigits(String(I[t].l)):'')).join('، ');const r=html?' ('+esc(s)+')':' ('+s+')';
  try { const F = (l.teeth || []).filter(t => isInitiallyFailedImplant(l, t)); if (!F.length || !r) return r; const add = ' — فیل اولیه: ' + toothTxt(F); return html ? r.replace(/\)$/, esc(add) + ')') : r.replace(/\)$/, add + ')') } catch (e) { return r }}
