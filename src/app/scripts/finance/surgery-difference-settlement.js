/* ---------- pros2: surgery difference settlement (consultant + reception) ---------- */
let ST=null,QSET=[];
/* «رایگان» forgives a positive difference, e.g. a warranty re-implant */
const ST_K=[['cash','نقد'],['card','کارت / واریز'],['chq','چک'],['waive','رایگان (بخشودن؛ مثلاً کاشت دوباره‌ی گارانتی)'],['later','بعداً (به مانده اضافه شود)']];
function stFormHTML(d){ensurePos();return `<div class="payform" id="stForm"><b>نحوه‌ی دریافت ${fa(d)} تومان اضافه</b><div class="chips" id="stKind" style="margin-top:6px">${ST_K.map(([k,l])=>`<button type="button" class="chip" data-stk="${k}" aria-pressed="false">${l}</button>`).join('')}</div><div id="stF" style="margin-top:8px"></div></div>`}
/* stRender: pros2 base + fx4 («رایگان» waive) + fix7d M3 (card-to-card destination) */
function stRender(){const f=$('stF');if(!f||!ST)return;document.querySelectorAll('[data-stk]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.stk===ST.k));
  if(ST.k==='cash'||ST.k==='card')f.innerHTML=`<div class="fields"><label class="f">مبلغ دریافتی (تومان)<input id="st_amt" class="price" inputmode="numeric" value="${fa(ST.d)}"></label></div>`+(ST.k==='card'?`<div class="f"><span>کدام کارتخوان؟</span>${posChips('stpos',ST.pos,{})}</div>`:'');
  else if(ST.k==='chq'){f.innerHTML=`<div class="fields"><label class="f">تعداد چک<select id="st_n">${Array.from({length:12},(_,i)=>`<option value="${i+1}"${ST.n===i+1?' selected':''}>${fa(i+1)}</option>`).join('')}</select></label><label class="f">سررسید چک اول (شمسی)<input id="st_first" inputmode="numeric" placeholder="۱۴۰۵/۰۹/۰۱" value="${esc(ST.first||'')}"></label><label class="f">بانک *<input id="st_bank" value="${esc(ST.bank||'')}"></label></div><div id="stPrev" class="note"></div>`;stChq()}
  else if(ST.k==='refund')f.innerHTML=`<div class="fields"><label class="f">مبلغ قابل پرداخت به بیمار (تومان)<input id="rf_amt" class="price" inputmode="numeric" value="${fa(-ST.d)}"></label><label class="f">توضیح برای حسابداری<input id="rf_note" placeholder="مثلاً: کارت به کارت به شماره‌ی بیمار"></label></div><p class="note">به فهرست «بدهی کلینیک به بیماران» در حسابداری می‌رود و حسابدار یا مشاور پرداخت را ثبت می‌کند.</p>`;
  else if(ST.k==='reduce')f.innerHTML='<p class="note">مبلغ از مانده‌ی پرونده کم می‌شود؛ اگر چک در جریان دارد، در پرونده چک‌های بعدی را اصلاح کنید.</p>';
  else if(ST.k==='later')f.innerHTML='<p class="note">مبلغ اضافه به مانده‌ی پرونده اضافه می‌شود و بعداً در «پرداخت‌ها» ثبت می‌شود.</p>';else f.innerHTML='';
  try{if(ST.k==='waive')f.innerHTML=`<div class="fields"><label class="f">مبلغ رایگان (تومان)<input id="fx4_wv" inputmode="numeric" value="${fa(ST.d)}"></label><label class="f">دلیل (الزامی)<input id="fx4_wvn" maxlength="300" placeholder="مثلاً: کاشت دوباره‌ی ایمپلنت شکست‌خورده — گارانتی"></label></div><p class="note">اگر فقط بخشی رایگان است، مبلغ همان بخش را بنویسید؛ باقی‌مانده برای پذیرش به‌صورت «وصول مانده» پیگیری می‌شود.</p>`}catch(e){}
  try{if(ST.k==='card'){const ch=document.querySelector('#stF .poschips');if(ch&&!document.querySelector('[data-fin1w="stacct"]'))ch.closest('.f').insertAdjacentHTML('afterend',fin1AcctHTML('stacct',ST.pos==='xfer',ST.acct||''))}}catch(e){}}
function stRows(){const x=splitPay(ST.d,0,ST.n),iso=parseJ(ST.first||'');return Array.from({length:ST.n},(_,i)=>({amount:x.am[i],due:iso?jAddM(iso,i):''}))}
/* stChq: id1 version (replaced the base): one cheque-number input per cheque */
function stChq () { const el = $('stPrev'); if (!el || !ST) return; ST.nos = ST.nos || {}; el.innerHTML = stRows().map((r, i) => `<div class="id1st">چک ${fa(i + 1)}: <b>${fa(r.amount)}</b> تومان — ${r.due ? esc(jDay(r.due)) : 'سررسید؟'} <input class="id1no" data-stno="${i}" inputmode="numeric" placeholder="شماره چک *" value="${esc(ST.nos[i] || '')}" aria-label="شماره چک ${fa(i + 1)}"></div>`).join('') }
/* stPays: pros2 base + fx4 («رایگان»: nothing to collect) + fix7d M3 (card-to-card destination account) + id1 (number per cheque, bank required) */
function stPays(){if(ST&&ST.k==='waive')return [];
  const m=$('sdMsg'),err=x=>{m.className='msg err';m.textContent=x;return null};if(!ST||!(ST.d>0)||!$('stForm'))return [];
  if(!ST.k)return err('نحوه‌ی دریافت مبلغ اضافه را انتخاب کنید.');if(ST.k==='later')return [];
  if(ST.k==='cash'||ST.k==='card'){const a=parseInt(toEn($('st_amt').value).replace(/[^\d]/g,''),10)||0;if(!a)return err('مبلغ را وارد کنید.');if(ST.k==='card'&&!ST.pos)return err('کارتخوان (یا کارت‌به‌کارت) را انتخاب کنید.');const r=[{kind:ST.k,amount:a,pos:ST.k==='card'?posId(ST.pos):'',note:'تسویه‌ی اختلاف جراحی'}];
    /* fix7d M3: card-to-card needs the destination account */
    try{if(ST.k==='card'&&ST.pos==='xfer'){if(!ST.acct){const m=$('sdMsg');m.className='msg err';m.textContent='حساب مقصد کارت‌به‌کارت را انتخاب کنید.';return null}r[0].acct=ST.acct}}catch(e){}return r}
  const R=stRows();if(!R[0].due)return err('سررسید چک اول را درست وارد کنید (مثلاً ۱۴۰۵/۰۹/۰۱).');const r=R.map(r=>({kind:'chq',amount:r.amount,due:r.due,bank:ST.bank||'',note:'تسویه‌ی اختلاف جراحی'}));
  /* id1: every cheque needs a number, and the bank */
  const miss = r.map((p, i) => (ST.nos || {})[i] ? '' : String(i + 1)).filter(Boolean); if (miss.length) { m.className = 'msg err'; m.textContent = 'شماره‌ی چک ' + miss.map(fa).join('، ') + ' را بنویسید.'; return null } if (!String(ST.bank || '').trim()) { m.className = 'msg err'; m.textContent = 'بانک را بنویسید.'; return null } r.forEach((p, i) => { p.no = ST.nos[i] }); return r}
function renderSetl(){const L=$('setlList');if(!L)return;L.dataset.n=QSET.length;
  L.innerHTML=QSET.length?QSET.map(x=>`<div class="item"><div class="row1"><div><span class="nm">${esc(x.name)}</span><div class="meta">${x.diff>0?'باید <b>'+fa(x.diff)+'</b> تومان بیشتر بپردازد':'<b>'+fa(-x.diff)+'</b> تومان کمتر از طرح (از مانده کم می‌شود)'}${x.phone?' · '+esc(faD(x.phone)):''}</div></div><span class="pill settle">تسویه</span></div>
    <div class="acts"><button class="btn sm" type="button" data-settle="${esc(x.id)}">تعیین تکلیف</button>${x.phone?`<a class="btn sm ghost" href="tel:${esc(toEn(x.phone))}">تماس</a>`:''}<button class="btn sm ghost" type="button" data-file="${esc(x.id)}" data-fname="${esc(x.name)}" data-ftab="pay">پرونده</button>${moreMenu(settleMenuItem(x.id))}</div></div>`).join(''):'<div class="empty">موردی نیست.</div>'}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-stk]');if(!t||!ST)return;ST.k=t.dataset.stk;$('sdMsg').textContent='';stRender()});
