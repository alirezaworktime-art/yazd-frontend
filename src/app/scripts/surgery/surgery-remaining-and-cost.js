/* what is still left of the plan after the sessions already recorded */
function subtractSessionsFromPlan(planS,sessions){const R=restorePlanSections(serializePlanSections(planS)),long=!!R.aox.isel['t:long'];const done=(sessions||[]).map(ss=>restorePlanSections(ss.s||{}));
  PLAN_SECTIONS.forEach(x=>{const r=R[x.id];done.forEach(D=>{const d=D[x.id];
      Object.keys(d.sel).forEach(k=>{if(d.sel[k])delete r.sel[k]});Object.keys(d.isel).forEach(k=>{if(d.isel[k])delete r.isel[k]});
      if(x.cnt)['U','L'].forEach(j=>{const n=parseNumber(r.jc[j]);if(n){const left=Math.max(0,n-parseNumber(d.jc[j])-teethSel(d,j));r.jc[j]=left?String(left):''}});
      if(x.both&&parseNumber(r.cnt)){const left=Math.max(0,parseNumber(r.cnt)-parseNumber(d.cnt)-Math.max(0,teethSel(d)-parseNumber(r.jc.U)-parseNumber(r.jc.L)));r.cnt=left?String(left):''}
      Object.keys(d.icnt).forEach(k=>{if(parseNumber(r.icnt[k])){const left=Math.max(0,parseNumber(r.icnt[k])-parseNumber(d.icnt[k]));r.icnt[k]=left?String(left):''}});
      if((d.text||'').trim())r.text=''});
    if(done.length&&x.kind==='none')r.text='';
    (x.items||[]).forEach(it=>{Object.keys(r.isel).forEach(k=>{if(it.tn&&r.isel[k]&&k.startsWith(it.k+'n:'))r.isel[it.k+':'+k.split(':')[1].slice(0,2)]=true});
      if(it.qn)Object.keys(r.icnt).forEach(k=>{if(k.startsWith(it.k+':')&&parseNumber(r.icnt[k]))r.isel[k]=true})})});
  if(long&&chipSel(R.aox))R.aox.isel['t:long']=true;/* the jaw still left of a «لانگ» All on X is «لانگ» too */
  return R}

/* the GBR totals of the sessions take plan GBR units: first the plan's total count, then its jaw counts, then its teeth */
function getRemainingPlanSections(planS, sessions) { let D = 0;
  const S2 = (sessions || []).map(ss => { const x = ss && ss.s && ss.s.gbr, g = getGbrTotals(x); if (!g) return ss; D += clampGbrUnits(g.n) + clampGbrUnits(g.s); return Object.assign({}, ss, { s: Object.assign({}, ss.s, { gbr: Object.assign({}, x, { cnt: '' }) }) }) });
  const R = subtractSessionsFromPlan(planS, S2); try { const r = R.gbr; if (r && D) { const take = v => { const n = parseNumber(v), t = Math.min(n, D); D -= t; return n - t ? String(n - t) : '' };
      r.cnt = take(r.cnt); r.jc.U = take(r.jc.U); r.jc.L = take(r.jc.L); Object.keys(r.sel).filter(k => r.sel[k] && isTooth(k)).sort().forEach(k => { if (D > 0) { r.sel[k] = false; D-- } }) } } catch (e) { } return R }
/* actual cost of the recorded sessions (each step works on the amount of the one before):
   plan tariffs and the patient's brand, each implant priced by its own brand's group (implantOnlyCalcActive is on only meanwhile);
   minus the re-implant adjustment calcReimplantReduction, never below 0 (on an error: the amount without it); guideDiscountSwitch.off is on during these two;
   + surgical guide, − the general discount (surgery part; prosthesis part in proportion to the prosthesis counted in the sessions, whole when all of the plan's is counted), rounded, never below 0;
   + «سایر درمان‌ها» of every session;
   a tooth marked زایگوما / نازال / تریگوئید in the plan is priced with that tariff */
/* owner, 2026-12-17: a plan with «کره‌ای هم مجاز»: on the surgery day each All on X Plus base is priced by the fixture placed (Korean group →
   the Korean implant tariff, else Italian); bases without a recorded fixture keep the plan's brand. Returns the change against the plan-brand price.
   A plan without the mark (old plans too) keeps the plan-brand price exactly as before. */
