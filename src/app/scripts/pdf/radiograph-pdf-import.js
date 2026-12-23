/* ---------- arc10: پرونده‌های جا مانده (درخواست مالک ۱۸ آبان) — (۱) گرافی PDF: هر صفحه در مرورگر به عکس تبدیل می‌شود (pdf.js داخل سایت)؛ (۲) جدول هزینه: یک ردیف برای هر گروه برند ایمپلنت
   با تعرفه‌ی همان گروه؛ (۳) عوض کردن پزشک جدول را فوراً تازه می‌کند؛ (۴) پزشک پونتیک/آنکاوری فقط «پزشک کلینیک»؛ (۵) توضیح برای پزشک آنکاوری / پزشک پروتز / لابراتوار در انتهای فرم،
   نمایش در پرونده، روز جراحی، جلسه‌ی پروتز و سفارش لاب؛ (۶) فهرست پزشک = تنظیمات + حسابداری، هر بار تازه؛ (۷) تعرفه‌ی آنکاوری/هیلینگ/گاید/نسج سخت در تنظیمات؛ (۸) شماره پرونده‌ی کاغذی = شماره پرونده‌ی سایت (قابل ویرایش). ---------- */
/* (1) PDF → page images */
let pdfReaderPromise = null;
function loadPdfReader() { if (!pdfReaderPromise) pdfReaderPromise = import(new URL('pdf.min.mjs', location.href).href).then(m => { m.GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.mjs', location.href).href; return m }).catch(e => { pdfReaderPromise = null; throw new Error('خواننده‌ی PDF بارگذاری نشد؛ صفحه را یک بار تازه کنید.') }); return pdfReaderPromise }
const isPdfFile = f => f && (f.type === 'application/pdf' || /\.pdf$/i.test(f.name || ''));
async function convertPdfToImages(file, max, msg) { const lib = await loadPdfReader(); let doc;
  try { doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise } catch (e) { throw new Error((file.name || 'PDF') + ': ' + (/password/i.test(e && e.name || '') ? 'این PDF رمز دارد؛ بدون رمز ذخیره کنید.' : 'این PDF خوانده نشد.')) }
  const N = Math.min(doc.numPages, MAX_PDF_IMPORT_PAGES), base = String(file.name || 'گرافی').replace(/\.pdf$/i, ''), out = [];
  try { for (let i = 1; i <= N; i++) { if (msg) msg(i, N); const pg = await doc.getPage(i), v1 = pg.getViewport({ scale: 1 }), sc = Math.min(5, max / Math.max(v1.width, v1.height)), vp = pg.getViewport({ scale: sc });
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(vp.width)); c.height = Math.max(1, Math.round(vp.height)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      await pg.render({ canvasContext: x, viewport: vp }).promise; const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.92)); c.width = c.height = 0; pg.cleanup();
      out.push(new File([blob], `${base}${N > 1 ? ' — ص' + i : ''}.jpg`, { type: 'image/jpeg' })) } } finally { try { doc.destroy() } catch (e) { } }
  return { files: out, more: doc.numPages > N ? doc.numPages : 0 } }
async function expandPdfFilesToImages(files, max, msg, all) { const out = []; let more = 0;
  for (const f of files) { if (isPdfFile(f) && (all || f.size > 1.4e6)) { const r = await convertPdfToImages(f, max, msg); out.push(...r.files); if (r.more) more = Math.max(more, r.more) } else out.push(f) }
  if (more) alertMsg(`فقط ${formatNumber(MAX_PDF_IMPORT_PAGES)} صفحه‌ی اول PDF (از ${formatNumber(more)} صفحه) ذخیره شد.`);
  return out }
