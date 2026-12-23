
/* ---------- m61a (owner, 2026-11-23): prosthesis — two buttons on every patient card: «ادامه درمان» (design B: on the tooth chart) and «سفارش لابراتوار».
   «ادامه درمان»: a stage for every implant tooth; today's work on the chosen teeth (prosSess); failure with 4 choices; the next step (→ reception);
   the doctor from the login, the assistant optional. Nothing is mandatory. ---------- */
const M61W={impr:'قالب‌گیری',rabt:'تست اباتمنت',frame:'تست فریم',tryin:'تست رزین',deliv:'تحویل روکش',other:'سایر'};
const M61R={ok:'تأیید شد',fix:'نیاز به اصلاح',redo:'تکرار شود'};
const M61F={surg:['ارجاع به جراح برای معاینه','پروتز منتظر می‌ماند؛ منشی نوبت معاینه می‌دهد؛ جراح تصمیم می‌گیرد.'],stop:['توقف پروتز تا کاشت دوباره','کل پروتز می‌ایستد تا ایمپلنت دوباره گذاشته شود.'],pon:['به جایش پونتیک و ادامه','این دندان در طرح پونتیک می‌شود؛ بقیه ادامه می‌دهند.'],wo:['بدون این دندان ادامه','این دندان از پروتز خارج می‌شود؛ بقیه ادامه می‌دهند.']};
const M61N={impr:'قالب‌گیری',rabt:'تست اباتمنت',frame:'تست فریم',tryin:'تست رزین',deliv:'تحویل روکش',chk:'چکاپ'};
const M61D={7:'۱ هفته',14:'۲ هفته',21:'۳ هفته',30:'۱ ماه',90:'۳ ماه'};
const M61NX={impr:'tryin',rabt:'tryin',frame:'tryin',tryin:'deliv',deliv:'chk'};
let M61=null;
const m61Path=pr=>{const P=[];(PR2.PATH[pr2T(pr)]||PR2.PATH.fix).forEach(s=>{if(!P.includes(s))P.push(s)});return P};
const m61Gone=pr=>{const g=new Set();((pr&&pr.fails)||[]).filter(f=>f&&f.cont&&!f.end).forEach(f=>(f.teeth||[]).forEach(k=>g.add(k)));return g};
/* audit2 #17: a tooth behind the patient's stage (the stage moved on elsewhere) is shown at the patient's stage */
const m61TsOf=(pr,k)=>{const P=m61Path(pr),v=pr.ts&&pr.ts[k],si=P.indexOf(pr.stage);return !P.includes(v)||(si>=0&&P.indexOf(v)<si)?pr.stage:v};
function prosthesisCardState(id,name,j){const pr=j.pros||{},imp=Object.keys(implantsOf(j)).filter(isTooth),gone=m61Gone(pr),live=imp.filter(k=>!gone.has(k)),ts={};
  live.forEach(k=>ts[k]=m61TsOf(pr,k));
  return {id,name,j,pr,imp,live,gone,ts,ts0:Object.assign({},ts),sel:'',wt:live.slice(),work:'',res:'ok',ev:'none',prob:'',note:'',ft:[],fo:'',rem:'',mon:'3',asst:'',nx:'',days:14,day:'',dayTx:'',dec:'',busy:false,sid:{},did:{}}}
