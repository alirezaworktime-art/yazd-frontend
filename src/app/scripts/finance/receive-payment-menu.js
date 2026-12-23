/* ---------- ux6: (owner, 2026-11-04): duplicate / unused options removed ---------- */
/* file › payments: one entry «＋ دریافت پرداخت» (one payment / several monthly cheques / cheques of the plan / consultant's balance) */
function wrapPaymentFormHeader(h,j,r){const i=h.indexOf('<div class="payform">');if(i<0)return h;const id=(j&&j.id)||(r&&r.id)||(currentPatientFile&&currentPatientFile.id)||'';
  let head=h.slice(0,i);const form=h.slice(i);const cut=re=>{const m=head.match(re);if(!m)return '';head=head.replace(m[0],'');return m[0].replace(/^<div class="btns">/,'').replace(/<\/div>$/,'')};
  const plan=cut(/<div class="btns"><button class="btn sm" type="button" data-chqplan="1">[^<]*<\/button><\/div>/),rest=cut(/<div class="btns"><button class="btn sm main" type="button" data-p4rest="[^"]*">[^<]*<\/button><\/div>/);
  const k=form.indexOf('<details class="instc"'),one=k<0?form:form.slice(0,k),multi=k<0?'':form.slice(k).replace('<details class="instc"','<details class="instc" open');
  const S=expandedSectionState.pay[id]||{};if(!S.open)return head+'<div class="btns ux6pbtn"><button class="btn main" type="button" data-ux6pay="open">＋ دریافت پرداخت</button></div>';
  const m=S.m==='multi'&&multi?'multi':'one';
  return head+`<section class="ux6pbox" aria-label="دریافت پرداخت"><div class="ux6ph"><b>دریافت پرداخت</b><button class="btn sm ghost" type="button" data-ux6pay="close">بستن</button></div>
    <div class="seg ux6pseg" role="group" aria-label="نوع دریافت"><button type="button" data-ux6pm="one" aria-pressed="${m==='one'}">یک پرداخت (نقد، کارت یا چک)</button>${multi?`<button type="button" data-ux6pm="multi" aria-pressed="${m==='multi'}">چند چک ماهانه</button>`:''}</div>
    ${rest||plan?`<div class="btns ux6pact">${rest}${plan}</div>`:''}${m==='one'?one:multi}</section>`}
/* (buildPaymentsTabHtml: wrapPaymentFormHeader — merged into finance/patient-file-extra-tabs.js) */
/* (openFile on «pay» opens the payments: finance/patient-file-timeline.js) */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ux6pay],[data-ux6pm]');if(!b||!currentPatientFile)return;const id=currentPatientFile.id;try{if($('py_amount'))readPaymentForm()}catch(x){}
  const S=expandedSectionState.pay[id]=Object.assign({},expandedSectionState.pay[id]);if(b.dataset.ux6pay)S.open=b.dataset.ux6pay==='open';else S.m=b.dataset.ux6pm;if(S.m==='multi')installmentCalculator.open=true;renderFile()});
/* surgeon's file: «شروع مرحله‌ی پروتز» only after surgery, for a prosthesis-only patient or a paper file */

/* the reception form lives in the reception view: open it there when «طرح درمان دوباره» is used from the archive */
/* (sendToDoctor: merged into surgery/roles-live-queue-reception.js) */
