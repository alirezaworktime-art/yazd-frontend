MRV.funnel=(j,T)=>{const n0=(j.rows[0]||{}).n||0;const R=j.rows.map((r,i)=>Object.assign({},r,{p0:mrPct(r.n,n0),pp:i?mrPct(r.n,j.rows[i-1].n):null}));MRS.chart={title:'تعداد بیماران در هر مرحله',bars:R.map(r=>({l:r.l,v:r.n}))};
  const D=j.byDoc.map(x=>Object.assign({},x,{rate:mrPct(x.conf,x.recv)})).sort((a,b)=>b.recv-a.recv);
  return T('funnel','مسیر بیماران پذیرش‌شده در این بازه',[cS('l','مرحله'),cN('n','تعداد'),cP('p0','درصد از پذیرش'),cP('pp','درصد از مرحله‌ی قبل')],R,{})+
    T('funneld','به تفکیک پزشک',[cS('doc','پزشک',r=>r.doc||'نامشخص')].concat(j.steps.map(([k,l])=>cN(k,l)),[cP('rate','نرخ تأیید')]),D,{sum:j.steps.map(s=>s[0])})};
MRV.conv=(j,T)=>{const L=(MRG.g.find(x=>x[0]===j.g)||MRG.g[0])[1];const R=j.rows.map(x=>Object.assign({},x,{r1:mrPct(x.conf,x.recv),r2:mrPct(x.conf,x.plan),avg:x.conf?Math.round(x.val/x.conf):0})).sort((a,b)=>b.recv-a.recv);
  const t=R.reduce((a,x)=>({recv:a.recv+x.recv,plan:a.plan+x.plan,conf:a.conf+x.conf,val:a.val+x.val}),{recv:0,plan:0,conf:0,val:0});
  return `<div class="kpis">${KP('پذیرش',fa(t.recv))}${KP('طرح پزشک',fa(t.plan))}${KP('تأیید',fa(t.conf))}${KP('نرخ تأیید از طرح',i2P(mrPct(t.conf,t.plan)))}${KP('ارزش تأییدشده (تومان)',nf(t.val))}</div>`+
    T('conv','نرخ تأیید به تفکیک '+L,[cS('k',L),cN('recv','پذیرش'),cN('plan','طرح پزشک'),cN('conf','تأیید'),cP('r1','تأیید از پذیرش'),cP('r2','تأیید از طرح'),cM('val','ارزش تأییدشده'),cM('avg','میانگین ارزش هر طرح'),cN('imp','ایمپلنت طرح‌شده'),cN('surg','جراحی‌شده')],R,{sum:['recv','plan','conf','val','imp','surg'],land:true})};
MRV.lost=(j,T)=>{const tot=j.rows.reduce((a,x)=>a+x.n,0),R=j.rows.map(x=>Object.assign({},x,{sh:mrPct(x.n,tot),br:mrPct(x.back,x.n)})).sort((a,b)=>b.n-a.n);
  return T('lost','بیمارانی که طرح را نپذیرفتند (ثبت در این بازه)',[cS('k','دلیل'),cN('n','بیمار'),cP('sh','سهم'),cM('val','ارزش طرح‌ها'),cN('back','برگشتند و ادامه دادند'),cP('br','نرخ بازگشت'),cM('bval','ارزش برگشتی'),cN('wait','هنوز مردد'),cN('closed','انصراف قطعی')],R,{sum:['n','val','back','bval','wait','closed']})+
    T('lostn','بیماران مردد امروز (همه‌ی زمان‌ها)',[cS('k','دلیل'),cN('n','بیمار'),cM('val','ارزش طرح‌ها')],j.now.sort((a,b)=>b.n-a.n),{sum:['n','val']})};
MRV.times=(j,T)=>{const dc=(k,l)=>({k,l,v:r=>mrDy(r[k])});
  return T('times','فاصله‌ی مراحل (روز) — بیماران پذیرش‌شده در این بازه',[cS('l','فاصله'),cN('n','تعداد بیمار'),dc('avg','میانگین'),dc('med','میانه'),dc('min','کمترین'),dc('max','بیشترین')],j.rows,{})+
    T('timesd','میانگین روز به تفکیک پزشک',[cS('doc','پزشک',r=>r.doc||'نامشخص'),cN('n','بیمار')].concat(j.metrics.map(([k,l])=>dc(k,l))),j.byDoc.sort((a,b)=>b.n-a.n),{land:true})};
