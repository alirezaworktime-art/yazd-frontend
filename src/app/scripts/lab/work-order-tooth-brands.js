/* ===== work-order sheet: typed notes next to the pen, brand per tooth ===== */
const listLabImplantBrands=()=>{let L=[];try{L=workOrderFieldOptions('brand')||[]}catch(e){}return [...new Set(L.concat(['Straumann','Nobel Biocare','Osstem','Dentium','Megagen','Dio','Implantium','Neodent','Zimmer','BioHorizons','Hiossen','Snucone','Noris','Bego']))]};
function buildPerToothBrandHtml(H){const b=(H.base||[]).filter(isQuadrantToothKey);if(b.length<2)return '';H.tb=H.tb||{};
  return `<div class="h6tb"><label class="chk"><input type="checkbox" id="h6TbOn"${H.tbOn?' checked':''}> برند جدا برای هر دندان</label><div class="h6tbl" id="h6Tbl"${H.tbOn?'':' hidden'}>${b.map(k=>`<label><span dir="ltr">${convertToothKeyToFdi(k)}</span><input data-h6tb="${k}" list="h6Brands" value="${escapeTextOrEmpty(H.tb[k]||'')}" placeholder="برند"></label>`).join('')}</div><datalist id="h6Brands">${listLabImplantBrands().map(x=>`<option value="${escapeTextOrEmpty(x)}">`).join('')}</datalist></div>`}
function collectLabOrderExtraData(H){const o={tbrand:{},txt:String((H&&H.txt)||'').trim()};if(!H)return o;const b=(H.base||[]).filter(isQuadrantToothKey);
  if(H.tbOn&&b.length>1)b.forEach(k=>{const v=String((H.tb||{})[k]||'').trim();if(v)o.tbrand[k]=v});return o}
function addTypedNotesAndToothBrands(h,H){
  h=h.replace('<div class="h9notes"><span>توضیحات :</span>',`<div class="h9notes h6n"><span>توضیحات :</span><textarea class="h6txt" data-h9f="txt" rows="4" placeholder="توضیحات را اینجا تایپ کنید">${escapeTextOrEmpty(H.txt||'')}</textarea>`);
  return h.replace('<div class="h9notes',buildPerToothBrandHtml(H)+'<div class="h9notes')}

document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='h6TbOn'&&labOrderDraft&&labOrderDraft.h9){labOrderDraft.h9.tbOn=t.checked;const l=$('h6Tbl');if(l)l.hidden=!t.checked}},true);
document.addEventListener('input',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.h6tb&&labOrderDraft&&labOrderDraft.h9)(labOrderDraft.h9.tb=labOrderDraft.h9.tb||{})[t.dataset.h6tb]=t.value});
function addLabOrderSheetFields(action,body){try{if((action==='labNew'||action==='lab4New')&&body&&body.order&&labOrderDraft&&labOrderDraft.h9){const H=labOrderDraft.h9,X=collectLabOrderExtraData(H);if(Object.keys(X.tbrand).length)body.order.tbrand=X.tbrand;if(X.txt)body.order.txt=X.txt;if(String(H.file||'').trim())body.order.file=toEnglishDigits(String(H.file).trim())}}catch(e){}}
