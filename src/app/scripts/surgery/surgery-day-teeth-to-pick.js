/* surgery day: where the All on X / overdenture fixtures went */
function buildFixtureChartHtml(x){return `<p class="note">شماره‌ی دندانِ محل هر پایه را بزنید و برند و سایز را ثبت کنید.${['U','L'].some(j=>jawHasEarlierBases(x.id,j))?' کاشت مجدد یک پایه: تعداد فک را نزنید، فقط همان دندان را بزنید و دلیل را «کاشت مجدد» بگذارید.':''}</p>`+chartHTML(Object.assign({},x,{n:x.sgt,cnt:''}))+`<p class="need" data-need="${x.id}"></p>`}
/* surgery day: plan used «total count»; the teeth have to be picked now */
function needHTML(x){return surgeryDay&&surgeryDay.need&&surgeryDay.need[x.id]?`<p class="need" data-need="${x.id}"></p>`:''}
/* owner, 2026-12-14: GBR — every tooth counts with its number of GBR units («تعداد GBR استفاده‌شده روی هر دندان»), not as one */
const countPickedUnits=(id,s,j)=>{if(id!=='gbr'||!s||!s.icnt)return teethSel(s,j);let e=0;Object.keys(s.sel||{}).forEach(k=>{if(s.sel[k]&&isTooth(k)&&(!j||k[0]===j)){const c=parseNumber(s.icnt['gn:'+k]);if(c>1)e+=c-1}});return teethSel(s,j)+e};
function needUpd(){if(!surgeryDay)return;document.querySelectorAll('[data-need]').forEach(el=>{const id=el.dataset.need,x=PLAN_SECTION_BY_ID[id],s=surgeryDay.s[id];const parts=[];let ok=true;
  ['U','L'].forEach(j=>{const want=getRequiredToothCount(id,j);if(!want)return;const got=countPickedUnits(id,s,j);if(got!==want)ok=false;parts.push(`فک ${j==='U'?'بالا':'پایین'}: ${formatNumber(want)} عدد — زده‌شده ${formatNumber(got)}`)});
  const wb=parseNumber(((surgeryDay.need||{})[id]||{}).B);if(wb){const got=countPickedUnits(id,s);if(got!==wb)ok=false;parts.push(`مجموع دو فک: ${formatNumber(wb)} عدد — زده‌شده ${formatNumber(got)}`)}
  el.hidden=!parts.length;el.classList.toggle('ok',ok);el.textContent=parts.length?(x.sgt?'تعداد پایه‌ها ':'در طرح «تعداد کل» آمده؛ شماره‌ی دندان‌ها را بزنید. ')+parts.join(' · '):''})}
/* a re-implant of some bases of an All on X or overdenture placed in an earlier session: their teeth are picked without the number of the jaw, which is set here to the teeth picked
   (not one of the numbers on the sheet, or every tooth is a re-implant). listBasesOfPlacedJaw: the teeth of a jaw counted so */
const jawChipOf=(s,j)=>Object.keys(s.sel).find(k=>s.sel[k]&&!isTooth(k)&&k.split(':')[0]===(j==='U'?'0':'1'));
const isOfferedJawChip=(id,k)=>PLAN_SECTION_BY_ID[id].groups[Number(k.split(':')[0])].o.includes(k.split(':')[1]);
const jawHasEarlierBases=(id,j)=>!!surgeryDay&&['aox','ovd'].includes(id)&&(surgeryDay.prev||[]).some(ss=>ss&&ss.s&&isJawUsedBySection(restorePlanSections(ss.s),id,j));
const listJawTeeth=(id,j)=>Object.keys(surgeryDay.s[id].sel).filter(k=>surgeryDay.s[id].sel[k]&&isTooth(k)&&k[0]===j);
function listBasesOfPlacedJaw(id,j){if(!['aox','ovd'].includes(id))return [];const c=jawChipOf(surgeryDay.s[id],j);return c&&!isOfferedJawChip(id,c)?listJawTeeth(id,j):[]}
function countJawOfReimplants(id,j){if(!jawHasEarlierBases(id,j))return;const s=surgeryDay.s[id],c=jawChipOf(s,j),K=listJawTeeth(id,j);
  if(c&&isOfferedJawChip(id,c)&&!(K.length&&K.every(k=>(surgeryDay.imp[k]||{}).rs==='redo')))return;if(c)delete s.sel[c];if(K.length)s.sel[(j==='U'?'0':'1')+':'+K.length]=true}
/* how many teeth must be picked on surgery day in jaw j: total count from the plan, or the All on X / overdenture fixture count */
function getRequiredToothCount(id,j){const x=PLAN_SECTION_BY_ID[id];if(x.sgt){const s=surgeryDay.s[id];return Object.keys(s.sel).filter(k=>s.sel[k]&&!isTooth(k)&&k.split(':')[0]===(j==='U'?'0':'1')).reduce((a,k)=>a+parseNumber(k.split(':')[1]),0)}
  return parseNumber(((surgeryDay.need||{})[id]||{})[j])}
