/* ---------- inventory (انبار) ---------- */
const inventoryState={ver:'',items:[],moves:[],usage:[],loaded:false,seg:'fix',low:false,busy:false,cur:null,kind:'fix',mvType:'in'};
const INV_SUG=['پودر استخوان','ممبران','نخ بخیه','تگ','کیت CGF','کارپول بی‌حسی','تیغ بیستوری','سرنگ','گاز استریل','اباتمنت'];
const STOCK_KIND_LABELS={fix:'فیکسچر',heal:'هیلینگ',cover:'کاور',other:'مواد مصرفی'};
const canEditInventory=()=>currentRole==='inventory';
const formatStockNoteHtml=t=>esc(t||'').replace(/دندان (UR|UL|LR|LL)(\d)/g,(m,q,n)=>'دندان '+toothTxt([q+n]));
const normalizeSizeKey=v=>{const t=toEnglishDigits(v).trim().replace(/[\/٫,]/g,'.');const f=parseFloat(t);return isFinite(f)&&/^[\d.]+$/.test(t)?String(f):t.toLowerCase().replace(/[×*]/g,'x').replace(/\s/g,'')};
/* one brand however it was typed: letter case, repeated spaces and Persian digits do not count (the server's normalizeText) */
const normalizeBrandText=v=>toEnglishDigits(String(v||'')).trim().replace(/\s+/g,' ').toLowerCase();
const buildImplantSystemKey=(b,s)=>normalizeBrandText(b)+'|'+normalizeBrandText(s);
/* settings catalog merged by brand + system (a system may span several rows, e.g. JD Plus Ø6 has an extra 6 mm length); dl = lengths of each diameter */
let CATM_SRC=null,catalogSystemsCache=[];
function listCatalogSystems(){const c=settings.catalog||[];if(c===CATM_SRC)return catalogSystemsCache;const m=new Map(),srt=a=>a.sort((x,y)=>parseFloat(x)-parseFloat(y)||String(x).localeCompare(y)),put=(a,v)=>{if(!a.includes(v))a.push(v)};
  c.forEach(x=>{const k=buildImplantSystemKey(x.b,x.sys);let o=m.get(k);if(!o){o={g:x.g,b:x.b,sys:x.sys,d:[],l:[],h:[],dl:{},off:1};m.set(k,o)}if(!x.off)o.off=0;/* off: every row of it is turned off */
    (x.d||[]).forEach(d=>{put(o.d,d);const L=o.dl[d]=o.dl[d]||[];(x.l||[]).forEach(l=>put(L,l))});(x.l||[]).forEach(l=>put(o.l,l));(x.h||[]).forEach(h=>put(o.h,h))});
  catalogSystemsCache=[...m.values()].map(o=>{srt(o.d);srt(o.l);Object.values(o.dl).forEach(srt);return o});CATM_SRC=c;return catalogSystemsCache}
const listLengthsForDiameter=(c,d)=>c?((d&&c.dl[d])||c.l):null;
function getStockLevelState(i){const q=Number(i.qty)||0,mn=Number(i.min)||0;return q<0?'neg':q===0?'out':(mn&&q<=mn)?'low':'ok'}
function buildStockItemLabel(i){if(!i)return '';if(i.kind==='other'||i.kind==='gen')return i.name;const bs=[i.b,i.sys].filter(Boolean).join(' ');
  return i.kind==='fix'?`${bs}، Ø${i.d} × ${i.l}`:`${STOCK_KIND_LABELS[i.kind]} ${bs}، ${i.d}`}
function getUsageCountByItem(){const m={};(inventoryState.usage||[]).forEach(u=>m[u.item]=Number(u.n)||0);return m}
async function pollInv(force){if(!currentRole||inventoryState.busy||!HAS_SERVER)return;if(!force&&document.hidden)return;inventoryState.busy=true;
  try{const j=await api('invGet',{ver:force?'':inventoryState.ver},{prio:'poll'});setInvLive(true);if(j&&!j.same&&j.items){Object.assign(inventoryState,{ver:j.ver,items:j.items,moves:j.moves||[],usage:j.usage||[],sups:j.sups||[],price:!!j.price,loaded:true,role:currentRole/* prices are only in some roles' answers */});renderInv();if(inventoryState.cur)refreshInvSheet()}}
  catch(e){if(e.message!=='aborted')setInvLive(false)}finally{inventoryState.busy=false}}
