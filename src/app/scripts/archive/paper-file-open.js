/* lines of an older paper file (arc3–arc5 sessions + fx2 visits), priced with the tariffs stored in each session */
const A6MAP={ext:'ext',imp:'imp',gbr:'gbr1',alv:'alv1',pon:'pon',surg:'tn1',sub:'sub',aox:'aox',vip:'vip',crw:'crw',ram:'ram',ovd:'ovd',fgg:'fgg',tmp:'tmp',cbct:'cbct',anes:'anes'};
function a6Legacy(j){const d=j.data||{},a=d.arc||{},sg=j.surg||{},L=[];
  (sg.sessions||[]).filter(x=>x&&x.arc).forEach(x=>{const day=String(x.at||'').slice(0,10),S=secFrom(x.s||{});
    SECTIONS.forEach(sec=>{const pv={s:S,brand:'ko',pay:{}};if(!rowUsed(pv,sec))return;const v=S[sec.id],doc=SOLO.includes(sec.id)?(x.by||''):((x.sa||{})[sec.id]||x.asst||x.by||'');
      const teeth=Object.keys(v.sel).filter(k=>v.sel[k]&&isTooth(k)),jc=num(v.jc.U)+num(v.jc.L);
      if(sec.id==='imp'){const G={};teeth.forEach(t=>{const m=(x.imp||{})[t]||{},g=m.b?arcG(m.b):(m.g||'ko');(G[g]=G[g]||{t:[],b:m.b||''}).t.push(t)});
        Object.keys(G).forEach(g=>{const pr=num(v.bp[g])||A6PB(G[g].b);L.push({id:a6Id('l'),k:'imp',day,doc,teeth:G[g].t,n:G[g].t.length,price:pr,b:G[g].b,imp:Object.fromEntries(G[g].t.map(t=>{const m=(x.imp||{})[t]||{};return [t,{d:m.d||'',l:m.l||''}]}))})});
        if(jc)L.push({id:a6Id('l'),k:'imp',day,doc,teeth:[],n:jc,price:num(v.bp.ko)||A6PB(''),b:''});return}
      if(sec.id==='sin'){Object.keys(v.isel).filter(k=>v.isel[k]).forEach(k=>{const o=k[0]==='o';L.push({id:a6Id('l'),k:o?'sino1':'sinc1',day,doc,teeth:[],n:1,price:num(v.ip[o?'o':'c'])||A6P(o?'sin_o':'sin_c')})});return}
      const S1=blankSections();S1[sec.id]=v;let amt=0;try{const T=totals({s:S1,brand:'ko',pay:{}});amt=(T.surg.ko||0)+(T.pros||0)}catch(e){}
      let n=teeth.length+jc;if(!n)n=num(v.cnt)+Object.values(v.icnt||{}).reduce((s,c)=>s+num(c),0)+Object.keys(v.isel||{}).filter(k=>v.isel[k]).length;n=Math.max(1,n);
      const k=A6MAP[sec.id]||'oth';L.push({id:a6Id('l'),k,day,doc,teeth:A6C[k]&&A6C[k].m==='t'?teeth:[],n,price:Math.round(amt/n),txt:k==='oth'?sec.t:''})});
    if(num(x.uncN))L.push({id:a6Id('l'),k:'unc',day,doc:x.by||'',teeth:[],n:num(x.uncN),price:A6C.unc.p()})});
  (a.visits||[]).filter(v=>v&&v.cost).forEach(v=>L.push({id:a6Id('l'),k:'oth',day:v.day,doc:v.doc||ARC_DOC,teeth:[],n:1,price:num(v.cost),txt:v.svc||'مراجعه',note:v.teeth?'دندان '+v.teeth:''}));
  return L}
