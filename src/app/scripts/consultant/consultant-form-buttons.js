/* (7) a real press on the button always asks the result again */
__onReady(()=>{window.addEventListener('click',e=>{try{if(!e.isTrusted||!e.target.closest||!e.target.closest('#confirmBtn'))return;if(ROLE!=='consultant'||!F||!F._next)return;const open=id=>{const s=$(id);return !!s&&!s.hidden};if(open('pkSheet')||open('sgnSheet'))return;delete F._next}catch(x){}},true);});
/* (3) mountConsultantMoreButton is in consultant/plan-form-prep.js, beside its caller */
__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#m48BarMore');if(!t)return;setTimeout(()=>{try{if(!M11_SHOW)return;const c=document.querySelector('#viewForm .m11hide.m11show');if(c)c.scrollIntoView({block:'start',behavior:'smooth'})}catch(x){}},60)});});