document.addEventListener('input',e=>{const t=e.target;if(!ST||!t||!t.id)return;if(t.id==='st_n')ST.n=+t.value||1;else if(t.id==='st_first')ST.first=t.value;else if(t.id==='st_bank')ST.bank=t.value;else return;stChq()});
document.addEventListener('change',e=>{const t=e.target;if(ST&&t&&t.id==='st_n'){ST.n=+t.value||1;stChq()}});

async function addSettlementAmounts(action,payload,opt,next){
  if(action==='settleDone'&&payload&&payload.id&&ROLE!=='surgery'){
    if(typeof ST!=='undefined'&&ST&&ST.k==='waive'){const a=parseInt(toEn(($('fx4_wv')||{}).value||'').replace(/[^\d]/g,''),10)||0,n=(($('fx4_wvn')||{}).value||'').trim();
      if(!a)throw new Error('مبلغ رایگان را وارد کنید.');if(n.length<3)throw new Error('دلیل رایگان بودن را بنویسید (مثلاً کاشت دوباره‌ی گارانتی).');payload.waive={amount:a,note:n}}
    /* the cost of the surgery work is counted again here from the saved sessions and the plan prices */
    if(payload.actual===undefined&&(ROLE==='consultant'||ROLE==='staff')/* reception's settlement counts again from the full record too */){try{const j=await next('get',{id:payload.id});const r=fromDoc(payload.id,j.data||{}),sg=j.surg||{};
      if(r&&sg.sessions&&sg.sessions.length&&!sg.arc){const pl=planTotal(r);if(Math.abs(pl-(Number(sg.planned)||0))<=1){const a0=surgActual(r,sg.sessions);payload.actual=surgeryNetAfterCashDiscount(r,a0)/* the cash discount only on the surgery part */}}}catch(e){}}}
  return next(action,payload,opt)}

