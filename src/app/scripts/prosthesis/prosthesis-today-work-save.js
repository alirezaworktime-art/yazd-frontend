function readProsthesisSheetFields(){const S=continueTreatmentState;if(!S)return;const n=$('m61note');if(n)S.note=n.value;const p=$('m61prob');if(p)S.prob=p.value;const d=$('m61day');if(d){S.day=parseJalaliDate(d.value)||'';S.dayTx=S.day?'':d.value.trim()}/* text that is not a date stays in the box and stops the save */}
async function openProsthesisActionSheet(id,name){let s=$('m61Sheet');if(!s){s=document.createElement('div');s.className='sheet';s.id='m61Sheet';s.hidden=true;
    s.innerHTML='<div class="in"><h3>ادامه درمان</h3><div id="m61Body"><div class="empty">در حال بارگذاری…</div></div><div class="msg" id="m61Msg"></div><div class="btns"><button class="btn" type="button" id="m61Save" style="flex:1">ثبت ادامه درمان</button><button class="btn ghost" type="button" data-m61x>بستن</button></div></div>';document.body.append(s)}
  $('m61Body').innerHTML='<div class="empty">در حال بارگذاری…</div>';$('m61Msg').textContent='';s.hidden=false;continueTreatmentState=null;
  try{const j=await api('get',{id});continueTreatmentState=prosthesisCardState(id,name||((fromDoc(id,j.data||{}).h||{}).name)||'',j);
    const k0=getProsthesisTodayDone(id);if(k0){continueTreatmentState.sid=k0.sid||{};continueTreatmentState.did=k0.did||{};const L=Object.keys(continueTreatmentState.did).map(k=>CARD_SAVE_STEP_NAMES[k]).filter(Boolean);if(L.length){const m=$('m61Msg');m.className='msg';m.textContent='از ثبت قبلی امروز روی این دستگاه ثبت شده و دوباره ثبت نمی‌شود: '+L.join('، ')+'.'}}
    drawProsthesisCard()}catch(e){$('m61Body').innerHTML='<div class="empty">'+esc(e.message)+'</div>'}}
/* audit2 M2 review: the per-step sendIds and done steps of a save are kept on the device for the patient and the Tehran day (localStorage
   'm61Did:'+id), so closing the sheet or reloading the page after a partial save never records the session (and its invoice line) twice;
   cleared after a full save */
const getTodayDoneStorageKey=id=>'m61Did:'+id;
function getProsthesisTodayDone(id){try{const x=JSON.parse(localStorage.getItem(getTodayDoneStorageKey(id))||'null');if(x&&x.day===getTehranDayIso()&&x.role===currentRole&&x.u===(currentUserName||''))return x;if(x)localStorage.removeItem(getTodayDoneStorageKey(id))}catch(e){}return null}
function saveProsthesisTodayDone(S){try{if(Object.keys(S.sid).length||Object.keys(S.did).length)localStorage.setItem(getTodayDoneStorageKey(S.id),JSON.stringify({day:getTehranDayIso(),role:currentRole,u:currentUserName||'',sid:S.sid,did:S.did}));else localStorage.removeItem(getTodayDoneStorageKey(S.id))}catch(e){}}
/* audit2 #32: every step has its own stable sendId and a step already done is not sent again when the doctor saves once more after an error;
   audit2 review: a done step whose choices were changed since is not sent with the new ones (it would be a second record): a clear message instead */
/* audit2 money R3 (#4) + R2-B (round 2): the session's own key — patient + Tehran day + work + type + teeth + result (not the free-text note, not the
   assistant, not who saved it). The server keys the session the same way; a session it already holds today (from another device or login too, or the
   form filled in again) answers dup1, and the doctor is asked whether to record it again: only «بله» sends force:true (a second session) */
/* audit2 money R3-B (round 3): the key's teeth are only the teeth the doctor picked (dkt; none picked = empty), never the plan's pontic teeth or the
   live-teeth fallback of pt, which a failure → pontic recorded the same visit changes; the server keys on dkt the same way */
