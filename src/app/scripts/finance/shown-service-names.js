/* ---------- the name of a service as accounting shows it (owner, 2026-12-29: «فقط کاشت مجدد داریم و جی‌بی‌آر مجدد؛ کشیدن مجدد نداریم») ----------
   Shown only. The stored name (fin_svc.name) is the identity of the service — work keys are its hash, and tariffs, shares, settings and invoice lines
   find it by it — so it is never changed, and never saved from a shown one. The clinic's Excel exports and sabt sheets keep the stored names too.
   «EXT IMPLANT» is shown as «EXPLANT». The half-tariff rows of a re-implant «X · کاشت مجدد» (server finance/reimplant-half-tariff.js): GBR as
   «X مجدد», every other one as «X (نصف تعرفه)». Takes a name, or a text of the server that holds names (a line's note, a work's label, a warning). */
function shownServiceName(t){return String(t??'')
  .replace(/(GBR 1|GBR ستاره\u200cدار) · کاشت مجدد/g,'$1 مجدد')
  .replace(/(سینوس باز 1|سینوس بسته|آلوئولوپلاستی|نسج سخت 1|EXT IMPLANT|آنکاوری|بستن هیلینگ|هیلینگ امانی|هیلینگ) · کاشت مجدد( \(نصف تعرفه\))?/g,'$1 (نصف تعرفه)')
  .replace(/EXT IMPLANT/g,'EXPLANT')}
/* a half-tariff row other than the two GBR redo rows: the invoice form offers it only when the invoice or the day's works have a line of it */
function isHalfTariffRow(name){return / · کاشت مجدد$/.test(name||'')&&!/^GBR/.test(name)}
function offeredInInvoiceForm(v){const used=new Set((v.lines||[]).concat(v.works||[]).map(l=>l&&l.svc));return s=>!isHalfTariffRow(s.name)||used.has(s.id)}
/* a name box of a service editor holds the shown name: left as it was, the stored name is saved; a name another service already has (stored or shown) is refused */
function storedServiceName(typed,stored){return stored&&String(typed||'').trim()===shownServiceName(stored).trim()?stored:typed}
function isServiceNameTaken(typed,id,list){const n=normalizePersonName(typed);return (list||[]).some(s=>s.id!==id&&(normalizePersonName(s.name)===n||normalizePersonName(shownServiceName(s.name))===n))}
