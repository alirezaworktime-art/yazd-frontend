/* ---- drug tracking code at discharge (one code for the whole prescription; optional) ---- */
function addDrugTrackingCodeFields() { try { document.querySelectorAll('#sdList [data-sd]').forEach(it => { if (it.querySelector('[data-sdrxc]')) return; const id = it.dataset.sd, n = it.querySelector('[data-sdnote]'); if (!n) return;
  const lb = document.createElement('label'); lb.className = 'f full'; lb.innerHTML = `کد رهگیری دارو (اختیاری)<input data-sdrxc="${esc(id)}" inputmode="numeric" maxlength="60" value="${esc((SDC[id] || {}).rxc || '')}" placeholder="کد رهگیری نسخه">`; n.closest('label').insertAdjacentElement('afterend', lb) }) } catch (e) {} }
__onReady(()=>{document.addEventListener('input', e => { const t = e.target; if (t && t.dataset && t.dataset.sdrxc) SDC[t.dataset.sdrxc] = Object.assign(SDC[t.dataset.sdrxc] || {}, { rxc: toEn(t.value) }) });});
function addDrugTrackingCodeToDischarge(action, payload) { try { if (action === 'discharge' && payload && payload.id && !payload.rxcOnly && !payload.rxc) { const c = (SDC[payload.id] || {}).rxc; if (c) payload.rxc = c } } catch (e) {} }

function showDrugTrackingCode() {
  const old = $('m35Rx'); if (old) old.remove(); /* it may be another patient's */
  const sg = PF && PF.j && PF.j.surg, dis = sg && sg.dis; const A = $('pfActs'); if (!dis || !A) return;
    const can = ROLE === 'staff' || ROLE === 'manager' || ROLE === 'surgery';
    const box = document.createElement('div'); box.id = 'm35Rx'; box.className = 'm35rx'; box.innerHTML = `<span>ترخیص ${esc(jDay(String(dis.at || '').slice(0, 10)))}${dis.by ? ' · ' + esc(dis.by) : ''} — کد رهگیری دارو: <b>${dis.rxc ? esc(faD(dis.rxc)) : '—'}</b></span>${can ? '<button type="button" class="btn sm ghost" data-m35rx="1">' + (dis.rxc ? 'ویرایش کد' : 'ثبت کد') + '</button>' : ''}`;
    A.insertAdjacentElement('beforebegin', box) }

__onReady(()=>{document.addEventListener('click', async e => { const t = e.target && e.target.closest && e.target.closest('[data-m35rx]'); if (!t || !PF || !PF.j) return; e.preventDefault();
  const dis = (PF.j.surg || {}).dis || {}; const v = await uxAsk({ title: 'کد رهگیری دارو', ok: 'ثبت', cancel: 'انصراف', fields: [{ k: 'c', l: 'کد رهگیری نسخه', v: dis.rxc || '' }] }); if (!v) return;
  try { const r = ROLE === 'manager' ? await api('m1Rep', { op: 'drRxc', id: PF.id, rxc: toEn(v.c || '') }) : await api('discharge', { id: PF.id, rxcOnly: 1, rxc: toEn(v.c || '') }); PF.j.surg.dis.rxc = r.rxc; toast('کد رهگیری دارو ثبت شد.'); renderFile() } catch (err) { toast(err.message, 1) } });});