/* the form state of a stored file (j) or of a new one; companions = the hidden implant lines of All on X / overdenture, folded into their parent afterwards */
function buildPaperFileForm(j,companions){const d=j?j.data||{}:{},h=d.h||{},a=d.arc||{},v6=!!a.v6;
  const S={id:j?j.id:'',newId:'arc-'+uuid(),j,v6,legacy:!!j&&!v6,name:h.name||'',phone:h.phone||'',nid:h.nid||'',age:h.age||'',city:h.city||'',doc:h.doc||'',pfile:String(h.file||h.pfile||''),
    other:a.other||'',note:a.note||'',lines:[],disc:{c:{m:'a',v:''},d:{m:'a',v:''}},settled:!!a.settled,rem:a.rem==null?'':String(a.rem),pays:[],op:new Set(),last:{},
    open:false,type:'fix',stage:'imprw',dueJ:'',dueTouched:false,dirty:false,warn:''};
  if(v6){S.lines=(a.lines||[]).filter(l=>!companions.includes(l)).map(l=>Object.assign({},l,{teeth:[...(l.teeth||[])],imp:JSON.parse(JSON.stringify(l.imp||{})),b:(Object.values(l.imp||{})[0]||{}).b||''}));if(a.disc)S.disc=JSON.parse(JSON.stringify(a.disc))}
  else if(j){S.lines=a6Legacy(j);const old=d.fx4c?num(a.vt):num(j.total),sum=S.lines.reduce((s,l)=>s+a6Amt(l),0);
    if(old>sum){S.lines.push({id:a6Id('l'),k:'oth',day:S.lines.map(l=>l.day).sort()[0]||a.day||tDay(),doc:ARC_DOC,teeth:[],n:1,price:old-sum,txt:'تفاوت با جمع ثبت‌شده‌ی قبلی'});S.warn='جمع درمان‌ها با تعرفه‌های ذخیره‌شده '+fa(sum)+' بود و جمع ثبت‌شده‌ی قبلی '+fa(old)+'؛ برای این‌که مبلغ بیمار عوض نشود ردیف «تفاوت با جمع ثبت‌شده‌ی قبلی» اضافه شد. اگر لازم نیست حذفش کنید.'}
    else if(old<sum){S.disc.c={m:'a',v:String(sum-old)};S.warn='جمع درمان‌ها با تعرفه‌های ذخیره‌شده '+fa(sum)+' شد ولی جمع ثبت‌شده‌ی قبلی '+fa(old)+' است؛ اختلاف ('+fa(sum-old)+') به‌عنوان تخفیف سهم کلینیک گذاشته شد. اگر درست نیست اصلاح کنید.'}
}
  S.lines.forEach(l=>{l.dayJ=l.day?jDay(l.day):'';S.op.add(A6C[l.k]&&A6C[l.k].g||l.k);S.op.add(l.k)});
  S.pays=(j&&j.pays||[]).filter(p=>p.kind==='arc'&&p.st!=='del').map(p=>{const b=String(p.bank||''),m=p.meth||(b==='کارت'?'pos':b==='واریز بانکی'?'xfer':b==='چک'?'chq':'cash');
    return {id:p.id,day:a6Day(p.at),dayJ:jDay(a6Day(p.at)),amount:String(p.amount||''),meth:m,pos:p.pos||'',acct:m==='xfer'&&FIN1_ACC.includes(b)?b:'',bank:m==='chq'?b:'',no:p.no||'',due:p.due||'',dueJ:p.due?jDay(p.due):'',note:a6NoteOf(p.note)}});
  /* the values as loaded: the server does not let an old form undo what a colleague recorded meanwhile */
  if(j){S.h0={name:S.name,phone:S.phone,nid:S.nid,age:S.age,city:S.city,doc:S.doc,pfile:S.pfile};const U={};(j.pays||[]).forEach(p=>{U[p.id]=p.upd||''});S.pays0=S.pays.map(p=>Object.assign(a6PayOut(p),{upd:U[p.id]}))}
  return S}
/* each step reads its own part of the stored file and fills it in on S; the order matters */
function a6From(j){
  M34A={};
  const companions=companionImplantLines(j),S=buildPaperFileForm(j,companions);
  readOneSuture(S);
  joinImplantSessions(S);
  restoreOpenFlagAndStage(S,j);
  readFileDiscountAndGuideJaws(S,j);
  readDepartmentNotes(S,j);
  readImplantAndProsthesisKinds(S);
  foldCompanionImplants(S,j,companions);
  readSavedAllOnXTariffs(S,j);
  restoreFollowUpSubStage(S,j);
  readTemporaryProsthesisJaws(S);
  return S}
const a6PayOut=p=>({id:p.id,day:p.day,amount:num(p.amount),meth:p.meth,pos:p.pos,acct:p.acct,bank:p.bank,no:p.no,due:p.due,note:p.note});
const a6NoteOf=n=>{n=String(n||'');const m=/^پرداخت قبلی \([^)]*\)(?: — (.*))?$/.exec(n);return m?(m[1]||''):n};
/* a6Open — layers: archive/arc6 base + finance/arc9 (no pending radiographs) + pdf/arc10 (the doctor list is fetched again)
   + surgery/what-unsaved m4 (offers to restore an unsaved draft of this file) + archive/m51a (the repeated-file check starts again) */
function a6Open(j){M51.told = {}; M51.key = ''; M51.res = null;
  A6D = null;
  A9.pend = [];
  Promise.all([a6Meta(),ensurePos()]).catch(()=>{}).then(()=>{A6=a6From(j);A6.back=['list','queue','recep'].find(v=>{const el=$('view'+v[0].toUpperCase()+v.slice(1));return el&&!el.hidden})||'list';
  const pf=$('pfSheet');if(pf&&!pf.hidden)pf.hidden=true;show('arc6');a6Render();window.scrollTo(0,0)});
  const key = M4A6 + ROLE + ':' + ((j && j.id) || 'new');
  setTimeout(async () => { try { const x = JSON.parse(localStorage.getItem(key) || 'null'); if (!x || !A6 || m4A6Key(A6) !== key) return; if (Date.now() - x.at > 7 * 864e5) { localStorage.removeItem(key); return }
    const up = j && j.updatedAt ? Date.parse(j.updatedAt) : 0; if (up && up > x.at) { localStorage.removeItem(key); return }
    const ok = await uxConfirm('پیش‌نویس ذخیره‌نشده‌ی این پرونده (' + (x.when || '') + ') روی این دستگاه پیدا شد. بازیابی شود؟ (انصراف = پیش‌نویس پاک شود)', 'بازیابی', false, 'اطلاعات موقت');
    if (!ok) { localStorage.removeItem(key); return } const s = x.s || {}; for (const k in s) { const v = s[k]; A6[k] = v && v.__set ? new Set(v.__set) : v } A6.pays0 = s.pays0 || []; A6.dirty = true; a6Render(); toast('پیش‌نویس پرونده بازیابی شد؛ برای ثبت «ذخیره» را بزنید.') } catch (e) {} }, 900);
  m51Later(1200)}
