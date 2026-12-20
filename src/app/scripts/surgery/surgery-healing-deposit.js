/* ---------- td1 #16 (owner, 2026-12-14): healing deposit of «فقط پایه ایمپلنت» patients
   (1) surgery day: «تعداد هیلینگ بسته‌شده» (ses.hl; empty = the implants of this session closed with a healing); the surgery amount takes hl × the plan's
       healing tariff (plan/cl15-healing.js surgeryHealingDepositAmount), so the patient pays it with the surgery difference;
   (2) the patient file: «هیلینگ امانی» card — closed / returned / left, and «ثبت عودت هیلینگ» (reception, consultant, accountant, manager): the file's
       cost falls by the returned healings and what was paid for them becomes an open refund (server: surgery/196). ---------- */
const td1HlOn = () => !!(SURG && SURG.rec && ((SURG.rec.h && SURG.rec.h.iOnly) || (SURG.rec.s && SURG.rec.s._io)));
function suggestedHealingCount() { try { return Object.values(SURG.imp || {}).filter(m => m && (m.ht || 'heal') === 'heal').length } catch (e) { return 0 } }
function surgeryHealingSessionFields() { if (!td1HlOn()) return {}; const i = $('sg_hl'), v = i ? String(i.value || '').trim() : ''; return { hl: v === '' ? suggestedHealingCount() : Math.max(0, Math.min(99, num(v))) } }
/* td2 (owner, 2026-12-17): the healing price comes from the plan, else the settings «هیلینگ · هر واحد» (the manager sets it); while both are empty the
   count says so clearly — the healings are then charged nothing */
function td1HlP() { try { const ip = ((((SURG.rec || {}).s || {}).imp || {}).ip) || {}; return (String(ip.ioh == null ? '' : ip.ioh).trim() !== '' ? num(ip.ioh) : 0) || CL15_HP() } catch (e) { return 0 } }
function paintSurgeryHealingInput() { const w = $('sgHlW'), i = $('sg_hl'); if (!w || !i) return; w.hidden = !td1HlOn(); if (!w.hidden) i.placeholder = fa(suggestedHealingCount());
  let m = $('td2HlW'); const need = !w.hidden && !td1HlP(); if (!need) { if (m) m.remove(); return }
  if (!m) { w.insertAdjacentHTML('afterend', '<p class="msg warn td2hlw" id="td2HlW">⚠ تعرفه‌ی هیلینگ امانی («هیلینگ · هر واحد») هنوز در تنظیمات مشخص نشده؛ تا مدیر آن را وارد نکند، هیلینگ‌های بسته‌شده هزینه‌ای حساب نمی‌شوند.</p>') } }
{ const _o = openSurg; openSurg = function () { const r = _o.apply(this, arguments); try { const i = $('sg_hl'); if (i) i.value = ''; paintSurgeryHealingInput() } catch (e) { } return r } }
__onReady(()=>{document.addEventListener('click', e => { if (SURG && e.target.closest && e.target.closest('#sgSheet,#sgBody,[data-imp],[data-ht]')) setTimeout(() => { try { paintSurgeryHealingInput() } catch (x) { } }, 0) }, true);
document.addEventListener('input', e => { if (e.target && e.target.id === 'sg_hl') { e.target.value = String(e.target.value).replace(/[^0-9۰-۹]/g, '').slice(0, 2); } });});
/* (2) the patient file */
var TD1HL = {};
const td1HlCan = () => ['staff', 'consultant', 'accountant', 'manager'].includes(ROLE);
async function td1HlCard() { const B = $('pfBody'); if (!B || !PF || !PF.j || PF.sess) return; const id = PF.id, j = PF.j, io = !!(((j.data || {}).h || {}).iOnly);
  let sg = j.surg; if (typeof sg === 'string') try { sg = JSON.parse(sg) } catch (e) { sg = null }
  const any = sg && Array.isArray(sg.sessions) && sg.sessions.some(x => x && x.hl != null); if (!io && !any) return;
  let I = TD1HL[id]; if (!I) { try { I = TD1HL[id] = await api('hlReturn', { id, op: 'info' }) } catch (e) { return } } if (!PF || PF.id !== id) return;
  const old = $('td1HlCard'); if (old) old.remove(); if (!I || !I.n) return;
  B.insertAdjacentHTML('afterbegin', `<div class="banner info td1hlc" id="td1HlCard"><b>هیلینگ امانی</b> · بسته‌شده ${fa(I.n)} · برگشت‌داده ${fa(I.ret)} · نزد بیمار <b>${fa(I.out)}</b>${I.p ? ` · هر عدد ${fa(I.p)} تومان` : ''}
    ${I.out && td1HlCan() ? `<div class="btns"><label class="f">تعداد برگشتی<input id="td1HlN" inputmode="numeric" maxlength="2" value="${fa(I.out)}"></label><button type="button" class="btn sm" id="td1HlGo">ثبت عودت هیلینگ</button></div>` : ''}</div>`) }
{ const _f = renderFile; renderFile = function () { const r = _f.apply(this, arguments); try { td1HlCard() } catch (e) { console.error('td1 hl', e) } return r } }
__onReady(()=>{window.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('#td1HlGo'); if (!t || !PF) return; e.preventDefault();
  const id = PF.id, I = TD1HL[id] || {}, n = num(($('td1HlN') || {}).value); if (!n || n > (I.out || 0)) { toast('تعداد برگشتی باید بین ۱ و ' + fa(I.out || 0) + ' باشد.'); return }
  const ok = await uxAsk({ title: 'عودت هیلینگ', msg: `${fa(n)} هیلینگ برگشت داده شد؛ ${fa(n * (I.p || 0))} تومان از هزینه‌ی پرونده کم می‌شود و اگر بیمار پرداخت کرده، همان مبلغ به‌عنوان استرداد ثبت می‌شود (حسابدار پرداخت می‌کند). ثبت شود؟`, ok: 'ثبت' });
  if (!ok) return; t.disabled = true;
  try { const by = (($('rc_asst') || {}).value || USERNAME || ROLE_LBL[ROLE] || ''); const r = await api('hlReturn', { id, n, by, sendId: uuid() }); delete TD1HL[id];
    toast(`عودت ${fa(r.n)} هیلینگ ثبت شد` + (r.refund ? ` · استرداد ${fa(r.refund)} تومان ثبت شد` : '') + '.'); try { openFile(id) } catch (x) { } }
  catch (err) { toast(err.message) } finally { t.disabled = false } });});
