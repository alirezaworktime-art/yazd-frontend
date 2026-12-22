
/* ---------- m27 (owner, 2026-11-13): «برون‌سپاری دپارتمان» like the lab's own site — from the row menu of the workbench, a badge on the row, and the list «دپارتمان‌های برون‌سپاری‌شده» ---------- */
try{L5MENU[1].items.push(['o/outs','دپارتمان‌های برون‌سپاری‌شده']);L5T['o/outs']='دپارتمان‌های برون‌سپاری‌شده'}catch(e){}
const m27Can=()=>{const me=L2.me||{};return l5Sup()||!!me.recep};
const m27O=(x,sid)=>{const o=x&&x.data&&x.data.outs&&x.data.outs[sid];return o&&o.st==='out'?o:null};
let M27C=[];
async function outsourceLabStep(lid,sid){const x=LB.items.find(i=>i.id===lid),s=x&&(x.steps||[]).find(v=>v.id===sid);if(!s)return;const ms=$('l6MenuSh');if(ms)ms.hidden=true;
  const r=await labAskDialog(`برون‌سپاری «${s.dname}» — #${l2No(x.no)} ${x.name}`,[{k:'co',l:'نام شرکت / لابراتوار بیرونی',v:M27C[0]||'',full:1},{k:'note',l:'توضیح (اختیاری)',type:'textarea',full:1}],'ثبت برون‌سپاری');if(!r)return;
  try{await api('lab5',{op:'out',lid,sid,co:r.co||'',note:r.note||''});if(r.co)M27C=[r.co.trim()].concat(M27C.filter(c=>c!==r.co.trim())).slice(0,5);l6Done('برون‌سپاری ثبت شد.')}catch(e){toast(e.message,1)}}
async function m27Back(lid,sid,after){const ms=$('l6MenuSh');if(ms)ms.hidden=true;const ok=await uxAsk({title:'برگشت از برون‌سپاری',msg:'این مرحله از برون‌سپاری برگشته ثبت شود؟ (مرحله خودش تکمیل نمی‌شود.)',ok:'بله، برگشته',cancel:'نه'});if(!ok)return;
  try{await api('lab5',{op:'outBack',lid,sid});if(after)after();else l6Done('برگشت از برون‌سپاری ثبت شد.')}catch(e){toast(e.message,1)}}
/* workbench: badge in the department cell */
function decorateLabOutsourceButtons(){try{const V=$('viewLab');if(!V)return;V.querySelectorAll('[data-l6b="more"]').forEach(b=>{const tr=b.closest('tr');if(!tr||tr.querySelector('.m27o'))return;const x=LB.items.find(i=>i.id===b.dataset.lid),o=m27O(x,b.dataset.sid);if(!o)return;const tb=tr.closest('table'),ths=tb?[...tb.querySelectorAll('thead th')]:[],i=ths.findIndex(t=>t.textContent.includes('دپارتمان')),td=(i>=0&&tr.children[i])||b.closest('td');
  td.insertAdjacentHTML('beforeend',` <span class="pill wait m27o" title="${esc(o.note||'')}">برون‌سپاری: ${esc(o.co)}</span>`)})}catch(e){}}
function renderLab__8(){const r=renderLab__7.apply(this,arguments);try{Promise.resolve(r).then(()=>{setTimeout(decorateLabOutsourceButtons,40);setTimeout(decorateLabOutsourceButtons,600)})}catch(e){}return r}