function calcKoreanAllOnXDifference(rec,S,im,b){try{const A=rec&&rec.s&&rec.s.aox;if(!(A&&A.isel&&A.isel['ko:ok']))return 0;const s=S.aox;if(!s||s.isel['t:long'])return 0;
  const Pn=countAllOnXPlusBases(s),kp=getKoreanImplantTariff({s:S}),cb=parseNumber(s.ip.cb);if(!Pn||!kp)return 0;
  const fx=Object.keys(s.sel).filter(k=>s.sel[k]&&isTooth(k)).map(k=>(im||{})[k]).filter(m=>m&&m.b);if(!fx.length)return 0;
  const ko=fx.filter(m=>m.g==='ko'||(!BRANDS.some(x=>x.k===m.g)&&b==='ko')).length,n=Math.min(Pn,ko+(b==='ko'?Math.max(0,Pn-fx.length):0));
  return n*(kp-cb)-(b==='ko'?Pn*(kp-cb):0)}catch(e){return 0}}
/* owner, 2026-12-22: All on X done on the surgery day while the plan has none: its prosthesis is the formula too (the plan's crown price × 1.7 for every base),
   not the unused All on X price stored in the plan. The session keeps the price it was recorded with (ses.axp); a session without it (recorded earlier, or the
   plan itself has All on X) is priced from the plan exactly as before. */
const hasClassicAox=S=>!!(S&&S.aox&&chipSel(S.aox)&&!S.aox.isel['t:long']);
const sessionSecPrice=(P,ss,id)=>id==='aox'&&parseNumber(ss&&ss.axp)?parseNumber(ss.axp):P[id].price;
function sessionAoxPrice(){const e=getCorrectedSession();if(e&&hasClassicAox(restorePlanSections(e.old.s||{})))return parseNumber(e.old.axp);/* a correction keeps the recorded price */
  const P=surgeryDay.rec.s;return hasClassicAox(surgeryDay.s)&&!chipSel(P.aox)&&!P.aox.isel['t:long']?calcAllOnXProsthesisPrice(P.crw.price):0}
/* All on X «لانگ»: its two prices (ip.lt, ip.lq) are typed for the whole treatment, so the first session that has it carries them and a later one (the
   other jaw) adds nothing. S: the session's sections priced from the plan; seen: an earlier session had it. Returns seen for the next session. */
function longAoxOnce(S,seen){const s=S.aox;if(!s.isel['t:long']||!chipSel(s))return seen;if(seen)s.ip=Object.assign({},s.ip,{lt:'',lq:''});return true}
/* the count below follows the rule the file's sessions were recorded with. A session recorded since the general discount is counted by plan part
   carries a stored mark (ses.gdp = 1, kept by the server); a file with an earlier session (the paper course of a paper file, ses.arc, apart) keeps the
   earlier count for all its sessions, so its recorded cost stays the recorded cost when it is counted again (a settlement, a correction, a count typed
   later, a further session). Recorded amounts are never counted again by a newer rule */
const sessionsCountDiscountByPart=L=>(L||[]).every(ss=>!ss||ss.arc||Number(ss.gdp)===1);
/* the mark of the session on the sheet (surgSave): a new session of a file on that count; a correction keeps the mark of the session it replaces */
function sessionDiscountMark(){const e=getCorrectedSession();return (e?Number(e.old.gdp)===1:sessionsCountDiscountByPart(surgeryDay.prev))?{gdp:1}:{}}
/* one tooth, one row (owner, 2026-12-14): the same work on the same tooth (or sinus side, quadrant, jaw, area) in two sessions of one day is one work. The patient's cost
   counts it once, in the first of them (a CGF or membrane with the larger count of the two: owner, 2026-12-26), as the invoice of the day bills it (server finance/one-line-per-tooth.js, the same sections and the same day). A re-implant, or a new
   fixture after one that failed, is not a repeat; the same work on another day is counted, and so are jaw counts, GBR totals without teeth and an anesthesia / sedation */
const ONE_PER_TOOTH_SECTIONS=['gbr','sin','alv','fgg','surg','ext','pon','exi','ram','sub','tmp','vip'];
/* the impacted teeth, one key per unit charged (the server: impactedUnitKeys): a canine quadrant with its teeth marked (cn:UR3) stands for those teeth, so another canine of the
   quadrant in a later session is not a repeat; a quadrant that some session of the day has without a tooth (byQuadrant) is compared as a quadrant */
