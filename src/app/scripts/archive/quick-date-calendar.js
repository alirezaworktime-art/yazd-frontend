/* ---- calendar: quick year / month, opens at the last date used, no phone keyboard ---- */
document.addEventListener('change',e=>{const t=e.target;if(!FX2DP||!t.closest||!t.closest('.fx2dp'))return;const s=FX2DP.el;const y=Number(s.querySelector('[data-dpys]').value),m=Number(s.querySelector('[data-dpms]').value);const d=parseJ(y+'/'+m+'/1');if(d){FX2DP.anc=d;drawJalaliDatePicker();positionJalaliDatePicker()}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.fx2dp [data-dpkb]');if(!b||!FX2DP)return;e.preventDefault();e.stopImmediatePropagation();const i=FX2DP.inp;i.readOnly=false;i.removeAttribute('inputmode');delete i.dataset.a6ro;closeJalaliDatePicker();i.focus()},true);
document.addEventListener('pointerdown',e=>{const t=e.target;if(e.pointerType!=='touch'||!fx2IsDate(t)||t.dataset.a6ro!==undefined||document.activeElement===t)return;t.readOnly=true;t.setAttribute('inputmode','none');t.dataset.a6ro='1'},true);
document.addEventListener('focusout',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.a6ro)setTimeout(()=>{if(document.activeElement!==t&&!FX2DP){t.readOnly=false;t.removeAttribute('inputmode');delete t.dataset.a6ro}},400)});

