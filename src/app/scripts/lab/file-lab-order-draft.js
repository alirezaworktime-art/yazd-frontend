/* prosthesis + lab */
let labOrderDraft=null;
function implantsOf(j){const out={};((j.surg||{}).sessions||[]).forEach(s=>Object.keys(s.imp||{}).forEach(k=>out[k]=s.imp[k]));return out}
/* (buildProsthesisTabHtml: the one in use is in prosthesis/pros2-prosthesis-workflow-v2-work.js; the older copy here never ran — the later declaration of the same script wins) */
const LAB_ORDER_OPTIONS={type:['روکش تک','بریج','اوردنچر','All-on-X','موقت'],mat:['زیرکونیا','PFM','E.max','PMMA'],abut:['آماده','سفارشی','مولتی‌یونیت','لوکیتور','بار'],ret:['پیچی','سمانی']};
/* (initLabOrderForm, buildLabOrderFormHtml: the ones in use are in prosthesis/pros2-prosthesis-workflow-v2-work.js; the older copies here never ran) */
/* readLabOrderForm: base + hani (lab/hani-lab-work-order-sheet.js: the work-order sheet fields, readWorkOrderFields + applyWorkOrderTeeth — they run also when there is no LO) */
function readLabOrderForm(){if(labOrderDraft){const g=id=>($(id)||{}).value;['shade','sys','doc','note'].forEach(k=>{const v=g('lo_'+k);if(v!==undefined)labOrderDraft[k]=v});const d=g('lo_due');if(d!==undefined){const iso=parseJalaliDate(d);labOrderDraft.dueTxt=d;if(iso)labOrderDraft.due=iso;else labOrderDraft.due=''}}try{readWorkOrderFields();applyWorkOrderTeeth()}catch(e){}}

/* a new lab order of the open file, filled from the impression details, the implants and the tooth map */
function initLabOrderForm(j){const imp=implantsOf(j),teeth=Object.keys(imp),sys=[...new Set(teeth.map(k=>[imp[k].b,imp[k].sys].filter(Boolean).join(' ')).filter(Boolean))].join('، ');
  const r=fromDoc(currentPatientFile.id,j.data||{}),pr=j.pros||{},t=getProsthesisWorkType(pr),im=pr.imp||{};
  labOrderDraft={teeth,all:teeth.slice(),type:t==='aox'?'All-on-X':t==='ovd'?'اوردنچر':teeth.length>1?'':'روکش تک',mat:t==='ovd'?'':'زیرکونیا',abut:im.abut||(t==='aox'?'مولتی‌یونیت':t==='ovd'?'لوکیتور':''),ret:im.ret||(t==='ovd'?'':'پیچی'),shade:im.shade||'',meth:im.meth||'',sys,doc:getDefaultProsthesisDoctor()||r.h.doc||listClinicDoctors()[0]||'',note:'',due:addDays(getTehranDayIso(),10),for:startingLabOrderPurpose(j)};
  const M=pr.map;if(M&&Object.keys(M).length){labOrderDraft.all=Object.keys(M);labOrderDraft.teeth=labOrderDraft.all.slice();labOrderDraft.pon=labOrderDraft.all.filter(k=>M[k]==='p');if(labOrderDraft.pon.length&&t==='fix')labOrderDraft.type='بریج'}}

document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t||!labOrderDraft)return;
  if(t.dataset.lometh){readLabOrderForm();labOrderDraft.meth=labOrderDraft.meth===t.dataset.lometh?'':t.dataset.lometh;document.querySelectorAll('[data-lometh]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lometh===labOrderDraft.meth));return}
  if(t.dataset.losh){readLabOrderForm();if(t.dataset.losh==='*'){labOrderDraft.shOth=true;labOrderDraft.shade='';renderFile();const i=$('lo_shade');if(i)i.focus();return}labOrderDraft.shOth=false;labOrderDraft.shade=labOrderDraft.shade===t.dataset.losh?'':t.dataset.losh;renderFile();return}});
