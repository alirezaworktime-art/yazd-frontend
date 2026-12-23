/* (4) item 8, the surgery days recorded before: the manager rebuilds their automatic invoices once (settings) — a dry count first */
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#tabSet'); if (!t || ROLE !== 'manager') return; setTimeout(() => { try { const i = $('td1mkt') || $('m57sms') || $('set_phone'); if (!i || $('td1Rs')) return; const l = i.closest('label') || i;
  l.insertAdjacentHTML('afterend', '<div class="f full td1rs"><span>سهم پزشکان جراحی‌های ثبت‌شده‌ی قبلی</span><button type="button" class="btn sm ghost" id="td1Rs">بازسازی سهم هر پزشک در فاکتورهای خودکار</button><small class="note">هر کار به نام پزشکی که در کارت آن درمان («پزشک انجام‌دهنده») برایش علامت خورده؛ اول فقط شمارش نشان داده می‌شود.</small></div>') } catch (x) { } }, 120) });
document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('#td1Rs'); if (!t || t.disabled) return; e.preventDefault(); t.disabled = true;
  try { const d = await api('td1Reshare', { op: 'dry' }, { timeout: 120000 });
    if (!d.change) { toast(`همه‌ی ${fa(d.days)} روز جراحی درست است؛ تغییری لازم نیست.` + (d.human ? ` ${fa(d.human)} روز فاکتور دستی دارد و باید حسابدار خودش بررسی کند.` : '')); return }
    if (!(await uxConfirm(`${fa(d.change)} روز جراحی (از ${fa(d.days)} روز) سهم پزشک دیگری می‌گیرد و فاکتور خودکارش دوباره ساخته می‌شود.` + (d.human ? ` ${fa(d.human)} روز فاکتور دستی دارد و دست نمی‌خورد (حسابدار بررسی کند).` : '') + ' انجام شود؟', 'بازسازی', false, 'سهم پزشکان'))) return;
    const r = await api('td1Reshare', { op: 'run', by: (typeof USERNAME !== 'undefined' && USERNAME) || 'مدیر' }, { timeout: 300000 });
    toast(`${fa(r.done)} روز بازسازی شد.` + (r.failed ? ` ${fa(r.failed)} روز انجام نشد.` : '') + (r.human ? ` ${fa(r.human)} روز فاکتور دستی دارد (حسابدار بررسی کند).` : ''), !!r.failed) }
  catch (er) { alertMsg('انجام نشد: ' + er.message) } finally { t.disabled = false } });});