function renderProsthesisChips(o,cur,g,cl){return Object.keys(o).map(k=>`<button type="button" class="chip${cl?' '+cl:''}" data-m61g="${g}" data-v="${esc(k)}" aria-pressed="${Array.isArray(cur)?cur.includes(k):String(cur)===String(k)}">${o[k]}</button>`).join('')}
function renderProsthesisChart(){const S=M61,map=(S.pr.map||{}),T=k=>{const im=S.imp.includes(k),po=map[k]==='p',g=S.gone.has(k),f=S.ft.includes(k);
    return `<button type="button" class="m61t${im&&!g?' im':''}${po&&(!im||g)?' po':''}${g&&!po?' fl':''}${f&&!g?' fx':''}${S.sel===k?' sel':''}" ${im&&!g?`data-m61t="${k}"`:''} title="${esc(toothTxt([k]))}">${fa(Number(k[2]))}</button>`};
  const row=j=>{let r='';for(let i=8;i>=1;i--)r+=T(j+'R'+i);r+='<span class="m61md"></span>';for(let i=1;i<=8;i++)r+=T(j+'L'+i);return `<div class="m61jw">${r}</div>`};
  return `<div class="m61ch">${row('U')}${row('L')}</div><div class="m61lg"><i class="im"></i>ایمپلنت<i class="po"></i>پونتیک<i class="fx"></i>فیل (امروز)<i class="fl"></i>از پروتز خارج</div>`}
/* audit2 #6 (M2): every live implant failed — «پونتیک» / «بدون این دندان» cannot work (the server refuses them), only «ارجاع به جراح» or «توقف» */
const m61FtAll=()=>{const S=M61;return !!S&&S.live.length>0&&S.live.every(k=>S.ft.includes(k))};
function renderProsthesisFailureBox(){const S=M61;return `<div class="m61red"><b>فیل ایمپلنت — ${esc(toothTxt(S.ft))}</b>
  <div class="m61op">${Object.keys(M61F).filter(k=>!(m61FtAll()&&(k==='pon'||k==='wo'))).map(k=>`<button type="button" data-m61g="fo" data-v="${k}" aria-pressed="${S.fo===k}"><b>${M61F[k][0]}</b><small>${M61F[k][1]}</small></button>`).join('')}</div>
  ${S.fo&&S.fo!=='surg'?`<div><b class="m61s">ایمپلنت امروز برداشته شد؟</b><div class="chips">${renderProsthesisChips({y:'بله',n:'نه، هنوز در دهان است'},S.rem,'rem')}</div></div>${S.rem==='y'&&S.fo!=='wo'?`<div><span class="note">کاشت دوباره چند ماه بعد؟</span><div class="chips">${renderProsthesisChips({2:'۲ ماه',3:'۳ ماه',4:'۴ ماه',6:'۶ ماه'},S.mon,'mon')}</div></div>`:''}`:''}
  ${S.fo==='surg'?'<p class="note">منشی نوبت معاینه می‌دهد؛ جراح «مشکلی ندارد»، توقف، پونتیک یا بدون دندان را می‌زند و بیمار به پروتز برمی‌گردد.</p>':''}</div>`}
function renderProsthesisNextStep(){const S=M61;if(S.ft.length&&(S.fo==='surg'||S.fo==='stop'))return `<span class="pill wait">${S.fo==='surg'?'منتظر معاینه‌ی جراح':'منتظر کاشت دوباره'} — مرحله‌ی بعد بعداً</span>`;
  return `<div class="chips">${renderProsthesisChips(M61N,S.nx,'nx')}</div>${S.nx?`<div class="chips">${renderProsthesisChips(M61D,S.day||S.dayTx?'':S.days,'days')}<input id="m61day" class="m61in" placeholder="تاریخ دلخواه ۱۴۰۵/۰۹/۱۵" value="${esc(S.day?jd(S.day+'T12:00:00Z'):S.dayTx)}"></div>`:''}`}
