const paperNoDeliv=j=>{const s=paperSubSteps(j);return !!s&&!s.deliv};
/* the prosthesis stage in words */
const prosStageTxt=j=>{const k=((j&&j.pros)||{}).stage||'';return k==='done'&&paperNoDeliv(j)?'تحویل ثبت نشده':PSTN[k]||k};
/* the prosthesis log as shown: such a file has no «تحویل شد» line of its own */
const prosLogOf=j=>{const L=((j&&j.pros)||{}).log||[];return paperNoDeliv(j)?L.filter(g=>g.k!=='done'):L};

/* patient file › prosthesis: who the prosthesis doctor is, the referral to him, the patient's information above an open lab order, the stage */
function pfPros(j){let h=prosthesisStageHtml(j);
  if(ROLE==='staff'&&CF_ON&&PF)h=prosthesisReferralBarHtml()+h;
  if(LO&&canLab()&&j.pros)h=prosthesisPatientInfoHtml(j)+h;
  return prosthesisDoctorBarHtml(j)+h}
/* the surgery doctor starts the prosthesis only after a surgery, or for a prosthesis-only / archive patient */
function mayStartProsthesis(j){if(ROLE!=='surgery')return true;const d=j.data||{},hh=d.h||{},ses=(j.surg&&j.surg.sessions)||[];return !!(Number(j.surgN)>0||ses.length||hh.pOnly||j.pOnly||j.arc||d.arc)}
function prosthesisStageHtml(j){const pr=j.pros,labs=j.labs||[],open=labs.filter(l=>!['done','cancel'].includes(l.st)),ed=canPros();let h='';
  if(!pr)return `<p class="note">مرحله‌ی پروتز این بیمار هنوز شروع نشده. بعد از ثبت آخرین جلسه‌ی جراحی (با ایمپلنت) خودکار شروع می‌شود.</p>${ed&&mayStartProsthesis(j)?`<div class="btns"><button class="btn" type="button" data-pnext="${esc(PF.id)}" data-pst="heal">شروع مرحله‌ی پروتز</button><button class="btn ghost" type="button" data-pnext="${esc(PF.id)}" data-pst="impr">شروع از قالب‌گیری</button></div>`:''}`;
  if(P2.id!==PF.id)P2={id:PF.id,f:'',teeth:[],kind:'',meth:'',shade:'',abut:'',ret:'',oth:false};
  const t=pr2T(pr),st=pr.stage,P=PR2.PATH[t],side=st==='fail'||st==='pause',cur=side?(pr.prev||''):st,redo=pr.redo||{},L=s=>pr2Lbl(s,t),opt=PR2.OPT[t]||[];
  const noDel=st==='done'&&paperNoDeliv(j);/* a paper file waiting for an exam: no delivery is recorded */
  const skipped=new Set((pr.log||[]).filter(g=>g.skip).map(g=>g.skip)),ci=noDel?-1:cur==='lab'&&pr.after&&P.indexOf(pr.after)>0?P.indexOf(pr.after)-1:P.indexOf(cur);
  h+=`<div class="grp p2type"><span>نوع کار</span><div class="chips">${Object.keys(PR2.TL).map(k=>`<button type="button" class="chip" data-p2type="${k}" aria-pressed="${t===k}"${ed?'':' disabled'}>${esc(PR2.TL[k])}</button>`).join('')}</div></div>`;
  h+=`<div class="stepper5 p2steps">${P.slice(0,-1).map((s,i)=>`<span class="${i===ci&&!side?'on':((st==='done'&&!noDel)||i<ci)?'past':''}${opt.includes(s)?' opt':''}">${esc(L(s))}${opt.includes(s)?' <small>(اختیاری)</small>':''}${redo[s]&&s!=='lab'?` <b class="p2redo">اصلاح ${fa(redo[s])}</b>`:''}${skipped.has(s)&&i<ci?' <small>رد شد</small>':''}</span>`).join('')}</div>`;
  if(pr.map&&Object.keys(pr.map).length){const M=pr.map,A=Object.keys(M).filter(k=>M[k]==='a'),Pn=Object.keys(M).filter(k=>M[k]==='p');h+=`<p class="note">پایه‌ها: <b>${esc(toothTxt(A)||'—')}</b>${Pn.length?' · پونتیک: <b>'+esc(toothTxt(Pn))+'</b>':''}${pr.mapBy?' · ثبت '+esc(pr.mapBy):''}${pr.mapNote?'<br>'+esc(pr.mapNote):''}</p>`}
  const bk=(s,cls)=>{const b=PR2.BK[s];return b&&canAppt()?`<button class="btn sm ${cls||'ghost'}" type="button" data-p2book="${b[0]}" data-p2note="${esc(b[1])}">نوبت ${esc(b[1])}</button>`:''};
  const op=(o,l,cls)=>ed?`<button class="btn sm ${cls||''}" type="button" data-p2op="${o}">${l}</button>`:'',fm=(f,l,cls)=>ed?`<button class="btn sm ${cls||'ghost'}" type="button" data-p2f="${f}" aria-pressed="${P2.f===f}">${l}</button>`:'';
  // side states
  if(st==='pause'){const ps=pr.pause||{};h+=`<div class="banner p2side"><b>درمان پروتز به خواست بیمار متوقف است</b> — از مرحله‌ی «${esc(L(pr.prev||''))}»${ps.stop?' · <b>بیمار گفته ادامه نمی‌دهد</b> (در فهرست «بازگشت بیماران»)':ps.until?' · تماس دوباره: <b>'+esc(jDay(ps.until))+'</b> ('+esc(dayHint(ps.until))+')':''}${ps.note?'<br>'+esc(ps.note):''}</div>`;
    if(ed)h+=`<div class="btns" style="flex-wrap:wrap">${op('resume','ادامه‌ی درمان (برگشت به «'+esc(L(pr.prev||'heal'))+'»)','main')}${ps.stop?'':op('stop','ادامه نمی‌دهد','ghost')}${fm('fail','شکست ایمپلنت','ghost danger')}</div>`}
  h+=implantFailureBannerHtml(pr,ed);if(st==='fail'){const f=pr.fail||{};h+=`<div class="banner p2side"><b>شکست ایمپلنت</b>${(f.teeth||[]).length?' — دندان '+esc(toothTxt(f.teeth)):''}${f.note?'<br>'+esc(f.note):''}<br>${f.removed?'ایمپلنت برداشته شد؛ نوبت کاشت دوباره'+(f.due?' برای <b>'+esc(jDay(f.due))+'</b> ('+fa(f.months||3)+' ماه بعد)':'')+' در کارتابل پذیرش است. با ثبت جلسه‌ی جراحی تازه، مراحل پروتز از اول شروع می‌شود (سابقه می‌ماند).':'منتظر برداشتن ایمپلنت.'}<br><small>ایمپلنت شکست‌خورده به انبار برنمی‌گردد؛ تسویه‌ی مالی خودکار نیست (تصمیم با مدیر).</small></div>`;
    if(!f.removed)h+=`<div class="btns" style="flex-wrap:wrap">${op('reimp','ایمپلنت برداشته شد؛ کاشت دوباره','main')}${bk('fail')}</div>`}
  if(pr.repair){const p=pr.repair;h+=`<div class="banner p2side"><b>مشکل بعد از تحویل: ${esc(PR2.REP[p.kind]||'')}</b>${p.note?' — '+esc(p.note):''} <small>(${esc(jd(p.at))})</small>${p.lab&&st!=='done'?'<br>سفارش دوباره‌ی لابراتوار؛ بعد از تحویل دوباره بسته می‌شود.':''}</div>`;
    if(st==='done')h+=`<div class="btns" style="flex-wrap:wrap">${op('rfix','حل شد','main')}${op('rlab','سفارش دوباره‌ی لابراتوار','ghost')}${bk('repair')}</div>`}
  if(pr.wait&&!side)h+=`<div class="banner info">نوبت ${esc(AKL[pr.wait.kind]||'')} ${esc(jDay(pr.wait.day))} انجام شد؛ نتیجه را ثبت کنید.</div>`;
  if(noDel&&!pr.repair)h+=`<div class="banner info">در این پرونده‌ی کاغذی تحویل پروتز ثبت نشده است.</div>`;
  else if(st==='done'&&!pr.repair)h+=`<div class="banner info">پروتز تحویل شد. چکاپ دوره‌ای در کارتابل پذیرش زمان‌بندی شده است.</div>`;
  if(['heal','tmpd'].includes(st)&&pr.ready)h+=`<p class="note">زمان تقریبی آنکاوری / قالب‌گیری: <b>${esc(jDay(pr.ready))}</b> (${esc(dayHint(pr.ready))})</p>`;
  if(pr.imp&&(pr.imp.meth||pr.imp.shade||pr.imp.abut||pr.imp.ret))h+=`<p class="note">قالب‌گیری: <b>${esc([PR2.METH[pr.imp.meth],pr.imp.shade&&'رنگ '+pr.imp.shade,pr.imp.abut&&'اباتمنت '+pr.imp.abut,pr.imp.ret].filter(Boolean).join(' · '))}</b></p>`;
  // stage actions
  const B=[];
  if(!side){
    if(st==='heal'||st==='tmpd'){if(ed)B.push(`<button class="btn sm" type="button" data-pnext="${esc(PF.id)}" data-pst="impr">${NEXT_LBL.heal}</button>`);B.push(bk(st))}
    if(st==='tmpx'){if(ed)B.push(`<button class="btn sm" type="button" data-pnext="${esc(PF.id)}" data-pst="heal">${NEXT_LBL.tmpx}</button>`);B.push(bk('tmpx','main'))}
    if(st==='impr'){B.push(fm('impr','جزئیات قالب‌گیری','main'));const n=pr2Next(t,'impr');if(n.st==='lab'){if(canLab())B.push(`<button class="btn sm" type="button" id="loOpen">ثبت دستور کار لابراتوار</button>`)}else if(ed)B.push(`<button class="btn sm" type="button" data-pnext="${esc(PF.id)}" data-pst="${n.st}">قالب گرفته شد؛ ${esc(L(n.st))}</button>`);B.push(bk('impr'))}
    if(st==='lab'){if(!open.length&&canLab())B.push(`<button class="btn sm main" type="button" id="loOpen">ثبت دستور کار لابراتوار${pr.after?' ('+esc(L(pr.after))+')':''}</button>`);else B.push(`<span class="note">منتظر لابراتوار${pr.after?' — ساخت '+esc(L(pr.after)):''}…</span>`)}
    if(PR2.TEST.includes(st)){B.push(op('ok','تأیید — '+esc(L(st))+' درست است','main'));B.push(fm('redo','اصلاح (برگشت به لابراتوار)'));if(opt.includes(st))B.push(op('skip','رد شدن از این مرحله','ghost'));B.push(bk(st))}
    if(st==='deliv'){if(ed)B.push(`<button class="btn sm" type="button" data-pnext="${esc(PF.id)}" data-pst="done">${NEXT_LBL.deliv}</button>`);B.push(bk('deliv'))}
    if(st==='done'&&!pr.repair)B.push(fm('repair','ثبت مشکل بعد از تحویل'))}
  const BB=B.filter(Boolean);if(BB.length)h+=`<div class="btns" style="flex-wrap:wrap">${BB.join('')}</div>`;
  if(ed&&!side&&st!=='done')h+=`<div class="btns p2more" style="flex-wrap:wrap">${fm('fail','شکست ایمپلنت','ghost danger')}${fm('pause','توقف به خواست بیمار','ghost')}</div>`;
  if(ed&&P2.f)h+=renderProsthesisActionForm(j,pr,t);
  if(ed&&!side){const R=P.slice(0,st==='done'?P.length-1:Math.max(ci,0)+1).filter((s,k,a)=>a.indexOf(s)===k);const cnt={};(pr.log||[]).forEach(g=>cnt[g.k]=(cnt[g.k]||0)+1);
    h+=`<div class="prrep"><div class="btns" style="flex-wrap:wrap"><button class="btn sm ghost" type="button" data-pmap="${esc(PF.id)}" data-pmn="">🦷 پایه و پونتیک</button>${R.length?'<button class="btn sm ghost" type="button" data-prept="1">↺ تکرار یک مرحله</button>':''}</div><div class="chips" hidden style="margin-top:6px">${R.map(s=>`<button type="button" class="chip" data-prep="${s}">${s===st?'تکرار همین مرحله: ':'برگشت به: '}${esc(L(s))}${cnt[s]?' (بار '+ordWords(cnt[s]+1)+')':''}</button>`).join('')}</div></div>`}
  if(LO&&canLab()&&!side&&st!=='done')h+=loForm(j);
  if(labs.length){h+=`<h3 class="pf-h">سفارش‌های لابراتوار</h3>`+labs.slice().reverse().map(l=>{const d=l.data||{},late=l.due&&l.due<tDay()&&!['ready','done','cancel'].includes(l.st),op2=!['done','cancel'].includes(l.st);
    return `<div class="lorder"><div class="row1"><b>${esc(toothTxt(d.teeth||[])||'سفارش')}</b><span class="pill ${LSTC[l.st]||''}">${esc(LST[l.st]||l.st)}</span></div>
      <div class="labcard"><div class="spec">${labSpecs(d)}</div>${labOrderOpenButtonHtml(l)}</div><div class="meta">ثبت ${esc(jd(l.created))} · تحویل <span class="${late?'late':''}">${esc(jDay(l.due)||'—')}</span>${d.by?' · '+esc(d.by):''}</div>${d.note?`<div class="meta">${esc(d.note)}</div>`:''}${labLog(l.log)}
      ${op2&&ROLE!=='manager'?`<div class="labmsg"><input placeholder="پیام یا توضیح برای لابراتوار" data-lbmsg="${esc(l.id)}"><button class="btn sm ghost" type="button" data-lbsend="${esc(l.id)}">ارسال</button></div>`:''}
      ${ed&&l.st==='new'?`<div class="acts" style="margin-top:8px"><button class="btn sm ghost danger" type="button" data-lbset="cancel" data-lid="${esc(l.id)}">لغو سفارش</button></div>`:''}</div>`}).join('')}
  const LG=prosLogOf(j);if(LG.length)h+=`<h3 class="pf-h">سابقه‌ی مراحل</h3><ul class="llog">${LG.slice().reverse().map(g=>`<li><b>${esc(L(g.k))}${g.rep?' — تکرار':''}${g.redo?' — اصلاح '+fa(g.redo):''}</b>${g.note?' — <bdi>'+esc(recFa(g.note))+'</bdi>':''} <small>${esc(jt(g.at))}${g.by?' · '+esc(g.by):''}</small></li>`).join('')}</ul>`;
  return h}