MRV.monthly=(j,T)=>{const F=['recv','conf','val','first','ses','imp','pdone','got'],M=mrByMon(j.rows,j.from,j.to,F);MRS.chart={title:'ارزش طرح‌های تأییدشده در هر ماه (تومان)',bars:M.map(m=>({l:i2MonL(m.mon),v:m.val}))};
  return T('monthly','روند ماهانه',[cMon(),cN('recv','پذیرش'),cN('conf','تأیید'),cM('val','ارزش تأییدشده'),cN('first','بیمار جراحی جدید'),cN('ses','جلسه‌ی جراحی'),cN('imp','ایمپلنت'),cN('pdone','تحویل پروتز'),cM('got','دریافتی')],M,{sum:F,land:true})};
MRV.svc=(j,T)=>T('svc','خدمات در '+fa(j.plans)+' طرح تأییدشده',[cS('l','خدمت'),cN('plans','تعداد طرح'),{k:'sh',l:'سهم از طرح‌ها',t:'p',v:r=>mrPct(r.plans,j.plans)},cN('teeth','تعداد دندان / واحد')],j.rows.sort((a,b)=>b.plans-a.plans),{});
MRV.imp=(j,T)=>{const g=j.g||'mon',L=(MRG.ig.find(x=>x[0]===g)||MRG.ig[0])[1],A={},sz=m=>[m[0],m[1]].filter(Boolean).join(' ')+' '+m[2]+'×'+m[3];
  const key={mon:(s)=>[i2Mon(s.day)],doc:s=>[s.doc||'نامشخص'],b:(s,m)=>[m[0]],sys:(s,m)=>[[m[0],m[1]].filter(Boolean).join(' ')],size:(s,m)=>[sz(m)]}[g]||(s=>[i2Mon(s.day)]);
  let ni=0;j.rows.forEach(s=>{ni+=s.imp.length;if(g==='mon'||g==='doc'){const k=key(s)[0],x=A[k]||(A[k]={k,imp:0,ses:0,pats:new Set()});x.imp+=s.imp.length;x.ses++;x.pats.add(s.pid)}
    else s.imp.forEach(m=>{const k=key(s,m)[0],x=A[k]||(A[k]={k,imp:0,ses:new Set(),pats:new Set()});x.imp++;x.ses.add(s.pid+'|'+s.day);x.pats.add(s.pid)})});
  let R=Object.values(A).map(x=>({k:x.k,imp:x.imp,ses:typeof x.ses==='number'?x.ses:x.ses.size,pats:x.pats.size}));R.forEach(x=>{x.avg=x.ses?Math.round(x.imp/x.ses*10)/10:null});
  if(g==='mon'){const M=mrMonths(j.from,j.to);R=M.map(m=>R.find(x=>x.k===m.k)||{k:m.k,imp:0,ses:0,pats:0,avg:null});MRS.chart={title:'ایمپلنت کاشته‌شده در هر ماه',bars:R.map(x=>({l:i2MonL(x.k),v:x.imp}))}}else R.sort((a,b)=>b.imp-a.imp);
  const pats=new Set(j.rows.map(s=>s.pid)).size;
  return `<div class="kpis">${KP('ایمپلنت',fa(ni))}${KP('جلسه‌ی جراحی',fa(j.rows.length))}${KP('بیمار',fa(pats))}${KP('میانگین در هر جلسه',mrDy(j.rows.length?Math.round(ni/j.rows.length*10)/10:null))}</div>`+
    T('imp','ایمپلنت به تفکیک '+L,[cS('k',L,r=>g==='mon'?i2MonL(r.k):r.k),cN('imp','ایمپلنت'),cN('ses','جلسه'),cN('pats','بیمار'),{k:'avg',l:'میانگین در هر جلسه',v:r=>mrDy(r.avg)}],R,{sum:['imp']})};
MRV.fail=(j,T)=>{const g=j.g||'b',key={b:r=>r.b,sys:r=>[r.b,r.sys].filter(Boolean).join(' '),size:r=>[r.b,r.sys].filter(Boolean).join(' ')+' '+r.d+'×'+r.l,doc:r=>r.doc||'نامشخص',sup:r=>r.supName||'نامشخص'}[g]||(r=>r.b);
  const G=i2Grp(j.rows,key,key,[['placed',()=>1],['failed'],['ttfs',r=>r.ttf||0]]).map(x=>Object.assign(x,{rate:x.placed?Math.round(x.failed/x.placed*1000)/10:0,ttf:x.failed?Math.round(x.ttfs/x.failed):null}));
  const L=(MRG.fg.find(x=>x[0]===g)||MRG.fg[0])[1];
  return `<div class="kpis">${KP('ایمپلنت کاشته‌شده',fa(j.placed))}${KP('شکست',fa(j.failed))}${KP('نرخ شکست',i2P(j.rate))}</div>`+
    T('fail','نرخ شکست به تفکیک '+L,[cS('l',L,r=>r.l||'—'),cN('placed','کاشته‌شده'),cN('failed','شکست'),cP('rate','نرخ شکست'),{k:'ttf',l:'میانگین روز تا شکست',v:r=>mrDy(r.ttf)}],G.sort((a,b)=>b.rate-a.rate||b.placed-a.placed),{sum:['placed','failed'],sub:'بر اساس تاریخ جراحی'})};
