const CT_SCAN_ORDER_TEXT='سی‌تی اسکن صورت و سینوس دو جهت بدون کنتراست';
function cbctHTML(x){const s=getActiveSections()[x.id],ct=!!s.isel['m:ct'],sp=!!(s.isel['zx:1']||s.isel['z:1']||s.isel['zs:1']);
  return `<div class="chips"><button type="button" class="chip" data-cmode="" aria-pressed="${!ct}">CBCT</button><button type="button" class="chip" data-cmode="ct" aria-pressed="${ct}">CT scan</button>
    <label class="pwshow" style="margin-inline-start:auto"><input type="checkbox" data-cspec ${sp?'checked':''}> خاص</label></div>`+(ct?`<p class="ctx">${CT_SCAN_ORDER_TEXT}</p>`:'')+
    (sp?`<div class="item-box"><div class="chips"><button type="button" class="chip" data-isid="cbct" data-ik="zs:1" aria-pressed="${!!s.isel['zs:1']}">CBCT ساب‌پریوستئال</button><button type="button" class="chip" data-isid="cbct" data-ik="z:1" aria-pressed="${!!s.isel['z:1']}">CBCT زایگوما، تریگوئید و نازال</button></div></div>`:'')}
/* only in the plan form: on the surgery day the brand and size are given on the tooth, and its window shows the planned kind (owner, 2026-12-25) */
function buildSpecialImplantsHtml(x) { if (surgeryDay) return ''; const s = getActiveSections()[x.id], rows = s.sp || [];
  const teeth = []; ['UR', 'UL', 'LR', 'LL'].forEach(q => { for (let i = 1; i <= 7; i++) teeth.push(q + i) }); const selT = teeth.filter(k => s.sel[k]);
  const opt = v => `<option value="">دندان</option>` + (selT.length ? `<optgroup label="دندان‌های انتخاب‌شده">${selT.map(k => `<option value="${k}" ${v === k ? 'selected' : ''}>${esc(toothTxt([k]))}</option>`).join('')}</optgroup>` : '') +
    `<optgroup label="ناحیه">${['UR', 'UL', 'LR', 'LL'].map(q => `<option value="${q}" ${v === q ? 'selected' : ''}>${QUADRANT_NAMES[q]}</option>`).join('')}</optgroup><optgroup label="همه‌ی دندان‌ها">${teeth.filter(k => !s.sel[k]).map(k => `<option value="${k}" ${v === k ? 'selected' : ''}>${esc(toothTxt([k]))}</option>`).join('')}</optgroup>`;
  /* an added group is chosen by its key: its name may be the name of a kind */
  const kind = r => { const own = listOfferedBrandGroups({ s: getActiveSections() }).filter(b => b.own), g = isOwnBrandGroup(r.g) ? r.g : '', v = g || r.b, known = g ? own.some(b => b.k === g) : SPECIAL_IMPLANT_TYPES.some(([l]) => l === v); return `<option value="">نوع ایمپلنت</option>` + SPECIAL_IMPLANT_TYPES.map(([l]) => `<option value="${l}" ${v === l ? 'selected' : ''}>${l}</option>`).join('') + own.map(b => `<option value="${b.k}" ${g === b.k ? 'selected' : ''}>${esc(b.n)}</option>`).join('') + (v && !known ? `<option value="${esc(v)}" selected>${esc(r.b)}</option>` : '') };
  const used = ['z', 'n', 't'].filter(k => rows.some(r => getSpecialRowType(r) === k));
  return `<div class="sp"><div class="sp-h"><b>موارد خاص</b><button type="button" class="btn sm ghost" data-spadd>+ افزودن مورد خاص</button></div>` +
    (rows.length ? rows.map((r, i) => `<div class="sp-row"><select data-sp="${i}" data-spf="k">${opt(r.k)}</select><select data-sp="${i}" data-spf="b" class="m55k">${kind(r)}</select><input data-sp="${i}" data-spf="d" class="ltr" inputmode="decimal" placeholder="قطر Ø" value="${esc(r.d)}"><input data-sp="${i}" data-spf="l" class="ltr" inputmode="decimal" placeholder="طول" value="${esc(r.l)}"><button type="button" class="btn sm danger" data-spdel="${i}" aria-label="حذف">×</button></div>`).join('')
      : '<p class="note">برای ایمپلنت روت، اشترومن، زایگوما، نازال یا تریگوئید روی یک دندان، «افزودن مورد خاص» را بزنید. دندان باید در «پایه ایمپلنت» هم انتخاب شده باشد.</p>') +
    (used.length ? `<div class="m55p"><span>تعرفه‌ی هر پایه:</span>${used.map(k => `<label class="f">${SPECIAL_IMPLANT_TYPE_NAMES[k]}<input class="price" inputmode="numeric" data-m55p="${k}" value="${esc(s.ip['sp' + k] || '')}"></label>`).join('')}</div>` : '') + '</div>' }