/* A3: re-confirm of an operated patient — the consultant decides about the earlier surgery difference */
function confirmSurgeryDiffBeforeSave(){return new Promise(async res=>{try{
  if(ROLE!=='consultant'||!F||!F.id||!(F.status==='confirmed'||F.status==='modified')){if(F)delete F._sgd;return res(true)}
  let sg=F.surg||null;if(!sg&&CF_ON){try{const g=await api('get',{id:F.id},{timeout:8000});if(g.surg&&(g.surg.sessions||[]).length){sg=g.surg;F.surg=sg}}catch(e){}}
  const d=sg?Number(sg.diff)||0:0;if(!d){delete F._sgd;return res(true)}
  const s=mkSheet('fx6SgSheet','<h3>اختلاف هزینه‌ی جراحی قبلی</h3><p>هزینه‌ی جراحیِ انجام‌شده‌ی این بیمار <b>'+fa(Math.abs(d))+' تومان '+(d>0?'بیشتر':'کمتر')+'</b> از طرح قبلی بود'+(Number(sg.settledDiff)?' و تسویه شده است':'')+'.</p><p class="note">اگر طرح تازه همان کارهای انجام‌شده را دارد، اختلاف را صفر کنید تا دو بار حساب نشود. اگر طرح تازه فقط کارهای دیگر را دارد، اختلاف بماند.</p><div class="btns" style="flex-wrap:wrap"><button class="btn" type="button" id="fx6SgKeep" style="flex:1 1 200px">اختلاف بماند (جدا از طرح تازه)</button><button class="btn ghost" type="button" id="fx6SgZero" style="flex:1 1 200px">اختلاف صفر شود (در طرح تازه آمده)</button><button class="btn ghost" type="button" id="fx6SgNo">انصراف</button></div>');
  const done=v=>{s.hidden=true;if(v)F._sgd=v;res(!!v)};$('fx6SgKeep').onclick=()=>done('keep');$('fx6SgZero').onclick=()=>done('zero');$('fx6SgNo').onclick=()=>done('');s.hidden=false;setTimeout(()=>{try{$('fx6SgKeep').focus()}catch(e){}},60)}catch(e){res(true)}})}