/* audit2 #31: a referral that holds every live implant — «پونتیک» / «بدون این دندان» cannot work there, only «توقف» */
const m61HoldAll=()=>{const S=M61,t=(S&&S.pr.hold&&S.pr.hold.teeth)||[];return !!S&&S.live.length>0&&S.live.every(k=>t.includes(k))};
function renderProsthesisSurgeonHold(){const S=M61,h=S.pr.hold;return `<div class="m61red"><b>منتظر معاینه‌ی جراح — ${esc(toothTxt(h.teeth||[]))}</b><p class="note">ارجاع ${esc(jt(h.at))}${h.by?' · '+esc(h.by):''}${h.note?' — '+esc(h.note):''}</p>
  <b class="m61s">نظر جراح</b><div class="m61op">${Object.entries(Object.assign({ok:['مشکلی ندارد، ادامه','پروتز از همان مرحله ادامه می‌دهد.'],stop:M61F.stop},m61HoldAll()?{}:{pon:M61F.pon,wo:M61F.wo})).map(([k,v])=>`<button type="button" data-m61g="dec" data-v="${k}" aria-pressed="${S.dec===k}"><b>${v[0]}</b><small>${v[1]}</small></button>`).join('')}</div>
  ${S.dec&&S.dec!=='ok'?`<div><b class="m61s">ایمپلنت امروز برداشته شد؟</b><div class="chips">${renderProsthesisChips({y:'بله',n:'نه'},S.rem,'rem')}</div></div>${S.rem==='y'&&S.dec!=='wo'?`<div class="chips">${renderProsthesisChips({2:'۲ ماه',3:'۳ ماه',4:'۴ ماه',6:'۶ ماه'},S.mon,'mon')}</div>`:''}`:''}
  <textarea id="m61note" placeholder="توضیح (اختیاری)">${esc(S.note)}</textarea></div>`}
function drawProsthesisCard(){const S=M61,b=$('m61Body');if(!S||!b)return;const pr=S.pr,P=m61Path(pr),ls=pr.lastSess,nx=pr.nxt;
  let h=`<div class="m61hd"><div><b>${esc(S.name)}</b> <span class="pill rev">${esc(pr.hold?'منتظر معاینه‌ی جراح':(PSTN[pr.stage]||pr.stage||''))}</span></div><div class="note">${esc(PR2.TL[pr2T(pr)]||'')}${ls?` · جلسه‌ی قبل ${esc(jd(ls.at))}: ${esc(prosthesisWorkLabel(ls.work))}${ls.by?' ('+esc(ls.by)+')':''}`:''}${nx?` · مرحله‌ی بعدِ ثبت‌شده: ${esc(M61N[nx.st]||nx.st)} ${esc(jd(nx.day+'T12:00:00Z'))}`:''}</div></div>`;
  if(pr.hold){b.innerHTML=h+renderProsthesisSurgeonHold();$('m61Save').textContent='ثبت نظر جراح';return}
  if(['fail','pause','done'].includes(pr.stage)){b.innerHTML=h+`<p class="note">${pr.stage==='fail'?'شکست ایمپلنت ثبت شده؛ بعد از کاشت دوباره ادامه می‌دهد.':pr.stage==='pause'?'درمان پروتز متوقف است؛ از پرونده «ادامه‌ی درمان» را بزنید.':'پروتز تحویل شده؛ برای مشکل بعد از تحویل از پرونده استفاده کنید.'}</p>`;$('m61Save').hidden=true;return}
  $('m61Save').hidden=false;$('m61Save').textContent='ثبت ادامه درمان';
  const pill=k=>{const f=S.ft.includes(k);return `<span class="pill${f?' bad':''}">${esc(toothTxt([k]))}: ${f?'فیل':esc(PSTN[S.ts[k]]||S.ts[k])}</span>`};
  h+=`<div class="m61c"><div class="m61q">روی هر ایمپلنت بزنید <small>مرحله، کار امروز، فیل</small></div><div class="chips">${S.live.map(pill).join('')}${[...S.gone].map(k=>`<span class="pill">${esc(toothTxt([k]))}: ${(S.pr.map||{})[k]==='p'?'فیل — پونتیک شد':'فیل — از پروتز خارج'}</span>`).join('')}</div>${renderProsthesisChart()}`;
  if(S.sel){const k=S.sel;h+=`<div class="m61p"><div class="m61q">${esc(toothTxt([k]))} <small>مرحله</small></div><div class="chips">${P.filter(s=>s!=='done'||S.ts0[k]==='done').map(s=>`<button type="button" class="chip" data-m61st="${s}" aria-pressed="${S.ts[k]===s}">${esc(PSTN[s]||s)}</button>`).join('')}</div>
    <div class="chips"><button type="button" class="chip" data-m61g="wt" data-v="${k}" aria-pressed="${S.wt.includes(k)}">کار امروز روی این دندان</button><button type="button" class="chip bad" data-m61g="ft" data-v="${k}" aria-pressed="${S.ft.includes(k)}">فیل ایمپلنت</button></div></div>`}
  if(S.ft.length)h+=renderProsthesisFailureBox();
  h+=`</div><div class="m61c"><div class="m61q">امروز <small>${S.wt.length?'برای '+esc(toothTxt(S.wt)):'دندانی انتخاب نشده'}</small></div><div class="chips">${renderProsthesisChips(M61W,S.work,'work')}</div>${S.work?`<div class="chips">${renderProsthesisChips(M61R,S.res,'res')}</div>`:''}
    <div class="chips">${renderProsthesisChips({none:'اتفاق خاصی نیفتاد',prob:'مشکل دیگر (پیچ، شکستگی، درد…)'},S.ev,'ev')}</div>${S.ev==='prob'?`<textarea id="m61prob" placeholder="مشکل">${esc(S.prob)}</textarea>`:''}
    <textarea id="m61note" placeholder="توضیح (اختیاری) — در پرونده و PDF ثبت می‌شود">${esc(S.note)}</textarea></div>
    <div class="m61c"><div class="m61q">مرحله‌ی بعد</div>${renderProsthesisNextStep()}<div class="m61q">دستیار <small>اختیاری · پزشک: ${esc(USERNAME||'')}</small></div><div class="chips">${renderProsthesisChips(Object.fromEntries(SURG_ASSTS(S.asst).filter(n=>n!=='پزشک کلینیک').map(n=>[n,esc(n)])),S.asst,'asst')}</div></div>`;
  b.innerHTML=h}
