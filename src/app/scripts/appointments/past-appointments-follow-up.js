/* ---------- patch-flow3: روند بی‌گم‌شدگی — نیامد، نوبت‌های گذشته، پروتز بی‌نوبت، لاب دیرکرده، ترخیص ۷ روزه، رضایت‌نامه/پرداخت، بازگشت بیماران ---------- */
let QPAST=[],QPIDLE=[],QLAB=[],QLABN=[];
const PR_AK={impr:'impr',tryin:'tryin',rabt:'rabt',deliv:'deliv',lab:'tryin',heal:'uncover',tmpx:'deliv',tmpd:'uncover',jig:'tryin',frame:'tryin',bite:'tryin',repair:'rpr',fail:'rmv',reimp:'surg'};
const f3Days=d=>{const n=dDiff(tDay(),String(d||'').slice(0,10));return isFinite(n)?n:0};
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-pbook]');if(!t)return;openAppt({plan:t.dataset.pbook,name:t.dataset.pbn,phone:t.dataset.pbp,kind:t.dataset.pbk||'tryin',note:t.dataset.pbnote||''})});
