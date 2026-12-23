/* ===== work-order sheet: typed notes next to the pen, brand per tooth ===== */
const l6BrandList=()=>{let L=[];try{L=workOrderFieldOptions('brand')||[]}catch(e){}return [...new Set(L.concat(['Straumann','Nobel Biocare','Osstem','Dentium','Megagen','Dio','Implantium','Neodent','Zimmer','BioHorizons','Hiossen','Snucone','Noris','Bego']))]};
function labPerToothBrandHtml(H){const b=(H.base||[]).filter(l6IsT);if(b.length<2)return '';H.tb=H.tb||{};
  return `<div class="h6tb"><label class="chk"><input type="checkbox" id="h6TbOn"${H.tbOn?' checked':''}> برند جدا برای هر دندان</label><div class="h6tbl" id="h6Tbl"${H.tbOn?'':' hidden'}>${b.map(k=>`<label><span dir="ltr">${l6Fdi(k)}</span><input data-h6tb="${k}" list="h6Brands" value="${l6Esc(H.tb[k]||'')}" placeholder="برند"></label>`).join('')}</div><datalist id="h6Brands">${l6BrandList().map(x=>`<option value="${l6Esc(x)}">`).join('')}</datalist></div>`}
function labOrderExtraData(H){const o={tbrand:{},txt:String((H&&H.txt)||'').trim()};if(!H)return o;const b=(H.base||[]).filter(l6IsT);
  if(H.tbOn&&b.length>1)b.forEach(k=>{const v=String((H.tb||{})[k]||'').trim();if(v)o.tbrand[k]=v});return o}
function addTypedNotesAndToothBrands(h,H){
  h=h.replace('<div class="h9notes"><span>توضیحات :</span>',`<div class="h9notes h6n"><span>توضیحات :</span><textarea class="h6txt" data-h9f="txt" rows="4" placeholder="توضیحات را اینجا تایپ کنید">${l6Esc(H.txt||'')}</textarea>`);
  return h.replace('<div class="h9notes',labPerToothBrandHtml(H)+'<div class="h9notes')}

document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='h6TbOn'&&LO&&LO.h9){LO.h9.tbOn=t.checked;const l=$('h6Tbl');if(l)l.hidden=!t.checked}},true);
document.addEventListener('input',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.h6tb&&LO&&LO.h9)(LO.h9.tb=LO.h9.tb||{})[t.dataset.h6tb]=t.value});
function addLabOrderSheetFields(action,body){try{if((action==='labNew'||action==='lab4New')&&body&&body.order&&LO&&LO.h9){const H=LO.h9,X=labOrderExtraData(H);if(Object.keys(X.tbrand).length)body.order.tbrand=X.tbrand;if(X.txt)body.order.txt=X.txt;if(String(H.file||'').trim())body.order.file=toEn(String(H.file).trim())}}catch(e){}}
