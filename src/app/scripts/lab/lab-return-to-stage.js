/* ---------- owner, 2026-12-08: «برگشت به مراحل قبلی» on every order card in the making (reception and the lab supervisor): choose any stage of the path
   — an earlier one (it and the stages after it wait again) or a later one (the stages between become «رد شد») — and the employee who gets it; reason optional.
    ---------- */
const listCurrentLabSteps = (S, pt) => S.filter(s => (s.part || '') === pt && !isFinalShippingStep(s) && (s.st === 'acc' || (s.st === 'pend' && isLabStepAvailable(S, s))));
function canReturnLabStage(x) { if (!x || x.st !== 'making' || (x.data || {}).del || !isLabReceptionOrSupervisor()) return false; const S = x.steps || [];
  return S.some(s => !isFinalShippingStep(s) && !listCurrentLabSteps(S, s.part || '').includes(s)) }
function getLabStageMoveDirection(S, s) { if (s.st === 'done' || s.st === 'skip') return 'back'; const c = listCurrentLabSteps(S, s.part || ''); return !c.length || s.idx < Math.min(...c.map(t => t.idx)) ? 'back' : 'fwd' }
/* sid = the stage chosen before opening the window, when the work can go there */
async function openLabReturnToStage(lid, sid) { const { x } = findLabOrderStep(lid, ''); if (!x) return; const d = x.data || {}, S = (x.steps || []).slice().sort((a, b) => a.idx - b.idx);
  let D; try { D = await loadLabDefinitions() } catch (e) { D = { staff: [] } }
  if (!(D.staff || []).some(u => u.active)) { alertMsg('هنوز کارمند فعالی تعریف نشده. اول در «کارمندان» حساب بسازید.'); return }
  const parts = [...new Set(S.map(s => s.part || ''))], pl = pt => { const q = pt && (d.parts || []).find(v => v.p === pt); return q ? q.label + (q.wt ? ' · ' + q.wt : '') : '' };
  const nOf = s => S.filter(t => (t.part || '') === (s.part || '')).indexOf(s) + 1;
  const stTx = s => s.st === 'done' ? 'انجام شد' + (s.done_name && s.done_name !== 'سامانه' ? ' · ' + s.done_name : '') : s.st === 'skip' ? 'رد شده' : 'جلوتر';
  const cand = s => !isFinalShippingStep(s) && !listCurrentLabSteps(S, s.part || '').includes(s);
  const opt = s => `<option value="${escapeTextOrEmpty(s.id)}">${formatNumber(nOf(s))}. ${escapeTextOrEmpty(s.dname)} — ${escapeTextOrEmpty(stTx(s))}</option>`;
  const opts = parts.map(pt => { const L = S.filter(s => (s.part || '') === pt && cand(s)); if (!L.length) return ''; return parts.length > 1 ? `<optgroup label="${escapeTextOrEmpty(pl(pt) || 'بخش')}">${L.map(opt).join('')}</optgroup>` : L.map(opt).join('') }).join('');
  const now = parts.map(pt => { const c = listCurrentLabSteps(S, pt); return (parts.length > 1 && pl(pt) ? pl(pt) + ': ' : '') + (c.length ? c.map(s => '«' + s.dname + '»' + (s.acc_name || s.asg_name ? ' در دست ' + (s.acc_name || s.asg_name) : ' منتظر ارجاع')).join('، ') : 'ساخت تمام شده') }).join(' · ');
  const sh = createSheet('lb1Sh', `<h3>برگشت به مراحل قبلی — #${formatLabOrderNumber(x.no)} ${escapeTextOrEmpty(x.name)}</h3><p class="note">الان: ${escapeTextOrEmpty(now)}</p><div class="fields">
    <label class="f full">۱. کار به کدام مرحله برود؟<select id="lb1st"><option value="">— انتخاب کنید —</option>${opts}</select></label>
    <div class="full lb1fx" id="lb1fx" hidden></div>
    <label class="f full">۲. این مرحله را به چه کسی بدهیم؟<select id="lb1u" disabled><option value="">— اول مرحله را انتخاب کنید —</option></select></label>
    <label class="f full">۳. دلیل (اختیاری)<textarea id="lb1tx" rows="2"></textarea></label></div>
    <div class="msg" id="lb1M"></div><div class="btns"><button class="btn m36b-warn" type="button" id="lb1Ok">ثبت و ارجاع</button><button class="btn ghost" type="button" id="lb1No">انصراف</button></div>`);
  sh.style.zIndex = 66; sh.hidden = false; $('lb1No').onclick = () => sh.hidden = true;
  $('lb1st').onchange = () => { const s = S.find(t => t.id === $('lb1st').value), fx = $('lb1fx'), us = $('lb1u');
    if (!s) { fx.hidden = true; us.disabled = true; us.innerHTML = '<option value="">— اول مرحله را انتخاب کنید —</option>'; return }
    const dir = getLabStageMoveDirection(S, s), P = S.filter(t => (t.part || '') === (s.part || '') && !isFinalShippingStep(t)), nm = L => L.map(t => '«' + t.dname + '»').join('، ');
    const L = dir === 'back' ? P.filter(t => t.idx >= s.idx) : P.filter(t => t.idx < s.idx && t.st !== 'done' && t.st !== 'skip' && !(s.grp > 0 && t.grp === s.grp));
    fx.className = 'full lb1fx lb1fx-' + dir; fx.innerHTML = dir === 'back' ? `<b>برگشت:</b> ${escapeTextOrEmpty(nm(L))} دوباره در نوبت می‌شوند. کارهای انجام‌شده در سابقه‌ی سفارش می‌ماند و این برگشت در گزارش برگشتی‌ها ثبت می‌شود.` : `<b>پرش به جلو:</b> ${L.length ? escapeTextOrEmpty(nm(L)) + ' «رد شد» می‌شوند.' : 'مرحله‌ای رد نمی‌شود.'}`; fx.hidden = false;
    const o = listLabStaffOptions(D, s.dept), def = [s.done_by, s.asg, s.acc_by].find(v => v && o.opts.some(p => p[0] === v)) || (o.A.length === 1 ? o.A[0].id : '');
    us.innerHTML = '<option value="">— انتخاب کنید —</option>' + o.opts.map(([v, l]) => `<option value="${escapeTextOrEmpty(v)}"${v === def ? ' selected' : ''}>${escapeTextOrEmpty(l)}</option>`).join(''); us.disabled = false };
  if (sid && [...$('lb1st').options].some(o => o.value === sid)) { $('lb1st').value = sid; $('lb1st').onchange() }
  $('lb1Ok').onclick = async () => { const b = $('lb1Ok'), m = $('lb1M'), sid = $('lb1st').value, uid = $('lb1u').value;
    if (!sid) { m.className = 'msg err'; m.textContent = 'مرحله را انتخاب کنید.'; return } if (!uid) { m.className = 'msg err'; m.textContent = 'کارمند را انتخاب کنید.'; return }
    b.disabled = true; m.className = 'msg'; m.textContent = 'در حال ثبت…';
    try { const j = await api('labStep', { lid, sid, op: 'goto', uid, text: $('lb1tx').value.trim() }); sh.hidden = true; const s = S.find(t => t.id === sid) || {};
      showDoneAndRefreshLab('کار به مرحله‌ی «' + (s.dname || '') + '» ' + (j.dir === 'fwd' ? 'رفت' : 'برگشت') + ' و به ' + (($('lb1u').selectedOptions[0] || {}).textContent || '').split(' · ')[0] + ' ارجاع شد.') }
    catch (e) { m.className = 'msg err'; m.textContent = e.message; b.disabled = false } } }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-lb1]'); if (!t) return; openLabReturnToStage(t.dataset.lb1, t.dataset.sid).catch(x => alertMsg(x.message)) });});
