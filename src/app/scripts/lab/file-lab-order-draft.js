/* prosthesis + lab */
let LO=null;
function implantsOf(j){const out={};((j.surg||{}).sessions||[]).forEach(s=>Object.keys(s.imp||{}).forEach(k=>out[k]=s.imp[k]));return out}
/* (pfPros: the one in use is in prosthesis/pros2-prosthesis-workflow-v2-work.js; the older copy here never ran — the later declaration of the same script wins) */
const LO_OPT={type:['روکش تک','بریج','اوردنچر','All-on-X','موقت'],mat:['زیرکونیا','PFM','E.max','PMMA'],abut:['آماده','سفارشی','مولتی‌یونیت','لوکیتور','بار'],ret:['پیچی','سمانی']};
/* (loInit, loForm: the ones in use are in prosthesis/pros2-prosthesis-workflow-v2-work.js; the older copies here never ran) */
/* loRead: base + hani (lab/hani-lab-work-order-sheet.js: the work-order sheet fields, readWorkOrderFields + applyWorkOrderTeeth — they run also when there is no LO) */
function loRead(){if(LO){const g=id=>($(id)||{}).value;['shade','sys','doc','note'].forEach(k=>{const v=g('lo_'+k);if(v!==undefined)LO[k]=v});const d=g('lo_due');if(d!==undefined){const iso=parseJ(d);LO.dueTxt=d;if(iso)LO.due=iso;else LO.due=''}}try{readWorkOrderFields();applyWorkOrderTeeth()}catch(e){}}

/* a new lab order of the open file, filled from the impression details, the implants and the tooth map */
function loInit(j){const imp=implantsOf(j),teeth=Object.keys(imp),sys=[...new Set(teeth.map(k=>[imp[k].b,imp[k].sys].filter(Boolean).join(' ')).filter(Boolean))].join('، ');
  const r=fromDoc(PF.id,j.data||{}),pr=j.pros||{},t=pr2T(pr),im=pr.imp||{};
  LO={teeth,all:teeth.slice(),type:t==='aox'?'All-on-X':t==='ovd'?'اوردنچر':teeth.length>1?'':'روکش تک',mat:t==='ovd'?'':'زیرکونیا',abut:im.abut||(t==='aox'?'مولتی‌یونیت':t==='ovd'?'لوکیتور':''),ret:im.ret||(t==='ovd'?'':'پیچی'),shade:im.shade||'',meth:im.meth||'',sys,doc:PROSDOC()||r.h.doc||docList()[0]||'',note:'',due:dAdd(tDay(),10),for:startingLabOrderPurpose(j)};
  const M=pr.map;if(M&&Object.keys(M).length){LO.all=Object.keys(M);LO.teeth=LO.all.slice();LO.pon=LO.all.filter(k=>M[k]==='p');if(LO.pon.length&&t==='fix')LO.type='بریج'}}

document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t||!LO)return;
  if(t.dataset.lometh){loRead();LO.meth=LO.meth===t.dataset.lometh?'':t.dataset.lometh;document.querySelectorAll('[data-lometh]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lometh===LO.meth));return}
  if(t.dataset.losh){loRead();if(t.dataset.losh==='*'){LO.shOth=true;LO.shade='';renderFile();const i=$('lo_shade');if(i)i.focus();return}LO.shOth=false;LO.shade=LO.shade===t.dataset.losh?'':t.dataset.losh;renderFile();return}});
