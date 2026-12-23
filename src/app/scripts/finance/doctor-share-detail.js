/* ---------- m5: (marker) ---------- */
/* ---------- m5: «مالی ← سهم پزشکان» — the detail per doctor: pick a doctor (or tap a row of «جمع سهم هر پزشک») → his services table, a per-service summary, Excel / print; «اکسل همه به تفکیک پزشک» (one sheet each) and «چاپ همه» (one page each) ---------- */
const filterShareRowsOfDoctor = (d, n) => d.docs.rows.filter(r => (r.doc || '—') === n);
const groupSharesByService = rows => { const o = {}; rows.forEach(r => { const k = r.svc || '—', x = o[k] || (o[k] = { svc: k, qty: 0, amt: 0, fee: 0 }); x.qty += Number(r.qty) || 0; x.amt += Number(r.amt) || 0; x.fee += Number(r.fee) || 0 }); return Object.values(o).sort((a, b) => b.fee - a.fee) };
const DOCTOR_SHARE_COLUMNS = [{ k: 'day', l: 'تاریخ', t: 'd' }, { k: 'pat', l: 'بیمار' }, { k: 'file', l: 'پرونده' }, { k: 'svc', l: 'خدمت' }, { k: 'qty', l: 'تعداد', t: 'n' }, { k: 'amt', l: 'مبلغ خدمت', t: 'm' }, { k: 'fee', l: 'سهم', t: 'm' }, { k: 'note', l: 'توضیح' }];
const SERVICE_SHARE_COLUMNS = [{ k: 'svc', l: 'خدمت' }, { k: 'qty', l: 'تعداد', t: 'n' }, { k: 'amt', l: 'مبلغ خدمات', t: 'm' }, { k: 'fee', l: 'سهم', t: 'm' }];
const buildDoctorTableId = n => 'm5d' + Array.from(String(n)).reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);
/* (financeOverviewSectionHtml «سهم پزشکان»: doctor picker and one doctor's detail — in finance/inventory-manager-accountant-only-two.js) */
/* the all-doctors summary rows open that doctor */
/* (renderFinanceOverview: these rows open that doctor — in finance/inventory-manager-accountant-only-two.js) */
__onReady(()=>{document.addEventListener('change', e => { if (e.target && e.target.id === 'm5Doc') { financeOverview.doc = e.target.value; renderFinanceOverview() } });
document.addEventListener('click', e => { const tr = e.target && e.target.closest && e.target.closest('tr.m5pick'); if (tr) { financeOverview.doc = tr.dataset.m5n; renderFinanceOverview(); const x = document.querySelector('.m5one'); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'start' }); return }
  const b = e.target && e.target.closest && e.target.closest('#m5AllX,#m5AllP'); if (!b || !financeOverview.d || !financeOverview.d.ok) return; const d = financeOverview.d, sub = `${formatJalaliDay(d.from)} تا ${formatJalaliDay(d.to)}`, ids = [];
  d.docs.by.forEach(x => { const id = buildDoctorTableId(x.name), R = filterShareRowsOfDoctor(d, x.name); buildAndStoreFinanceTable(id + 's', 'سهم ' + x.name + ' به تفکیک خدمت — جمع ' + formatAccountingNumber(x.fee), SERVICE_SHARE_COLUMNS, groupSharesByService(R), { sum: ['qty', 'amt', 'fee'], sub }); buildAndStoreFinanceTable(id, 'ریز سهم ' + x.name, DOCTOR_SHARE_COLUMNS, R, { sum: ['amt', 'fee'], sub, land: 1 }); ids.push(id + 's', id) });
  if (!ids.length) { toast('در این بازه سهمی نیست.', 1); return }
  if (b.id === 'm5AllX') { const S = d.docs.by.map(x => { const id = buildDoctorTableId(x.name), a = buildFinanceTableExcelSheet(id + 's'), c = buildFinanceTableExcelSheet(id); a.rows = a.rows.concat([[]], [c.head], c.rows); if (c.foot) a.rows.push(c.foot); a.name = String(x.name).replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 30) || 'پزشک'; return a });
    downloadExcelFile(S, 'سهم-پزشکان-' + toEnglishDigits(formatJalaliDay(d.from)).replace(/\//g, '-') + '-تا-' + toEnglishDigits(formatJalaliDay(d.to)).replace(/\//g, '-')); return }
  let html = buildFinanceTablesPrintHtml(ids, 'سهم پزشکان به تفکیک — ' + sub), k = 0; html = html.replace('</style>', 'h2.m5brk{page-break-before:always}</style>').replace(/<h2>(سهم [^<]* به تفکیک خدمت)/g, (m, t) => (k++ ? '<h2 class="m5brk">' : '<h2>') + t);
  printHTML(html) });
document.addEventListener('keydown', e => { const tr = e.target && e.target.closest && e.target.closest('tr.m5pick'); if (tr && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tr.click() } });});
/* ---- «ایمپلنت‌های مصرفی»: a fifth card — which sizes went to which patients / file numbers in the period ---- */
const formatImplantSize = r => [r.b, r.sys].filter(Boolean).join(' ') + (r.d ? ' ' + toPersianDigits(String(r.d)) + (r.l ? '×' + toPersianDigits(String(r.l)) : '') : '');
/* (financeOverviewCardsHtml: the fifth card — in finance/inventory-manager-accountant-only-two.js) */
/* (financeOverviewSectionHtml «ایمپلنت‌های مصرفی»: replaced by m49a, in finance/inventory-manager-accountant-only-two.js) */
/* (renderFinanceOverview: size rows — in finance/inventory-manager-accountant-only-two.js) */
__onReady(()=>{document.addEventListener('change', e => { if (e.target && e.target.id === 'm5Sz') { financeOverview.isz = e.target.value; renderFinanceOverview() } });
document.addEventListener('click', e => { const tr = e.target && e.target.closest && e.target.closest('tr.m5pick[data-m5s]'); if (!tr) return; e.stopImmediatePropagation(); financeOverview.isz = tr.dataset.m5s; renderFinanceOverview(); const x = document.querySelector('[data-ft="m5imp"]'); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, true);});