function setInvLive(ok){const el=$('iLive');if(!el)return;el.classList.toggle('off',!ok);el.textContent=ok?'زنده':'اتصال قطع است؛ دوباره تلاش می‌شود…'}
function updateInventoryBadge(){const n=inventoryState.items.filter(i=>{const s=getStockLevelState(i);return s==='low'||s==='out'||s==='neg'}).filter(i=>Number(i.min)||Number(i.qty)<0).length;const b=$('invBadge');b.hidden=!n||!['inventory','consultant','manager'].includes(currentRole);b.textContent=formatNumber(n)}
function buildFixtureSystems(){const map=new Map();const add=(M,v)=>{const k=normalizeSizeKey(v);if(k&&!M.has(k))M.set(k,toEnglishDigits(v).trim())};
  (settings.catalog||[]).forEach(c=>{const k=buildImplantSystemKey(c.b,c.sys);if(!map.has(k))map.set(k,{b:c.b,sys:c.sys,d:new Map(),l:new Map(),items:{},ok:new Set()});const s=map.get(k);(c.d||[]).forEach(v=>add(s.d,v));(c.l||[]).forEach(v=>add(s.l,v));(c.d||[]).forEach(d=>(c.l||[]).forEach(l=>s.ok.add(normalizeSizeKey(d)+'x'+normalizeSizeKey(l))))});
  inventoryState.items.filter(i=>i.kind==='fix').forEach(i=>{const k=buildImplantSystemKey(i.b,i.sys);if(!map.has(k))map.set(k,{b:i.b,sys:i.sys,d:new Map(),l:new Map(),items:{}});const s=map.get(k);add(s.d,i.d);add(s.l,i.l);s.items[normalizeSizeKey(i.d)+'x'+normalizeSizeKey(i.l)]=i});
  const srt=M=>[...M.values()].sort((x,y)=>parseFloat(x)-parseFloat(y)||String(x).localeCompare(y));
  return [...map.values()].map(s=>({...s,d:srt(s.d),l:srt(s.l)}))}
