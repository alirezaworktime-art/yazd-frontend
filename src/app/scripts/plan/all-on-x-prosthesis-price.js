/* owner, 2026-12-22: the prosthesis of All on X (classic) is the implant crown price × 1.7 for every base; it is never typed by hand.
   A saved plan keeps the price it was saved with until All on X is chosen again or the crown price of that plan is changed. «لانگ» stays a typed total. */
const aoxProsPrice=crown=>Math.round(num(crown)*17/10);
/* aox section → the crown and All on X prices before the crown box was first edited */
const AOX_BEFORE=new WeakMap();
const showAoxProsPrice=S=>{const i=$('pr_aox');if(i)i.value=S.aox.price};
/* All on X chosen now: the formula; without a crown price the price stays, never zero */
function setAoxProsPrice(S){if(!S||!S.aox||!S.crw)return;const p=aoxProsPrice(S.crw.price);if(p){S.aox.price=fmtInput(p);AOX_BEFORE.delete(S.aox)}showAoxProsPrice(S)}
/* the crown box typed in: a really different crown price → the formula; the same number again or an empty box → the All on X price from before the edit */
function setPlanCrownPrice(S,v){if(!AOX_BEFORE.has(S.aox))AOX_BEFORE.set(S.aox,{crown:num(S.crw.price),price:S.aox.price});S.crw.price=v;
  const b=AOX_BEFORE.get(S.aox),c=num(v);S.aox.price=!c||c===b.crown?b.price:fmtInput(aoxProsPrice(c));showAoxProsPrice(S)}
/* classic ↔ «لانگ»: a plan opened as «لانگ» and turned to classic takes the formula; classic → «لانگ» → classic keeps its price */
const AOX_WAS_CLASSIC=new WeakSet();
function setAoxLong(S,long){const s=S.aox;if(long){if(!s.isel['t:long'])AOX_WAS_CLASSIC.add(s);s.isel['t:long']=true;return}
  if(!SURG&&s.isel['t:long']&&!AOX_WAS_CLASSIC.has(s))setAoxProsPrice(S);delete s.isel['t:long']}
/* the tariff a new plan / the settings page shows: crown × 1.7; without a crown tariff the old All on X tariff */
const aoxProsTariff=P=>aoxProsPrice((P.crw||{}).price)||num((P.aox||{}).price)||num(SEC.aox.def);
function defaultPlanSections(){const s={},P=(SET&&SET.prices)||{};SECTIONS.forEach(x=>{const t=P[x.id]||{},bp=t.bp||{},ip={};
    (x.items||[]).concat(x.xp||[]).forEach(it=>ip[it.k]=fmtInput((P[it.pk]||{}).price||it.def||(it.k==='cb'||it.k==='lb'?((P.imp||{}).bp||{}).it:'')));
    s[x.id]={sel:{},text:'',price:fmtInput(t.price||x.def),bp:bz(k=>fmtInput(bp[k]||(x.id==='imp'&&k==='rt'?'21000000':''))),cnt:'',jc:{U:'',L:''},ip,isel:{},icnt:{},sp:[]}});
  s.aox.price=fmtInput(aoxProsTariff(P));
  return s}
