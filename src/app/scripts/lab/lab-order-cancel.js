/* «کنسل کردن سفارش» of the order sheet: without or with an invoice, and taking the cancel back. Only for the lab supervisor; the server checks again. */
const canCancelLabOrder=(x,d)=>currentRole==='lab'&&isLabSupervisor()&&!(d||{}).del&&['new','recv','making','redo'].includes(x.st);
const drawLabCancelButtons=(x,d)=>canCancelLabOrder(x,d)?`<div class="lsf-pills lsf-pills2">${[['0','کنسل کردن سفارش بدون صدور فاکتور','lsf-orange'],['1','کنسل کردن سفارش با صدور فاکتور','lsf-brown']].map(([v,l,c])=>`<button class="btn lsf-b lsf-p ${c}" type="button" data-lcancel="${v}" data-lid="${escapeTextOrEmpty(x.id)}">${l}</button>`).join('')}</div>`:'';
const drawLabCancelNote=(x,d)=>{const c=(d||{}).cancel;if(x.st!=='cancel'||!c||((x.log||[]).filter(g=>g.st).pop()||{}).at!==c.at)return'';
  return `<div class="qwarn">این سفارش کنسل شده (${c.withInv?'با صدور فاکتور':'بدون صدور فاکتور'}): ${escapeTextOrEmpty(c.reason)} · ${escapeTextOrEmpty(c.by)} · ${escapeTextOrEmpty(formatJalaliDateTime(c.at))}${currentRole==='lab'&&isLabSupervisor()?` <button type="button" class="btn sm ghost" data-luncancel="${escapeTextOrEmpty(x.id)}">برگرداندن سفارش</button>`:''}</div>`};
async function askLabOrderCancel(lid,withInv){
  const fields=[{k:'reason',l:'دلیل کنسل',full:1,req:1}],M=[];let rows=[];
  if(withInv){const j=await api('lab5',{op:'cancelInfo',lid});rows=j.rows||[];if(!j.acct){alertMsg('اول «طرف حساب» این سفارش را در «ویرایش سفارش» تعیین کنید.');return}
    const cur=((labOrSessionState.boot||{}).set||{}).currency||'ریال',fixed=rows.filter(r=>r.fixed).reduce((s,r)=>s+r.total,0);
    if(rows.some(r=>!r.fixed))M.push(`مبلغ از حساب این سفارش یا لیست قیمت آمده است؛ می‌توانید عوضش کنید. طرف حساب: ${j.acctName||'—'}`);
    if(fixed)M.push(`${formatNumber(fixed)} ${cur} از قبل در حساب است و همان می‌ماند.`);if(j.vatPct)M.push(`مالیات ${formatNumber(j.vatPct)}٪ روی مبلغ اضافه می‌شود.`);
    rows.forEach((r,i)=>{if(!r.fixed)fields.push({k:'a'+i,l:`مبلغ ${r.title} (${cur})`+(r.dpct?` — تخفیف ${formatNumber(r.dpct)}٪ از آن کم می‌شود`:r.disc?` — تخفیف ثبت‌شده‌ی ${formatNumber(r.disc)} از آن کم می‌شود`:''),v:r.sum?formatNumber(r.sum):'',type:'num',full:1,req:1})})}
  else M.push('هیچ مبلغی در حساب مشتری نمی‌ماند.');
  /* a wrong amount or a request that fails opens the window again with everything that was typed */
  const digits=v=>/^\d+$/.test(String(v||''))?formatNumber(Number(v)):v,seen={};rows.forEach(x=>{if(!x.fixed)seen[x.key]=x.total});
  for(;;){
    const r=await askDialog({title:withInv?'کنسل سفارش با صدور فاکتور':'کنسل سفارش بدون صدور فاکتور',msg:M.join(' '),fields,ok:'کنسل شود',danger:true});if(!r)return;
    const again=m=>{M.splice(0,M.length,'ثبت نشد: '+m);fields.forEach(q=>{q.v=q.type==='num'?digits(r[q.k]):r[q.k]})};
    if(fields.some(q=>q.type==='num'&&!/^\d+$/.test(r[q.k]))){again('مبلغ را فقط با رقم بنویسید (بدون نقطه و منفی).');continue}
    const amounts={};rows.forEach((x,i)=>{if(!x.fixed)amounts[x.key]=r['a'+i]||'0'});
    try{const j=await sendLabOnce({op:'cancelOrder',lid,reason:String(r.reason).trim(),inv:withInv?1:0,amounts,seen});forgetLabSends();
      showDoneAndRefreshLab(j.same?'این سفارش قبلاً کنسل شده بود؛ چیز تازه‌ای ثبت نشد.':withInv?`سفارش کنسل شد؛ ${formatLabMoney(j.total)} در حساب ثبت شد.`:'سفارش کنسل شد؛ مبلغی ثبت نشد.');return}
    catch(x){again(x.message)}}}
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-lcancel],[data-luncancel]');if(!t||t.disabled)return;t.disabled=true;
  try{if(t.dataset.luncancel){const r=await askLabDialog('سفارش از همان‌جا که کنسل شد ادامه پیدا کند؟ مبلغ‌ها هم مثل قبل از کنسل می‌شود.',[],'برگردد');if(r){await api('lab5',{op:'uncancel',lid:t.dataset.luncancel});forgetLabSends();showDoneAndRefreshLab('سفارش برگردانده شد.')}}
    else await askLabOrderCancel(t.dataset.lid,t.dataset.lcancel==='1')}
  catch(x){alertMsg(x.message)}finally{if(t.isConnected)t.disabled=false}});