const markedCanines=(I,k)=>k.startsWith('c:')?I.filter(z=>z.startsWith('cn:'+k.slice(2))):[];
const impactedUnitKeys=(I,byQuadrant)=>I.filter(k=>k.startsWith('cn:')?!byQuadrant.has('c:'+k.slice(3,5)):byQuadrant.has(k)||!markedCanines(I,k).length);
/* the teeth, sides, quadrants and jaws of a section x that tell a work by its place; a tooth in a jaw with a typed count does not: the count is what is charged */
function listWorkPlaces(id,x,f,byQuadrant){const K=toSelectionKeys(x[f]);if(id==='surg'&&f==='isel')return impactedUnitKeys(K,byQuadrant);
  return ['ram','sub','tmp'].includes(id)?K.filter(k=>!(isTooth(k)&&parseNumber((x.jc||{})[k[0]]))):K}
/* the repeats of each session (the works of one day only in a file on the count of now; a base placed before beside a re-implanted one of its jaw, listBasesPlacedBefore, on any day and in any
   file: placed): teeth = its implants, heals = those of them whose base was ticked with a healing (ses.hlk) in the earlier session too, works = [section, sel / isel, tooth or area];
   more = { CGF / membrane of a quadrant: the larger count of a later session of the day }, in the session that is charged for it */
function listRepeatedWorks(sessions){const byPart=sessionsCountDiscountByPart(sessions),had=new Set(),first={},Q={},quadrantsOf=day=>Q[day]=Q[day]||new Set();
  (sessions||[]).forEach(ss=>{if(!ss||ss.arc||!ss.at)return;const I=toSelectionKeys(((ss.s||{}).surg||{}).isel);I.forEach(k=>{if(k.startsWith('c:')&&!markedCanines(I,k).length)quadrantsOf(tehranDay(ss.at)).add(k)})});
  return (sessions||[]).map((ss,i)=>{const r={teeth:[],heals:[],works:[],placed:[],more:{}};if(!ss||ss.arc||!ss.at)return r;
  const prev=sessions.slice(0,i),ticked=(x,k)=>!!x&&Array.isArray(x.hlk)&&x.hlk.includes(k);r.placed=listBasesPlacedBefore(prev,ss);
  const day=tehranDay(ss.at),again=(id,k)=>{const q=day+'|'+id+'|'+k,a=byPart&&had.has(q);had.add(q);return a};
  Object.keys(ss.imp||{}).forEach(k=>{const m=ss.imp[k],p=r.placed.includes(k);if(!m||m.rs==='redo'||m.rs==='fail')return;if(again('imp',k)||p)r.teeth.push(k);if(ticked(ss,k)&&(again('hlk',k)||(p&&prev.some(x=>ticked(x,k)))))r.heals.push(k)});
  if(byPart)ONE_PER_TOOTH_SECTIONS.forEach(id=>{const x=(ss.s||{})[id];if(x)['sel','isel'].forEach(f=>listWorkPlaces(id,x,f,quadrantsOf(day)).forEach(k=>{if(again(id,k))r.works.push([id,f,k]);if(id==='vip'){const q=day+'|'+k,n=parseNumber((x.icnt||{})[k])||1,c=first[q]=first[q]||{r,n};if(n>c.n)c.r.more[k]=c.n=n}}))});return r})}
/* the repeats of ses, recorded after the sessions prev, and its repeated implant teeth */
const repeatsAfterSessions=(prev,ses)=>listRepeatedWorks((prev||[]).concat([ses])).pop();
const repeatedImplantTeeth=(prev,ses)=>repeatsAfterSessions(prev,ses).teeth;
/* the sections S without the implant bases of these teeth: the tooth itself, or one off the number of its jaw; with the fixtures im, a zygoma / nasal / pterygoid of the upper All on X one off
   its kind too (icnt mx:U:) */
function takeBasesOff(S,teeth,im){teeth.filter(k=>im&&im[k]&&k[0]==='U'&&S.aox.sel[k]).forEach(k=>{const c='mx:U:'+detectSpecialImplantType([im[k].b,im[k].sys].filter(Boolean).join(' ')),n=parseNumber(S.aox.icnt[c]);if(n)S.aox.icnt[c]=String(n-1)});
  teeth.forEach(k=>{S.imp.sel[k]=false;S.crw.sel[k]=false});
  ['aox','ovd'].forEach(id=>{const s=S[id].sel;teeth.filter(k=>s[k]).forEach(k=>{s[k]=false;const c=Object.keys(s).find(z=>s[z]&&!isTooth(z)&&z.split(':')[0]===(k[0]==='U'?'0':'1'));if(!c)return;s[c]=false;const n=parseNumber(c.split(':')[1])-1;if(n>0)s[c.split(':')[0]+':'+n]=true})});return S}
