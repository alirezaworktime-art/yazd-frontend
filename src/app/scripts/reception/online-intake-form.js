/* ---------- p5: online intake, post-op instructions/prescriptions, win-back, attendance, performance, simple accounting ---------- */
var onlineIntakeForms=[],receptionIntakeToken='';
/* -- online intake form: reception sends a link, the patient fills it at home, reception admits from it -- */
function renderIntake(){const W=$('ikW');if(!W)return;const F=onlineIntakeForms.filter(x=>x.st==='filled'),N=onlineIntakeForms.filter(x=>x.st==='new');
  W.hidden=!F.length&&!N.length;$('ikN').textContent=F.length?formatNumber(F.length):'';
  $('ikList').innerHTML=F.map(x=>{const p=x.p||{},ms=p.med?summarizeMedicalHistory(p.med):'';return `<div class="item ik"><div class="row1"><div><span class="nm">${esc(x.name||p.name||'')}</span>
    <div class="meta">${p.phone?esc(toPersianDigits(p.phone))+' · ':''}پر شده ${esc(formatJalaliDateTime(x.at))}${p.ref?' · معرف: '+esc(p.ref):''}</div>${ms?`<div class="meta"><b class="late">سابقه‌ی پزشکی:</b> ${esc(ms)}</div>`:'<div class="meta">سابقه‌ی پزشکی: موردی اعلام نشده</div>'}</div>
    <div class="acts"><button class="btn sm" type="button" data-ikuse="${esc(x.tok)}">پذیرش و ارسال به پزشک</button><button class="btn sm ghost" type="button" data-ikdel="${esc(x.tok)}">حذف</button></div></div></div>`}).join('')+
    (N.length?`<p class="note">${formatNumber(N.length)} لینک فرستاده شده و هنوز پر نشده: ${N.slice(0,10).map(x=>`<span class="ikw">${esc(x.name||'بی‌نام')} <button type="button" class="lnk" data-ikdel="${esc(x.tok)}" title="باطل کردن لینک">✕</button></span>`).join('، ')}</p>`:'')}
function openIntakeLinkSheet(){const s=createSheet('ikSheet',`<h3>فرم پذیرش آنلاین برای بیمار</h3><p class="note">بیمار پیش از مراجعه مشخصات، معرف و سابقه‌ی پزشکی‌اش را پر می‌کند و رضایت‌نامه‌ی عمومی را امضا می‌کند. روز مراجعه، از فهرست «فرم‌های آنلاین» با یک دکمه پذیرش می‌شود. لینک ۱۰ روز اعتبار دارد.</p>
  <div class="fields"><label class="f">نام بیمار<input id="ik_name" autocomplete="off"></label><label class="f">موبایل<input id="ik_phone" inputmode="tel" class="ltr" autocomplete="off"></label></div>
  <div class="btns"><button class="btn" type="button" id="ikMake">ساخت لینک</button><button class="btn ghost" type="button" id="ikClose">بستن</button></div><div class="msg" id="ikMsg"></div><div id="ikOut"></div>`);s.hidden=false;setTimeout(()=>$('ik_name').focus(),60)}
async function createIntakeLink(t){const m=$('ikMsg'),name=$('ik_name').value.trim(),phone=toEnglishDigits($('ik_phone').value.trim());t.disabled=true;m.className='msg';m.textContent='در حال ساخت…';
  try{const j=await api('intakeNew',{name,phone});const url=location.origin+'/f#'+j.tok,txt=`${name?name+' عزیز، ':''}لطفاً پیش از مراجعه به ${settings.clinic||'کلینیک'}، فرم پذیرش را از این لینک پر کنید (چند دقیقه طول می‌کشد):\n${url}`;m.textContent='';
    const wa=phone?buildWhatsAppLink(phone,txt):'',sm=phone?buildSmsLink(phone,txt):'';
    $('ikOut').innerHTML=`<div class="diffbox"><div class="ltr" style="word-break:break-all;font-size:.85rem">${esc(url)}</div><div class="btns" style="flex-wrap:wrap;margin-top:8px"><button class="btn sm" type="button" id="ikCopy">کپی پیام و لینک</button>${wa?`<a class="btn sm ghost" target="_blank" rel="noopener" href="${esc(wa)}">واتس‌اپ</a>`:''}${sm?`<a class="btn sm ghost" href="${esc(sm)}">پیامک</a>`:''}</div></div>`;
    $('ikCopy').onclick=()=>copyTxt(txt);pollQueue(true)}catch(e){m.className='msg err';m.textContent=e.message}finally{t.disabled=false}}
function useIntakeForm(tok){const x=onlineIntakeForms.find(v=>v.tok===tok);if(!x||!x.p)return;resetReceptionForm();const p=x.p;
  ['name','nid','phone','age','city','ref'].forEach(k=>{if(p[k])$('rc_'+k).value=p[k]});$('rc_note').value=p.note||'';receptionMedicalHistory=normalizeMedicalHistory(p.med);renderMed('rc');receptionIntakeToken=tok;
  $('rcTitle').textContent='پذیرش از فرم آنلاین';$('rcCancel').hidden=false;$('rcMsg').className='msg';$('rcMsg').textContent='مشخصات و سابقه‌ی پزشکی از فرم بیمار آمده؛ بررسی کنید، پذیرنده را انتخاب کنید و بفرستید. امضای رضایت‌نامه در «تصاویر» پرونده ذخیره می‌شود.';$('rcSheet').hidden=false}
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.id==='ikNew'){openIntakeLinkSheet();return}
  if(t.id==='ikClose'){$('ikSheet').hidden=true;return}
  if(t.id==='ikMake'){createIntakeLink(t);return}
  if(t.dataset.ikuse){useIntakeForm(t.dataset.ikuse);return}
  if(t.dataset.ikdel){if(!confirmBySecondTap(t,t.classList.contains('lnk')?'؟':'برای حذف دوباره بزنید'))return;t.disabled=true;try{await api('intakeDel',{tok:t.dataset.ikdel});onlineIntakeForms=onlineIntakeForms.filter(x=>x.tok!==t.dataset.ikdel);renderIntake();pollQueue(true)}catch(err){toast(err.message,1)}return}});