function prosthesisDedupKey(id,b){const pt=(b.dkt||[]).slice().sort().join(','),t=[id,getTehranDayIso(),b.work||'',b.ty||'',b.result||'',pt].join('|');let h1=0x811c9dc5,h2=5381;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);h1=Math.imul(h1^c,16777619)>>>0;h2=(Math.imul(h2,33)^c)>>>0}return 'm61|'+getTehranDayIso()+'|'+h1.toString(36)+h2.toString(36)+t.length.toString(36)}
const CARD_SAVE_STEP_NAMES={dec:'نظر جراح',sess:'جلسه‌ی امروز',fail:'فیل ایمپلنت',pon:'پونتیک',ts:'مرحله‌ی دندان‌ها',next:'مرحله‌ی بعد'};
async function saveContinueTreatment(btn){const S=continueTreatmentState;if(!S||S.busy)return;readProsthesisSheetFields();const m=$('m61Msg'),by=currentUserName||ROLE_LBL[currentRole]||'پزشک',pr=S.pr;S.busy=true;btn.disabled=true;m.className='msg';m.textContent='در حال ثبت…';
  const done=[],sid=k=>{if(!S.sid[k]){S.sid[k]=uuid();saveProsthesisTodayDone(S)}return S.sid[k]},step=async(k,act,body,lbl)=>{const g=act+JSON.stringify(body);if(S.did[k]){if(S.did[k].g!==g)throw new Error('«'+CARD_SAVE_STEP_NAMES[k]+'» امروز با انتخاب‌های دیگری ثبت شده است و دوباره ثبت نمی‌شود؛ همان انتخاب‌ها را برگردانید یا آن بخش را خالی بگذارید.');if(lbl)done.push(lbl);return S.did[k].r}let r=await api(act,Object.assign({},body,{sendId:sid(k)}));
    if(r&&r.dup1&&act==='prosSess'&&await askDialog({title:'این جلسه امروز ثبت شده است',msg:'برای این بیمار امروز جلسه‌ای با همین کار و همین دندان‌ها قبلاً ثبت شده است (شاید از دستگاه یا ورود دیگری). آیا این یک جلسه‌ی دوم است که باید جدا ثبت شود؟',ok:'بله، جلسه‌ی دوم ثبت شود',cancel:'نه، دوباره ثبت نشود'})){
      S.sid[k]=uuid();saveProsthesisTodayDone(S);r=await api(act,Object.assign({},body,{force:true,sendId:S.sid[k]}))}
    S.did[k]={r:r||{},g};saveProsthesisTodayDone(S);if(lbl)done.push(r&&r.dup1?'جلسه‌ی امروز با همین کار قبلاً ثبت شده بود و دوباره ثبت نشد':lbl);if(r&&r.warn)done.push(r.warn);return r};
  try{
    if(pr.hold){if(!S.dec)throw new Error('نظر جراح را انتخاب کنید.');await step('dec','m61',{op:'dec',id:S.id,dec:S.dec,removed:S.rem==='y',months:S.rem==='y'?S.mon:'',note:S.note,by},'نظر جراح ثبت شد')}
    else{
      const teeth=S.wt.filter(k=>!S.ft.includes(k)),asst=S.asst?'دستیار: '+S.asst:'';
      const note=[teeth.length&&S.work?'دندان '+toothTxt(teeth):'',S.ev==='prob'&&S.prob?'مشکل: '+S.prob:'',S.note,asst].filter(Boolean).join(' — ');
      /* audit2 #6 (M2): the failure choice is checked before anything is recorded (it was checked after the session, so a second save recorded it again) */
      if(S.ft.length&&!S.fo)throw new Error('برای فیل ایمپلنت یکی از چهار راه را انتخاب کنید یا «فیل ایمپلنت» را بردارید.');
      if(S.ft.length&&(S.fo==='pon'||S.fo==='wo')&&areAllLiveImplantsFailed())throw new Error('همه‌ی ایمپلنت‌ها فیل شده‌اند؛ «'+IMPLANT_FAILURE_OPTIONS[S.fo][0]+'» ممکن نیست. «ارجاع به جراح» یا «توقف پروتز تا کاشت دوباره» را بزنید.');
      if(S.nx&&S.dayTx&&!(S.ft.length&&(S.fo==='surg'||S.fo==='stop')))throw new Error('تاریخ مرحله‌ی بعد درست نیست؛ مثل ۱۴۰۵/۰۹/۱۵ بنویسید یا یکی از مدت‌ها را بزنید.');
      let stage=pr.stage,rts=null;
      if(S.work||S.ev==='prob'||S.note){const w=S.work==='tryin'?'rscr':S.work==='frame'?'other':S.work||'other',res=S.res==='ok'?'ok':S.res?'redo':'';
        const nt=note||(S.work==='frame'?'تست فریم':w==='other'?'سایر':'')||(res==='redo'?(S.res==='redo'?'تکرار شود':'نیاز به اصلاح'):'');
        const pt={};Object.keys(pr.map||{}).forEach(k=>{if(pr.map[k]==='p')pt[k]='p'});(teeth.length?teeth:S.live).forEach(k=>pt[k]='a');
        const sb={id:S.id,pt,aid:(labOrderReferralContext&&labOrderReferralContext.plan===S.id&&labOrderReferralContext.aid)||'',work:w,ty:w==='impr'?'impr':undefined,result:['rscr','rabt'].includes(w)||S.work==='frame'?res:'',note:(S.work==='frame'?'تست فریم — ':'')+nt,by,dkt:teeth.slice()};sb.dk=prosthesisDedupKey(S.id,sb);
        const r=await step('sess','prosSess',sb,'جلسه در پرونده ثبت شد');
        if(r&&r.stage)stage=r.stage;if(r&&r.ts)rts=r.ts}
      if(S.ft.length&&S.fo){const fb={id:S.id,teeth:S.ft,note:S.note||'',by,removed:S.rem==='y',months:S.rem==='y'?S.mon:''};
        if(S.fo==='surg')await step('fail','m61',{op:'hold',id:S.id,teeth:S.ft,note:S.note||'',by});
        else if(S.fo==='stop')await step('fail','prosAct',Object.assign({op:'fail'},fb));
        else{await step('fail','prosAct',Object.assign({op:'fail',cont:1},S.fo==='wo'?{wo:1}:{},fb));if(S.fo==='pon')await step('pon','m61',{op:'pon',id:S.id,teeth:S.ft,by})}
        done.push('فیل ایمپلنت: '+IMPLANT_FAILURE_OPTIONS[S.fo][0])}
      /* stages: the worked teeth take the new stage (a delivered tooth: «تحویل شد» from the session); the doctor's own changes win; audit2 review: only the
         teeth that changed are sent (with the stages the page opened with), so a stage moved meanwhile elsewhere is never pulled back */
      const ts={};S.live.filter(k=>!S.ft.includes(k)).forEach(k=>{let v=S.ts0[k];if(S.work&&teeth.includes(k)&&stage!==pr.stage)v=stage;if(S.work&&teeth.includes(k)&&rts&&rts[k]==='done')v='done';if(S.ts[k]!==S.ts0[k])v=S.ts[k];if(v!==S.ts0[k])ts[k]=v});
      if(Object.keys(ts).length||S.ft.length)await step('ts','m61',{op:'ts',id:S.id,ts,ts0:S.ts0,by}); /* a failed tooth leaves the stages */
      if(S.nx&&!(S.ft.length&&(S.fo==='surg'||S.fo==='stop'))){const r=await step('next','m61',{op:'next',id:S.id,st:S.nx,days:S.day?'':S.days,day:S.day||'',by},'مرحله‌ی بعد: '+NEXT_VISIT_STEP_NAMES[S.nx]+' (برای منشی)');if(r&&r.has)done.push('نوبت '+formatJalaliDay(r.has)+' از قبل ثبت است')}
    }
    $('m61Sheet').hidden=true;try{localStorage.removeItem(getTodayDoneStorageKey(S.id))}catch(e){}toast(done.length?done.join(' · '):'چیزی برای ثبت نبود.');try{if(findProsthesisReferral(S.id))await api('prosRef',{id:S.id,op:'clear'})}catch(e){}
    pollQueue(true);try{if(!$('viewPday').hidden)loadPday();if(!$('viewPros').hidden)loadPros()}catch(e){}try{if(currentPatientFile&&currentPatientFile.id===S.id&&!$('pfSheet').hidden)refreshFile()}catch(e){}
  }catch(e){m.className='msg err';m.textContent=(done.length?'ثبت شد: '+done.join(' · ')+' — ':'')+e.message}finally{S.busy=false;btn.disabled=false}}
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-m61],[data-m61g],[data-m61t],[data-m61st],[data-m61x],#m61Save,[data-m61hold]');if(!t)return;const d=t.dataset;
  if(d.m61!==undefined||d.m61hold!==undefined){e.stopImmediatePropagation();openProsthesisActionSheet(d.m61||d.m61hold,d.m61n||'');return}
  if(d.m61x!==undefined){$('m61Sheet').hidden=true;return}
  if(t.id==='m61Save'){saveContinueTreatment(t);return}
  const S=continueTreatmentState;if(!S)return;readProsthesisSheetFields();
  if(d.m61t){S.sel=S.sel===d.m61t?'':d.m61t}
  else if(d.m61st){if(S.sel)S.ts[S.sel]=d.m61st}
  else if(d.m61g){const g=d.m61g,v=d.v;
    if(Array.isArray(S[g]))S[g]=S[g].includes(v)?S[g].filter(x=>x!==v):S[g].concat(v);
    else if(g==='days'){S.days=Number(v);S.day='';S.dayTx=''}
    else S[g]=String(S[g])===v&&!['ev'].includes(g)?'':v;
    if(g==='ft'){S.wt=S.wt.filter(x=>!S.ft.includes(x));if(!S.ft.length){S.fo='';S.rem=''}}
    if(g==='work'&&S.work&&SUGGESTED_NEXT_STEP[S.work]&&!S.nx)S.nx=SUGGESTED_NEXT_STEP[S.work];
    if(g==='res'&&S.res&&S.res!=='ok'&&S.work&&NEXT_VISIT_STEP_NAMES[S.work])S.nx=S.work}
  const sc=document.querySelector('#m61Sheet .in'),y=sc?sc.scrollTop:0;drawProsthesisCard();if(sc)sc.scrollTop=y},true);});
