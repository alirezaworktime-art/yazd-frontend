/* ---------- arc6: paper (archive) file editor — every treatment with its own sessions (date, doctor, teeth / count, tariff, suture),
   levels ۱/۲/۳, uncovering on the right list and «بستن هیلینگ» on the left, panels stay open, discount (clinic + doctor share),
   earlier payments with method (cash / card-to-card / POS / cheque), «حساب تسویه است» / «مانده‌ی بدهی طبق پرونده», paper file number,
   duplicate warnings, no silent change of the total; PDF of a paper file; dated payments in «مالی بیماران» ---------- */
/* the paper-file treatments: k key, t name, s side of the list (R surgery, L prosthesis, X not listed), g group with one button, m what is counted (t teeth, n number),
   u unit when it is not a tooth, p default price of one unit, hid old treatment kept only for old files. Order = order on the page.
   Levels ۲ and ۳ use their own tariff (lv_…b / lv_…c); empty = the tariff of the treatment. Closing a healing is free for the patient. */
const A6CAT=[
 {k:'ext',t:'کشیدن دندان ۱',s:'R',g:'extg',m:'t',p:()=>A6P('ext')},{k:'ext2',t:'کشیدن دندان ۲',s:'R',g:'extg',m:'t',p:()=>A6P('lv_extb')||A6P('ext')},{k:'ext3',t:'کشیدن دندان ۳',s:'R',g:'extg',m:'t',p:()=>A6P('lv_extc')||A6P('ext')},
 {k:'imp',t:'پایه ایمپلنت',s:'R',m:'t',p:l=>A6PB(l&&l.b)},
 {k:'ifail',t:'فیلد شدن ایمپلنت',s:'R',m:'t',p:()=>0},
 {k:'gbr1',t:'جراحی GBR ۱',s:'R',g:'gbr',m:'n',p:()=>A6P('gbr')},{k:'gbr2',t:'جراحی GBR ۲',s:'R',g:'gbr',m:'n',p:()=>A6P('lv_gbrb')||A6P('gbr')},{k:'gbr3',t:'جراحی GBR ۳',s:'R',g:'gbr',m:'n',p:()=>A6P('lv_gbrc')||A6P('gbr')},{k:'gbr4',t:'جراحی GBR*',s:'R',g:'gbr',m:'n',p:()=>A6P('gbr')},
 {k:'sino1',t:'سینوس لیفت باز ۱',s:'R',g:'sin',m:'n',p:()=>A6P('sin_o')},{k:'sino2',t:'سینوس لیفت باز ۲',s:'R',g:'sin',m:'n',p:()=>A6P('lv_sinob')||A6P('sin_o')},
 {k:'sinc1',t:'سینوس لیفت بسته ۱',s:'R',g:'sin',m:'n',p:()=>A6P('sin_c')},{k:'sinc2',t:'سینوس لیفت بسته ۲',s:'R',g:'sin',m:'n',p:()=>A6P('lv_sincb')||A6P('sin_c')},
 {k:'alv1',t:'آلوئولوپلاستی ۱',s:'R',g:'alv',m:'n',p:()=>A6P('alv')},{k:'alv2',t:'آلوئولوپلاستی ۲',s:'R',g:'alv',m:'n',p:()=>A6P('lv_alvb')||A6P('alv')},{k:'alv3',t:'آلوئولوپلاستی ۳',s:'R',g:'alv',m:'n',p:()=>A6P('lv_alvc')||A6P('alv')},
 {k:'hard1',t:'جراحی نسج سخت ۱',s:'R',g:'hard',m:'n',p:()=>A6P('hard'),hid:1},{k:'hard2',t:'جراحی نسج سخت ۲',s:'R',g:'hard',m:'n',p:()=>A6P('lv_hardb')||A6P('hard'),hid:1},{k:'hard3',t:'جراحی نسج سخت ۳',s:'R',g:'hard',m:'n',p:()=>A6P('lv_hardc')||A6P('hard'),hid:1},
 {k:'tn1',t:'جراحی دندان نهفته ۱',s:'R',g:'tn',m:'n',p:()=>A6P('surg_w')||A6P('surg_c')},{k:'tn2',t:'جراحی دندان نهفته ۲',s:'R',g:'tn',m:'n',p:()=>A6P('lv_tnb')||A6P('surg_w')||A6P('surg_c')},{k:'tn3',t:'جراحی دندان نهفته ۳',s:'R',g:'tn',m:'n',p:()=>A6P('lv_tnc')||A6P('surg_w')||A6P('surg_c')},
 {k:'pon',t:'پایه پونتیک',s:'R',m:'t',p:()=>A6P('pon')},
 {k:'sgd',t:'سرجیکال گاید',s:'R',m:'t',p:()=>A6P('arc_sgd')},
 {k:'sub',t:'ایمپلنت ساب‌پریوستئال',s:'R',m:'t',p:()=>A6P('sub')},
 {k:'aox',t:'All on X',s:'R',m:'t',u:'پایه',p:()=>aoxProsTariff((SET&&SET.prices)||{})},
 {k:'vip',t:'جراحی VIP / GBR',s:'R',m:'n',p:()=>A6P('vip_cgf')},
 {k:'ram',t:'پیوند استخوان بلاک راموس',s:'R',m:'t',p:()=>A6P('ram')},
 {k:'ovd',t:'اوردنچر',s:'R',m:'t',u:'فک',p:()=>A6P('ovd')||M11_OVD},
 {k:'unc',t:'آنکاوری',s:'R',m:'n',p:()=>A6P('arc_unc')||500000},
 {k:'heal',t:'بستن هیلینگ',s:'R',m:'n',p:()=>0},{k:'heal2',t:'بستن هیلینگ مجدد',s:'R',m:'n',p:()=>0},
 {k:'pros',t:'مراحل پروتز',s:'L',m:'n',p:l=>prosthesisStepDefaultPrice(l)},
 {k:'crw',t:'فقط روکش',s:'L',m:'t',p:()=>A6P('crw')},
 {k:'fgg',t:'FGG و وستیبولوپلاستی',s:'L',m:'n',p:()=>A6P('fgg')},
 {k:'tmp',t:'روکش موقت PMMA',s:'L',m:'t',p:()=>A6P('tmp')},
 {k:'esx',t:'روکش موقت Essix',s:'L',m:'n',u:'فک',p:()=>A6P('tmp_es')},{k:'dnt',t:'روکش موقت دنچر',s:'L',m:'n',u:'فک',p:()=>A6P('tmp_dn')},
 {k:'cbct',t:'CT scan',s:'L',m:'n',p:()=>A6P('cbct')},
 {k:'anes',t:'زمان بیهوشی',s:'L',m:'n',p:()=>A6P('anes')},
 {k:'oth',t:'سایر درمان‌ها',s:'L',m:'n',p:()=>0},
 {k:'reimp',t:'ایمپلنت مجدد',s:'X',m:'t',p:()=>0}];
