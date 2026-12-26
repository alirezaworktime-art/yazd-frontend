const signatureState={drawn:false,btn:null,full:null};
/* opens the consent sheet with the guardian chips (bindGuardianChips; its errors are ignored); this also runs when the sheet is skipped and the plan goes straight to the final approval */
function openSign(t){if(!(planForm.h.name||'').trim()||(planForm.brand==='ref'&&needBrand(planForm)&&!(planForm.pay&&planForm.pay.blater))){finalizePlan(t)}else showSignatureSheet(t);showGuardianChoice()}
function showSignatureSheet(t){signatureState.btn=t;signatureState.drawn=false;$('sgnTxt').textContent=consentText(planForm);$('sgnMsg').textContent='';
  const c=$('sgnPad'),cx=c.getContext('2d');cx.clearRect(0,0,c.width,c.height);$('sgnSkip').textContent=planForm.sign?'ادامه با امضای قبلی':'ثبت نهایی بدون امضا';$('sgnSheet').hidden=false;try{resetFullSignature();openFingerprintSection();layoutSignatureSheet()}catch(e){console.error(e)}}
function showGuardianChoice(){
  try { bindGuardianChips(); const g = planForm && planForm.h && planForm.h.guard; document.querySelectorAll('#sgnSheet [data-ex1g]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.ex1g === '1') === !!g))); const w = $('ex1GW'); if (w) { w.hidden = !g; $('ex1_gname').value = g ? g.name || '' : ''; $('ex1_grel').value = g ? g.rel || '' : '' } } catch (e) { } }
(function(){const c=$('sgnPad');if(!c)return;const cx=c.getContext('2d');let on=false,last=null;
  const pt=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
  c.addEventListener('pointerdown',e=>{on=true;last=pt(e);c.setPointerCapture(e.pointerId);e.preventDefault()});
  c.addEventListener('pointermove',e=>{if(!on)return;const p=pt(e);cx.strokeStyle='#0b1f4a';cx.lineWidth=4.2;cx.lineCap='round';cx.lineJoin='round';cx.beginPath();cx.moveTo(last[0],last[1]);cx.lineTo(p[0],p[1]);cx.stroke();last=p;signatureState.drawn=true;signatureState.full=null;e.preventDefault()});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>c.addEventListener(ev,()=>{on=false}))})();
function signData(){if(signatureState.full)return signatureState.full;try{const u=signaturePadInkBounds();if(u)return u}catch(e){}const c=$('sgnPad'),o=document.createElement('canvas');o.width=600;o.height=200;const x=o.getContext('2d');x.drawImage(c,0,0,600,200);return o.toDataURL('image/png')}
const loadImg=src=>new Promise(ok=>{if(!src)return ok(null);const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src=src});

/* the patient PDF of a re-finalize: the signature and fingerprint already saved for the plan (a record opened from the queue carries neither) are
   drawn into the PDF; they are only lent to buildPDF and never sent back with the confirm (the server keeps them anyway) */
function withSavedSignatureFields(r,g,fn){const K=['sign','fprint','fprintF'],old={};K.forEach(k=>{old[k]=Object.prototype.hasOwnProperty.call(r,k)?{v:r[k]}:null});
  if(g&&g.ok!==false){if(!r.sign&&g.sign)r.sign=g.sign;if(!r.fprint&&g.fprint){r.fprint=g.fprint;r.fprintF=g.fprintF||''}}
  return Promise.resolve().then(fn).finally(()=>K.forEach(k=>{if(old[k])r[k]=old[k].v;else delete r[k]}))}
