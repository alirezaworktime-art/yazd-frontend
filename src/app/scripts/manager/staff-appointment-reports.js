MRV.appt=(j,T)=>{const g=j.g||'kind',L=(MRG.ag.find(x=>x[0]===g)||MRG.ag[0])[1],A={};
  const key={kind:r=>r.kind,doc:r=>r.doc||'نامشخص',wd:r=>String((new Date(r.day+'T12:00:00Z').getUTCDay()+1)%7),mon:r=>i2Mon(r.day)}[g]||(r=>r.kind);
  j.rows.forEach(r=>{const k=key(r),x=A[k]||(A[k]={k,set:0,done:0,noshow:0,cancel:0,n:0});x[r.st]=(x[r.st]||0)+r.n;x.n+=r.n});
  let R=Object.values(A).map(x=>Object.assign(x,{rate:mrPct(x.noshow,x.done+x.noshow)}));
  if(g==='mon'){R=mrMonths(j.from,j.to).map(m=>R.find(x=>x.k===m.k)||{k:m.k,set:0,done:0,noshow:0,cancel:0,n:0,rate:null})}else if(g==='wd')R.sort((a,b)=>a.k-b.k);else R.sort((a,b)=>b.n-a.n);
  const lab=r=>g==='kind'?((j.kinds||{})[r.k]||r.k||'سایر'):g==='wd'?MRWD[+r.k]:g==='mon'?i2MonL(r.k):r.k;
  const t=R.reduce((a,x)=>({d:a.d+x.done,s:a.s+x.noshow}),{d:0,s:0});
  return `<div class="kpis">${KP('نوبت',fa(R.reduce((a,x)=>a+x.n,0)))}${KP('انجام شد',fa(t.d))}${KP('نیامد',fa(t.s))}${KP('نرخ نیامدن',i2P(mrPct(t.s,t.d+t.s)))}</div>`+
    T('appt','نوبت‌ها به تفکیک '+L,[cS('k',L,lab),cN('n','کل'),cN('done','انجام شد'),cN('noshow','نیامد'),cN('cancel','لغو'),cN('set','باز / آینده'),cP('rate','نرخ نیامدن')],R,{sum:['n','done','noshow','cancel','set'],sub:'نرخ نیامدن = نیامد ÷ (انجام شد + نیامد)'})};
MRV.heat=(j,T)=>{const hs=[];for(let h=7;h<=21;h++)hs.push(h);const R=MRWD.map((l,i)=>{const x=j.rows.find(r=>+r.k===i)||{};const o={k:i,l,n:x.n||0,hx:x['h-1']||0};hs.forEach(h=>{o['h'+h]=x['h'+h]||0});let other=o.n-hs.reduce((a,h)=>a+o['h'+h],0);o.hx=other;return o});
  return T('heat','تعداد نوبت در هر روز هفته و ساعت (بدون لغوشده‌ها)',[cS('l','روز')].concat(hs.map(h=>cN('h'+h,faD(String(h)))),[cN('hx','بی‌ساعت / سایر'),cN('n','جمع')]),R,{sum:hs.map(h=>'h'+h).concat(['hx','n']),land:true})};
MRV.task=(j,T)=>{const R=j.rows.map(x=>Object.assign({},x,{op:mrPct(x.on,x.done),lagA:x.late?Math.round(x.lag/x.late*10)/10:null})).sort((a,b)=>b.n-a.n);
  return T('task','پیگیری‌ها و تماس‌ها (موعد در این بازه)',[cS('l','نوع'),cN('n','کل'),cN('done','انجام شد'),cN('on','به‌موقع'),cP('op','درصد به‌موقع'),cN('late','با تأخیر'),{k:'lagA',l:'میانگین روز تأخیر',v:r=>mrDy(r.lagA)},cN('over','عقب‌افتاده‌ی باز'),cN('open','باز (موعد نرسیده)')],R,{sum:['n','done','on','late','over','open'],land:true})};
MRV.perf=(j,T)=>T('perf','عملکرد افراد (از روی سابقه‌ی تغییرات)',[cS('k','نام'),cS('role','نقش'),cN('n','کل ثبت‌ها'),cN('recv','پذیرش'),cN('save','ذخیره‌ی طرح'),cN('plan','ارسال طرح به مشاور'),cN('conf','تأیید طرح'),cN('pay','ثبت پرداخت'),cM('paysum','مبلغ پرداخت‌ها'),cN('appt','ثبت نوبت'),cN('apd','نوبت انجام‌شده'),cN('apn','نوبت نیامده'),cN('task','پیگیری انجام‌شده'),cN('surg','جلسه‌ی جراحی'),cN('lab','سفارش لابراتوار')],j.rows.sort((a,b)=>b.n-a.n),{sum:['n','recv','save','plan','conf','pay','paysum','appt','apd','apn','task','surg','lab'],land:true});
MRV.att=(j,T)=>T('att','حضور و ساعت کار',[cS('name','نام'),cS('role','نقش'),cN('days','روز حضور'),{k:'hrs',l:'جمع ساعت',v:r=>mrDy(r.hrs)},{k:'avg',l:'میانگین ساعت در روز',v:r=>mrDy(r.avg)},{k:'inm',l:'میانگین ورود',v:r=>mrHM(r.inm)},{k:'outm',l:'میانگین خروج',v:r=>mrHM(r.outm)},cN('noout','روز بدون ثبت خروج')],j.rows.sort((a,b)=>b.days-a.days),{sum:['days']});
MRV.asst=(j,T)=>{const F=j.fails||{};return `<div class="kpis">${KP('شکست پایه در انتظار برداشتن',fa(F.wait||0))}${KP('منتظر کاشت دوباره',fa(F.due||0))}${KP('کاشت دوباره انجام شد',fa(F.re||0))}${KP('شکست کامل (پروتز متوقف)',fa(F.open||0))}</div>`+
  T('asst','کار هر دستیار در جلسه‌های جراحی',[cS('by','دستیار'),cS('sec','بخش',r=>(SEC[r.sec]||{}).t||r.sec),cN('n','تعداد (دندان / مورد)'),cN('ses','جلسه'),cN('pl','بیمار')],(j.rows||[]).sort((a,b)=>String(a.by).localeCompare(b.by,'fa')||b.n-a.n),{sum:['n','ses']})};
/* booking reports: drawn in plan/booking-reports.js */
MRV.cl15wait=(j,T)=>waitingForSurgeryReport(j,T);
MRV.cl15unc=(j,T)=>uncoveringMonthReport(j,T);
MRV.cl15impr=(j,T)=>waitingForImpressionReport(j,T);
MRV.cl15crown=(j,T)=>crownNotDeliveredReport(j,T);
