/* finalize / doConfirm: the surgery-difference question (confirmSurgeryDiffBeforeSave) is now part of their single definitions in pdf/background-send-queue-doctor-never.js */
/* A7: storekeeper — stock ↔ surgery catalog */
const ICAT={j:null,sel:{}};
const fx6N=v=>toEn(String(v==null?'':v)).trim().replace(/\s+/g,' ').toLowerCase();
const fx6Num=v=>{const t=toEn(String(v==null?'':v)).trim().replace(/[\/٫,]/g,'.');const f=parseFloat(t);return isFinite(f)&&/^[\d.]+$/.test(t)?String(f):fx6N(t)};
function groupInventoryCatalog(){const G={};((ICAT.j||{}).cat||[]).forEach(c=>{const g=c.b+'|'+c.sys,x=G[g]||(G[g]={b:c.b,sys:c.sys,d:{}});(x.d[c.d]=x.d[c.d]||[]).push(c.l)});
  Object.values(G).forEach(x=>Object.keys(x.d).forEach(d=>x.d[d].sort((a,b)=>Number(a)-Number(b))));return G}
const fx6Lbl=(b,sys,d,l)=>[b,sys].filter(Boolean).join(' ')+(d||l?' · '+[d,l].filter(Boolean).join(' × '):'');
function guessInventoryCatalogMatch(it,G){const ks=Object.keys(G);let g=ks.find(k=>fx6N(G[k].b)===fx6N(it.b)&&fx6N(G[k].sys)===fx6N(it.sys))||ks.find(k=>fx6N(G[k].b)===fx6N(it.b))||'';let d='',l='';
  if(g){d=Object.keys(G[g].d).find(x=>fx6Num(x)===fx6Num(it.d))||'';if(d)l=G[g].d[d].find(x=>fx6Num(x)===fx6Num(it.l))||''}return {g,d,l}}
function inventoryCatalogSelectHtml(id,G){const s=ICAT.sel[id]||{},g=G[s.g],ds=g?Object.keys(g.d).sort((a,b)=>Number(a)-Number(b)):[],ls=g&&s.d&&g.d[s.d]?g.d[s.d]:[];
  const o=(v,t,on)=>'<option value="'+esc(v)+'"'+(on?' selected':'')+'>'+esc(t)+'</option>';
  return '<label>برند و سیستم<select data-fx6s="g" data-id="'+esc(id)+'">'+o('','انتخاب کنید',!s.g)+Object.keys(G).sort().map(k=>o(k,fx6Lbl(G[k].b,G[k].sys),k===s.g)).join('')+'</select></label>'
    +'<label>قطر<select data-fx6s="d" data-id="'+esc(id)+'"'+(g?'':' disabled')+'>'+o('','—',!s.d)+ds.map(v=>o(v,v,v===s.d)).join('')+'</select></label>'
    +'<label>طول<select data-fx6s="l" data-id="'+esc(id)+'"'+(s.d?'':' disabled')+'>'+o('','—',!s.l)+ls.map(v=>o(v,v,v===s.l)).join('')+'</select></label>'}
