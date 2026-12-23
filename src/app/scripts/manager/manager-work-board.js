/* manager board */
function renderBoard(el){const td=tDay(),A=QAPPT.filter(a=>a.day===td&&a.st!=='cancel'),card=(n,s,late)=>`<div class="c" data-file="${esc(n.id||'')}" data-fname="${esc(n.name||'')}">${esc(n.name||'')}<small${late?' class="late"':''}>${s}</small></div>`;
  const col=(k,title,items,hot)=>`<div class="mbc ${MQC[k]}${hot?' hot':''}"><div class="h">${title}<span>${fa(items.length)}${hot?' !':''}</span></div>${items.slice(0,4).map(x=>card(x.n,x.s,x.late)).join('')}${items.length>4?`<div class="more">+${fa(items.length-4)} نفر</div>`:''}</div>`;
  const q=k=>QITEMS.filter(x=>x.queue===k);
  const plan=[...q('waiting').map(x=>({n:x,s:'منتظر پزشک · '+mqWait(x.queuedAt),late:mqMin(x.queuedAt)>=20})),...q('reviewing').map(x=>({n:x,s:'منتظر پزشک · '+mqWait(x.queuedAt),late:mqMin(x.queuedAt)>=20}))];
  const cons=[...q('consult').map(x=>({n:x,s:'منتظر مشاور · '+mqWait(x.consultAt||x.queuedAt),late:mqMin(x.consultAt||x.queuedAt)>=20})),...q('consulting').map(x=>({n:x,s:'نزد مشاور'}))];
  const inS=new Set(q('surgery').map(x=>x.id));
  const surg=[...q('surgery').map(x=>({n:x,s:'در اتاق جراحی · '+mqWait(x.surgAt||x.queuedAt)})),...A.filter(a=>SG_K.includes(a.kind)&&a.st==='set'&&!inS.has(a.plan)).map(a=>({n:{id:a.plan,name:a.name},s:'نوبت '+(a.time?faD(a.time):'بدون ساعت'),late:mqLate(a)>15}))];
  const chk=A.filter(a=>(CK_K.includes(a.kind)||a.kind==='uncover')&&a.st==='set').map(a=>({n:{id:a.plan,name:a.name},s:(AKL[a.kind]||'')+' · '+(a.time?faD(a.time):'بدون ساعت'),late:mqLate(a)>15}));
  const pros=A.filter(a=>AGRP.pr.includes(a.kind)&&a.st==='set').map(a=>({n:{id:a.plan,name:a.name},s:(AKL[a.kind]||'')+' · '+(a.time?faD(a.time):'بدون ساعت'),late:mqLate(a)>15}));
  const done=[...QITEMS.filter(x=>x.queue==='done'||x.queue==='surgdone'||x.queue==='surgpart').map(x=>({n:x,s:x.queue==='done'?'طرح ثبت شد':x.queue==='surgpart'?'جراحی (ادامه دارد)':'جراحی انجام شد'})),...A.filter(a=>a.st==='done').map(a=>({n:{id:a.plan,name:a.name},s:(AKL[a.kind]||'')+' ✓'}))];
  const wait=[...plan,...cons].filter(x=>x.late).length;
  el.innerHTML=`<div class="mqh"><h2>تابلوی کلینیک</h2><small>${fa(QITEMS.length+A.length)} مورد امروز${wait?' · <b style="color:var(--bad)">'+fa(wait)+' نفر بیش از ۲۰ دقیقه منتظر</b>':''}</small></div>
    <div class="mb">${col('plan','طرح درمان',plan,plan.filter(x=>x.late).length>=2)}${col('cons','مشاوره',cons,cons.filter(x=>x.late).length>=2)}${col('surg','جراحی',surg,false)}${col('chk','چکاپ و انکاوری',chk,false)}${col('pros','پروتز',pros,false)}${col('arch','تمام شد امروز',done,false)}</div>
    <div class="mbk"><div><small>نوبت‌های امروز</small><b>${fa(A.length)}</b></div><div><small>انجام‌شده</small><b>${fa(A.filter(a=>a.st==='done').length)}</b></div><div><small>نیامده</small><b>${fa(A.filter(a=>a.st==='noshow').length)}</b></div><div><small>در کلینیک الان</small><b>${fa(QITEMS.filter(x=>['waiting','reviewing','consult','consulting','surgery'].includes(x.queue)).length)}</b></div></div>
    <p class="note">جزئیات مالی در «داشبورد» و «حسابداری کامل».</p>`}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.mbc .c[data-file]');if(t&&t.dataset.file)openFile(t.dataset.file,t.dataset.fname)});