const A6G={gbr:'جراحی GBR',sin:'سینوس لیفت',alv:'آلوئولوپلاستی',hard:'جراحی نسج سخت',tn:'جراحی دندان نهفته',extg:'نسج سخت (کشیدن دندان)'};
const A6C=Object.fromEntries(A6CAT.map(x=>[x.k,x]));
const A6SOLO={imp:1,aox:1,ovd:1,sub:1,reimp:1};
const A6M={cash:'نقد',xfer:'کارت به کارت',pos:'کارتخوان',chq:'چک'};
const A6SUT={no:'بخیه ندارد',abs:'بخیه‌ی جذبی',non:'بخیه‌ی غیرجذبی'};
const A6P=k=>{const P=(SET&&SET.prices)||{};return num((P[k]||{}).price)};
const A6PB=b=>{const P=((SET&&SET.prices)||{}).imp||{},g=b?arcG(b):'ko';return num((P.bp||{})[g]||(P.bp||{}).ko)};
let A6=null,A6D=null,A6PD='',A6PDV='';
const a6Id=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const a6Day=at=>at?tDay(new Date(at)):'';/* arc8: a text date */
const a6Lab=l=>l.k==='pros'||(l.k==='imp'&&+l.ri>0)?a13Lab(l):l.k==='oth'?(l.txt||'سایر'):(A6C[l.k]||{}).t||l.k;
const a6Amt=l=>num(l.n)*num(l.price);
function a6Meta(){if(A6D)return Promise.resolve(A6D);return api('arc6Meta').then(j=>{A6D=(j.docs||[]).filter(Boolean);return A6D}).catch(()=>{A6D=null;return arcDocs()})}
/* a6Docs — pdf/arc10 replaced the first archive/arc6 version: the settings list + the accounting doctors, a name written two ways shown once
   (a10Nm, in pdf/arc10); a6Open empties A6D so the list is fetched again on every open */
function a6Docs(cur) { const L = [], seen = new Set(), add = d => { d = String(d || '').trim(); const k = a10Nm(d); if (!d || seen.has(k)) return; seen.add(k); L.push(d) };
  (A6D || []).forEach(add); arcDocs().forEach(add); add(ARC_DOC); if (cur && !L.includes(cur)) L.push(cur); return L }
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


/* ---- render ---- */
/* the treatment buttons of one side: a retired treatment and the treatments of the other kind («فقط ایمپلنت» / «فقط پروتز») show only while the file
   has such a line; the count leaves out the hidden companion lines and takes the implant tabs of one session as one */
function a6ListBtns(side){const only=m2Only(),off=only==='i'?M2_NO_I:only==='p'?M2_NO_P:{},groups=new Set();
  const lines=A6.lines.filter(l=>{if(l.ax)return false;if(l.k!=='imp')return true;const g=m34G(l);if(groups.has(g))return false;groups.add(g);return true}),used=new Set(lines.map(l=>l.k));
  const out=[],seen={};A6CAT.filter(x=>x.s===side&&(!(x.hid||off[x.k])||used.has(x.k))).forEach(x=>{const key=x.g||x.k;if(seen[key])return;seen[key]=1;
  const n=lines.filter(l=>(A6C[l.k].g||l.k)===key).length;out.push(`<button type="button" class="chip a6b${n?' marked':''}" data-a6k="${key}" aria-pressed="${A6.op.has(key)}">${esc(x.g?A6G[x.g]:x.t)}${n?' ✓'+(n>1?fa(n):''):''}</button>`)});return out.join('')}

function a6Teeth(l){const q=(p,o)=>`<div class="a6q"><span>${p==='UR'?'بالا راست':p==='UL'?'بالا چپ':p==='LR'?'پایین راست':'پایین چپ'}</span><div>${o.map(i=>{const t=p+i,on=l.teeth.includes(t);return `<button type="button" class="a6t" data-a6t="${t}" data-l="${l.id}" aria-pressed="${on}">${i}</button>`}).join('')}</div></div>`;
  const R=[8,7,6,5,4,3,2,1],F=[1,2,3,4,5,6,7,8];return `<div class="a6tc" dir="ltr">${q('UR',R)}${q('UL',F)}${q('LR',R)}${q('LL',F)}</div>`}
function paperFileLineHtml(l,i,n){const c=A6C[l.k],money=a6Money0(),doc=a6Docs(l.doc);
  const who=`<label class="f">${A6SOLO[l.k]?'جراح':'پزشک انجام‌دهنده'} *<select data-a6f="doc" data-l="${l.id}"><option value="">انتخاب کنید</option>${doc.map(d=>`<option${d===l.doc?' selected':''}>${esc(d)}</option>`).join('')}</select></label>`;
  const cnt=c.m==='t'?`<p class="note a6tn">${l.teeth.length?'دندان‌ها: '+esc(toothTxt(l.teeth))+' · تعداد '+fa(l.teeth.length):'دندان‌ها را بزنید'}</p>`:`<label class="f a6n">تعداد${c.u?' ('+c.u+')':''} *<input data-a6f="n" data-l="${l.id}" inputmode="numeric" value="${esc(l.n?faD(String(l.n)):'')}" placeholder="۰"></label>`;
  const imp=l.k==='imp'||l.k==='sub'||l.k==='reimp'?`<label class="f">برند<input data-a6f="b" data-l="${l.id}" list="a6Br" value="${esc(l.b||'')}" placeholder="مثلاً JD یا Avita"></label>`:'';
  const dl=(l.k==='imp'||l.k==='sub'||l.k==='reimp')&&l.teeth.length?`<div class="a6dl">${l.teeth.map(t=>{const m=(l.imp||{})[t]||{};return `<span><b>${esc(toothTxt([t]))}</b><input data-a6f="d" data-t="${t}" data-l="${l.id}" inputmode="decimal" placeholder="قطر" value="${esc(m.d||'')}" aria-label="قطر ${esc(t)}"><input data-a6f="ll" data-t="${t}" data-l="${l.id}" inputmode="decimal" placeholder="طول" value="${esc(m.l||'')}" aria-label="طول ${esc(t)}"></span>`}).join('')}</div>`:'';
  return `<div class="a6l" data-l="${l.id}"><div class="a6lh"><b>${n>1?'جلسه‌ی '+fa(i+1):'جلسه'}</b>${n>1||A6.lines.filter(x=>x.k===l.k&&!x.ax).length>1?`<button type="button" class="btn sm ghost danger" data-a6del="${l.id}">حذف این جلسه</button>`:`<button type="button" class="btn sm ghost danger" data-a6del="${l.id}">حذف</button>`}</div>
   <div class="a6g2">${l.k==='oth'?`<label class="f">نام درمان *<input data-a6f="txt" data-l="${l.id}" value="${esc(l.txt||'')}"></label>`:''}<label class="f">تاریخ *<input data-a6f="dayJ" data-l="${l.id}" data-jd="1" data-anc="${esc(A6.last.day||'')}" placeholder="۱۴۰۲/۰۳/۱۵" value="${esc(l.dayJ||'')}" autocomplete="off"></label>${who}${imp}${cnt}
   ${money?`<label class="f">تعرفه‌ی هر واحد (تومان)<input data-a6f="price" data-l="${l.id}" inputmode="numeric" class="price" value="${esc(l.price?fmtInput(String(l.price)):'0')}"><small class="a6def">پیش‌فرض ${fa(c.p(l)||0)}${num(l.price)!==(c.p(l)||0)?' · <button type="button" class="lnk" data-a6defp="'+l.id+'">برگرداندن</button>':''}</small></label><div class="a6amt"><span>مبلغ</span><b data-a6amt="${l.id}">${fa(a6Amt(l))}</b></div>`:''}</div>
   ${c.m==='t'?a6Teeth(l):''}${dl}
   <div class="a6sut"><span>بخیه</span><div class="chips">${['no','abs','non'].map(s=>`<button type="button" class="chip" data-a6sut="${s}" data-l="${l.id}" aria-pressed="${l.sut===s}">${A6SUT[s]}</button>`).join('')}</div></div></div>`}