function prosthesisReferralBarHtml(){const p=l3Of(PF.id);return `<div class="l3bar">${p?`<span class="pill rev">امروز نزد پزشک پروتز ارجاع شده${p.by?' · '+esc(p.by):''}</span><button class="btn sm ghost" type="button" data-l3clr="${esc(PF.id)}">لغو ارجاع</button>`:`<button class="btn sm main" type="button" data-l3ref="${esc(PF.id)}">ارجاع به پزشک پروتز</button><small class="note">بیمار بالای کارتابل «پروتز» پزشک می‌آید؛ پزشک دستور کار و اسکن را برای لابراتوار می‌فرستد.</small>`}</div>`}
function prosthesisDoctorBarHtml(j) { try { const pr = j && j.pros; if (pr && pr.stage) { const d = m22Doc(j), pd = pr.pdoc;
  return `<div class="m22doc"><span>پزشک پروتز: <b>${esc(d || '—')}</b>${pd ? ` <small>(واگذار شده از ${esc(pd.from || '—')} · ${esc(jd(pd.at))}${pd.note ? ' · ' + esc(pd.note) : ''})</small>` : ''}</span>${canPros() ? '<button class="btn sm ghost" type="button" data-m22doc="1">واگذاری به پزشک دیگر</button>' : ''}</div>` } } catch (e) { } return '' }