MRV.prost=(j,T)=>{const dc=(k,l)=>({k,l,v:r=>mrDy(r[k])}),C=[cN('n','تعداد'),dc('avg','میانگین روز'),dc('med','میانه'),dc('min','کمترین'),dc('max','بیشترین')];
  return T('prosts','مدت هر مرحله (مرحله‌هایی که در این بازه شروع شدند و تمام شدند)',[cS('l','مرحله')].concat(C),j.stages.sort((a,b)=>b.n-a.n),{})+
    T('prostt','کل مسیر پروتز تا تحویل (تحویل در این بازه)',[cS('l','نوع کار')].concat(C),j.types,{})+
    T('prostr','اصلاح در مرحله‌های تست',[cS('l','مرحله'),cN('pl','بیمار با اصلاح'),cN('n','دفعات اصلاح')],j.redo.sort((a,b)=>b.n-a.n),{sum:['pl','n']})};
MRV.prosnow=(j,T)=>{const tys=Object.entries(j.types||{});return `<div class="kpis">${KP('بیمار در مسیر پروتز',fa(j.rows.reduce((a,x)=>a+x.n,0)))}${KP('مشکل باز بعد از تحویل',fa(j.repairOpen||0))}</div>`+
  T('prosnow','بیماران در هر مرحله (امروز)',[cS('l','مرحله'),cN('n','بیمار'),{k:'avg',l:'میانگین روز در این مرحله',v:r=>mrDy(r.avg)},cN('d30','بیش از ۳۰ روز'),cN('d60','بیش از ۶۰ روز'),cN('d90','بیش از ۹۰ روز')].concat(tys.map(([k,l])=>cN('t_'+k,l))),j.rows.sort((a,b)=>b.n-a.n),{sum:['n','d30','d60','d90'].concat(tys.map(([k])=>'t_'+k)),land:true})};
MRV.lab=(j,T)=>{const F=['n','done','cancel','open','ready','ontime','redo','late','tsum','tn'],M=mrByMon(j.rows,j.from,j.to,F).map(m=>Object.assign(m,{op:mrPct(m.ontime,m.ready),avg:m.tn?Math.round(m.tsum/m.tn*10)/10:null})),t=j.turn||{};
  return `<div class="kpis">${KP('سفارش',fa(j.rows.reduce((a,x)=>a+x.n,0)))}${KP('میانگین روز تا آماده شدن',mrDy(t.avg))}${KP('میانه',mrDy(t.med))}${KP('دیرکرد باز امروز',fa(j.rows.reduce((a,x)=>a+x.late,0)))}</div>`+
    T('lab','سفارش‌های لابراتوار (ثبت در این بازه)',[cMon(),cN('n','سفارش'),cN('ready','آماده شد'),cN('ontime','به‌موقع'),cP('op','درصد به‌موقع'),{k:'avg',l:'میانگین روز',v:r=>mrDy(r.avg)},cN('redo','با اصلاح'),cN('done','تحویل'),cN('cancel','لغو'),cN('open','باز'),cN('late','دیرکرد باز')],M,{sum:['n','ready','ontime','redo','done','cancel','open','late'],land:true})+
    T('labk','به تفکیک نوع کار',[cS('k','نوع'),cN('n','سفارش'),cN('redo','با اصلاح'),{k:'avg',l:'میانگین روز',v:r=>mrDy(r.tn?Math.round(r.tsum/r.tn*10)/10:null)}],j.kinds.sort((a,b)=>b.n-a.n),{sum:['n','redo']})};
MRV.rpr=(j,T)=>{const n=j.rows.reduce((a,x)=>a+x.n,0);return `<div class="kpis">${KP('مشکل ثبت‌شده',fa(n))}${KP('تحویل پروتز در این بازه',fa(j.delivered))}</div>`+
  T('rpr','مشکلات بعد از تحویل (ثبت در این بازه)',[cS('k','نوع مشکل'),cN('n','تعداد'),cN('fixed','حل شد'),cN('lab','سفارش دوباره‌ی لابراتوار'),cN('open','باز'),{k:'rd',l:'میانگین روز تا رفع',v:r=>mrDy(r.rn?Math.round(r.rd/r.rn*10)/10:null)},{k:'sd',l:'میانگین روز بعد از تحویل',v:r=>mrDy(r.sn?Math.round(r.sd/r.sn):null)}],j.rows.sort((a,b)=>b.n-a.n),{sum:['n','fixed','lab','open']})};