/* one session (line) of a treatment: the common fields, then each treatment's own fields; every step works on the html of the step before */
function a6Line(l,i,n){
  try{if(l&&l.k==='pros'&&l.ty==='deliv2')l.redo=false}catch(e){}
  if(l&&M2_AX[l.k])try{syncAllOnXOverdentureLines()}catch(e){}
  if(l&&A10_LOCK[l.k])l.doc=ARC_DOC;
  let h=paperFileLineHtml(l,i,n);
  h=showImplantBrandsAndTariffs(h,l);
  h=addLineDiscountBox(h,l);
  h=showGuideJawChoice(h,l);
  h=showLockedClinicDoctor(h,l);
  h=showReimplantBrands(h,l);
  h=showImplantOrderAndProsthesisStep(h,l);
  h=addProsthesisStepNote(h,l);
  h=showReimplantTariff(h,l);
  h=showAllOnXOverdentureSession(h,l);
  h=markInitialFailures(h,l);
  h=showAllOnXTariffsByKind(h,l);
  h=showSavedAllOnXTariffs(h,l);
  h=showRepeatedDeliveryAndHealing(h,l);
  h=showFailedImplantLine(h,l);
  h=showImplantSessionTabs(h,l);
  h=showTemporaryProsthesisJaw(h,l);
  return markSecondFixture(h,l)}

/* the small text beside the title of a treatment */
function treatmentTariffNote(k){const c=A6C[k],p=fa(c.p({})||0);
  if(k==='pros')return 'مبلغ پیش‌فرض هر مرحله از تعرفه‌های مدیر می‌آید و قابل تغییر است';
  if(k==='ifail')return 'بدون هزینه؛ برای کاشت مجدد می‌توانید نوبت خودکار بگذارید';
  if(M2_AX[k])return `تعرفه‌ی پروتز ${p} تومان ${k==='aox'?'برای هر پایه':'برای هر فک'} + ایمپلنت‌ها با تعرفه‌ی برندشان`;
  return `تعرفه ${p} تومان${c.m==='t'?' برای هر دندان':k==='esx'||k==='dnt'?' برای هر فک':' برای هر واحد'}`}
/* the panel of one treatment. «ایمپلنت مجدد» has no panel of its own: its lines are in the «پایه ایمپلنت» panel, which is not drawn when only
   the hidden companion lines of All on X / overdenture are left */
function a6Panel(k){if(k==='reimp')return '';
  const c=A6C[k],own=A6.lines.filter(l=>!l.ax),L=own.filter(l=>l.k===k),R=k==='imp'?own.filter(l=>l.k==='reimp'):[];
  if(k==='imp'&&!L.length&&!R.length)return '';
  return `<section class="card a6p" data-a6p="${k}"><h3>${esc(c.t)} <small>${treatmentTariffNote(k)}</small></h3>${L.map((l,i)=>a6Line(l,i,L.length)).join('')}
   <div class="btns"><button type="button" class="btn sm ghost" data-a6add="${k}">+ جلسه‌ی دیگر (تاریخ یا پزشک دیگر)</button></div>${k==='imp'?`<div class="a11re"><h4>ایمپلنت مجدد <small>دندانی که دوباره کاشته شده؛ مبلغ را کلینیک وارد می‌کند</small></h4>${R.map((l,i)=>a6Line(l,i,R.length)).join('')}
   <div class="btns"><button type="button" class="btn sm ghost" data-a11re="1">+ ایمپلنت مجدد</button></div></div>`:''}</section>`}

function a6Group(g){const K=A6CAT.filter(x=>x.g===g);
  return `<section class="card a6p a6grp" data-a6p="${g}"><h3>${esc(A6G[g])}</h3><div class="chips" role="group" aria-label="${esc(A6G[g])}">${K.map(x=>{const n=A6.lines.filter(l=>l.k===x.k).length;return `<button type="button" class="chip" data-a6lv="${x.k}" aria-pressed="${A6.op.has(x.k)}">${esc(x.t)}${n?' ✓':''}</button>`}).join('')}</div>
   ${K.filter(x=>A6.op.has(x.k)).map(x=>a6Panel(x.k)).join('')}</section>`}
const a6Money0=()=>['staff','consultant','accountant','manager'].includes(ROLE);
/* a6Calc — the money of a paper file. Layers: archive/arcb1 (implants priced per brand group; replaced the arc6 version) + finance/arc8
   (the per-line discounts are synced first) + finance/m41 (the same arithmetic as the server) + finance/m41b (earlier payments above the cost after
   discount: the patient in credit, unless settled or a remaining debt is given) */
function a6Calc(){try { a8Sync() } catch (e) { }
  const S=A6,cost=S.lines.reduce((s,l)=>s+arbAmt(l),0),pa=p=>{const v=p.m==='p'?Math.round(cost*Math.min(100,Number(toEn(String(p.v)).replace(/[^\d.]/g,''))||0)/100):num(p.v);return v};
  const dc=pa(S.disc.c),dd=pa(S.disc.d),net=cost-dc-dd,j=S.j||{},rf=(j.refunds||[]).filter(x=>x.st==='paid').reduce((a,x)=>a+num(x.amount),0);
  const other=(j.pays||[]).filter(p=>p.kind!=='arc'&&p.st!=='del').reduce((a,p)=>a+(p.st==='ok'||(p.kind==='chq'&&p.st==='wait')?num(p.amount):0),0);
  const arcP=S.pays.reduce((a,p)=>a+num(p.amount),0),paid=arcP+other-rf,rem=S.rem===''?null:num(S.rem),imp=S.settled?Math.max(0,net-paid):rem!=null?Math.max(0,net-paid-rem):0;
  const C={cost,dc,dd,net,arcP,other,paid,imp,bal:net-imp-paid};
  try{const S=A6,rem=S.rem===''||S.rem==null?null:num(S.rem),want=C.paid+(!S.settled&&rem!=null?rem:0),vt=Math.max(C.net-C.imp,want>C.net?want:0);C.m41over=vt-(C.net-C.imp);C.bal=vt-C.paid}catch(e){}
  try{const S=A6;if(!S.settled&&(S.rem===''||S.rem==null)){C.m41over=0;C.bal=C.net-C.imp-C.paid}}catch(e){}
  return C}
/* a6MoneyHTML — layers: archive/arc6 base + finance/arc8 (per-treatment discounts: the file-level discount inputs become their sum) + finance/m41
   (what «remaining debt» means; the amount added to the file) + finance/m41b (the patient in credit). Each hint calls a6Calc() again. */