function prosthesisWorkLabel(w){return ({impr:'قالب‌گیری',rscr:'تست رزین',rabt:'تست اباتمنت',deliv:'تحویل روکش',other:'سایر'})[w]||w||''}
function readProsthesisSheetFields(){const S=M61;if(!S)return;const n=$('m61note');if(n)S.note=n.value;const p=$('m61prob');if(p)S.prob=p.value;const d=$('m61day');if(d){S.day=parseJ(d.value)||'';S.dayTx=S.day?'':d.value.trim()}/* text that is not a date stays in the box and stops the save */}
async function openProsthesisActionSheet(id,name){let s=$('m61Sheet');if(!s){s=document.createElement('div');s.className='sheet';s.id='m61Sheet';s.hidden=true;
    s.innerHTML='<div class="in"><h3>ادامه درمان</h3><div id="m61Body"><div class="empty">در حال بارگذاری…</div></div><div class="msg" id="m61Msg"></div><div class="btns"><button class="btn" type="button" id="m61Save" style="flex:1">ثبت ادامه درمان</button><button class="btn ghost" type="button" data-m61x>بستن</button></div></div>';document.body.append(s)}
  $('m61Body').innerHTML='<div class="empty">در حال بارگذاری…</div>';$('m61Msg').textContent='';s.hidden=false;M61=null;
  try{const j=await api('get',{id});M61=prosthesisCardState(id,name||((fromDoc(id,j.data||{}).h||{}).name)||'',j);
    const k0=getProsthesisTodayDone(id);if(k0){M61.sid=k0.sid||{};M61.did=k0.did||{};const L=Object.keys(M61.did).map(k=>M61SN[k]).filter(Boolean);if(L.length){const m=$('m61Msg');m.className='msg';m.textContent='از ثبت قبلی امروز روی این دستگاه ثبت شده و دوباره ثبت نمی‌شود: '+L.join('، ')+'.'}}
    drawProsthesisCard()}catch(e){$('m61Body').innerHTML='<div class="empty">'+esc(e.message)+'</div>'}}