/* the sessions as they are charged: a repeated implant goes out with its crown and the uncovery of its cover base; an All on X or overdenture base comes off the number of its
   jaw, its uncovery with it. Its healing goes too. All are worked out here each time and never stored, so a correction of any session of the day is right for all of them. The healing comes
   off the automatic number (ses.hla: ses.hl is all the implants of the session), off the ticked bases (ses.hlk); an uncovery or healing number typed by a person is
   charged as typed, an automatic uncovery is counted on the bases left (uncoveryFreeBases, freeReimplantUncoveries: neither takes it for a typed one). The server: sessionUncoveryUnits, sessionsWithChargedHealings */
function withoutRepeatedWorks(sessions){const R=listRepeatedWorks(sessions);return (sessions||[]).map((ss,i)=>{const {teeth,heals,works,more}=R[i],counts=Object.keys(more);if(!teeth.length&&!works.length&&!counts.length)return ss;
  const S=restorePlanSections(ss.s||{}),imp=Object.assign({},ss.imp),out={s:null,imp};counts.forEach(k=>{S.vip.icnt[k]=String(more[k])});works.forEach(([id,f,k])=>{const x=S[id][f];x[k]=false;if(/^cn:/.test(k)&&!Object.keys(x).some(z=>x[z]&&z.startsWith(k.slice(0,5))))x['c:'+k.slice(3,5)]=false/* no tooth of that quadrant is left */});
  if(teeth.length){takeBasesOff(S,teeth,ss.imp);
    teeth.forEach(k=>delete imp[k]);if(Number(ss.hlr)){if(Number(ss.hla))out.hl=Math.max(0,parseNumber(ss.hl)-teeth.length)}else if(heals.length){out.hlk=ss.hlk.filter(k=>!heals.includes(k));out.hl=out.hlk.length}}
  out.s=serializePlanSections(S);return Object.assign({},ss,out)})}
/* a session with a re-implanted All on X or overdenture base: its jaw counted by its teeth */
const withReimplantedJawsCounted=ss=>ss&&Number(ss.rhb)?Object.assign({},ss,{s:serializePlanSections(countReimplantedJaws(ss,restorePlanSections(ss.s||{})))}):ss;
/* the sessions as they are charged: the old course of a paper file (ss.arc) has its cost in that file, its implants are not charged again at the tariffs of a new plan; a file on the earlier count: as recorded */
const chargedSessions=sessions=>{const L=withoutRepeatedWorks((sessions||[]).map(withReimplantedJawsCounted));return sessionsCountDiscountByPart(L)?L.filter(ss=>!(ss&&ss.arc)):L};
function surgActual(rec,sessions){let t,pr=0,lg=false;const byPart=sessionsCountDiscountByPart(sessions);sessions=chargedSessions(sessions);const crownsOff=()=>{try{pr=Math.max(0,pr-reimplantCrownsOff(rec,sessions))}catch(e){}};/* the prosthesis charged (a re-implanted tooth's crown is not, calcReimplantReduction) */guideDiscountSwitch.off=true;try{let t0;implantOnlyCalcActive = !!(rec && rec.s && rec.s._io);try{const b=getEffectiveBrand(rec),P=rec.s;let tot=0;
  (sessions||[]).forEach(ss=>{const S=restorePlanSections(ss.s||{});PLAN_SECTIONS.forEach(x=>{S[x.id].price=sessionSecPrice(P,ss,x.id);S[x.id].bp={...P[x.id].bp};S[x.id].ip={...P[x.id].ip}});const B=withoutReimplantedBases(ss,S);/* a re-implanted All on X or overdenture base: no fixture and no prosthesis, its uncovery stays */lg=longAoxOnce(B,lg);
    if(B!==S)tot+=(planImplantCount(S)-planImplantCount(B))*parseNumber((rec.pay||{}).unc)+calcKoreanAllOnXDifference(rec,B,ss.imp,b)-calcKoreanAllOnXDifference(rec,S,ss.imp,b);
    const T=calcPlanTotals({s:B,brand:b,pay:rec.pay});let t=T.surg[b]+T.pros;pr+=T.pros;
    const impRow=calcSectionTotals({s:S,brand:b},PLAN_SECTION_BY_ID.imp).brand[b];let imp=0;const im=ss.imp||{};
    Object.keys(S.imp.sel).filter(k=>S.imp.sel[k]&&isTooth(k)).forEach(k=>{imp+=surgeryToothImplantPrice(P.imp,im[k],b,planSpecialImplantType(P.imp,k))});/* the fixture placed (surgery/surgery-brand.js) */
    ['U','L'].forEach(j=>imp+=parseNumber(S.imp.jc[j])*parseNumber(P.imp.bp[b]));
    tot+=t-impRow+imp+calcKoreanAllOnXDifference(rec,S,im,b)-(uncoveryFreeBases(ss,S)+freeReimplantUncoveries(ss,S))*parseNumber((rec.pay||{}).unc)});
  t0=tot}finally{implantOnlyCalcActive = false}
  try { t = Math.max(0, t0 - calcReimplantReduction(rec, sessions)) } catch (e) { t = t0 }}finally{guideDiscountSwitch.off=false}
  if(byPart)crownsOff();/* taken off before the discount's share below, which is of the crowns charged; a file on the earlier count: after it */
  try{const p=(rec&&rec.pay)||{};const sg=readSurgicalGuideCharge(p);t+=sg.amt;const T=calcPlanTotals(rec);/* the sessions carry the prosthesis part too, so its share of the discount comes off as in planTotal (no false difference); with less prosthesis than planned only that proportion of it, so the discount of crowns never charged stays out */if(T.gd){const P0=T.pros+T.gd.dP;t-=T.gd.dS+(pr>=P0?T.gd.dP:Math.round(T.gd.dP*pr/P0))}}catch(e){}t=Math.max(0,Math.round(t));
  if(!byPart)crownsOff();
  const work=t;/* the work less the general discount, without what is charged in full beside it */
  try{(sessions||[]).forEach(ss=>{t+=calcSessionOtherServices(ss)})}catch(e){}
  let hd=0;try{t+=surgeryHealingDepositAmount(rec,sessions);hd=surgeryHealingCharged(rec,planHealingMark(rec.s)?sessions:(sessions||[]).filter(x=>x&&x.hlm))}catch(e){}/* healing of the implants placed («فقط پایه ایمپلنت») */
  /* plan-marked زایگوما / نازال / تریگوئید teeth are priced in surgeryToothImplantPrice above */
  surgActual.pr=pr;surgActual.hl=hd;/* the healing the cash discount leaves out */surgActual.byPart=byPart;surgActual.work=work;return t}
