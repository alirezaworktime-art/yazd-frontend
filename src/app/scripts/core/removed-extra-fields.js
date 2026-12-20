/* ---------- m54c (owner, 2026-11-18): the extra fields of m54a are not needed — taken away: the «مشخصات تکمیلی» card and sheet (patient file and
   reception form), the medical alerts (file and surgery day), cheque owner / warranty / satisfaction / complaint, and «ثبت تکمیلی جراحی».
   What stays from m54a: «بستن پرونده» (the card now shows only the closed banner and the close / open button), the result of follow-up calls,
   and the automatic tasks. ---------- */
/* (m54Card: this version replaced the m54a one in finance/m54a-second-audit.js) */
__fl_m54Mounts_1=true; /* mountExtraDetailsButtons layer 1 (folded into finance/m54a-second-audit.js) is live from here */
__onReady(()=>{mountExtraDetailsButtons();});