/* the list */
const M27L={st:'out',from:'',to:'',items:null,err:''};
async function renderLabOutsourcedList(L){if(!L)return;const draw=()=>{const I=M27L.items||[];
  /* fa1 Q: the list is drawn again by every lab poll (8 s, after any change); a filter chosen or a date typed but not yet sent with «فیلتر» is kept, with the focus */
  const P={};['m27st','m27f','m27t'].forEach(k=>{const e=L.querySelector('#'+k);if(e)P[k]=e.value});const fo=document.activeElement,fid=fo&&L.contains(fo)&&/^m27(st|f|t)$/.test(fo.id)?fo.id:'',ss=fid&&fo.selectionStart!=null?[fo.selectionStart,fo.selectionEnd]:null;
  const st='m27st' in P?P.m27st:M27L.st,fv='m27f' in P?P.m27f:l5JDate(M27L.from),tv='m27t' in P?P.m27t:l5JDate(M27L.to);
  L.innerHTML=`<div id="m27box"><div class="fields m25f"><label class="f">وضعیت<select id="m27st">${[['out','نزد شرکت بیرونی'],['back','برگشته'],['','همه']].map(([v,l])=>`<option value="${v}"${st===v?' selected':''}>${l}</option>`).join('')}</select></label><label class="f">از تاریخ<input id="m27f" inputmode="numeric" placeholder="${esc(l5JDate(tDay()))}" value="${esc(fv)}"></label><label class="f">تا تاریخ<input id="m27t" inputmode="numeric" value="${esc(tv)}"></label><div class="acts m25a"><button type="button" class="btn sm" data-m27go="1">فیلتر</button></div></div>`+
  (M27L.err?`<div class="empty">${esc(M27L.err)}</div>`:M27L.items===null?'<div class="empty">در حال بارگذاری…</div>':!I.length?'<div class="empty">موردی نیست. برون‌سپاری از «میز کار»، دکمه‌ی ☰ هر ردیف ثبت می‌شود.</div>':
  `<div class="l5tw"><table class="tbl l5t m25t m27t"><thead><tr><th>ردیف</th><th>نام شرکت</th><th>تاریخ ثبت</th><th>دپارتمان</th><th>سفارش</th><th>بیمار</th><th>ثبت‌کننده</th><th>وضعیت</th><th>توضیح</th><th></th></tr></thead><tbody>${I.map((o,i)=>`<tr><td data-l="ردیف">${fa(i+1)}</td><td data-l="نام شرکت"><b>${esc(o.co)}</b></td><td data-l="تاریخ ثبت">${esc(jd(o.at))}</td><td data-l="دپارتمان">${esc(o.dname)}</td><td data-l="سفارش" class="tnum">#${l2No(o.no)}</td><td data-l="بیمار">${esc(o.name)}<div class="meta">${esc(o.acct||o.doc||'')}</div></td><td data-l="ثبت‌کننده">${esc(o.by)}</td><td data-l="وضعیت">${o.st==='out'?'<span class="pill wait">نزد شرکت بیرونی</span>':`<span class="pill ok">برگشته</span><div class="meta">${esc(jd(o.back_at))}${o.back_by?' · '+esc(o.back_by):''}</div>`}</td><td data-l="توضیح">${esc(o.note||'—')}</td><td><div class="acts">${o.st==='out'?`<button type="button" class="btn sm ghost" data-m27lb="${esc(o.lid)}" data-sid="${esc(o.sid)}">برگشت</button>`:''}<button type="button" class="btn sm ghost" data-l4open="${esc(o.lid)}">مشاهده</button></div></td></tr>`).join('')}</tbody></table></div>`)+'</div>';
  if(fid){const e=L.querySelector('#'+fid);if(e){e.focus();if(ss)try{e.setSelectionRange(ss[0],ss[1])}catch(x){}}}};
  draw();try{const j=await api('lab5',{op:'outs',st:M27L.st,from:M27L.from,to:M27L.to});M27L.items=j.items||[];M27L.err=''}catch(e){M27L.items=[];M27L.err=e.message}if(L5.sec==='o/outs')draw()}
function renderLabOrdersList(L,view){if(view==='outs')return renderLabOutsourcedList(L);return renderLabOrdersList__1.apply(this,arguments)}

__onReady(()=>{document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('[data-m27],[data-m27go],[data-m27lb]');if(!t)return;
  if(t.dataset.m27==='out')return outsourceLabStep(t.dataset.lid,t.dataset.sid);if(t.dataset.m27==='back')return m27Back(t.dataset.lid,t.dataset.sid);
  /* fa1 Q: after «برگشت» from the list the orders are read again at once (pollLab), so the workbench card no longer shows the old «برون‌سپاری: …» badge until the next poll */
  if(t.dataset.m27lb)return m27Back(t.dataset.m27lb,t.dataset.sid,()=>{toast('برگشت ثبت شد.');M27L.items=null;renderLab();try{Promise.resolve(pollLab(true)).catch(()=>{})}catch(e){}});
  if(t.dataset.m27go){M27L.st=$('m27st').value;const f=toEn($('m27f').value.trim()),u=toEn($('m27t').value.trim());M27L.from=f?parseJ(f)||'':'';M27L.to=u?parseJ(u)||'':'';if((f&&!M27L.from)||(u&&!M27L.to)){toast('تاریخ را مثل ۱۴۰۵/۰۸/۲۲ بنویسید.',1);return}M27L.items=null;renderLab()}});});