/* owner, 2026-12-20: the prosthesis part inside a surgery-day amount (the sessions carry the plan's crowns too) — its share of the general
   discount off, exactly as surgActual takes it; the server keeps it so the settlement of a surgery not finished asks only for the surgery work done */
/* a general discount above the surgery work done takes from the prosthesis too: its share is then what is left of the work (surgActual.work), never the healing or «سایر خدمات»,
   which are of the surgery part. rec, pr: of the sessions just counted by surgActual. full: the share uncut, as in a file on the earlier count */
function surgeryProsthesisShare(rec,pr,full){try{pr=Number(pr)||0;if(!(pr>0))return 0;const T=calcPlanTotals(rec);let d=0;if(T.gd){const P0=T.pros+T.gd.dP;d=pr>=P0?T.gd.dP:Math.round(T.gd.dP*pr/P0)}const p=Math.max(0,Math.round(pr-d));return surgActual.byPart&&!full?Math.min(p,surgActual.work):p}catch(e){return 0}}
/* the same of the recorded sessions of a patient; the server asks for it before and after a change that moves the surgery work only (a count, a re-implant tariff: shareInMovedAmount) */
function sessionsProsthesisShare(rec,sessions){surgActual(rec,sessions);return surgeryProsthesisShare(rec,surgActual.pr)}
/* the 5% cash discount of a surgery-day amount comes off its surgery part only (the prosthesis the sessions carry never gets it) */
/* owner, 2026-12-21: nor does the healing deposit of the sessions (.hl of the actual cost, as charged: a re-implanted tooth's at half): paid in full, given back in full */
/* for a plan with the healing mark (imp.ip.hlc) and the sessions that decide their healing themselves (ses.hlm); an earlier session of a plan without the mark keeps its amount (owner: «قدیمی‌ها همان مبلغ قبلی») */
/* the prosthesis inside a0 is already less its share of the general discount (surgeryProsthesisShare), so that is what comes off: the base is the surgery
   work after its own share of the general discount, as in the plan (planCashDisc), and work done exactly as planned costs the plan total. A file on the
   earlier count (surgActual.byPart of the sessions just counted) keeps its base: the prosthesis before that share */
function surgeryNetAfterCashDiscount(rec,a0){if(!(typeof discOn==='function'&&discOn(rec)))return a0;const pr=surgActual.byPart?surgeryProsthesisShare(rec,surgActual.pr):Number(surgActual.pr)||0,hl=Number(surgActual.hl)||0;return a0-discAmt(rec,Math.max(0,a0-pr-hl))}