/* the cards: only «ادامه درمان» + «سفارش لابراتوار»; the name opens the file */
function addProsthesisCardActions(root){(root||document).querySelectorAll('#pdList .item, #pdAll .item, #l3Ref .l3it, #m61Hl .item').forEach(it=>{const a=it.querySelector('.acts');if(!a||a.dataset.m61d)return;
  const src=a.querySelector('[data-pmap],[data-l3lab],[data-l5],[data-m58lab],[data-file]');if(!src)return;const id=src.dataset.pmap||src.dataset.l3lab||src.dataset.l5||src.dataset.m58lab||src.dataset.file,nm=src.dataset.pmn||src.dataset.l3n||src.dataset.m58n||src.dataset.fname||(it.querySelector('.nm')||{}).textContent||'',aid=(a.querySelector('[data-aid]')||{dataset:{}}).dataset.aid||'';
  if(!id)return;a.dataset.m61d='1';a.innerHTML=`<button class="btn sm" type="button" data-m61="${esc(id)}" data-m61n="${esc(nm)}">ادامه درمان</button><button class="btn sm ghost" type="button" data-m58lab="${esc(id)}" data-m58n="${esc(nm)}" data-aid="${esc(aid)}">سفارش لابراتوار</button>`;
  const n=it.querySelector('.nm');if(n&&!n.dataset.file){n.dataset.file=id;n.dataset.fname=nm;n.dataset.ftab='pros';n.classList.add('m61nm');n.setAttribute('role','button');n.title='پرونده'}})}
