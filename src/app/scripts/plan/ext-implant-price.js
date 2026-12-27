/* ---------- EXT IMPLANT: the price per tooth of a plan (owner, 2026-12-27) ----------
   The doctor sees it in the plan's card and may change it; the plan keeps its own price from there to the consultant, PDF, surgery day, invoice and the re-implant half.
   A plan starts with the settings tariff «EXT IMPLANT · هر دندان», else PLAN_SECTION_BY_ID.exi.def. An emptied box means the starting price, never zero.
   exi.ip.start '1' = the card was filled by this rule; without it a stored card still holds a tariff from before it. */
const getExtImplantStartPrice=()=>defaultPlanSections().exi.price;
function markExtImplantStartPrice(S){S.exi.ip.start='1'}
function keepExtImplantStartMark(S,d){S.exi.ip.start=((((d||{}).exi||{}).ip)||{}).start?'1':''}
function setExtImplantPrice(S,v){S.exi.price=parseNumber(v)?fmtInput(v):getExtImplantStartPrice()}
/* an open plan: a card without a price, or not used yet and filled before this rule, takes the starting price; a used one keeps its price */
function fillExtImplantStartPrice(S){const s=S&&S.exi;if(!s||!s.ip)return;if(!parseNumber(s.price)||(!s.ip.start&&!getSectionQuantity(s,PLAN_SECTION_BY_ID.exi)))s.price=getExtImplantStartPrice();s.ip.start='1'}