function renderInv(){if($('viewInv').hidden&&currentRole!=='inventory'){updateInventoryBadge();return}updateInventoryBadge();updateInventoryTabs();
  const U=getUsageCountByItem(),it=inventoryState.items;
  const fixQ=it.filter(i=>i.kind==='fix').reduce((a,i)=>a+Math.max(0,Number(i.qty)||0),0);
  const low=it.filter(i=>getStockLevelState(i)==='low').length,out=it.filter(i=>(getStockLevelState(i)==='out'&&Number(i.min))||getStockLevelState(i)==='neg').length;
  const used=Object.values(U).reduce((a,n)=>a+n,0);
  $('invKpis').innerHTML=`<div class="kpi"><b>${formatNumber(fixQ)}</b><span>فیکسچر در انبار</span></div>
    <button type="button" class="kpi low" data-ikpi="low" aria-pressed="${inventoryState.low}"><b>${formatNumber(low)}</b><span>رو به اتمام</span></button>
    <button type="button" class="kpi out" data-ikpi="low" aria-pressed="${inventoryState.low}"><b>${formatNumber(out)}</b><span>تمام‌شده</span></button>
    <div class="kpi"><b>${formatNumber(used)}</b><span>مصرف ۳۰ روز اخیر</span></div>${inventoryState.price?`<div class="kpi"><b>${formatNumber(it.reduce((a,i)=>a+(i.avg!=null?Math.round(i.avg*Math.max(0,(Number(i.qty)||0)-(Number(i.cq)||0))):0),0))}</b><span>ارزش انبار (تومان)</span></div>`:''}`;
  document.querySelectorAll('[data-iseg]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.iseg===inventoryState.seg));$('invLow').setAttribute('aria-pressed',inventoryState.low);
  $('invTools').hidden=inventoryState.seg==='log'||!!EXTRA_INVENTORY_TABS[inventoryState.seg];$('invAdd').hidden=$('invOut').hidden=!canEditInventory()||$('viewInv').hidden;
  const q=toEnglishDigits($('invQ').value.trim()).toLowerCase(),match=s=>!q||toEnglishDigits(s).toLowerCase().includes(q);
  const B=$('invBody');
  if(!inventoryState.loaded){B.innerHTML='<div class="empty">در حال بارگذاری انبار…</div>';return}
  if(EXTRA_INVENTORY_TABS[inventoryState.seg]){renderExtraInventoryTab(B);return}if(['rep','cnt','po','ifin','icat'].includes(inventoryState.seg)){renderInventoryTab(B);return}
  if(inventoryState.seg==='fix'){const sys=buildFixtureSystems().filter(s=>match(s.b+' '+s.sys));
    if(!sys.length){B.innerHTML=`<div class="empty">${q?'نتیجه‌ای پیدا نشد.':'هنوز فیکسچری ثبت نشده.'+(canEditInventory()?' با «ورود کالا» اولین فیکسچرها را وارد کنید.':'')}${!(settings.catalog||[]).length?'<br>برای دیدن جدول کامل سایزها، برندها و سایزها را در «تنظیمات» وارد کنید.':''}</div>`;return}
    const top=it.filter(i=>U[i.id]).sort((a,b)=>U[b.id]-U[a.id]).slice(0,8),mx=top.length?U[top[0].id]:1;
    B.innerHTML=sys.map(s=>{const tot=Object.values(s.items).reduce((a,i)=>a+(Number(i.qty)||0),0);
      let rows=s.d.map(d=>{const cells=s.l.map(l=>{const i=s.items[normalizeSizeKey(d)+'x'+normalizeSizeKey(l)];if(!i&&s.ok&&s.ok.size&&!s.ok.has(normalizeSizeKey(d)+'x'+normalizeSizeKey(l)))return '<td></td>';if(inventoryState.low&&!(i&&['low','out','neg'].includes(getStockLevelState(i))))return `<td><span class="cell none" aria-hidden="true"></span></td>`;
        const st=i?getStockLevelState(i):'none';return `<td><button type="button" class="cell ${st}" data-icell="${esc(s.b)}|${esc(s.sys)}|${esc(d)}|${esc(l)}" title="Ø${esc(d)} × ${esc(l)}">${i?formatNumber(Number(i.qty)||0):'·'}</button></td>`}).join('');
        return `<tr><th class="r">Ø${esc(d)}</th>${cells}</tr>`}).join('');
      return `<section class="sys"><div class="sys-h"><div><b>${esc(s.b)}</b> <small>${esc(s.sys||'')}</small></div><span class="tot">${formatNumber(tot)} عدد</span></div>
        <div class="mx"><table><thead><tr><th title="قطر / طول">Ø \\ L</th>${s.l.map(l=>`<th class="c">${esc(l)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div></section>`}).join('')+
      `<div class="mxlegend"><span><i style="background:var(--ok-soft);border:1px solid var(--ok)"></i>موجود</span><span><i style="background:var(--warn-soft);border:1px solid var(--warn)"></i>رو به اتمام (کمتر از حداقل)</span><span><i style="background:var(--bad-soft);border:1px solid var(--bad)"></i>تمام شده</span><span>ردیف‌ها قطر و ستون‌ها طول فیکسچر (mm)</span></div>`+
      (top.length?`<section class="sys"><div class="sys-h"><b>پرمصرف‌ترین‌ها در ۳۰ روز اخیر</b></div><div class="usage">${top.map(i=>`<div class="ubar"><span>${esc(buildStockItemLabel(i))}</span><i style="width:${Math.max(4,U[i.id]/mx*100)}%"></i><b>${formatNumber(U[i.id])}</b></div>`).join('')}</div></section>`:'');
    return}
  if(inventoryState.seg==='acc'){const list=it.filter(i=>i.kind!=='fix'&&match(buildStockItemLabel(i))&&(!inventoryState.low||['low','out','neg'].includes(getStockLevelState(i))));
    const grp=[['heal','هیلینگ و کاور',x=>x.kind==='heal'||x.kind==='cover'],['other','مواد مصرفی',x=>x.kind==='other']];
    const html=grp.map(([k,t,f])=>{const g=list.filter(f).sort((a,b)=>buildStockItemLabel(a).localeCompare(buildStockItemLabel(b),'fa'));if(!g.length)return '';
      return `<section class="sys"><div class="sys-h"><b>${t}</b><span class="tot">${formatNumber(g.length)} قلم</span></div>${g.map(i=>{const st=getStockLevelState(i);
        return `<button type="button" class="irow" data-iitem="${esc(i.id)}"><span class="nm"><b>${esc(buildStockItemLabel(i))}</b><small>${Number(i.min)?'حداقل موجودی '+formatNumber(i.min):'حداقل موجودی تعیین نشده'}${U[i.id]?'، مصرف ۳۰ روز: '+formatNumber(U[i.id]):''}${inventoryState.price&&i.avg!=null?'، میانگین بها: '+formatNumber(i.avg)+' تومان':''}</small></span><span class="qty ${st==='neg'?'out':st}">${formatNumber(Number(i.qty)||0)}<small>${esc(i.unit||'عدد')}</small></span></button>`}).join('')}</section>`}).join('');
    B.innerHTML=html||`<div class="empty">${q||inventoryState.low?'موردی پیدا نشد.':'هنوز قلمی ثبت نشده.'+(canEditInventory()?' با «ورود کالا» هیلینگ، کاور یا مواد مصرفی را اضافه کنید.':'')}</div>`;return}
  const byId=Object.fromEntries(it.map(i=>[i.id,i]));
  B.innerHTML=inventoryState.moves.length?`<section class="sys">${inventoryState.moves.slice(0,200).map(m=>{const i=byId[m.item],d=Number(m.delta)||0;
    const ic=m.type==='in'?['in','+']:m.type==='adj'?['adj','≈']:m.type==='use'?['use','−']:m.type==='out'&&d>0?['in','+']:['out','−'];
    const note=m.type==='out'&&d>0?String(m.note||'').replace(/^برگشت خروج کالا(?: — )?/,''):m.note;const what=(m.type==='out'&&d>0?'برگشت خروج':STOCK_MOVE_LABELS[m.type]||'خروج')+(inventoryState.price&&m.type==='in'&&m.price!=null?' · '+formatNumber(m.price)+' تومان':'')+(inventoryState.price&&m.sup?' · '+getSupplierName(m.sup):'')+(inventoryState.price&&m.inv?' · فاکتور '+m.inv:'');
    return `<div class="mv"><span class="ic ${ic[0]}">${ic[1]}</span><div><b>${esc(buildStockItemLabel(i)||'قلم حذف‌شده')}</b><small>${what}${m.refName?'، '+esc(m.refName):''}${note?'، '+formatStockNoteHtml(note):''}${m.by?'، '+esc(m.by):''}</small><small>${esc(formatStockMoveTime(m.at))}، موجودی بعد: ${formatNumber(Number(m.qty)||0)}</small>${buildIssueBackHtml(m)}</div><span class="d ${d>0?'p':'m'}">${d>0?'+':'−'}${formatNumber(Math.abs(d))}</span></div>`}).join('')}</section>`
    :'<div class="empty">هنوز ورود یا خروجی ثبت نشده.</div>'}
function formatStockMoveTime(iso){try{const d=new Date(iso);return d.toLocaleDateString('fa-IR-u-ca-persian',{month:'long',day:'numeric'})+' ساعت '+d.toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
/* item sheet: one existing item (or an empty fixture size from the catalog) */
function openInvItem(item,spec){inventoryState.cur=item?{id:item.id}:{spec};try{$('ivBy').value=localStorage.getItem('implantInvBy')||''}catch(e){}inventoryState.mvType='in';$('ivN').value='1';$('ivNote').value='';$('ivMsg').textContent='';refreshInvSheet();$('invSheet').hidden=false}
function refreshInvSheet(){const c=inventoryState.cur;if(!c)return;const i=c.id?inventoryState.items.find(x=>x.id===c.id):inventoryState.items.find(x=>x.kind==='fix'&&c.spec&&buildImplantSystemKey(x.b,x.sys)===buildImplantSystemKey(c.spec.b,c.spec.sys)&&normalizeSizeKey(x.d)===normalizeSizeKey(c.spec.d)&&normalizeSizeKey(x.l)===normalizeSizeKey(c.spec.l));
  if(i){c.id=i.id}const lbl=i?buildStockItemLabel(i):buildStockItemLabel(Object.assign({kind:'fix'},c.spec));const q=i?Number(i.qty)||0:0,st=i?getStockLevelState(i):'out';
  $('ivTitle').textContent=lbl;$('ivQty').textContent=formatNumber(q);$('ivQty').style.color=st==='ok'?'var(--ok)':st==='low'?'var(--warn)':'var(--bad)';
  $('ivUnit').textContent=(i&&i.unit)||'عدد';$('ivState').textContent=st==='ok'?'موجود':st==='low'?'رو به اتمام':q<0?'کسری (بیشتر از موجودی مصرف شده)':'تمام شده';
  const ed=canEditInventory();$('ivEdit').hidden=!ed;$('ivMinW').hidden=!ed||!i;if(i)$('ivMin').value=Number(i.min)||'';
  document.querySelectorAll('[data-ivt]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ivt===inventoryState.mvType));
  $('ivNLbl').textContent=inventoryState.mvType==='adj'?'تعداد شمارش‌شده در قفسه':inventoryState.mvType==='in'?'تعداد ورودی':'تعداد خروجی';renderStockMoveExtraFields(i);
  const U=getUsageCountByItem();const mv=i?inventoryState.moves.filter(m=>m.item===i.id).slice(0,12):[];
  $('ivHist').innerHTML=(i&&U[i.id]?`<p class="note">مصرف ۳۰ روز اخیر: ${formatNumber(U[i.id])}</p>`:'')+(mv.length?mv.map(m=>{const d=Number(m.delta)||0;return `<div class="mv"><span class="ic ${m.type==='in'||m.type==='out'&&d>0?'in':m.type==='adj'?'adj':'use'}">${m.type==='in'||m.type==='out'&&d>0?'+':m.type==='adj'?'≈':'−'}</span><div><b>${m.type==='in'?'ورود':m.type==='adj'?'شمارش':m.type==='use'?'مصرف در جراحی':m.type==='out'&&d>0?'برگشت خروج':'خروج'}${m.refName?'، '+esc(m.refName):''}</b><small>${esc(formatStockMoveTime(m.at))}${m.note?'، '+formatStockNoteHtml(m.note):''}${m.by?'، '+esc(m.by):''}</small>${buildIssueBackHtml(m)}</div><span class="d ${d>0?'p':'m'}">${d>0?'+':'−'}${formatNumber(Math.abs(d))}</span></div>`}).join(''):'<p class="note">هنوز ورود یا خروجی برای این قلم ثبت نشده.</p>')}
async function saveStockMove(t){const c=inventoryState.cur;if(!c)return;const m=$('ivMsg');const n=parseInt(toEnglishDigits($('ivN').value),10);
  if(!(n>=0)||(inventoryState.mvType!=='adj'&&!n)){m.className='msg err';m.textContent='تعداد را وارد کنید.';return}
  if(inventoryState.mvType==='ret'&&$('ivSup')&&!$('ivSup').value&&hasOwnAndConsignedUnits(inventoryState.items.find(x=>x.id===c.id))){m.className='msg err';m.textContent='این قلم هم کالای خودمان دارد و هم امانی؛ تأمین‌کننده را انتخاب کنید.';$('ivSup').focus();return}
  const by=readStockRecorderName();t.disabled=true;m.className='msg';m.textContent='در حال ثبت…';
  try{const p=Object.assign({type:inventoryState.mvType,n,note:$('ivNote').value.trim(),by,sendId:uuid()},readStockMoveExtraFields());if(c.id)p.item=c.id;else p.spec=Object.assign({kind:'fix'},c.spec);
    const j=await api('invMove',p,{timeout:10000,tries:2});c.id=j.id;
    const mn=$('ivMin').value.trim();const it=inventoryState.items.find(x=>x.id===j.id);if(!$('ivMinW').hidden&&it&&String(parseNumber(mn))!==String(Number(it.min)||0))await api('invItem',{id:j.id,min:parseNumber(mn)});
    toast(inventoryState.mvType==='in'?`${formatNumber(n)} عدد وارد انبار شد.`:inventoryState.mvType==='out'?`${formatNumber(n)} عدد از انبار خارج شد.`:inventoryState.mvType==='ret'?`${formatNumber(n)} عدد به تأمین‌کننده برگشت داده شد.`:inventoryState.mvType==='waste'?`${formatNumber(n)} عدد ضایعات ثبت شد.`:'موجودی اصلاح شد.');inventoryState.mvType='in';$('ivN').value='1';$('ivNote').value='';m.textContent='';await pollInv(true);refreshInvSheet()}
  catch(e){m.className='msg err';m.textContent=e.message}finally{t.disabled=false}}
async function saveMinimumStock(t){const c=inventoryState.cur;if(!c||!c.id)return;t.disabled=true;try{await api('invItem',{id:c.id,min:parseNumber($('ivMin').value)});toast('حداقل موجودی ذخیره شد.');await pollInv(true)}catch(e){$('ivMsg').className='msg err';$('ivMsg').textContent=e.message}finally{t.disabled=false}}
function readStockRecorderName(){const v=$('ivBy')?$('ivBy').value.trim():'';try{if(v)localStorage.setItem('implantInvBy',v)}catch(e){}return v||(()=>{try{return localStorage.getItem('implantInvBy')||''}catch(e){return ''}})()}
/* new stock sheet */
function openInvNew(){inventoryState.kind='fix';$('inMsg').textContent='';$('in_n').value='1';$('in_note').value='';['in_b','in_sys','in_d','in_l','in_hs','in_name'].forEach(id=>$(id).value='');$('in_unit').value='عدد';
  $('in_cat').innerHTML=(listCatalogSystems().length?'<option value="">— انتخاب کنید —</option>'+listCatalogSystems().map((c,i)=>`<option value="${i}">${esc(c.b+(c.sys?' '+c.sys:''))}</option>`).join(''):'')+'<option value="m">سایر (نوشتن دستی)</option>';
  $('in_cat').value=listCatalogSystems().length?'':'m';$('in_sug').innerHTML=INV_SUG.map(s=>`<button type="button" class="chip" data-isug="${esc(s)}">${esc(s)}</button>`).join('');
  try{$('in_by').value=localStorage.getItem('implantInvBy')||''}catch(e){}syncNewStockForm();$('invMvSheet').hidden=false}
function syncNewStockForm(){const k=inventoryState.kind,c=listCatalogSystems()[$('in_cat').value];document.querySelectorAll('[data-ikind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ikind===k));
  $('in_catW').hidden=k==='other';$('in_manW').hidden=k==='other'||!!c;$('in_fixW').hidden=k!=='fix';$('in_hsW').hidden=k==='fix'||k==='other';$('in_othW').hidden=k!=='other';
  const fill=(S,I,vals)=>{const has=c&&vals&&vals.length;S.hidden=!has;I.hidden=!!has;if(has){const v=S.value;S.innerHTML='<option value="">—</option>'+vals.map(x=>`<option${v===x?' selected':''}>${esc(x)}</option>`).join('')}};
  fill($('in_dS'),$('in_d'),c&&c.d);const idv=$('in_dS').hidden?toEnglishDigits($('in_d').value).trim():$('in_dS').value;fill($('in_lS'),$('in_l'),listLengthsForDiameter(c,idv));fill($('in_hS'),$('in_hs'),c&&c.h)}
async function saveNewStockItem(t){const m=$('inMsg'),k=inventoryState.kind,c=listCatalogSystems()[$('in_cat').value];const pv=(S,I)=>S.hidden?toEnglishDigits(I.value).trim():S.value;
  const spec={kind:k,b:c?c.b:$('in_b').value.trim(),sys:c?c.sys:$('in_sys').value.trim(),d:k==='fix'?pv($('in_dS'),$('in_d')):pv($('in_hS'),$('in_hs')),l:pv($('in_lS'),$('in_l')),name:$('in_name').value.trim(),unit:$('in_unit').value.trim()};
  const n=parseInt(toEnglishDigits($('in_n').value),10);
  const err=k==='other'?(!spec.name&&'نام قلم را بنویسید.'):(!spec.b?'برند را انتخاب کنید.':k==='fix'&&(!spec.d||!spec.l)?'قطر و طول فیکسچر را انتخاب کنید.':k!=='fix'&&!spec.d?'سایز را وارد کنید.':'');
  if(err){m.className='msg err';m.textContent=err;return}if(!(n>0)){m.className='msg err';m.textContent='تعداد را وارد کنید.';return}
  const by=$('in_by').value.trim();try{localStorage.setItem('implantInvBy',by)}catch(e){}
  t.disabled=true;m.className='msg';m.textContent='در حال ثبت…';
  try{await api('invMove',{type:'in',n,spec,note:$('in_note').value.trim(),by,sendId:uuid()},{timeout:10000,tries:2});
    toast(`${formatNumber(n)} عدد ${buildStockItemLabel(Object.assign({},spec))} وارد انبار شد.`);$('invMvSheet').hidden=true;inventoryState.seg=k==='fix'?'fix':'acc';await pollInv(true)}
  catch(e){m.className='msg err';m.textContent=e.message}finally{t.disabled=false}}
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.id==='tabInv'){if(planFormDirty&&!t.dataset.armed){t.dataset.armed='1';alertMsg('تغییرات این فرم ذخیره نشده. برای رفتن به انبار دوباره بزنید.');setTimeout(()=>delete t.dataset.armed,4000);return}delete t.dataset.armed;showView('inv');renderInv();pollInv(true);return}
  if(t.dataset.iseg){inventoryState.seg=t.dataset.iseg;renderInv();return}
  if(t.id==='invLow'||t.dataset.ikpi){inventoryState.low=!inventoryState.low;if(inventoryState.low&&inventoryState.seg==='log')inventoryState.seg='fix';renderInv();return}
  if(t.dataset.icell){const [b,sys,d,l]=t.dataset.icell.split('|');const s=buildFixtureSystems().find(x=>buildImplantSystemKey(x.b,x.sys)===buildImplantSystemKey(b,sys));const i=s&&s.items[normalizeSizeKey(d)+'x'+normalizeSizeKey(l)];openInvItem(i||null,i?null:{b,sys,d,l});return}
  if(t.dataset.iitem){openInvItem(inventoryState.items.find(x=>x.id===t.dataset.iitem),null);return}
  if(t.dataset.ivt){inventoryState.mvType=t.dataset.ivt;if(inventoryState.mvType==='adj'){const i=inventoryState.items.find(x=>inventoryState.cur&&x.id===inventoryState.cur.id);$('ivN').value=i?Math.max(0,Number(i.qty)||0):0}else $('ivN').value='1';refreshInvSheet();return}
  if(t.dataset.ivs){const v=(parseInt(toEnglishDigits($('ivN').value),10)||0)+Number(t.dataset.ivs);$('ivN').value=Math.max(0,v);return}
  if(t.dataset.ins){const v=(parseInt(toEnglishDigits($('in_n').value),10)||0)+Number(t.dataset.ins);$('in_n').value=Math.max(1,v);return}
  if(t.id==='ivSave'){saveStockMove(t);return}if(t.id==='ivMinSave'){saveMinimumStock(t);return}if(t.id==='ivClose'){inventoryState.cur=null;$('invSheet').hidden=true;return}
  if(t.id==='invAdd'){openStockReceipt();return}if(t.id==='inClose'){$('invMvSheet').hidden=true;return}if(t.id==='inSave'){saveNewStockItem(t);return}
  if(t.dataset.ikind){inventoryState.kind=t.dataset.ikind;syncNewStockForm();return}
  if(t.dataset.isug){$('in_name').value=t.dataset.isug;return}});
document.addEventListener('change',e=>{if(e.target.id==='in_cat')syncNewStockForm()});
document.addEventListener('input',e=>{if(e.target.id==='invQ')renderInv()});
setInterval(()=>{if(currentRole&&HAS_SERVER&&(!$('viewInv').hidden||currentRole==='inventory'))pollInv(false)},4000);
