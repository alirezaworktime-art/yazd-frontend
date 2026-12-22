
/* ---------- m58a (2026-11-20): prosthesis card — «کار امروز» (file + PDF) and «سفارش لابراتوار» are two separate buttons ---------- */
/* referral cards (surgery doctor): the session button is «کار امروز», «سفارش لابراتوار» right after it */
function addWorkAndLabOrderButtons(){const b=$('l3Ref');if(b)b.querySelectorAll('[data-l5]').forEach(x=>{x.textContent='کار امروز';if(x.parentNode.querySelector('[data-m58lab]'))return;
  const l=document.createElement('button');l.type='button';l.className='btn sm';l.dataset.m58lab=x.dataset.l5;l.dataset.m58n=x.dataset.l5n||'';l.dataset.aid=x.dataset.aid||'';l.textContent='سفارش لابراتوار';x.after(l);
  const n=x.parentNode.querySelector('[data-adoc]');if(n)n.textContent='انجام بدون سفارش (بدون ثبت کار)'})}

__onReady(()=>{document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-m58lab]');if(!t)return;e.stopImmediatePropagation();
  openProsthesisLabOrder(t.dataset.m58lab,t.dataset.m58n||'',t.dataset.aid||'')},true);});

/* PDF of the file: full doctor notes of the prosthesis steps (the table cuts them) — in ffProsBlocks, finance/patch-pdf-pdf.js */