async function renderInventoryCatalogView(B,force){if(!ICAT.j||force){B.innerHTML='<div class="empty">در حال بارگذاری…</div>';try{ICAT.j=await api('invCat',{op:'list'});ICAT.sel={}}catch(e){B.innerHTML='<div class="msg err">'+esc(e.message)+'</div>';return}}drawInventoryCatalog(B)}
function drawInventoryCatalog(B){B=B||$('invBody');if(!B||!ICAT.j)return;const j=ICAT.j,G=groupInventoryCatalog();
  (j.orphans||[]).forEach(it=>{if(!ICAT.sel[it.id])ICAT.sel[it.id]=guessInventoryCatalogMatch(it,G)});
  const units=(j.orphans||[]).reduce((a,x)=>a+(Number(x.qty)||0),0);
  const row=it=>'<div class="fx6it" data-fx6it="'+esc(it.id)+'"><div class="fx6nm"><b>'+esc(fx6Lbl(it.b,it.sys,it.d,it.l))+'</b><small>موجودی: '+fa(Number(it.qty)||0)+'</small></div><div class="fx6sel">'+inventoryCatalogSelectHtml(it.id,G)+'</div><div class="fx6btn"><button class="btn sm" type="button" data-fx6map="'+esc(it.id)+'">تطبیق</button><button class="btn sm ghost" type="button" data-fx6out="'+esc(it.id)+'">خارج از فهرست</button></div></div>';
  const miss={};(j.missing||[]).forEach(c=>{const k=fx6Lbl(c.b,c.sys);(miss[k]=miss[k]||[]).push(c.d+'×'+c.l)});
  const M=ICAT.msg||{c:'',t:''};B.innerHTML='<div data-i2view="icat" class="fx6cat"><div class="msg'+(M.c?' '+M.c:'')+'" id="fx6CatMsg" role="status">'+esc(M.t)+'</div>'
    +'<section class="card"><h3>اقلام انبار که در فهرست جراحی نیستند ('+fa((j.orphans||[]).length)+' قلم، '+fa(units)+' عدد)</h3><p class="note">جراحی فقط اقلامی را از انبار کم می‌کند که برند، سیستم، قطر و طولشان با «فهرست ایمپلنت‌ها»ی تنظیمات یکی باشد. برای هر قلم ترکیب درست فهرست را انتخاب و «تطبیق» را بزنید؛ اگر همان ترکیب در انبار قلم دیگری دارد، دو قلم یکی می‌شوند. اقلامی را که در جراحی مصرف نمی‌شوند «خارج از فهرست» بزنید.</p>'
    +((j.orphans||[]).length?(j.orphans||[]).map(row).join(''):'<div class="empty">همه‌ی اقلام دارای موجودی با فهرست جراحی یکی هستند.</div>')+'<div class="btns"><button class="btn sm ghost" type="button" data-fx6ref="1">تازه کردن</button></div></section>'
    +((j.neg||[]).length?'<section class="card"><h3>اقلام فهرست با موجودی منفی</h3><p class="note">این اقلام را جراحی ساخته و از آن کم کرده، چون در انبار قلمی با همین نام نبود. معمولاً همان کالا با نام دیگری در انبار هست؛ آن قلم را در بخش بالا با همین ترکیب تطبیق دهید.</p><div class="fx6miss">'+(j.neg||[]).map(x=>esc(fx6Lbl(x.b,x.sys,x.d,x.l))+' ('+fa(Number(x.qty)||0)+')').join('، ')+'</div></section>':'')
    +((j.out||[]).length?'<section class="card"><h3>خارج از فهرست جراحی ('+fa(j.out.length)+')</h3>'+(j.out||[]).map(it=>'<div class="fx6it"><div class="fx6nm"><b>'+esc(fx6Lbl(it.b,it.sys,it.d,it.l))+'</b><small>موجودی: '+fa(Number(it.qty)||0)+'</small></div><div class="fx6btn"><button class="btn sm ghost" type="button" data-fx6in="'+esc(it.id)+'">برگرداندن به بررسی</button></div></div>').join('')+'</section>':'')
    +'<section class="card"><details><summary>ترکیب‌های فهرست جراحی که هنوز قلم انبار ندارند ('+fa((j.missing||[]).length)+')</summary><p class="note">با اولین جراحی، قلمی با موجودی منفی ساخته می‌شود. اگر این کالا را دارید، ورود انبار را با همین ترکیب ثبت کنید یا قلم موجود را تطبیق دهید.</p>'+Object.keys(miss).sort().map(k=>'<p class="fx6miss"><b>'+esc(k)+':</b> '+esc(miss[k].join('، '))+'</p>').join('')+'</details></section></div>'}
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.fx6s)return;const id=t.dataset.id,s=ICAT.sel[id]||(ICAT.sel[id]={g:'',d:'',l:''});
  if(t.dataset.fx6s==='g'){s.g=t.value;s.d='';s.l=''}else if(t.dataset.fx6s==='d'){s.d=t.value;s.l=''}else s.l=t.value;
  const box=t.closest('.fx6sel');if(box){box.innerHTML=inventoryCatalogSelectHtml(id,groupInventoryCatalog());const n=box.querySelector('[data-fx6s="'+(t.dataset.fx6s==='g'?'d':'l')+'"]');if(n&&!n.disabled&&t.dataset.fx6s!=='l')try{n.focus()}catch(x){}}});
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-fx6map],[data-fx6out],[data-fx6in],[data-fx6ref]');if(!t||!ICAT.j)return;const m=$('fx6CatMsg');
  ICAT.msg=null;if(t.dataset.fx6ref){renderInventoryCatalogView($('invBody'),true);return}
  const id=t.dataset.fx6map||t.dataset.fx6out||t.dataset.fx6in;let body;
  if(t.dataset.fx6map){const s=ICAT.sel[id]||{},g=groupInventoryCatalog()[s.g];if(!g||!s.d||!s.l){ICAT.msg={c:'err',t:'برند و سیستم، قطر و طول را انتخاب کنید.'};if(m){m.className='msg err';m.textContent=ICAT.msg.t}return}body={op:'map',item:id,b:g.b,sys:g.sys,d:s.d,l:s.l}}
  else body={op:'out',item:id,on:t.dataset.fx6out?1:0};
  t.disabled=true;try{const r=await api('invCat',Object.assign(body,{by:ROLE_LBL[ROLE]}));ICAT.msg={c:'ok',t:body.op==='map'?(r.merged?'قلم با قلم موجود همان ترکیب یکی شد.':'قلم با فهرست جراحی تطبیق داده شد.'):(body.on?'قلم خارج از فهرست جراحی علامت خورد.':'قلم به فهرست بررسی برگشت.')};ICAT.j=null;await renderInventoryCatalogView($('invBody'),true);try{pollInv(true)}catch(x){}}
  catch(err){ICAT.msg={c:'err',t:err.message};if(m){m.className='msg err';m.textContent=err.message}t.disabled=false}});