function priceHTML(x){return addTemporaryProsthesisPriceInputs(x,sectionPriceInputsHTML(x))}
function sectionPriceInputsHTML(x){const s=getActiveSections()[x.id];if(surgeryDay)return '';if(x.price==='aox')return '';
  if(x.price==='brandUnit')return `<div class="grp"><span>قیمت هر واحد به تفکیک برند</span><div class="brands">${listPricedBrandGroups({s:getActiveSections(),brand:planForm.brand}).map(b=>`<label class="f">${esc(b.n)}<input id="bp_${x.id}_${b.k}" class="price" inputmode="numeric" data-bp="${x.id}" data-b="${b.k}" value="${esc(s.bp[b.k]||'')}"><small class="q2sum" data-q2s="${x.id}" data-q2b="${b.k}"></small></label>`).join('')}</div></div>`;
  if(x.price==='implantBrand')return '<p class="note">هزینه: تعداد پایه‌ی انتخاب‌شده × تعرفه‌ی پایه ایمپلنت هر برند (از بخش «پایه ایمپلنت»).</p>'+
    (x.prosJaw?`<label class="f">پروتز هر فک (به پارت پروتز اضافه می‌شود)<input id="pr_${x.id}" class="price" inputmode="numeric" data-pr="${x.id}" value="${esc(s.price)}"></label><div class="calc" id="pcalc_${x.id}"></div>`:'');
  if(!x.price||x.price==='items')return '';
  return `<label class="f">${x.price==='unit'?'قیمت '+(x.ul||'هر واحد'):'قیمت'}${x.id==='exi'?' (تومان)':''}<input id="pr_${x.id}" class="price" inputmode="numeric" data-pr="${x.id}" value="${esc(s.price)}"></label>`}
/* the card of one treatment section, on the plan form and on the surgery day */
function sectionHTML(x){
  keepToothDoctorsBeforeRedraw(x);
  let h=sectionCardHTML(x);
  h=addDoctorSplitToCard(x,h);
  h=addAnesthesiaChoices(x,h);
  restoreToothDoctorsAfterRedraw(x);
  return addDoctorBadges(x,h)}
function sectionCardHTML(x){const s=getActiveSections()[x.id];
  const tag=x.pros?'<span class="tag p">پروتز</span>':(x.price?'<span class="tag">جراحی</span>':'');const wide=x.kind==='teeth'||(x.kind==='items'&&x.n);
  return `<section class="card" data-sec="${x.id}" data-kind="${x.pros?'pros':x.price?'surg':'info'}"${wide?' data-wide':''}><h2><span class="h2t">${x.t}</span>${surgeryDay?asstSel(x):tag}</h2>${formerSectionNote(x.id)}${lockNote(x)}${x.kind==='teeth'?chartHTML(x)+(x.groups?chipsHTML(x):'')+buildTotalCountHtml(x)+needHTML(x):x.kind==='chips'?(x.price==='aox'?'<p class="note">'+(isKoreanAllowedOnScreen()?'برند ایتالیایی یا کره‌ای.':'فقط برند ایتالیایی (کره‌ای فقط با «کره‌ای هم مجاز»).')+'</p>':'')+chipsHTML(x)+(x.price==='aox'?buildAllOnXFieldsHtml(x):'')+(surgeryDay&&x.sgt?buildFixtureChartHtml(x):''):x.kind==='items'?(x.n?chartHTML(x)+buildTotalCountHtml(x):'')+(x.base&&!surgeryDay?`<label class="f">قیمت جراحی هر واحد<input id="pr_${x.id}" class="price" inputmode="numeric" data-pr="${x.id}" value="${esc(s.price)}"></label><div class="calc" id="bcalc_${x.id}"></div>`:'')+itemsHTML(x):x.kind==='quad'?quadHTML(x)+(x.id==='cbct'?cbctHTML(x):''):''}${x.id==='imp'?buildSpecialImplantsHtml(x):''}
    ${x.text?`<label class="f">${x.text}<input id="tx_${x.id}" data-tx="${x.id}" value="${esc(s.text)}"></label>`:''}
    ${priceHTML(x)}<div class="calc" id="calc_${x.id}"></div></section>`}
