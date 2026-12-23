/* definitions: accounts */
/* definitions: boxes */
async function editLabBox(no){const B=L5.boot,b=B.boxes.find(x=>x.no===no);if(!b)return;
  const r=await labAskDialog('جعبه‌ی '+fa(no)+(b.used?' — سفارش #'+fa(b.used):''),[{k:'note',l:'یادداشت',v:b.note||'',full:1},{k:'active',l:'وضعیت',type:'select',v:'1',opts:[['1','فعال'],['0','حذف از فهرست']]}],'ذخیره');if(!r)return;
  try{await api('lab5',r.active==='0'?{op:'boxDel',no}:{op:'boxSave',no,note:r.note});renderLab()}catch(e){alertMsg(e.message)}}

/* ===== boxes: what is in each box ===== */
function drawLabBoxes(L){const j=L8.boxJ,A=j.boxes.filter(b=>b.active),full=A.filter(b=>b.works.length),sup=l5Sup(),f=L8.boxF;
  const show=A.filter(b=>f==='all'||(f==='full'?b.works.length:!b.works.length));
  L.innerHTML=`<div class="acts l8bxbar">${sup?'<button type="button" class="btn sm main" id="l5bAdd">＋ افزودن جعبه‌ها</button>':''}<div class="seg l8bxf" role="group" aria-label="نمایش جعبه‌ها">${[['all','همه',A.length],['full','پر',full.length],['empty','خالی',A.length-full.length]].map(([k,l,n])=>`<button type="button" data-l8bf="${k}" aria-pressed="${f===k}">${l} (${fa(n)})</button>`).join('')}</div><input type="search" id="l8bq" placeholder="شماره جعبه، شماره سفارش، بیمار، پزشک" aria-label="جست‌وجوی جعبه" value="${esc(L8.boxQ)}"></div>
    <p class="note">چند کار می‌توانند در یک جعبه باشند. جعبه وقتی خالی است که هیچ کارِ بازِ آن (تا «ارسال به کلینیک») نمانده باشد.</p>
    ${j.orphan.length?`<div class="qwarn">شماره‌ی جعبه‌ی تعریف‌نشده در سفارش‌ها: ${j.orphan.map(o=>fa(o.no)+' ('+o.works.map(w=>'#'+l2No(w.no)).join('، ')+')').join(' · ')}</div>`:''}
    <div class="l8boxes">${show.map(b=>`<div class="l8bx${b.works.length?' on':''}" data-n="${esc(l8N([b.no,b.note].concat(b.works.flatMap(w=>[w.no,w.name,w.doc,w.acct])).join(' ')))}"><div class="l8bxh"><b>${fa(b.no)}</b><small>${b.works.length?fa(b.works.length)+' کار':'خالی'}</small>${sup?`<button type="button" class="btn sm ghost" data-l5box="${esc(b.no)}" aria-label="ویرایش جعبه ${esc(fa(b.no))}">✎</button>`:''}</div>${b.note?`<div class="meta">${esc(b.note)}</div>`:''}${b.works.map(w=>`<button type="button" class="l8bxw" data-l4open="${esc(w.id)}"><span class="tnum">#${l2No(w.no)}</span> <b>${esc(w.name)}</b><span class="meta">${esc([w.doc,w.acct&&w.acct!==w.doc?w.acct:''].filter(Boolean).join(' · ')||'—')}</span><span class="meta">${esc(w.cur||LST[w.st]||w.st)}</span></button>`).join('')}</div>`).join('')||'<div class="empty">جعبه‌ای با این شرط نیست.</div>'}</div>`;
  const q=$('l8bq'),flt=()=>{const v=l8N(q.value);L8.boxQ=q.value;L.querySelectorAll('.l8bx').forEach(x=>x.hidden=!!v&&!x.dataset.n.includes(v))};q.oninput=flt;if(L8.boxQ)flt();
  if($('l5bAdd'))$('l5bAdd').onclick=async()=>{const r=await labAskDialog('افزودن جعبه‌ها',[{k:'from',l:'از شماره',v:''},{k:'to',l:'تا شماره',v:''}],'افزودن');if(!r)return;try{const x=await api('lab5',{op:'boxAdd',from:l5N(r.from),to:l5N(r.to)});toast(fa(x.n)+' جعبه ثبت شد.');renderLab()}catch(e){alertMsg(e.message)}}
  try{addLabBoxBulkDelete(L)}catch(e){}}

async function renderLabBoxes(L){if(!L.querySelector('.l8boxes'))L.innerHTML='<div class="empty">در حال بارگذاری…</div>';try{L8.boxJ=await api('lab5',{op:'boxes'})}catch(e){L.innerHTML=`<div class="empty">${esc(e.message)}</div>`;return}await loadLabBootData().catch(()=>{});if(L5.boot)L5.boot.boxes=L8.boxJ.boxes;drawLabBoxes(L)}
