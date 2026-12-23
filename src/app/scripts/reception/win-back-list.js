/* -- win-back: patients who drifted away -- */
const winBack={items:[],k:'all',n:300,q:''};
const WIN_BACK_KINDS={lost:['تصمیم نگرفت یا انصراف','wait'],nosurg:['طرح را پذیرفت، جراحی نشد','surg'],recall:['چکاپ دوره‌ای عقب افتاده','rev'],pros:['پروتز نیمه‌کاره مانده','mod']};
function buildWinBackMessage(x){const n=x.name||'',c=settings.clinic||'کلینیک',p=settings.phone?' '+toPersianDigits(settings.phone):'';
  return x.kind==='lost'?`سلام ${n} عزیز، از ${c} پیام می‌دهیم. اگر هنوز درباره‌ی درمان ایمپلنت سؤال یا نگرانی دارید، خوشحال می‌شویم دوباره در خدمتتان باشیم.${p}`
    :x.kind==='nosurg'?`سلام ${n} عزیز، طرح درمان ایمپلنت شما در ${c} آماده است. برای گرفتن نوبت جراحی با ما تماس بگیرید.${p}`
    :x.kind==='recall'?`سلام ${n} عزیز، زمان چکاپ دوره‌ای ایمپلنت‌های شما در ${c} رسیده است. برای گرفتن نوبت با ما تماس بگیرید.${p}`
    :`سلام ${n} عزیز، برای ادامه‌ی مرحله‌ی پروتز ایمپلنت‌ها در ${c} منتظر شما هستیم. برای گرفتن نوبت با ما تماس بگیرید.${p}`}
async function loadWinBackList(){try{const j=await api('winback');winBack.items=j.items||[];renderWinBackList()}catch(e){$('wbList').innerHTML=`<div class="empty">${esc(e.message)}</div>`}}
/* renderWinBackList: base (p5 win-back list, now the inner wbDraw) + m18 (3) (search box + page-by-page «نمایش بیشتر») */
function renderWinBackList(){function wbDraw(){const A=winBack.items,cnt={};A.forEach(x=>cnt[x.kind]=(cnt[x.kind]||0)+1);
  $('wbF').innerHTML=[['all','همه',A.length],...Object.keys(WIN_BACK_KINDS).map(k=>[k,WIN_BACK_KINDS[k][0],cnt[k]||0])].map(([k,l,n])=>`<button type="button" class="chip" data-wbk="${k}" aria-pressed="${winBack.k===k}">${esc(l)} <b>${formatNumber(n)}</b></button>`).join('');
  const V=winBack.k==='all'?A:A.filter(x=>x.kind===winBack.k);
  $('wbList').innerHTML=V.length?V.slice(0,300).map((x,i)=>{const tx=buildWinBackMessage(x),wa=x.phone?buildWhatsAppLink(x.phone,tx):'',sm=x.phone?buildSmsLink(x.phone,tx):'';
    return `<div class="item"><div class="row1"><div><span class="nm">${esc(x.name)}</span> <span class="pill ${WIN_BACK_KINDS[x.kind][1]}">${esc(WIN_BACK_KINDS[x.kind][0])}</span>
      <div class="meta">${x.phone?esc(toPersianDigits(x.phone))+' · ':''}${x.since?'از '+esc(x.since.length>10?formatJalaliDate(x.since):formatJalaliDay(x.since)):''}${x.info?' · '+esc(x.kind==='pros'?(PROSTHESIS_STAGE_NAMES[x.info]||x.info):x.info):''}</div></div>
      <div class="acts">${x.phone?`<a class="btn sm" href="tel:${esc(String(x.phone).replace(/[^\d+]/g,''))}">تماس</a>`:''}${wa?`<a class="btn sm ghost" target="_blank" rel="noopener" href="${esc(wa)}">واتس‌اپ</a>`:''}${sm?`<a class="btn sm ghost" href="${esc(sm)}">پیامک</a>`:''}
      <button class="btn sm ghost" type="button" data-wbfile="${esc(x.id)}" data-wbn="${esc(x.name)}">پرونده</button><button class="btn sm ghost" type="button" data-wbsn="${esc(x.id)}" data-wbkind="${x.kind}" data-days="30">یک ماه بعد</button><button class="btn sm ghost" type="button" data-wbsn="${esc(x.id)}" data-wbkind="${x.kind}" data-days="3650">دیگر پیگیری نشود</button></div></div></div>`}).join('')+(V.length>300?`<p class="note">${formatNumber(V.length-300)} مورد دیگر هم هست.</p>`:''):'<div class="empty">موردی نیست.</div>'}
  const all = winBack.items; try { let q = $('wbQ'); if (!q) { $('wbList').insertAdjacentHTML('beforebegin', '<input id="wbQ" type="search" placeholder="جستجوی نام یا موبایل" autocomplete="off">'); q = $('wbQ'); q.addEventListener('input', () => { winBack.q = q.value.trim(); winBack.n = 300; renderWinBackList() }) }
      const k = toEnglishDigits(winBack.q || '').replace(/\s+/g, ''), V0 = winBack.q ? all.filter(x => String(x.name || '').includes(winBack.q) || (k && toEnglishDigits(String(x.phone || '')).includes(k))) : all, V = winBack.k === 'all' ? V0 : V0.filter(x => x.kind === winBack.k);
      if (V.length <= 300) { winBack.items = V0; wbDraw(); winBack.items = all; return }
      /* long list: draw it page by page with the original card of each row */
      const cut = V.slice(0, winBack.n); winBack.items = cut; const k0 = winBack.k; winBack.k = 'all'; wbDraw(); winBack.k = k0; winBack.items = V0; const cnt = {}; V0.forEach(x => cnt[x.kind] = (cnt[x.kind] || 0) + 1);
      $('wbF').innerHTML = [['all', 'همه', V0.length], ...Object.keys(WIN_BACK_KINDS).map(z => [z, WIN_BACK_KINDS[z][0], cnt[z] || 0])].map(([z, l, n]) => `<button type="button" class="chip" data-wbk="${z}" aria-pressed="${winBack.k === z}">${esc(l)} <b>${formatNumber(n)}</b></button>`).join('');
      winBack.items = all; if (V.length > winBack.n) $('wbList').insertAdjacentHTML('beforeend', `<div class="btns"><button class="btn ghost" type="button" id="wbMore">نمایش ${formatNumber(Math.min(300, V.length - winBack.n))} مورد بعدی (از ${formatNumber(V.length - winBack.n)} مورد مانده)</button></div>`) }
    catch (e) { winBack.items = all; wbDraw() } }
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.id==='tabWb'){if(planFormDirty&&!$('viewForm').hidden){alertMsg('اول فرم را ذخیره کنید.');return}showView('wb');return}
  if(t.dataset.wbk){winBack.k=t.dataset.wbk;renderWinBackList();return}
  if(t.dataset.wbfile){openFile(t.dataset.wbfile,t.dataset.wbn);return}
  if(t.dataset.wbsn){if(t.dataset.days==='3650'&&!confirmBySecondTap(t))return;t.disabled=true;try{await api('wbSnooze',{id:t.dataset.wbsn,kind:t.dataset.wbkind,days:+t.dataset.days});winBack.items=winBack.items.filter(x=>!(x.id===t.dataset.wbsn&&x.kind===t.dataset.wbkind));renderWinBackList();toast(t.dataset.days==='30'?'یک ماه دیگر دوباره در فهرست می‌آید.':'از فهرست برداشته شد.')}catch(err){toast(err.message,1);t.disabled=false}return}});