/* audit2 M2 review: the per-step sendIds and done steps of a save are kept on the device for the patient and the Tehran day (localStorage
   'm61Did:'+id), so closing the sheet or reloading the page after a partial save never records the session (and its invoice line) twice;
   cleared after a full save */
const m61DidK=id=>'m61Did:'+id;
function getProsthesisTodayDone(id){try{const x=JSON.parse(localStorage.getItem(m61DidK(id))||'null');if(x&&x.day===tDay()&&x.role===ROLE&&x.u===(USERNAME||''))return x;if(x)localStorage.removeItem(m61DidK(id))}catch(e){}return null}
function saveProsthesisTodayDone(S){try{if(Object.keys(S.sid).length||Object.keys(S.did).length)localStorage.setItem(m61DidK(S.id),JSON.stringify({day:tDay(),role:ROLE,u:USERNAME||'',sid:S.sid,did:S.did}));else localStorage.removeItem(m61DidK(S.id))}catch(e){}}
/* audit2 #32: every step has its own stable sendId and a step already done is not sent again when the doctor saves once more after an error;
   audit2 review: a done step whose choices were changed since is not sent with the new ones (it would be a second record): a clear message instead */
/* audit2 money R3 (#4) + R2-B (round 2): the session's own key — patient + Tehran day + work + type + teeth + result (not the free-text note, not the
   assistant, not who saved it). The server keys the session the same way; a session it already holds today (from another device or login too, or the
   form filled in again) answers dup1, and the doctor is asked whether to record it again: only «بله» sends force:true (a second session) */
/* audit2 money R3-B (round 3): the key's teeth are only the teeth the doctor picked (dkt; none picked = empty), never the plan's pontic teeth or the
   live-teeth fallback of pt, which a failure → pontic recorded the same visit changes; the server keys on dkt the same way */
