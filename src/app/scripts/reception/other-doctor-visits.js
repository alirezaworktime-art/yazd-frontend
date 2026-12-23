/* ---------- m50a (owner, 2026-11-18):
   (A) «بیمار نیاز به مشاوره‌ی دندانپزشک عمومی دارد» (m48a) now makes a task for reception («وقت ویزیت دندانپزشک عمومی»): a card above «نوبت‌دهی» with «نوبت ویزیت» and «انجام شد»;
   (B) a patient who was operated before paying: the discharge card of the surgery day shows the open amount with «تعیین تکلیف مالی» (the same sheet);
       that sheet opens on the part that is still open (surgery, or both) instead of always «پروتز» after a surgery;
   (C) reception «تسویه‌ی اختلاف جراحی»: the form is like «تعیین تکلیف مالی» — cash (card reader / banknote / card-to-card with the account) and cheques
       (amount, due date, number, bank, kind, «در وجه») together; what is not received today goes to the balance of the file. ---------- */
/* (A) */
function renderGeneralVisitTasks() { if (currentRole !== 'staff') return; const host = $('bkList'); if (!host) return; const sec = host.closest('.rsec') || host; const box = $('m50GenL'), G = (receptionTasks || []).filter(t => t.kind === 'gen' && !t.done);
  if (!G.length) { if (box) box.remove(); return }
  const h = `<div class="rsec" id="m50GenL"><h3 class="rsh">ویزیت دندانپزشک عمومی / ارجاع به پزشک دیگر <small>${formatNumber(G.length)}</small></h3><div class="list">${G.map(t => `<div class="item task kg-fl m50gen"><div class="row1"><div><div class="nm">${esc(t.name || '')}</div><div class="meta">${/ارجاع به پزشک دیگر/.test(t.info || '') ? esc(t.info) : esc(TASK_LABELS.gen[0]) + (t.info ? ' — ' + esc(t.info) : '')}</div><div class="meta">${/ارجاع به پزشک دیگر/.test(t.info || '') ? 'پزشک طرح درمان بیمار را ارجاع داده است؛ با بیمار هماهنگ کنید و نوبت بدهید.' : esc(TASK_LABELS.gen[1])}</div></div><span class="pill wait">ویزیت عمومی</span></div><div class="acts">${t.phone ? `<a class="btn sm ghost" href="tel:${esc(toEnglishDigits(t.phone))}">تماس ${esc(toPersianDigits(t.phone))}</a>` : ''}<button class="btn sm main" type="button" data-m50ga="${esc(t.id)}">نوبت ویزیت</button><button class="btn sm ghost" type="button" data-tdone="${esc(t.id)}">انجام شد</button><button class="btn sm ghost" type="button" data-file="${esc(t.plan)}" data-fname="${esc(t.name || '')}">پرونده</button>${moreMenu(settleMenuItem(t.plan))}</div></div>`).join('')}</div></div>`;
  if (box) box.outerHTML = h; else sec.insertAdjacentHTML('beforebegin', h) }

__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-m50ga]'); if (!t) return; e.preventDefault(); const k = (receptionTasks || []).find(x => x.id === t.dataset.m50ga); if (!k) return; openAppt({ plan: k.plan, name: k.name, phone: k.phone || '', kind: 'other', task: k.id, note: 'ویزیت دندانپزشک عمومی' + (k.info ? ' — ' + k.info : '') }) });});

/* (3) */
/* REFER_TO_OTHER_DOCTOR_LABEL is in consultant/money-input-and-notes.js, before its first use */
/* mountGeneralAnesthesiaCard: the «ارجاع به پزشک دیگر» part is in its single definition (consultant/m48a-page-only.js) */
__onReady(()=>{document.addEventListener('change', e => { const t = e.target; if (!t || t.id !== 'm50RdC' || !planForm || !planForm.h || !canEditGeneralAnesthesia()) return; if (t.checked) planForm.h.rdoc = 1; else { delete planForm.h.rdoc; delete planForm.h.rdocN } markPlanChanged(); mountGeneralAnesthesiaCard(); if (t.checked) setTimeout(() => { try { $('m50RdN').focus() } catch (x) { } }, 30) });
document.addEventListener('input', e => { const t = e.target; if (!t || t.id !== 'm50RdN' || !planForm || !planForm.h || !canEditGeneralAnesthesia()) return; planForm.h.rdocN = t.value.slice(0, 80); markPlanChanged(); const s = document.querySelector('#m50RdB .m50rn'); if (s) s.textContent = planForm.h.rdocN });});
/* renderFileGeneralAnesthesiaBadge: the «ارجاع به پزشک دیگر» banner is in its single definition (consultant/m48a-page-only.js) */
