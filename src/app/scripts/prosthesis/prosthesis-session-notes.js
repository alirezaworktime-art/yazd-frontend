
/* ---------- arc15: «مراحل پروتز» — a notes box per session (up to 1000 characters), shown in the form, the file table and the PDF ---------- */
function a6Line__7(l){let h=a6Line__6.apply(this,arguments);if(!l||l.k!=='pros')return h;try{
  h=h.replace('<div class="a6sut">',`<div class="fields a15n"><label class="f">توضیحات<textarea data-a15n="${l.id}" rows="2" maxlength="1000" placeholder="اختیاری">${esc(l.note||'')}</textarea></label></div><div class="a6sut">`)}catch(e){}return h}

__onReady(()=>{document.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset||!t.dataset.a15n||!A6)return;const l=a6L(t.dataset.a15n);if(!l)return;l.note=t.value.slice(0,1000);A6.dirty=true});});
