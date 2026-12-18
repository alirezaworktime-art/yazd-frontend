
/* ---------- m25 (owner, 2026-11-13): lab order lists like the lab's own site — «مرجوع سفارش» (free / cost / who pays), status filter «مرجوعی», and «سفارشات تجدیدشده» as one row per renewal ---------- */
try{L6ST.push(['mrj','مرجوعی'])}catch(e){}
const m25Find=id=>{try{const F=(L5.list||{})[String(L5.sec||'').slice(2)];return ((F&&F.items)||[]).find(x=>x.id===id)||(LB.items||[]).find(x=>x.id===id)||null}catch(e){return null}};

{const _m=typeof l6Menu==='function'?l6Menu:null;if(_m)l6Menu=function(id){const r=_m.apply(this,arguments);Promise.resolve(r).then(()=>{try{const s=$('l6MenuSh'),box=s&&!s.hidden&&s.querySelector('.l6mbtn'),x=m25Find(id);if(!box||!x||box.querySelector('[data-m25ret],[data-m25undo]'))return;const d=x.data||{};if(d.del)return;
  if(d.mrj)box.insertAdjacentHTML('beforeend',`<button type="button" class="btn ghost" data-m25undo="${esc(id)}">لغو مرجوعی</button>`);
  else if(['ready','done'].includes(x.st))box.insertAdjacentHTML('beforeend',`<button type="button" class="btn ghost" data-m25ret="${esc(id)}">مرجوع سفارش</button>`)}catch(e){}});return r}}
async function m25Ret(id){const x=m25Find(id);if(!x)return;const d=x.data||{},an=x.acctName||d.acctName||'';const ms=$('l6MenuSh');if(ms)ms.hidden=true;
  const r=await l2Ask('مرجوع سفارش #'+l2No(x.no)+' — '+x.name,[{k:'free',l:'هزینه‌ی بازگشت رایگان',type:'select',v:'0',opts:[['0','خیر — هزینه دارد'],['1','بله — رایگان']]},{k:'cost',l:'هزینه ('+(((L5.boot||{}).set||{}).currency||'ریال')+')',type:'num',v:''},{k:'payer',l:'انتخاب پرداخت‌کننده',type:'select',v:an?'acct':'lab',opts:(an?[['acct',an]]:[]).concat([['lab','لابراتوار']])},{k:'note',l:'توضیح (اختیاری)',type:'textarea',full:1}],'ثبت مرجوعی');if(!r)return;
  try{await api('lab5',{op:'ret',lid:id,free:r.free==='1'?1:0,cost:toEn(String(r.cost||'')),payer:r.payer,note:r.note||''});l6Done('سفارش مرجوع ثبت شد.')}catch(e){toast(e.message,1)}}
async function m25Undo(id){const x=m25Find(id);if(!x)return;const ms=$('l6MenuSh');if(ms)ms.hidden=true;const ok=await uxAsk({title:'لغو مرجوعی',msg:'مرجوعی سفارش #'+l2No(x.no)+' برداشته شود؟ اگر هزینه‌ای به حساب طرف حساب رفته، آن ردیف هم باطل می‌شود.',ok:'بله، لغو شود',cancel:'نه'});if(!ok)return;
  try{await api('lab5',{op:'retUndo',lid:id});l6Done('مرجوعی سفارش لغو شد.')}catch(e){toast(e.message,1)}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest('[data-m25ret],[data-m25undo],[data-m25go],[data-m25rs]');if(!t)return;
  if(t.dataset.m25ret){m25Ret(t.dataset.m25ret);return}if(t.dataset.m25undo){m25Undo(t.dataset.m25undo);return}
  if(t.dataset.m25rs){M25R.by='';M25R.from='';M25R.to=''}else{const v=id=>(($(id)||{}).value||'').trim();M25R.by=v('m25by');M25R.from=parseJ(v('m25f'))||'';M25R.to=parseJ(v('m25t'))||''}
  m25Renewed($('m25box')&&$('m25box').parentElement)});});
/* «سفارشات تجدیدشده»: one row per renewal */
const M25R={by:'',from:'',to:'',staff:[]};
async function m25Renewed(L){if(!L)return;const draw=(body)=>{L.innerHTML=`<div id="m25box"><div class="fields m25f"><label class="f">کارمند<select id="m25by"><option value="">همه</option>${M25R.staff.map(s=>`<option${s===M25R.by?' selected':''}>${esc(s)}</option>`).join('')}</select></label><label class="f">از تاریخ<input id="m25f" inputmode="numeric" placeholder="${esc(l5JDate(tDay()))}" value="${esc(l5JDate(M25R.from))}"></label><label class="f">تا تاریخ<input id="m25t" inputmode="numeric" value="${esc(l5JDate(M25R.to))}"></label><div class="acts m25a"><button type="button" class="btn sm" data-m25go="1">فیلتر</button><button type="button" class="btn sm ghost" data-m25rs="1">بازنشانی</button></div></div>${body}</div>`};
  draw('<div class="empty">در حال بارگذاری…</div>');
  try{const j=await api('lab5',{op:'renewals',by:M25R.by,from:M25R.from,to:M25R.to});M25R.staff=j.staff||[];const R=j.items||[];
    draw(R.length?`<div class="l5tw"><table class="tbl l5t m25t"><thead><tr><th>ردیف</th><th>نام پزشک</th><th>نام بیمار</th><th>شماره سفارش</th><th>تاریخ تجدید</th><th>تجدید شده توسط</th><th>از مرحله / دلیل</th><th></th></tr></thead><tbody>${R.map((r,i)=>`<tr><td class="tnum">${fa(i+1)}</td><td>${esc(r.acct||'—')}${r.doc&&r.doc!==r.acct?`<div class="meta">${esc(r.doc)}</div>`:''}</td><td><b>${esc(r.name||'')}</b></td><td class="tnum">${r.no?l2No(r.no):'—'}</td><td>${esc(jt(r.at))}</td><td>${esc(r.by||'—')}</td><td>${esc(r.dname||'همه‌ی مراحل')}${r.reason?`<div class="meta">${esc(r.reason)}</div>`:''}</td><td><button type="button" class="btn sm ghost" data-l4open="${esc(r.lab)}">مشاهده</button></td></tr>`).join('')}</tbody></table></div><p class="meta">${fa(R.length)} تجدید</p>`:'<div class="empty">تجدیدی در این بازه ثبت نشده است.</div>')}
  catch(e){draw(`<div class="msg err">${esc(e.message)}</div>`)}}
{const _o=typeof l5Orders==='function'?l5Orders:null;if(_o)l5Orders=function(L,view){if(view==='renewed')return m25Renewed(L);return _o.apply(this,arguments)}}
