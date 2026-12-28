/* «خروج کالا» (owner, 2026-12-28): the storekeeper takes everything except fixtures out by hand, several items in one entry, for a patient's file or for the clinic; a wrong entry is taken back once («برگشت») */
const stockIssue={lines:[],plan:null,q:'',pq:'',pseq:0};
const findStockItemById=id=>(inventoryState.items||[]).find(i=>i.id===id);
/* every item but a fixture: what is in the store list, then the cover / healing sizes of the catalog that never came in */
function listIssueItemChoices(){const O=[],N=[];listReceiptItemChoices().forEach(c=>{const i=c.item?findStockItemById(c.item):null,k=i?i.kind:(c.spec||{}).kind;if(!k||k==='fix')return;(i?O:N).push({l:c.l,item:c.item||'',spec:c.spec||null,unit:(i&&i.unit)||'عدد',key:c.item||c.l})});return O.concat(N)}
const getIssueStock=l=>{const i=l.item&&findStockItemById(l.item);return i?Number(i.qty)||0:0};
function openStockIssue(){let by='';try{by=localStorage.getItem('implantInvBy')||''}catch(e){}Object.assign(stockIssue,{lines:[],plan:null,q:'',pq:''});stockReportState.mode='issue';const s=ensureInventorySheet();
  $('i2In').innerHTML=`<h3>خروج کالا</h3><p class="note">هیلینگ، کاور، پودر استخوان، ممبران، نخ و هر قلم دیگر غیر از فیکسچر. فیکسچر با ثبت جراحی خودش از انبار کم می‌شود.</p>
   <div class="ixp" id="ixPat"></div>
   <label class="f">افزودن قلم<input id="ixQ" autocomplete="off" maxlength="80" placeholder="نام قلم، برند یا سایز"></label><div class="nt3res ixres" id="ixRes"></div>
   <div class="ixl" id="ixLines"></div>
   <div class="fields"><label class="f">توضیح (اختیاری)<input id="ixNote" maxlength="250"></label><label class="f">ثبت‌کننده<input id="ixBy" maxlength="60" value="${esc(by)}"></label></div>
   <div class="msg" id="ixMsg"></div>
   <div class="btns"><button class="btn" type="button" id="ixSave" style="flex:1">ثبت خروج</button><button class="btn ghost" type="button" id="ixClose">بستن</button></div>`;
  renderIssuePatient();renderIssueLines();s.hidden=false;$('i2In').scrollTop=0}
function renderIssuePatient(){const b=$('ixPat'),p=stockIssue.plan;if(!b)return;
  b.innerHTML=p?`<div class="ixc"><span><small>برای بیمار</small><b>${esc(p.name||'—')}</b><small>${p.file?'پرونده '+esc(toPersianDigits(p.file)):'بدون شماره پرونده'}</small></span><button type="button" class="btn sm ghost" id="ixPDel">برداشتن</button></div>`
    :`<label class="f">بیمار (اختیاری)<input id="ixP" autocomplete="off" maxlength="60" placeholder="شماره پرونده، نام، کد ملی یا موبایل کامل"></label><div class="nt3res ixres" id="ixPRes"></div>`}
function renderIssueChoices(){const b=$('ixRes');if(!b)return;const q=normalizeSearchText(stockIssue.q).split(' ').filter(Boolean);if(!q.length){b.innerHTML='';return}
  const L=listIssueItemChoices().filter(c=>{const t=normalizeSearchText(c.l);return q.every(w=>t.includes(w))}),S=L.slice(0,30);
  b.innerHTML=S.length?S.map(c=>`<button type="button" class="nt3row" data-ixadd="${esc(c.key)}"><b>${esc(c.l)}</b><small>${c.item?'موجودی '+formatNumber(getIssueStock(c)):'در انبار ثبت نشده'}</small></button>`).join('')+(L.length>30?`<p class="note">${formatNumber(L.length-30)} قلم دیگر؛ جستجو را کامل‌تر بنویسید.</p>`:''):'<p class="note">قلمی با این نام پیدا نشد. قلم تازه اول با «ورود کالا» ثبت می‌شود.</p>'}
const getIssueLineWarning=l=>{const s=getIssueStock(l);return l.n>s?`بیشتر از موجودی (${formatNumber(Math.max(0,s))})؛ با ثبت، موجودی این قلم ${formatNumber(l.n-s)} عدد منفی می‌شود.`:''};
function renderIssueLines(){const b=$('ixLines');if(!b)return;const L=stockIssue.lines;
  b.innerHTML=L.length?L.map((l,i)=>`<div class="ixr"><div class="ixn"><b>${esc(l.l)}</b><small>موجودی ${formatNumber(getIssueStock(l))} ${esc(l.unit)}</small></div>
    <div class="ixq"><button type="button" data-ixs="${i}:-1" aria-label="یکی کمتر">−</button><input data-ixn="${i}" inputmode="numeric" maxlength="6" value="${l.n?toPersianDigits(l.n):''}" aria-label="تعداد"><button type="button" data-ixs="${i}:1" aria-label="یکی بیشتر">+</button><button type="button" class="ixx" data-ixdel="${i}" aria-label="حذف ردیف">✕</button></div>
    <p class="ixw" data-ixw="${i}"${getIssueLineWarning(l)?'':' hidden'}>${getIssueLineWarning(l)}</p></div>`).join(''):'<div class="empty ixe">هنوز قلمی انتخاب نشده.</div>'}