function a6MoneyHTML(){const C=a6Calc(),S=A6,dm=(w)=>{const p=S.disc[w];return `<div class="a6dr"><span>${w==='c'?'تخفیف سهم کلینیک':'تخفیف سهم پزشک'}</span><div class="seg" role="group"><button type="button" data-a6dm="${w}" data-m="p" aria-pressed="${p.m==='p'}">درصد</button><button type="button" data-a6dm="${w}" data-m="a" aria-pressed="${p.m!=='p'}">مبلغ</button></div><input data-a6dv="${w}" inputmode="numeric" value="${esc(p.v===''||p.v==null?'':p.m==='p'?faD(String(p.v)):fmtInput(String(p.v)))}" placeholder="${p.m==='p'?'٪':'تومان'}" aria-label="${w==='c'?'تخفیف سهم کلینیک':'تخفیف سهم پزشک'}"><b>${fa(w==='c'?C.dc:C.dd)}</b></div>`};
  let h=`<h2>هزینه‌ها، تخفیف و پرداخت‌ها</h2>${S.warn?`<div class="banner info">${esc(S.warn)}</div>`:''}
   <div id="a6Tab">${a6TabHTML(C)}</div>${archiveGlobalDiscountHtml()}
   <div class="a6disc">${dm('c')}${dm('d')}<div class="a6dr a6dt"><span>تخفیف کل</span><b>${fa(C.dc+C.dd)}</b></div></div>
   <div class="a6sum"><span>هزینه پس از تخفیف</span><b>${fa(C.net)} تومان</b></div>
   <h3>پرداخت‌های قبلی (با تاریخ)</h3><p class="note">پرداخت‌هایی که قبل از امروز انجام شده. این پرداخت‌ها در صندوق امروز نمی‌آیند. پرداخت امروز را در «مالی بیماران» ثبت کنید.</p>
   <div id="a6Pays">${S.pays.map(a6PayRow).join('')||'<p class="note">پرداختی وارد نشده.</p>'}</div>
   <div class="btns"><button type="button" class="btn sm ghost" id="a6PAdd">+ پرداخت قبلی</button></div>
   ${C.other?`<p class="note">پرداخت‌های ثبت‌شده در سایت برای این بیمار: ${fa(C.other)} تومان</p>`:''}
   <div class="a6bal"><label class="a6ck"><input type="checkbox" id="a6Set"${S.settled?' checked':''}> حساب تسویه است (مانده صفر)</label>
    <label class="f">مانده‌ی بدهی طبق پرونده (تومان)<input id="a6Rem" inputmode="numeric" class="price" value="${esc(S.rem===''?'':fmtInput(S.rem))}" placeholder="خالی = حساب از روی هزینه و پرداخت‌ها"${S.settled?' disabled':''}></label></div>
   <div class="a6sum"><span>جمع پرداخت‌ها</span><b>${fa(C.paid)}</b></div><div class="a6sum imp"${C.imp?'':' hidden'}><span>تسویه‌ی قبلی طبق پرونده</span><b>${fa(C.imp)}</b></div>
   <div class="a6sum big${C.bal>0?' warn':''}"><span>مانده‌ی بیمار</span><b>${fa(Math.max(0,C.bal))} تومان${C.bal<0?' · بستانکار '+fa(-C.bal):''}</b></div>`;
  try { if (a8Any() || !(num((A6.disc.c || {}).v) || num((A6.disc.d || {}).v))) h = h.replace(/<div class="seg" role="group"><button type="button" data-a6dm="(c|d)"[\s\S]*?<\/div><input data-a6dv="\1"[^>]*>/g, '<span class="a8sum">جمع تخفیف درمان‌ها</span>') } catch (e) { }
  try{const C=a6Calc(),S=A6;
    const hint=`<p class="m41hint">«مانده‌ی بدهی طبق پرونده» یعنی بدهی‌ای که <b>بعد از پرداخت‌های بالا</b> هنوز مانده است. اگر بیمار همه را پرداخته، این خانه را خالی بگذارید و «حساب تسویه است» را بزنید.${S.rem!==''&&S.rem!=null&&!S.lines.length?' برای ذخیره، اول درمان‌های پرونده را وارد کنید.':''}${C.m41over>0?' جمع هزینه‌ی درمان‌های واردشده '+fa(C.m41over)+' تومان کمتر از «پرداخت‌ها + مانده» است؛ همین مقدار به جمع پرونده اضافه می‌شود.':''}</p>`;
    h=h.replace('<div class="a6sum"><span>جمع پرداخت‌ها</span>',hint+'<div class="a6sum"><span>جمع پرداخت‌ها</span>')}catch(e){}
  try{const C=a6Calc();if(C.bal<0){
    const hint=`<p class="m41hint" id="m41bCr">پرداخت‌ها ${fa(-C.bal)} تومان بیشتر از هزینه پس از تخفیف است؛ بیمار همین مقدار <b>بستانکار</b> ثبت می‌شود و در درمان بعدی از بدهی او کم می‌شود.</p>`;
    h=h.replace('<div class="a6sum"><span>جمع پرداخت‌ها</span>',hint+'<div class="a6sum"><span>جمع پرداخت‌ها</span>')}}catch(e){}
  return h}
/* a6TabHTML — the cost table: the plan/reopening m16 version (rows by kind and tariff, m16Rows) is the one in use; it replaced
   finance/layer m15, pdf/arc10 and finance/arc9, which replaced the arc6 version and its archive/arcb1 wrapper */
function a6TabHTML(C) { const rows = A6.lines.slice().sort((a, b) => String(a.day).localeCompare(String(b.day))).flatMap(l => m16Rows(l).map(r => `<tr><td>${esc(l.dayJ || '')}</td><td>${esc(r.lab)}</td><td>${esc(l.doc || '')}</td><td>${fa(r.n)} × ${fa(r.p)}</td><td>${fa(r.a)}</td></tr>`)).join('');
  return `<table class="a6ct a9ct"><thead><tr><th>تاریخ</th><th>شرح درمان</th><th>نام پزشک</th><th>تعداد × تعرفه</th><th>مبلغ کل</th></tr></thead><tbody>${rows || '<tr><td colspan="5">هنوز درمانی وارد نشده.</td></tr>'}</tbody><tfoot><tr><td colspan="4">هزینه‌ی کل</td><td>${fa(C.cost)}</td></tr></tfoot></table>` }