function prosthesisDedupKey(id,b){const pt=(b.dkt||[]).slice().sort().join(','),t=[id,tDay(),b.work||'',b.ty||'',b.result||'',pt].join('|');let h1=0x811c9dc5,h2=5381;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);h1=Math.imul(h1^c,16777619)>>>0;h2=(Math.imul(h2,33)^c)>>>0}return 'm61|'+tDay()+'|'+h1.toString(36)+h2.toString(36)+t.length.toString(36)}
const M61SN={dec:'نظر جراح',sess:'جلسه‌ی امروز',fail:'فیل ایمپلنت',pon:'پونتیک',ts:'مرحله‌ی دندان‌ها',next:'مرحله‌ی بعد'};
async function m61Save(btn){const S=M61;if(!S||S.busy)return;readProsthesisSheetFields();const m=$('m61Msg'),by=USERNAME||ROLE_LBL[ROLE]||'پزشک',pr=S.pr;S.busy=true;btn.disabled=true;m.className='msg';m.textContent='در حال ثبت…';
  const done=[],sid=k=>{if(!S.sid[k]){S.sid[k]=uuid();saveProsthesisTodayDone(S)}return S.sid[k]},step=async(k,act,body,lbl)=>{const g=act+JSON.stringify(body);if(S.did[k]){if(S.did[k].g!==g)throw new Error('«'+M61SN[k]+'» امروز با انتخاب‌های دیگری ثبت شده است و دوباره ثبت نمی‌شود؛ همان انتخاب‌ها را برگردانید یا آن بخش را خالی بگذارید.');if(lbl)done.push(lbl);return S.did[k].r}let r=await api(act,Object.assign({},body,{sendId:sid(k)}));
    if(r&&r.dup1&&act==='prosSess'&&await uxAsk({title:'این جلسه امروز ثبت شده است',msg:'برای این بیمار امروز جلسه‌ای با همین کار و همین دندان‌ها قبلاً ثبت شده است (شاید از دستگاه یا ورود دیگری). آیا این یک جلسه‌ی دوم است که باید جدا ثبت شود؟',ok:'بله، جلسه‌ی دوم ثبت شود',cancel:'نه، دوباره ثبت نشود'})){
      S.sid[k]=uuid();saveProsthesisTodayDone(S);r=await api(act,Object.assign({},body,{force:true,sendId:S.sid[k]}))}
    S.did[k]={r:r||{},g};saveProsthesisTodayDone(S);if(lbl)done.push(r&&r.dup1?'جلسه‌ی امروز با همین کار قبلاً ثبت شده بود و دوباره ثبت نشد':lbl);if(r&&r.warn)done.push(r.warn);return r};
  try{
    if(pr.hold){if(!S.dec)throw new Error('نظر جراح را انتخاب کنید.');await step('dec','m61',{op:'dec',id:S.id,dec:S.dec,removed:S.rem==='y',months:S.rem==='y'?S.mon:'',note:S.note,by},'نظر جراح ثبت شد')}
    else{
      const teeth=S.wt.filter(k=>!S.ft.includes(k)),asst=S.asst?'دستیار: '+S.asst:'';
      const note=[teeth.length&&S.work?'دندان '+toothTxt(teeth):'',S.ev==='prob'&&S.prob?'مشکل: '+S.prob:'',S.note,asst].filter(Boolean).join(' — ');
      /* audit2 #6 (M2): the failure choice is checked before anything is recorded (it was checked after the session, so a second save recorded it again) */
      if(S.ft.length&&!S.fo)throw new Error('برای فیل ایمپلنت یکی از چهار راه را انتخاب کنید یا «فیل ایمپلنت» را بردارید.');
      if(S.ft.length&&(S.fo==='pon'||S.fo==='wo')&&m61FtAll())throw new Error('همه‌ی ایمپلنت‌ها فیل شده‌اند؛ «'+M61F[S.fo][0]+'» ممکن نیست. «ارجاع به جراح» یا «توقف پروتز تا کاشت دوباره» را بزنید.');
      if(S.nx&&S.dayTx&&!(S.ft.length&&(S.fo==='surg'||S.fo==='stop')))throw new Error('تاریخ مرحله‌ی بعد درست نیست؛ مثل ۱۴۰۵/۰۹/۱۵ بنویسید یا یکی از مدت‌ها را بزنید.');
      let stage=pr.stage,rts=null;
      if(S.work||S.ev==='prob'||S.note){const w=S.work==='tryin'?'rscr':S.work==='frame'?'other':S.work||'other',res=S.res==='ok'?'ok':S.res?'redo':'';
        const nt=note||(S.work==='frame'?'تست فریم':w==='other'?'سایر':'')||(res==='redo'?(S.res==='redo'?'تکرار شود':'نیاز به اصلاح'):'');
        const pt={};Object.keys(pr.map||{}).forEach(k=>{if(pr.map[k]==='p')pt[k]='p'});(teeth.length?teeth:S.live).forEach(k=>pt[k]='a');
        const sb={id:S.id,pt,aid:(L3&&L3.plan===S.id&&L3.aid)||'',work:w,ty:w==='impr'?'impr':undefined,result:['rscr','rabt'].includes(w)||S.work==='frame'?res:'',note:(S.work==='frame'?'تست فریم — ':'')+nt,by,dkt:teeth.slice()};sb.dk=prosthesisDedupKey(S.id,sb);
        const r=await step('sess','prosSess',sb,'جلسه در پرونده ثبت شد');
        if(r&&r.stage)stage=r.stage;if(r&&r.ts)rts=r.ts}
      if(S.ft.length&&S.fo){const fb={id:S.id,teeth:S.ft,note:S.note||'',by,removed:S.rem==='y',months:S.rem==='y'?S.mon:''};
        if(S.fo==='surg')await step('fail','m61',{op:'hold',id:S.id,teeth:S.ft,note:S.note||'',by});
        else if(S.fo==='stop')await step('fail','prosAct',Object.assign({op:'fail'},fb));
        else{await step('fail','prosAct',Object.assign({op:'fail',cont:1},S.fo==='wo'?{wo:1}:{},fb));if(S.fo==='pon')await step('pon','m61',{op:'pon',id:S.id,teeth:S.ft,by})}
        done.push('فیل ایمپلنت: '+M61F[S.fo][0])}
      /* stages: the worked teeth take the new stage (a delivered tooth: «تحویل شد» from the session); the doctor's own changes win; audit2 review: only the
         teeth that changed are sent (with the stages the page opened with), so a stage moved meanwhile elsewhere is never pulled back */
      const ts={};S.live.filter(k=>!S.ft.includes(k)).forEach(k=>{let v=S.ts0[k];if(S.work&&teeth.includes(k)&&stage!==pr.stage)v=stage;if(S.work&&teeth.includes(k)&&rts&&rts[k]==='done')v='done';if(S.ts[k]!==S.ts0[k])v=S.ts[k];if(v!==S.ts0[k])ts[k]=v});
      if(Object.keys(ts).length||S.ft.length)await step('ts','m61',{op:'ts',id:S.id,ts,ts0:S.ts0,by}); /* a failed tooth leaves the stages */
      if(S.nx&&!(S.ft.length&&(S.fo==='surg'||S.fo==='stop'))){const r=await step('next','m61',{op:'next',id:S.id,st:S.nx,days:S.day?'':S.days,day:S.day||'',by},'مرحله‌ی بعد: '+M61N[S.nx]+' (برای منشی)');if(r&&r.has)done.push('نوبت '+jDay(r.has)+' از قبل ثبت است')}
    }
    $('m61Sheet').hidden=true;try{localStorage.removeItem(m61DidK(S.id))}catch(e){}toast(done.length?done.join(' · '):'چیزی برای ثبت نبود.');try{if(l3Of(S.id))await api('prosRef',{id:S.id,op:'clear'})}catch(e){}
    pollQ(true);try{if(!$('viewPday').hidden)loadPday();if(!$('viewPros').hidden)loadPros()}catch(e){}try{if(PF&&PF.id===S.id&&!$('pfSheet').hidden)refreshFile()}catch(e){}
  }catch(e){m.className='msg err';m.textContent=(done.length?'ثبت شد: '+done.join(' · ')+' — ':'')+e.message}finally{S.busy=false;btn.disabled=false}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-m61],[data-m61g],[data-m61t],[data-m61st],[data-m61x],#m61Save,[data-m61hold]');if(!t)return;const d=t.dataset;
  if(d.m61!==undefined||d.m61hold!==undefined){e.stopImmediatePropagation();openProsthesisActionSheet(d.m61||d.m61hold,d.m61n||'');return}
  if(d.m61x!==undefined){$('m61Sheet').hidden=true;return}
  if(t.id==='m61Save'){m61Save(t);return}
  const S=M61;if(!S)return;readProsthesisSheetFields();
  if(d.m61t){S.sel=S.sel===d.m61t?'':d.m61t}
  else if(d.m61st){if(S.sel)S.ts[S.sel]=d.m61st}
  else if(d.m61g){const g=d.m61g,v=d.v;
    if(Array.isArray(S[g]))S[g]=S[g].includes(v)?S[g].filter(x=>x!==v):S[g].concat(v);
    else if(g==='days'){S.days=Number(v);S.day='';S.dayTx=''}
    else S[g]=String(S[g])===v&&!['ev'].includes(g)?'':v;
    if(g==='ft'){S.wt=S.wt.filter(x=>!S.ft.includes(x));if(!S.ft.length){S.fo='';S.rem=''}}
    if(g==='work'&&S.work&&M61NX[S.work]&&!S.nx)S.nx=M61NX[S.work];
    if(g==='res'&&S.res&&S.res!=='ok'&&S.work&&M61N[S.work])S.nx=S.work}
  const sc=document.querySelector('#m61Sheet .in'),y=sc?sc.scrollTop:0;drawProsthesisCard();if(sc)sc.scrollTop=y},true);});
