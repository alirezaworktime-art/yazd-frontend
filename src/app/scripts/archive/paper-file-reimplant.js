/* ---------- arc12: re-implant (paper files) picks tooth + brand + diameter + length in the same window as «پایه ایمپلنت»; price stays typed by the clinic ---------- */
function showReimplantBrands(h,l){if(!l||l.k!=='reimp')return h;try{
  h=h.replace(/<label class="f">برند<input data-a6f="b"[^>]*><\/label>/,'');
  h=h.replace(/<div class="a6dl">[\s\S]*?<\/span><\/div>/,'');
  const miss=listTeethMissingImplantDetails(l);
  const chips=l.teeth.length?`<div class="arbl">${l.teeth.map(t=>{const m=(l.imp||{})[t]||{},ok=m.b&&m.d&&m.l;return `<button type="button" class="arbc${ok?'':' bad'}" data-arbt="${t}" data-l="${l.id}"><b>${esc(toothTxt([t]))}</b> ${ok?esc(m.b)+' · '+toPersianDigits(String(m.d))+'×'+toPersianDigits(String(m.l)):'برند و سایز را بزنید'}</button>`}).join('')}</div>`:'';
  h=h.replace('<div class="a6sut">',`${chips}${miss.length&&l.teeth.length?'<p class="note arbm">برای '+formatNumber(miss.length)+' دندان برند و سایز ثبت نشده؛ روی آن بزنید.</p>':''}<div class="a6sut">`);
  h=h.replace('دندان‌ها را بزنید','روی دندانی که دوباره کاشته شده بزنید و برند و سایزش را انتخاب کنید')}catch(e){}return h}

__onReady(()=>{window.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('button');if(!t||!paperFile)return;const d=t.dataset;
  if(!(d.a6t||d.arbt))return;const l=findPaperLine(d.l);if(!l||l.k!=='reimp')return;e.preventDefault();e.stopImmediatePropagation();openImplantPicker(l,d.a6t||d.arbt)},true);});
/* save: every re-implanted tooth needs brand and size */
function reimplantBrandsChosen(){try{for(const l of (paperFile&&paperFile.lines||[])){if(l.k!=='reimp')continue;const miss=listTeethMissingImplantDetails(l);if(miss.length){const m=$('a6Msg');m.className='msg err';m.textContent='ایمپلنت مجدد: برای دندان '+toothTxt(miss)+' برند، قطر و طول را انتخاب کنید (روی دندان بزنید).';const n=document.querySelector(`[data-arbt="${miss[0]}"][data-l="${l.id}"]`);if(n)n.scrollIntoView({behavior:'smooth',block:'center'});return false}}}catch(e){}return true}

/* each tooth keeps its own brand on the way to the server */
function addPaperFileReimplantBrands(action,payload){try{if(action==='fxArc'&&payload&&payload.arc&&payload.arc.v6&&paperFile)(payload.arc.lines||[]).forEach(x=>{if(x.k!=='reimp')return;const l=paperFile.lines.find(y=>y.id===x.id);if(!l)return;
  x.imp=Object.fromEntries((l.teeth||[]).map(t=>{const m=(l.imp||{})[t]||{};return [t,{b:m.b||l.b||'',d:m.d||'',l:m.l||''}]}));const b0=Object.values(x.imp).map(m=>m.b).find(Boolean);if(b0){x.b=b0;l.b=b0}})}catch(e){}}

/* ---------- arc16: «کاشت مجدد اول/دوم» has a tariff again — per implant, one box per brand group, default 0 (arc13 made it always free) ---------- */
function showReimplantTariff(h,l){if(!l||l.k!=='imp'||!(+l.ri>0))return h;try{
  h=h.replace('<div class="a6l a13free" data-l=','<div class="a6l" data-l=');
  h=h.replace('<small>کاشت مجدد رایگان است؛ مبلغ این جلسه صفر.</small>','<small>تعرفه‌ی هر ایمپلنت کاشت مجدد را پایین وارد کنید (پیش‌فرض صفر).</small>');
  h=h.replace(/ · پیش‌فرض [^<]*<button type="button" class="lnk" data-arbdef="[^"]*" data-l="[^"]*">برگرداندن<\/button>/g,'');
  h=h.replace(/تعرفه‌ی ایمپلنت ([^<(]+?) \(هر عدد، تومان\)/g,'تعرفه‌ی کاشت مجدد $1 (هر عدد، تومان)')}catch(e){}return h}
