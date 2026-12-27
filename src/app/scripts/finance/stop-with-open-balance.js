/* stopping the surgery or the prosthesis with an open balance asks what to do with it */
function askRemainingBalanceOnStop(action, payload, opt, next) { const p = next(action, payload, opt); if (!(action === 'surgStop' || (action === 'prosAct' && payload && payload.op === 'stop'))) return p;
  return Promise.resolve(p).catch(async e => { const m = /^EX1\|(\d+)\|([^|]*)(?:\|([\s\S]*))?$/.exec((e && e.message) || ''); if (!m) throw e; const r = await askRemainingBalanceDecision(Number(m[1]), m[2], m[3]); if (!r) throw new Error('ثبت نشد: تکلیف مانده‌ی حساب مشخص نشد.'); return next(action, Object.assign({}, payload, { ex1: r })) }) }

/* the patient does not go on, money is still owed: ask what to do, then repeat the action with the answer */
function askRemainingBalanceDecision(owe, name, parts) { return new Promise(res => {
  const s = createSheet('ex1Sh', `<h3>مانده‌ی حساب بیمار${name ? ' · ' + esc(name) : ''}</h3><p class="note">این بیمار درمان را ادامه نمی‌دهد ولی <b>${formatNumber(owe)} تومان</b>${parts ? ` (${esc(parts)})` : ''} از هزینه‌ی کارهای انجام‌شده مانده است. تکلیف این مانده چیست؟</p>
    <div class="seg" role="group"><button type="button" data-ex1m="waive" aria-pressed="true">بخشیده شد</button><button type="button" data-ex1m="collect" aria-pressed="false">وصول شود</button></div>
    <div class="fields"><label class="f" id="ex1DueW" hidden>تاریخ پیگیری وصول (شمسی)<input id="ex1_due" inputmode="numeric" placeholder="۱۴۰۵/۰۹/۱۵"></label><label class="f">دلیل / توضیح<input id="ex1_note" maxlength="300"></label></div>
    <div class="msg" id="ex1Msg"></div><div class="btns"><button class="btn" type="button" id="ex1Ok">ثبت و ادامه</button><button class="btn ghost" type="button" id="ex1X">انصراف</button></div>`);
  let mode = 'waive', done = false; s.hidden = false; const fin = v => { if (done) return; done = true; s.hidden = true; s.onclick = null; clearInterval(iv); res(v) };
  const iv = setInterval(() => { if (s.hidden) fin(null) }, 400);
  s.onclick = ev => { const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.ex1m) { mode = b.dataset.ex1m; s.querySelectorAll('[data-ex1m]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.ex1m === mode))); $('ex1DueW').hidden = mode !== 'collect'; return }
    if (b.id === 'ex1X') { fin(null); return }
    if (b.id === 'ex1Ok') { const note = $('ex1_note').value.trim(), m = $('ex1Msg'); let due = '';
      if (mode === 'collect') { due = parseJalaliDate($('ex1_due').value); if (!due) { m.className = 'msg err'; m.textContent = 'تاریخ پیگیری را به شکل ۱۴۰۵/۰۹/۱۵ بنویسید.'; return } }
      if (mode === 'waive' && !note) { m.className = 'msg err'; m.textContent = 'دلیل بخشش را بنویسید (در تاریخچه و حسابداری می‌ماند).'; return }
      fin({ mode, due, note }) } } }) }