function updateIssueLineWarning(i){const w=document.querySelector(`[data-ixw="${i}"]`),l=stockIssue.lines[i];if(!w||!l)return;w.textContent=getIssueLineWarning(l);w.hidden=!w.textContent}
async function saveStockIssue(t){const m=$('ixMsg'),L=stockIssue.lines,say=x=>{m.className='msg err';m.textContent=x};
  if(!L.length){say('حداقل یک قلم انتخاب کنید.');return}const z=L.findIndex(l=>!(l.n>0));if(z>=0){say(`ردیف ${formatNumber(z+1)}: تعداد را وارد کنید.`);return}
  const by=$('ixBy').value.trim();try{if(by)localStorage.setItem('implantInvBy',by)}catch(e){}
  t.disabled=true;m.className='msg';m.textContent='در حال ثبت…';
  try{const j=await api('invMove',{type:'out',lines:L.map(l=>Object.assign(l.item?{item:l.item}:{spec:l.spec},{n:l.n})),plan:stockIssue.plan?stockIssue.plan.id:'',note:$('ixNote').value.trim(),by,sendId:uuid()},{timeout:15000,tries:2});
    toast(`خروج ${formatNumber(j.n)} قلم ثبت شد.`);closeInventorySheet();await pollInv(true)}
  catch(e){say(e.message)}finally{t.disabled=false}}
/* the move list: the button of an issue that still stands, or that it was taken back */
function buildIssueBackHtml(m){if(m.type!=='out'||!m.cid||Number(m.delta)>0)return '';if(inventoryState.moves.some(x=>x.cid===m.cid&&x.type==='out'&&Number(x.delta)>0))return '<small class="ixb">برگشت خورده</small>';
  return canEditInventory()?`<button type="button" class="btn sm ghost ixbk" data-ixback="${esc(m.cid)}">برگشت</button>`:''}
async function takeBackStockIssue(cid,t){const L=inventoryState.moves.filter(m=>m.cid===cid&&m.type==='out');if(!L.length)return;
  const what=L.map(m=>`${formatNumber(Math.abs(Number(m.delta)||0))} عدد ${buildStockItemLabel(findStockItemById(m.item))||'قلم حذف‌شده'}`).join('\n');
  if(!await confirmDialog(`این خروج کامل به انبار برگردد؟${L[0].refName?'\nبیمار: '+L[0].refName:''}\n${what}`,'برگشت',true,'برگشت خروج کالا'))return;
  t.disabled=true;try{await api('invMove',{type:'back',cid,by:readStockRecorderName(),sendId:uuid()},{timeout:15000,tries:2});toast('خروج به انبار برگشت.')}catch(e){toast(e.message,1)}finally{t.disabled=false}await pollInv(true)}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;
  if(t.id==='invOut'){openStockIssue();return}if(t.dataset.ixback){takeBackStockIssue(t.dataset.ixback,t);return}
  if(!t.closest('#i2In'))return;if(t.id==='ixClose'){closeInventorySheet();return}if(t.id==='ixSave'){saveStockIssue(t);return}
  if(t.dataset.ixadd!==undefined){const c=listIssueItemChoices().find(x=>x.key===t.dataset.ixadd);if(!c)return;const h=stockIssue.lines.find(l=>l.key===c.key);if(h)h.n=(h.n||0)+1;else stockIssue.lines.push(Object.assign({n:1},c));stockIssue.q='';$('ixQ').value='';renderIssueChoices();renderIssueLines();$('ixMsg').textContent='';return}
  if(t.dataset.ixs){const [i,d]=t.dataset.ixs.split(':').map(Number),l=stockIssue.lines[i];if(l){l.n=Math.max(1,(l.n||0)+d);document.querySelector(`[data-ixn="${i}"]`).value=toPersianDigits(l.n);updateIssueLineWarning(i)}return}
  if(t.dataset.ixdel!==undefined){stockIssue.lines.splice(+t.dataset.ixdel,1);renderIssueLines();return}
  if(t.dataset.ixp){stockIssue.plan={id:t.dataset.ixp,name:t.dataset.n,file:t.dataset.f};renderIssuePatient();return}
  if(t.id==='ixPDel'){stockIssue.plan=null;renderIssuePatient();$('ixP').focus()}});
{let wait=0;document.addEventListener('input',e=>{const t=e.target;if(!t||!t.closest||!t.closest('#i2In'))return;
  if(t.id==='ixQ'){stockIssue.q=t.value;renderIssueChoices();return}
  if(t.dataset.ixn!==undefined){const l=stockIssue.lines[+t.dataset.ixn];if(l){l.n=parseInt(toEnglishDigits(t.value).replace(/[^\d]/g,''),10)||0;updateIssueLineWarning(+t.dataset.ixn)}return}
  if(t.id!=='ixP')return;clearTimeout(wait);const q=toEnglishDigits(t.value).trim(),my=++stockIssue.pseq;
  wait=setTimeout(async()=>{const box=$('ixPRes');if(!box)return;if(q.length<2){box.innerHTML='';return}box.innerHTML='<p class="note">در حال جستجو…</p>';
    try{const r=await api('nt3',{op:'find',q});if(my!==stockIssue.pseq||!$('ixPRes'))return;const L=r.items||[];
      $('ixPRes').innerHTML=L.length?L.map(x=>`<button type="button" class="nt3row" data-ixp="${esc(x.id)}" data-n="${esc(x.name||'')}" data-f="${esc(x.file||'')}"><b>${esc(x.name||'—')}</b><small>${x.file?'پرونده '+esc(toPersianDigits(x.file)):'بدون شماره پرونده'}</small></button>`).join(''):'<p class="note">بیماری با این مشخصات پیدا نشد.</p>'}
    catch(err){if(my===stockIssue.pseq&&$('ixPRes'))$('ixPRes').innerHTML=`<p class="msg err">${esc(err.message)}</p>`}},300)})}