function a6PayRow(p){const pos=(POSL||[]).filter(x=>Number(x.active)||x.id===p.pos);
  return `<div class="a6pr" data-p="${p.id}"><label class="f">تاریخ *<input data-a6pf="dayJ" data-p="${p.id}" data-jd="1" data-anc="${esc(A6.last.day||'')}" placeholder="۱۴۰۲/۰۳/۱۵" value="${esc(p.dayJ||'')}" autocomplete="off"></label>
   <label class="f">مبلغ (تومان) *<input data-a6pf="amount" data-p="${p.id}" inputmode="numeric" class="price" value="${esc(p.amount?fmtInput(p.amount):'')}"></label>
   <div class="f a6pm"><span>روش پرداخت</span><div class="chips">${Object.keys(A6M).map(m=>`<button type="button" class="chip" data-a6pm="${m}" data-p="${p.id}" aria-pressed="${p.meth===m}">${A6M[m]}</button>`).join('')}</div></div>
   ${p.meth==='xfer'?`<label class="f">به کدام حساب *<select data-a6pf="acct" data-p="${p.id}"><option value="">انتخاب کنید</option>${FIN1_ACC.map(a=>`<option${a===p.acct?' selected':''}>${esc(a)}</option>`).join('')}</select></label>`:''}
   ${p.meth==='pos'?`<label class="f">کدام کارتخوان *<select data-a6pf="pos" data-p="${p.id}"><option value="">انتخاب کنید</option>${pos.map(x=>`<option value="${esc(x.id)}"${x.id===p.pos?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label>`:''}
   ${p.meth==='chq'?`<label class="f">شماره چک<input data-a6pf="no" data-p="${p.id}" inputmode="numeric" value="${esc(p.no||'')}"></label><label class="f">سررسید<input data-a6pf="dueJ" data-p="${p.id}" data-jd="1" placeholder="۱۴۰۲/۰۵/۱۰" value="${esc(p.dueJ||'')}" autocomplete="off"></label><label class="f">بانک<input data-a6pf="bank" data-p="${p.id}" value="${esc(p.bank||'')}"></label>`:''}
   <label class="f">توضیح<input data-a6pf="note" data-p="${p.id}" value="${esc(p.note||'')}"></label><button type="button" class="btn sm ghost danger" data-a6pdel="${p.id}">حذف</button></div>`}
/* a6StOpts — the stage list. Layers: archive/arc7 (one list, A7_ST; replaced the arc6 version) + prosthesis/m2 (a marker-only file: only the
   stages of that kind; may move A6.stage to the first one left) + archive/m29 (the two sub-stages) */
function a6StOpts(){const cur=A6?A6.stage:'';let h=A7_ST.map(([k,l])=>`<option value="${k}"${k===cur?' selected':''}>${esc(l)}</option>`).join('');
  const o = m2Only(); if (o) {
  const d = document.createElement('select'); d.innerHTML = h; [...d.options].forEach(x => { const ok = o === 'i' ? M2_ST_I.includes(x.value) : !M2_ST_P0.includes(x.value); if (!ok) x.remove() });
  if (A6 && ![...d.options].some(x => x.value === A6.stage) && d.options[0]) { A6.stage = d.options[0].value; A6.type = (typeof A7_TYPE !== 'undefined' && A7_TYPE[A6.stage]) || 'fix' }
  [...d.options].forEach(x => { x.selected = A6 && x.value === A6.stage; if (x.selected) x.setAttribute('selected', ''); else x.removeAttribute('selected') }); h = d.innerHTML }
  try{h+=`<optgroup label="مراحل فرعی (مرحله‌ی اصلی درمان عوض نمی‌شود)">${Object.keys(M29_SUB).map(k=>`<option value="${k}"${A6.stage===k?' selected':''}>${M29_SUB[k]}</option>`).join('')}</optgroup>`}catch(e){}
  return h}
/* a6DueDef — layers: archive/arc6 base + finance/layer m15 (after an uncover the impression follow-up defaults to two weeks later) */
function a6DueDef(){const last=A6.lines.map(l=>l.day).filter(Boolean).sort().pop()||tDay(),st=A6.stage,ko=A6.lines.some(l=>l.k==='imp'&&arcG(l.b)==='ko');
  if(!['unc','imprw','sut'].includes(st))return {d:'',clamp:false};let d=st==='sut'?dAdd(last,14):mAdd(last,st==='unc'&&ko?4:3);const clamp=d<tDay();if(clamp)d=tDay();
  try { if (A6 && A6.stage === 'imprw') { const u = A6.lines.filter(l => l.k === 'unc' && l.day).map(l => l.day).sort().pop(); if (u) { let d = dAdd(u, 14); const clamp = d < tDay(); if (clamp) d = tDay(); return { d, clamp } } } } catch (e) { }
  return {d,clamp}}
/* draws the whole form. The parts after the form also run when the editor is not on screen */
function a6Render(){
  try{fill()}catch(e){}
  try { if (A6) for (const g of Object.keys(M34A)) { const sib = A6.lines.filter(x => x.k === 'imp' && m34G(x) === g); if (!sib.length) delete M34A[g] } } catch (e) {}
  try { syncAllOnXOverdentureLines() } catch (e) {}
  if(A6&&A6.lines&&A6.lines.some(l=>l.k==='reimp'))A6.op.add('imp');
  const R=$('a6Root');if(R&&A6){const S=A6,keys=[];
  A6CAT.forEach(x=>{const key=x.g||x.k;if(!keys.includes(key)&&S.op.has(key))keys.push(key)});
  const docs=a6Docs(S.doc),mo=a6Money0(),cat=[...new Set((SET.catalog||[]).map(c=>c.b).filter(Boolean))];
  R.innerHTML=`<datalist id="a6Br">${cat.map(b=>`<option value="${esc(b)}">`).join('')}</datalist>
  <div class="a6w"><nav class="a6lst a6r" aria-label="جراحی‌ها"><b class="a6lh2">جراحی‌ها</b>${a6ListBtns('R')}</nav>
  <div class="a6main">
   <section class="card"><h2>${S.id?'ویرایش پرونده‌ی جا مانده':'افزودن پرونده‌ی جا مانده (بیماران قبلی / پرونده‌ی کاغذی)'}</h2>
    <p class="note">هر درمان را از فهرست کنار صفحه باز کنید؛ هر درمان می‌تواند چند جلسه با تاریخ و پزشک خودش داشته باشد. بعد از ذخیره، اسکن پرونده‌ی کاغذی را در «تصاویر» اضافه کنید.</p>
    <div class="a6g2"><label class="f">نام و نام خانوادگی *<input data-a6h="name" value="${esc(S.name)}"></label><label class="f">شماره پرونده‌ی کاغذی<input data-a6h="pfile" maxlength="20" value="${esc(faD(S.pfile||''))}"><small class="a6def">همین شماره، شماره پرونده‌ی سایت می‌شود؛ تکراری قبول نمی‌شود.</small></label>
     <label class="f">موبایل<input data-a6h="phone" inputmode="tel" value="${esc(faD(S.phone))}"></label><label class="f">کد ملی<input data-a6h="nid" inputmode="numeric" value="${esc(faD(S.nid))}"></label>
     <label class="f">سن<input data-a6h="age" inputmode="numeric" value="${esc(faD(S.age))}"></label><label class="f">شهر<input data-a6h="city" value="${esc(S.city)}"></label>
     </div>${archiveXrayFilesHtml()}
    ${S.legacy?'<div class="banner info">این پرونده با فرم قبلی ثبت شده بود؛ درمان‌ها با تاریخ و تعرفه‌ی همان زمان به فهرست تازه آمده‌اند. پیش از ذخیره بررسی کنید.</div>':''}</section>
   <div id="a6Secs">${keys.map(k=>A6G[k]?a6Group(k):a6Panel(k)).join('')||'<section class="card"><p class="note">هنوز درمانی باز نشده. از فهرست «جراحی‌ها» (راست) یا «سایر» (چپ) درمان را بزنید.</p></section>'}</div>
   ${mo?`<section class="card" id="a6Money">${a6MoneyHTML()}</section>`:''}
   <section class="card"><label class="f">توضیحات<textarea data-a6h="note" rows="2" maxlength="3000">${esc(S.note)}</textarea></label>
    ${paperFileSutureChoiceHtml(S)}
    ${`<div class="grp"><span>وضعیت پرونده</span><div class="chips" role="group"><button class="chip" type="button" data-a6open="0" aria-pressed="${!S.open}">بسته — درمان تمام شده</button><button class="chip" type="button" data-a6open="1" aria-pressed="${!!S.open}">باز — بیمار منتظر مرحله‌ی بعد است</button></div></div>
    ${S.open?`<div class="a6g2">
     <label class="f">بیمار در انتظار چه مرحله‌ای است<select id="a6Stage">${a6StOpts()}</select></label>
     ${['unc','imprw','sut','impw','exam','fup'].includes(S.stage)?`<label class="f">${S.stage==='exam'?'تاریخ معاینه':'تاریخ پیگیری'} *<input id="a6Due" data-jd="1" placeholder="۱۴۰۵/۰۹/۱۰" value="${esc(S.dueJ)}" autocomplete="off"><small class="a6def" id="a6DueH"></small></label>`:'<p class="note">برای این مرحله کار پیگیری ساخته نمی‌شود؛ بیمار در فهرست «پروتز بی‌نوبت» منشی می‌آید.</p>'}</div>`:''}`}
    <div class="msg" id="a6Msg" role="alert"></div>
    <div class="btns"><button class="btn" type="button" id="a6Save">${S.id?'ذخیره‌ی تغییرات':'ثبت پرونده در بایگانی'}</button><button class="btn ghost" type="button" id="a6Cancel">انصراف</button></div></section>
  </div>
  <nav class="a6lst a6lft" aria-label="پروتز و سایر"><b class="a6lh2">پروتز و سایر</b>${a6ListBtns('L')}</nav></div>`;
  a6DueUpd()}
  try { a10Mount() } catch (e) { }
  try{a11Unc()}catch(e){}
  try{(A6&&A6.lines||[]).filter(l=>l.k==='pros').forEach(l=>{const pt=l.pt||{};document.querySelectorAll(`.a13ch [data-a6t][data-l="${l.id}"]`).forEach(b=>{const t=b.dataset.a6t,on=l.teeth.includes(t);b.classList.toggle('a13pa',on&&pt[t]!=='p');b.classList.toggle('a13pp',on&&pt[t]==='p');b.title=on?(pt[t]==='p'?'پونتیک':'پایه'):''})})}catch(e){}
  try { const R = $('a6Root'), g = R && R.querySelector('section.card .a6g2'); if (g && !R.querySelector('.m2only')) { const o = m2Only();
      g.insertAdjacentHTML('afterend', `<div class="grp m2only"><span>نوع درمان بیمار</span><div class="chips" role="radiogroup" aria-label="نوع درمان">${Object.entries(M2_ONLY).map(([k, t]) => `<button type="button" class="chip" role="radio" data-m2only="${k}" aria-pressed="${o === k}" aria-checked="${o === k}">${t}</button>`).join('')}</div>${o === 'i' ? '<small class="note">بخش‌های پروتز (مراحل پروتز، روکش، روکش موقت، سهم پروتز All on X و اوردنچر) بسته است و مرحله‌ها تا آنکاوری است.</small>' : o === 'p' ? '<small class="note">بخش‌های جراحی بسته است؛ برند و سایز ایمپلنت اختیاری است، از انبار کم نمی‌شود و مرحله‌ها از قالب‌گیری است.</small>' : ''}</div>`) } } catch (e) {}
  keepDuplicateFileAlert()}

function a6DueUpd(){const i=$('a6Due');if(!i||!A6)return;if(!A6.dueTouched){const x=a6DueDef();A6.dueJ=x.d?jDay(x.d):'';i.value=A6.dueJ;const hh=$('a6DueH');if(hh)hh.textContent=x.clamp?'تاریخ پیش‌فرض (از آخرین درمان) گذشته بود؛ امروز گذاشته شد. تاریخ درست را بزنید.':'پیش‌فرض از تاریخ آخرین درمان'}}
function a6MoneyUpd(){const m=$('a6Money');if(!m||!A6)return;const f=document.activeElement,fid=f&&f.closest&&f.closest('#a6Money')?(f.dataset.a6dv?'[data-a6dv="'+f.dataset.a6dv+'"]':f.id?'#'+f.id:f.dataset.a6pf?`[data-a6pf="${f.dataset.a6pf}"][data-p="${f.dataset.p}"]`:''):'',ss=fid&&f.selectionStart;
  m.innerHTML=a6MoneyHTML();if(fid){const n=m.querySelector(fid);if(n){n.focus();try{n.setSelectionRange(n.value.length,n.value.length)}catch(e){}}}}
const a6L=id=>A6.lines.find(l=>l.id===id),a6Pp=id=>A6.pays.find(p=>p.id===id);
/* a6NewLine — layers: archive/arc6 base + archive/ux7 (one suture field) + finance/arc9 (pontic / uncover doctor; the guide scan) + pdf/arc10
   (the locked doctor) + prosthesis/arc13 (prosthesis steps; the re-implant flag) + archive/m29 (implant failure) + prosthesis/m43d (Essix / denture; PMMA steps) */
function a6NewLine(k){const c=A6C[k],last=A6.lines.filter(l=>l.k===k).pop()||{};const l={id:a6Id('l'),k,dayJ:A6.last.dayJ||'',day:A6.last.day||'',doc:last.doc||A6.last.doc||'',teeth:[],n:c.m==='t'?0:'',price:0,sut:'',txt:'',imp:{},b:last.b||''};l.price=c.p(l)||0;A6.lines.push(l);
  try{if(A6)l.sut=A6.sut||''}catch(e){}
  try { if (l && (k === 'pon' || k === 'unc') && !l.doc) l.doc = ARC_DOC; /* (1) */ if (l && k === 'sgd') { l.scan = 'U'; l.n = 1 } } catch (e) { }
  if (l && A10_LOCK[k]) l.doc = ARC_DOC;
  if(l&&k==='pros'){l.n=1;l.ty='';l.pt={};l.redo=false;l.cem='';l.price=0}if(l&&k==='imp')l.ri=0;
  try{if(l&&k==='ifail'){l.price=0;l.rm=''}}catch(e){}
  try{if(l&&(k==='esx'||k==='dnt')){l.scan='U';l.n=1;l.teeth=[]}if(l&&k==='pros'){l.m43new=1;l.pm=0}}catch(e){}
  return l}
/* ---- events ---- */
document.addEventListener('click',e=>{const R=$('a6Root');if(!A6||!R||!R.contains(e.target))return;const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  if(d.a6k){const k=d.a6k;if(A6.op.has(k))A6.op.delete(k);else{A6.op.add(k);if(!A6G[k]&&!A6.lines.some(l=>l.k===k)){a6NewLine(k);A6.dirty=true}}a6Render();if(A6.op.has(k)){const s=R.querySelector(`[data-a6p="${k}"]`);if(s)s.scrollIntoView({behavior:'smooth',block:'nearest'})}return}
  if(d.a6lv){const k=d.a6lv;if(A6.op.has(k))A6.op.delete(k);else{A6.op.add(k);if(!A6.lines.some(l=>l.k===k)){a6NewLine(k);A6.dirty=true}}a6Render();return}
  if(d.a6add){const l=a6NewLine(d.a6add);A6.dirty=true;a6Render();const n=R.querySelector(`[data-a6f="dayJ"][data-l="${l.id}"]`);if(n)n.scrollIntoView({block:'center'});return}
  if(d.a6del){const l=a6L(d.a6del);if(!l)return;uxAsk({title:'حذف '+a6Lab(l),msg:'این جلسه'+(l.dayJ?' ('+l.dayJ+')':'')+' از پرونده حذف می‌شود.',ok:'حذف',danger:true}).then(y=>{if(!y||!A6)return;A6.lines=A6.lines.filter(x=>x!==l);A6.dirty=true;a6Render()});return}
  if(d.a6t){const l=a6L(d.l);if(!l)return;const i=l.teeth.indexOf(d.a6t);if(i>=0)l.teeth.splice(i,1);else l.teeth.push(d.a6t);l.n=l.k==='sgd'?a9Jaws(l):l.teeth.length;A6.dirty=true;const sc=window.scrollY;a6Render();window.scrollTo(0,sc);return}
  if(d.a6sut){const l=a6L(d.l);if(!l)return;l.sut=l.sut===d.a6sut?'':d.a6sut;A6.dirty=true;t.closest('.chips').querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a6sut===l.sut));return}
  if(d.a6defp){const l=a6L(d.a6defp);if(!l)return;l.price=A6C[l.k].p(l)||0;A6.dirty=true;const sc=window.scrollY;a6Render();window.scrollTo(0,sc);return}
  if(d.a6dm){A6.disc[d.a6dm]={m:d.m,v:''};A6.dirty=true;a6MoneyUpd();return}
  if(t.id==='a6PAdd'){const p={id:a6Id('a6p-'),dayJ:'',day:'',amount:'',meth:'cash',pos:'',acct:'',bank:'',no:'',due:'',dueJ:'',note:'',nw:1};A6.pays.push(p);A6.dirty=true;a6MoneyUpd();const n=document.querySelector(`[data-a6pf="dayJ"][data-p="${p.id}"]`);if(n)n.scrollIntoView({block:'center'});return}
  if(d.a6pdel){const p=a6Pp(d.a6pdel);if(!p)return;uxAsk({title:'حذف پرداخت',msg:'پرداخت '+fa(num(p.amount))+' تومان'+(p.dayJ?' ('+p.dayJ+')':'')+' حذف می‌شود.',ok:'حذف',danger:true}).then(y=>{if(!y||!A6)return;A6.pays=A6.pays.filter(x=>x!==p);A6.dirty=true;a6MoneyUpd()});return}
  if(d.a6pm){const p=a6Pp(d.p);if(!p)return;p.meth=d.a6pm;p.ed=1;A6.dirty=true;a6MoneyUpd();return}
  if(d.a6open!==undefined){A6.open=d.a6open==='1';A6.dirty=true;a6Render();return}
  if(t.id==='a6Cancel'){const go=()=>{const b=A6&&A6.back||'list',j=A6&&A6.j;A6=null;show(b);if(b==='list')try{renderList()}catch(x){}if(j&&j.id)openFile(j.id,(j.data&&j.data.h||{}).name||'','tl')};if(!A6.dirty){go();return}uxAsk({title:'خروج بدون ذخیره',msg:'اطلاعاتی که در این صفحه وارد کرده‌اید ذخیره نمی‌شود.',ok:'خروج',danger:true}).then(y=>{if(y)go()});return}
  if(t.id==='a6Save'){a6Save(t);return}});
function a6Input(e){const R=$('a6Root'),i=e.target;if(!A6||!R||!R.contains(i))return;const d=i.dataset;
  if(d.a6h){A6[d.a6h]=i.value.trim();A6.dirty=true;return}
  if(d.a6f){const l=a6L(d.l);if(!l)return;A6.dirty=true;const f=d.a6f;
    if(f==='dayJ'){l.dayJ=i.value.trim();l.day=parseJ(l.dayJ)||'';if(l.day){A6.last.day=l.day;A6.last.dayJ=l.dayJ}a6DueUpd()}
    else if(f==='doc'){l.doc=i.value;A6.last.doc=l.doc}
    else if(f==='n'){l.n=num(i.value)}
    else if(f==='price'){if(e.type==='input')i.value=fmtInput(i.value);l.price=num(i.value)}
    else if(f==='b'){l.b=i.value.trim();Object.keys(l.imp||{}).forEach(t=>l.imp[t].b=l.b);if(!l.pTouched){l.price=A6C[l.k].p(l)||0;const pi=document.querySelector(`[data-a6f="price"][data-l="${l.id}"]`);if(pi){pi.value=fmtInput(String(l.price));const df=pi.parentNode.querySelector('.a6def');if(df)df.textContent='پیش‌فرض '+fa(l.price)}}}
    else if(f==='d'||f==='ll'){l.imp=l.imp||{};const m=l.imp[d.t]=l.imp[d.t]||{};m[f==='d'?'d':'l']=toEn(i.value.trim())}
    else if(f==='txt'){l.txt=i.value.trim()}
    if(f==='price')l.pTouched=1;
    const a=document.querySelector(`[data-a6amt="${l.id}"]`);if(a)a.textContent=fa(a6Amt(l));if(['n','price','dayJ','b','txt'].includes(f))a6MoneyLite();return}
  if(d.a6pf){const p=a6Pp(d.p);if(!p)return;A6.dirty=true;p.ed=1;const f=d.a6pf;if(f==='amount'&&e.type==='input')i.value=fmtInput(i.value);p[f]=f==='amount'?String(num(i.value)):i.value.trim();if(f==='dayJ'){p.day=parseJ(p.dayJ)||'';if(p.day){A6.last.day=p.day;A6.last.dayJ=p.dayJ}}if(f==='dueJ')p.due=parseJ(p.dueJ)||'';a6MoneyLite();return}
  if(d.a6dv){const w=d.a6dv,p=A6.disc[w];if(p.m!=='p'&&e.type==='input')i.value=fmtInput(i.value);p.v=p.m==='p'?percentText(i.value):String(num(i.value));A6.dirty=true;a6MoneyLite();return}
  if(i.id==='a6Set'){if(e.type!=='change')return;A6.settled=i.checked;if(i.checked)A6.rem='';A6.dirty=true;const r=$('a6Rem');if(r){r.disabled=i.checked;if(i.checked)r.value=''}a6MoneyLite();return}
  if(i.id==='a6Rem'){if(e.type==='input')i.value=fmtInput(i.value);A6.rem=i.value.trim()===''?'':String(num(i.value));A6.dirty=true;a6MoneyLite();return}
  if(i.id==='a6Type'){A6.type=i.value;const s=$('a6Stage');if(s)s.innerHTML=a6StOpts();A6.stage=s?s.value:A6.stage;A6.dirty=true;if(e.type==='change')a6Render();return}
  if(i.id==='a6Stage'){A6.stage=i.value;A6.dirty=true;if(e.type==='change')a6Render();return}
  if(i.id==='a6Due'){A6.dueJ=i.value.trim();A6.dueTouched=true;A6.dirty=true;return}}
/* light refresh of the money summary while typing (keeps the focused field) */
/* a6MoneyLite — layers: archive/arc6 base + finance/gd2 (the whole-file discount amount, also without the money card) */
function a6MoneyLite(){const m=$('a6Money');if(m){const C=a6Calc();m.querySelectorAll('.a6sum b,.a6dr b').forEach(()=>{});
  const tb=$('a6Tab');if(tb)tb.innerHTML=a6TabHTML(C);
  const dr=m.querySelectorAll('.a6disc .a6dr b');if(dr[0])dr[0].textContent=fa(C.dc);if(dr[1])dr[1].textContent=fa(C.dd);if(dr[2])dr[2].textContent=fa(C.dc+C.dd);
  const sm=m.querySelectorAll('.a6sum b');if(sm[0])sm[0].textContent=fa(C.net)+' تومان';if(sm[1])sm[1].textContent=fa(C.paid);const im=m.querySelector('.a6sum.imp b');if(im){im.textContent=fa(C.imp);im.parentNode.hidden=!C.imp}const big=m.querySelector('.a6sum.big b');if(big)big.textContent=fa(Math.max(0,C.bal))+' تومان'+(C.bal<0?' · بستانکار '+fa(-C.bal):'')}
  try { const o = $('a9gdo'); if (o) o.textContent = fa(a9GdAmt()) } catch (e) { }}
document.addEventListener('input',a6Input);document.addEventListener('change',a6Input);
/* ---- save ---- */
/* «ذخیره»: every check shows its own message and stops the save; the order of the checks is the order in which the messages come */
async function a6Save(btn,ack){
  if(!essixJawsChosen())return;
  dropEmptyImplantTabs();
  if(!followUpDateOk())return;
  const form=A6;
  if(allOnXOverdentureLinesOk()&&prosthesisStepsOk()&&reimplantBrandsChosen()){
    takeFileDoctorFromFirstTreatment();
    setProsthesisTypeFromStage();
    if(implantBrandsChosen()){copySutureToAllLines();await sendPaperFile(btn,ack)}}
  dropDraftOfClosedPaperFile(form)}
/* the common checks, then the request; a question of the server (same patient, same number, changed total) saves again with the answer */
async function sendPaperFile(btn,ack){const S=A6,m=$('a6Msg'),td=tDay();ack=ack||{};
  const err=(t,sel)=>{m.className='msg err';m.textContent=t;if(sel){const n=document.querySelector(sel);if(n){n.scrollIntoView({behavior:'smooth',block:'center'});try{n.focus({preventScroll:true})}catch(x){}}}};
  if(!S.name)return err('نام بیمار را بنویسید.','[data-a6h="name"]');
  for(const l of S.lines){const c=A6C[l.k],L=a6Lab(l)+': ',q=`[data-l="${l.id}"]`;
    if(!S.op.has(l.k)||(c.g&&!S.op.has(c.g))){S.op.add(c.g||l.k);S.op.add(l.k);a6Render()}
    if(l.k==='oth'&&!l.txt)return err(L+'نام درمان را بنویسید.',`[data-a6f="txt"]${q}`);
    if(!l.day)return err(L+(l.dayJ?'تاریخ «'+l.dayJ+'» درست نیست؛ مثل ۱۴۰۲/۰۳/۱۵ بنویسید.':'تاریخ را بزنید.'),`[data-a6f="dayJ"]${q}`);
    if(l.day>td)return err(L+'تاریخ نمی‌تواند بعد از امروز باشد.',`[data-a6f="dayJ"]${q}`);
    if(!l.doc)return err(L+'پزشک را انتخاب کنید؛ اگر معلوم نیست «'+ARC_DOC+'».',`[data-a6f="doc"]${q}`);
    if(!num(l.n))return err(L+(c.m==='t'?'دندان‌ها را بزنید.':'تعداد را بنویسید.'),c.m==='t'?`.a6l${q}`:`[data-a6f="n"]${q}`)}
  const C=a6Calc();if(C.dc+C.dd>C.cost)return err('جمع تخفیف از هزینه‌ی کل بیشتر است.','#a6Money');
  if(S.settled&&S.rem!=='')return err('«حساب تسویه است» و «مانده‌ی بدهی طبق پرونده» با هم نمی‌شوند.','#a6Rem');
  for(const p of S.pays){const q=`[data-p="${p.id}"]`;if(!num(p.amount))return err('مبلغ پرداخت را بنویسید.',`[data-a6pf="amount"]${q}`);if(!p.day)return err('تاریخ پرداخت را درست بزنید.',`[data-a6pf="dayJ"]${q}`);
    if(p.day>=td)return err('پرداخت این بخش باید قبل از امروز باشد؛ پرداخت امروز را در «مالی بیماران» ثبت کنید.',`[data-a6pf="dayJ"]${q}`);
    if((p.nw||p.ed)&&p.meth==='xfer'&&!p.acct)return err('حساب مقصد کارت‌به‌کارت را انتخاب کنید.',`[data-a6pf="acct"]${q}`);if((p.nw||p.ed)&&p.meth==='pos'&&!p.pos)return err('کارتخوان را انتخاب کنید.',`[data-a6pf="pos"]${q}`)}
  let due='';if(!S.id&&S.open&&['unc','imprw','sut','impw'].includes(S.stage)){due=parseJ(S.dueJ||'');if(!due)return err('تاریخ پیگیری را درست بزنید.','#a6Due');if(due<td)return err('تاریخ پیگیری نمی‌تواند گذشته باشد.','#a6Due')}
  const arc={v6:1,name:S.name,phone:S.phone,nid:S.nid,age:S.age,city:S.city,doc:S.doc,pfile:S.pfile,other:S.other,note:S.note,
    lines:S.lines.map(l=>({id:l.id,k:l.k,day:l.day,doc:l.doc,teeth:l.teeth,n:num(l.n),price:num(l.price),sut:l.sut||'',txt:l.txt||'',note:l.note||'',imp:(l.k==='imp'||l.k==='sub'||l.k==='reimp')?Object.fromEntries(l.teeth.map(t=>[t,{b:l.b||'',d:((l.imp||{})[t]||{}).d||'',l:((l.imp||{})[t]||{}).l||''}])):{}})),
    disc:{c:{m:S.disc.c.m,v:S.disc.c.v||0},d:{m:S.disc.d.m,v:S.disc.d.v||0}},settled:S.settled,rem:S.rem,
    pays:S.pays.map(a6PayOut),pays0:S.pays0||[],h0:S.h0,
    open:S.open,type:S.type,stage:S.stage,due};
  m.className='msg';m.textContent='در حال ذخیره…';btn.disabled=true;
  try{const r=await api('fxArc',Object.assign({id:S.id||'',newId:S.id?'':S.newId,arc,by:fxBy(),sendId:uuid()},ack),{timeout:30000});
    toast((S.id?'اطلاعات پرونده‌ی جا مانده ذخیره شد.':'پرونده‌ی جا مانده ثبت شد؛ اسکن پرونده را در «تصاویر» اضافه کنید.')+(r.kept?' '+fa(r.kept)+' پرداختی که هم‌زمان ثبت یا اصلاح شده بود، همان‌طور ماند.':''));
    const ed=!!S.id,b=S.back||'list';A6=null;show(b);try{loadList()}catch(x){}pollQ(true);openFile(r.id,arc.name,ed?'tl':'img')}
  catch(x){const s=String(x.message||'');btn.disabled=false;m.textContent='';
    if(s.startsWith('A6DUP|')){if(await uxAsk({title:'بیمار مشابه',msg:'بیمار با همین نام، موبایل یا کد ملی قبلاً ثبت شده است: '+s.slice(6)+'. اگر همان بیمار است، از بایگانی همان پرونده را باز کنید. باز هم پرونده‌ی تازه ثبت شود؟',ok:'بله، پرونده‌ی تازه',cancel:'نه'}))return a6Save(btn,Object.assign(ack,{ackDup:1}));return}
    if(s.startsWith('A6FILE|')){const p=s.split('|');if(await uxAsk({title:'شماره پرونده‌ی تکراری',msg:'شماره پرونده‌ی کاغذی '+faD(p[1])+' قبلاً برای «'+(p[2]||'بیمار دیگر')+'» ثبت شده است. باز هم ثبت شود؟',ok:'بله، ثبت شود',cancel:'نه، اصلاح می‌کنم'}))return a6Save(btn,Object.assign(ack,{ackFile:1}));return}
    if(s.startsWith('A6TOT|')){const p=s.split('|');if(await uxAsk({title:'تغییر مبلغ بیمار',msg:'با این تغییرها هزینه‌ی خالص بیمار از '+fa(num(p[1]))+' به '+fa(num(p[2]))+' تومان تغییر می‌کند. ذخیره شود؟',ok:'بله، ذخیره شود',cancel:'نه'}))return a6Save(btn,Object.assign(ack,{ackTotal:num(p[2])}));return}
    m.className='msg err';m.textContent=s}}

/* the accountant edits the money of a paper file from its file too */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-fxarced]');if(!t||ROLE!=='accountant')return;e.preventDefault();e.stopPropagation();if(PF&&PF.j&&PF.id===t.dataset.fxarced)fxArcOpen(PF.j)},true);
/* ---- «مالی بیماران» / payments tab: payment date (an earlier date is an earlier payment, not today's cash box) ---- */
/* (pfPays: the payment date field — merged into finance/patient-file-extra-tabs.js) */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#pyAdd');if(!t)return;const i=$('py_day');A6PD='';if(!i)return;const v=i.value.trim(),d=v?parseJ(v):tDay(),m=$('pyMsg');
  if(!d||d>tDay()){e.preventDefault();e.stopImmediatePropagation();if(m){m.className='msg err';m.textContent=!d?'تاریخ پرداخت درست نیست.':'تاریخ پرداخت نمی‌تواند بعد از امروز باشد.'}return}if(d<tDay()){A6PD=d;setTimeout(()=>{A6PD=''},0)}},true);
document.addEventListener('input',e=>{if(e.target&&e.target.id==='py_day')A6PDV=e.target.value.trim()});
function addPaperFilePaymentDay(action,payload){if(action==='payAdd'&&A6PD&&payload&&payload.pay&&typeof payload.pay==='object'){payload.pay.day=A6PD;A6PD='';A6PDV=''}}

/* payment kind with the card reader's name in the PDF table */
const a6PayK=p=>p.kind==='tr'?pcxKindL(p):p.kind==='arc'&&p.meth?'پرداخت قبلی · '+(A6M[p.meth]||''):(PAY_K[p.kind]||p.kind||'—');
