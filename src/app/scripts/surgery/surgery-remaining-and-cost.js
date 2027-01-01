/* what is still left of the plan after the sessions already recorded */
function subtractSessionsFromPlan(planS,sessions){const R=restorePlanSections(serializePlanSections(planS)),long=!!R.aox.isel['t:long'];const done=(sessions||[]).map(ss=>restorePlanSections(ss.s||{}));
  PLAN_SECTIONS.forEach(x=>{const r=R[x.id];done.forEach(D=>{const d=D[x.id];
      Object.keys(d.sel).forEach(k=>{if(d.sel[k])delete r.sel[k]});Object.keys(d.isel).forEach(k=>{if(d.isel[k])delete r.isel[k]});
      if(x.cnt)['U','L'].forEach(j=>{const n=parseNumber(r.jc[j]);if(n){const left=Math.max(0,n-parseNumber(d.jc[j])-teethSel(d,j));r.jc[j]=left?String(left):''}});
      if(x.both&&parseNumber(r.cnt)){const left=Math.max(0,parseNumber(r.cnt)-parseNumber(d.cnt)-Math.max(0,teethSel(d)-parseNumber(r.jc.U)-parseNumber(r.jc.L)));r.cnt=left?String(left):''}
      Object.keys(d.icnt).forEach(k=>{if(parseNumber(r.icnt[k])&&!(k.startsWith('mx:')&&!countJawBases(d,k[3]))/* the special bases of a jaw that session did not do stay */){const left=Math.max(0,parseNumber(r.icnt[k])-parseNumber(d.icnt[k]));r.icnt[k]=left?String(left):''}});
      if((d.text||'').trim()||isSectionUsed({s:D},x))r.text=''/* the plan's note of a section goes with its work */});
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
/* owner, 2026-12-27 («هر دندان ۲ میلیون»): an EXT IMPLANT tooth added on the surgery day to an agreed plan whose EXT IMPLANT price is blank is charged the starting price of
   the settings (getExtImplantStartPrice). The session keeps the price and those teeth, ses.exa = { p, k }: a later change of the tariff does not move it. A tooth of the plan stays
   inside the agreed amount; a session recorded without exa stays as it was, corrected too, but for a tooth the correction adds. The invoice reads the same record (server
   surgery/ext-implant-added-on-surgery-day.js). A correction keeps the recorded price. */
const addedExtImplantTeeth=ss=>{const a=ss&&ss.exa;return a&&Array.isArray(a.k)&&parseNumber(a.p)?a.k:[]};
const extImplantToothPrice=(P,ss,k)=>parseNumber(addedExtImplantTeeth(ss).includes(k)?ss.exa.p:P.exi.price);
/* one tooth, one row: such a tooth recorded again in a later session of the same day is one work (owner, 2026-12-26: «بیمار هم یک بار»). The patient pays it in the first of them, as the invoice of the
   day bills it (server finance/one-line-per-tooth.js), also when that one was recorded without exa: it stays as it was and the later session adds nothing for the tooth; on another day it is counted. Worked out here each time, the sessions stay as recorded */
function withoutRepeatedExtImplants(sessions){const had=new Set();return (sessions||[]).map(ss=>{const x=ss&&!ss.arc&&ss.at&&ss.s&&ss.s.exi;if(!x)return ss;
  const day=tehranDay(ss.at),T=addedExtImplantTeeth(ss),again=T.filter(k=>had.has(day+k));toSelectionKeys(x.sel).forEach(k=>had.add(day+k));if(!again.length)return ss;
  const left=L=>L.filter(k=>!again.includes(k));return {...ss,s:{...ss.s,exi:{...x,sel:left(toSelectionKeys(x.sel))}},exa:{...ss.exa,k:left(T)}}})}
const addedExtImplantCost=(P,ss,S)=>onKeys(S.exi.sel).reduce((t,k)=>t+extImplantToothPrice(P,ss,k)-parseNumber(P.exi.price),0);
function findAddedExtImplants(P,s,old){const had=addedExtImplantTeeth(old),was=old?onKeys(restorePlanSections(old.s||{}).exi.sel):[],k=onKeys(s.exi.sel).filter(t=>isTooth(t)&&(had.includes(t)||(!parseNumber(P.exi.price)&&!P.exi.sel[t]&&!was.includes(t))));
  return k.length?{p:had.length?parseNumber(old.exa.p):parseNumber(getExtImplantStartPrice()),k}:null}
function sessionAddedExtImplants(){const e=getCorrectedSession();return surgeryDay.arc?null:findAddedExtImplants(surgeryDay.rec.s,surgeryDay.s,e&&e.old)}
/* All on X «لانگ»: its two prices (ip.lt, ip.lq) are typed for the whole treatment, so the first session that has it carries them and a later one (the
   other jaw) adds nothing. S: the session's sections priced from the plan; seen: an earlier session had it. Returns seen for the next session. */
function longAoxOnce(S,seen){const s=S.aox;if(!s.isel['t:long']||!chipSel(s))return seen;if(seen)s.ip=Object.assign({},s.ip,{lt:'',lq:''});return true}
function surgActual(rec,sessions){sessions=withoutRepeatedExtImplants(sessions);let t,pr=0,lg=false;guideDiscountSwitch.off=true;try{let t0;implantOnlyCalcActive = !!(rec && rec.s && rec.s._io);try{const b=getEffectiveBrand(rec),P=rec.s;let tot=0;
  (sessions||[]).forEach(ss=>{const S=restorePlanSections(ss.s||{});PLAN_SECTIONS.forEach(x=>{S[x.id].price=sessionSecPrice(P,ss,x.id);S[x.id].bp={...P[x.id].bp};S[x.id].ip={...P[x.id].ip}});lg=longAoxOnce(S,lg);
    const T=calcPlanTotals({s:S,brand:b,pay:rec.pay});let t=T.surg[b]+T.pros;pr+=T.pros;
    const impRow=calcSectionTotals({s:S,brand:b},PLAN_SECTION_BY_ID.imp).brand[b];let imp=0;const im=ss.imp||{};
    Object.keys(S.imp.sel).filter(k=>S.imp.sel[k]&&isTooth(k)).forEach(k=>{imp+=surgeryToothImplantPrice(P.imp,im[k],b,planSpecialImplantType(P.imp,k))});/* the fixture placed (surgery/surgery-brand.js) */
    ['U','L'].forEach(j=>imp+=parseNumber(S.imp.jc[j])*parseNumber(P.imp.bp[b]));
    tot+=t-impRow+imp+calcKoreanAllOnXDifference(rec,S,im,b)+overdentureFixtureDifference(P,ss,S,b)+addedExtImplantCost(P,ss,S)-(uncoveryFreeBases(ss,S)+freeReimplantUncoveries(ss,S))*parseNumber((rec.pay||{}).unc)});
  t0=tot}finally{implantOnlyCalcActive = false}
  try { t = Math.max(0, t0 - calcReimplantReduction(rec, sessions)) } catch (e) { t = t0 }}finally{guideDiscountSwitch.off=false}
  try{const p=(rec&&rec.pay)||{};const sg=readSurgicalGuideCharge(p);t+=sg.amt;const T=calcPlanTotals(rec);/* the sessions carry the prosthesis part too, so its share of the discount comes off as in planTotal (no false difference); with less prosthesis than planned only that proportion of it, so the discount of crowns never charged stays out */if(T.gd){const P0=T.pros+T.gd.dP;t-=T.gd.dS+(pr>=P0?T.gd.dP:Math.round(T.gd.dP*pr/P0))}}catch(e){}t=Math.max(0,Math.round(t));
  try{(sessions||[]).forEach(ss=>{t+=calcSessionOtherServices(ss)})}catch(e){}
  let hd=0;try{t+=surgeryHealingDepositAmount(rec,sessions);hd=surgeryHealingCharged(rec,planHealingMark(rec.s)?sessions:(sessions||[]).filter(x=>x&&x.hlm))}catch(e){}/* healing of the implants placed («فقط پایه ایمپلنت») */
  /* plan-marked زایگوما / نازال / تریگوئید teeth are priced in surgeryToothImplantPrice above */
  try{pr=Math.max(0,pr-reimplantCrownsOff(rec,sessions))}catch(e){}/* the prosthesis charged (a re-implanted tooth's crown is not, calcReimplantReduction) */
  surgActual.pr=pr;surgActual.hl=hd;/* the healing the cash discount leaves out */return t}
/* owner, 2026-12-20: the prosthesis part inside a surgery-day amount (the sessions carry the plan's crowns too) — its share of the general
   discount off, exactly as surgActual takes it; the server keeps it so the settlement of a surgery not finished asks only for the surgery work done */
function surgeryProsthesisShare(rec,pr){try{pr=Number(pr)||0;if(!(pr>0))return 0;const T=calcPlanTotals(rec);let d=0;if(T.gd){const P0=T.pros+T.gd.dP;d=pr>=P0?T.gd.dP:Math.round(T.gd.dP*pr/P0)}return Math.max(0,Math.round(pr-d))}catch(e){return 0}}
/* the same of the recorded sessions of a patient; the server keeps it cut to the surgery amount, and asks for it when that amount alone moves (a count, a re-implant tariff) */
function sessionsProsthesisShare(rec,sessions){surgActual(rec,sessions);return surgeryProsthesisShare(rec,surgActual.pr)}
/* the 5% cash discount of a surgery-day amount comes off its surgery part only (the prosthesis the sessions carry never gets it) */
/* owner, 2026-12-21: nor does the healing deposit of the sessions (.hl of the actual cost, as charged: a re-implanted tooth's at half): paid in full, given back in full */
/* for a plan with the healing mark (imp.ip.hlc) and the sessions that decide their healing themselves (ses.hlm); an earlier session of a plan without the mark keeps its amount (owner: «قدیمی‌ها همان مبلغ قبلی») */
function surgeryNetAfterCashDiscount(rec,a0){if(!(typeof discOn==='function'&&discOn(rec)))return a0;const pr=Number(surgActual.pr)||0,hl=Number(surgActual.hl)||0;return a0-discAmt(rec,Math.max(0,a0-pr-hl))}
