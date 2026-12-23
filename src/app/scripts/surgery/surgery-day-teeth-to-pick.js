/* surgery day: where the All on X / overdenture fixtures went */
function sgChartHTML(x){return `<p class="note">شماره‌ی دندانِ محل هر پایه را بزنید و برند و سایز را ثبت کنید.</p>`+chartHTML(Object.assign({},x,{n:x.sgt,cnt:''}))+`<p class="need" data-need="${x.id}"></p>`}
/* surgery day: plan used «total count»; the teeth have to be picked now */
function needHTML(x){return SURG&&SURG.need&&SURG.need[x.id]?`<p class="need" data-need="${x.id}"></p>`:''}
/* td1 (owner, 2026-12-14): GBR — every tooth counts with its number of GBR units (pl9 «تعداد GBR استفاده‌شده روی هر دندان»), not as one */
const td1Got=(id,s,j)=>{if(id!=='gbr'||!s||!s.icnt)return teethSel(s,j);let e=0;Object.keys(s.sel||{}).forEach(k=>{if(s.sel[k]&&isTooth(k)&&(!j||k[0]===j)){const c=num(s.icnt['gn:'+k]);if(c>1)e+=c-1}});return teethSel(s,j)+e};
function needUpd(){if(!SURG)return;document.querySelectorAll('[data-need]').forEach(el=>{const id=el.dataset.need,x=SEC[id],s=SURG.s[id];const parts=[];let ok=true;
  ['U','L'].forEach(j=>{const want=sgWant(id,j);if(!want)return;const got=td1Got(id,s,j);if(got!==want)ok=false;parts.push(`فک ${j==='U'?'بالا':'پایین'}: ${fa(want)} عدد — زده‌شده ${fa(got)}`)});
  const wb=num(((SURG.need||{})[id]||{}).B);if(wb){const got=td1Got(id,s);if(got!==wb)ok=false;parts.push(`مجموع دو فک: ${fa(wb)} عدد — زده‌شده ${fa(got)}`)}
  el.hidden=!parts.length;el.classList.toggle('ok',ok);el.textContent=parts.length?(x.sgt?'تعداد پایه‌ها ':'در طرح «تعداد کل» آمده؛ شماره‌ی دندان‌ها را بزنید. ')+parts.join(' · '):''})}
/* how many teeth must be picked on surgery day in jaw j: total count from the plan, or the All on X / overdenture fixture count */
function sgWant(id,j){const x=SEC[id];if(x.sgt){const s=SURG.s[id];return Object.keys(s.sel).filter(k=>s.sel[k]&&!isTooth(k)&&k.split(':')[0]===(j==='U'?'0':'1')).reduce((a,k)=>a+num(k.split(':')[1]),0)}
  return num(((SURG.need||{})[id]||{})[j])}
