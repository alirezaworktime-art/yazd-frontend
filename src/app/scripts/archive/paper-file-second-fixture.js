/* ---------- m44b (owner, 2026-11-17): paper files — a tooth marked «فیل اولیه» can also carry the implant that was placed after it: the second fixture
   is its own row of «پایه ایمپلنت» (same date and doctor, same tooth) with its own brand, size and tariff. In the tooth window, with «فیل اولیه»,
   «بله، فیکسچر دوم کاشته شد» makes that row and opens the window for the second fixture. Both fixtures leave the store (the server already
   counts a tooth that is in two rows twice). ---------- */

const isSameSessionLine=(a,b)=>a.day===b.day&&a.doc===b.doc;
/* the row that holds the fixture placed after the failed one of row l, tooth t (lines: the rows to look in, default all rows of the form) */
const secondFixtureLine=(l,t,lines)=>(lines||paperFile&&paperFile.lines||[]).find(x=>x!==l&&x.k==='imp'&&isSameSessionLine(x,l)&&!(+x.ri>0)&&((x.teeth||[]).includes(t)||x.m44of===t+'|'+l.id)&&!(((x.imp||{})[t]||{}).f))||null;
/* teeth of row l that are the second fixture of a failed tooth in another row */
const teethAsSecondFixture=(l,lines)=>(l.teeth||[]).filter(t=>!(((l.imp||{})[t]||{}).f)&&(lines||paperFile.lines||[]).some(x=>x!==l&&x.k==='imp'&&isSameSessionLine(x,l)&&(((x.imp||{})[t]||{}).f)));
function showSecondFixtureChoice(l,t){try{if(implantPickerState.p&&l&&l.k==='imp'){implantPickerState.p.m44=!!(isInitiallyFailedImplant(l,t)&&secondFixtureLine(l,t));implantPickerState.p.m44l=1;renderImplantPicker()}}catch(e){console.error('m44b open',e)}}

const pick_failedFixtureSecondImplant=e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-m44b],[data-m3f]');if(!b||!implantPickerState.p)return false;
  if(b.dataset.m3f!==undefined){const w=$('m44bRow');if(w)w.hidden=b.dataset.m3f!=='1';return false}
  e.preventDefault();implantPickerState.p.m44=b.dataset.m44b==='1';b.closest('.chips').querySelectorAll('[data-m44b]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));return true};
__onReady(()=>{document.addEventListener('pointerdown',pick_failedFixtureSecondImplant,true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')pick_failedFixtureSecondImplant(e)},true);});
/* read before the window closes: its row and whether the tooth was changed */
function readClosingTooth(){const P=implantPickerState.p,l=P&&paperFile?findPaperLine(P.lid):null,before=l&&l.imp?l.imp[P.t]:null,saved=!!(l&&before&&before!==P.orig&&(l.teeth||[]).includes(P.t));return {P,l,saved}}
function finishSecondFixture({P,l,saved}){
  try{if(l&&l.m44of&&!(l.teeth||[]).length){paperFile.lines=paperFile.lines.filter(x=>x!==l);setTimeout(()=>{try{rerenderPaperKeepingScroll()}catch(e){}},0)}   /* second fixture cancelled */
    else if(saved&&P.m44l&&P.f&&P.m44&&!secondFixtureLine(l,P.t)){setTimeout(()=>{try{const c=addPaperLine('imp');Object.assign(c,{day:l.day,dayJ:l.dayJ,doc:l.doc,sut:l.sut||'',teeth:[],imp:{},n:0,m44of:P.t+'|'+l.id});
        if(l.fp==null||l.fp==='')l.fp=0;   /* the failed fixture is not charged unless a tariff is typed */
        paperFile.dirty=true;rerenderPaperKeepingScroll();openImplantPicker(c,P.t);const h=$('arbSh')&&$('arbSh').querySelector('h3');if(h)h.textContent='فیکسچر دوم — '+h.textContent}catch(e){console.error('m44b second',e)}},0)}}catch(e){console.error('m44b close',e)}}

/* the second fixture of a failed tooth is named in both sessions; the hidden implant lines of All on X / overdenture do not count */
function markSecondFixture(h,l){try{if(l&&l.k==='imp'&&paperFile){const own=paperFile.lines.filter(x=>!x.ax),T=teethAsSecondFixture(l,own);
    if(T.length)h=h.replace('<div class="a6g2">',`<p class="note m44bn">فیکسچر دوم پس از «فیل اولیه»: ${esc(toothTxt(T))} — فیکسچرِ فیل‌شده در جلسه‌ی دیگرِ همین تاریخ ثبت است.</p><div class="a6g2">`);
    (l.teeth||[]).filter(t=>isInitiallyFailedImplant(l,t)&&secondFixtureLine(l,t,own)).forEach(t=>{h=h.replace(new RegExp(`(<button type="button" class="arbc[^"]*" data-arbt="${t}" data-l="${l.id}">[\\s\\S]*?)</button>`),'$1 <i class="m3f">+ فیکسچر دوم</i></button>')})}}catch(e){}return h}