/* the cards: only «ادامه درمان» + «سفارش لابراتوار»; the name opens the file */
function addProsthesisCardActions(root){(root||document).querySelectorAll('#pdList .item, #pdAll .item, #l3Ref .l3it, #m61Hl .item').forEach(it=>{const a=it.querySelector('.acts');if(!a||a.dataset.m61d)return;
  const src=a.querySelector('[data-pmap],[data-l3lab],[data-l5],[data-m58lab],[data-file]');if(!src)return;const id=src.dataset.pmap||src.dataset.l3lab||src.dataset.l5||src.dataset.m58lab||src.dataset.file,nm=src.dataset.pmn||src.dataset.l3n||src.dataset.m58n||src.dataset.fname||(it.querySelector('.nm')||{}).textContent||'',aid=(a.querySelector('[data-aid]')||{dataset:{}}).dataset.aid||'';
  if(!id)return;a.dataset.m61d='1';a.innerHTML=`<button class="btn sm" type="button" data-m61="${esc(id)}" data-m61n="${esc(nm)}">ادامه درمان</button><button class="btn sm ghost" type="button" data-m58lab="${esc(id)}" data-m58n="${esc(nm)}" data-aid="${esc(aid)}">سفارش لابراتوار</button>`;
  const n=it.querySelector('.nm');if(n&&!n.dataset.file){n.dataset.file=id;n.dataset.fname=nm;n.dataset.ftab='pros';n.classList.add('m61nm');n.setAttribute('role','button');n.title='پرونده'}})}
(function(){const _r=renderPday;renderPday=function(){const r=_r.apply(this,arguments);try{renderProsthesisHoldList();addProsthesisCardActions($('viewPday'))}catch(e){console.error('m61 cards',e)}return r}})();
(function(){const _r=renderProsthesisReferralQueue;renderProsthesisReferralQueue=function(){const r=_r.apply(this,arguments);try{addProsthesisCardActions($('viewPday'))}catch(e){}return r}})();
/* surgeon: patients waiting for the examination */
function renderProsthesisHoldList(){const v=$('viewPday');if(!v)return;let b=$('m61Hl');const L=(PD.pros||[]).filter(x=>x.hold);if(!b){b=document.createElement('div');b.id='m61Hl';const q=v.querySelector('.qhead');if(q)q.after(b);else v.prepend(b)}
  b.hidden=!L.length;b.innerHTML=L.length?`<div class="qhead"><h2>منتظر معاینه‌ی جراح <small class="note">${fa(L.length)} بیمار</small></h2></div><div class="list">${L.map(x=>`<div class="item"><div class="row1"><div><span class="nm">${esc(x.name)}</span><div class="meta">مشکل ایمپلنت ${esc(toothTxt(x.hold.teeth||[]))}${x.hold.by?' · ارجاع '+esc(x.hold.by):''}</div></div><span class="pill wait">منتظر جراح</span></div><div class="acts" data-m61d="1"><button class="btn sm" type="button" data-m61hold="${esc(x.id)}" data-m61n="${esc(x.name)}">معاینه و نظر جراح</button></div></div>`).join('')}</div>`:''}
/* lab order while waiting for the surgeon */
__onReady(()=>{window.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-m58lab]');if(!t)return;const x=(PD.pros||[]).find(p=>p.id===t.dataset.m58lab);if(x&&x.hold){e.stopImmediatePropagation();e.preventDefault();toast('این بیمار منتظر معاینه‌ی جراح است؛ بعد از نظر جراح سفارش بدهید.',1)}},true);});
/* PDF of the file: the stage of every tooth, the next step, the surgeon — in ffProsBlocks, finance/patch-pdf-pdf.js */
