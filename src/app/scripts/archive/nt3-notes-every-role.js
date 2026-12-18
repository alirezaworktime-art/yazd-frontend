/* ---------- nt3 (owner, 2026-12-10): «بخش توضیحات در تمام کارتابل‌ها برای تمام نقش‌ها»
   (1) every role writes notes (FXW): manager, storekeeper and lab too; each note shows its writer, time and the cartable it came from (nt3Cart);
       «ویرایش» only on the notes of this cartable (the manager: all) — the server checks the same.
   (2) personal account: the writer box holds that account's name and is locked (the server sets it anyway); shared role password: typed, as before.
   (3) every patient card with a «پرونده» button gets «📝 توضیحات (n)» (fileBtn in surgery/queue.js, plus any card .acts holding a [data-file] button):
       it opens the notes sheet of that patient — the list (writer, time, cartable) and «+ توضیح» (the note sheet; its text box has the stt1 microphone).
   (4) the storekeeper: a «توضیحات بیمار» tile — patient search (name or file number), then the same notes sheet.
   The lab keeps its own notes panel on the order (pk3); the server sends the lab only lab notes, a plain employee only for his own orders. ---------- */
FXW.manager = 1; FXW.inventory = 1; FXW.lab = 1;
const NT3_CART = { staff: 'پذیرش', doctor: 'طرح درمان', consultant: 'مشاور', surgery: 'جراحی و پروتز', lab: 'لابراتوار', inventory: 'انبار', manager: 'مدیر', accountant: 'حسابدار' };
function nt3Cart(r) { return 'کارتابل ' + (NT3_CART[r] || ROLE_LBL[r] || r) }
var NT3 = { n: {}, at: {}, busy: false, again: false };
/* (2) the writer box */
{ const _o = ntOpen; ntOpen = async function (plan, o) { const r = await _o.apply(this, arguments);
  try { const b = $('nt2By'); if (b && USERNAME) { const n = o && o.note; b.value = n ? (n.author || n.by || USERNAME) : USERNAME; b.readOnly = true; b.classList.add('nt3lock'); b.title = 'نام حساب واردشده؛ خودکار' } } catch (e) { }
  try { const s = $('fxNtSheet'); if (s && s.nextElementSibling) document.body.appendChild(s) } catch (e) { }
  return r } }
/* (3) the card button and its count */
function nt3Btn(id, name) { return `<button class="btn sm ghost nt3b" type="button" data-nt3="${esc(id)}" data-ntn="${esc(name || '')}" title="توضیحات این بیمار (دیدن و نوشتن)" aria-label="توضیحات ${esc(name || 'بیمار')}">📝 توضیحات<span class="nt3c"></span></button>` }
function nt3Paint(b) { const n = NT3.n[b.dataset.nt3], c = b.querySelector('.nt3c'); const v = n ? ' (' + fa(n) + ')' : ''; if (c && c.textContent !== v) c.textContent = v; b.classList.toggle('has', !!n) }
async function nt3Load() { if (!ROLE || ROLE === 'lab') return; if (NT3.busy) { NT3.again = true; return }
  const now = Date.now(), ids = [...new Set([...document.querySelectorAll('[data-nt3]')].map(b => b.dataset.nt3).filter(id => id && !(NT3.at[id] > now - 60000)))].slice(0, 400);
  document.querySelectorAll('[data-nt3]').forEach(nt3Paint); if (!ids.length) return;
  NT3.busy = true; try { const r = await api('nt3', { op: 'counts', ids }, { prio: 'bg', timeout: 15000 }); ids.forEach(id => { NT3.n[id] = (r.n || {})[id] || 0; NT3.at[id] = Date.now() }); document.querySelectorAll('[data-nt3]').forEach(nt3Paint) }
  catch (e) { } finally { NT3.busy = false; if (NT3.again) { NT3.again = false; setTimeout(nt3Load, 300) } } }
function nt3Scan() { if (!ROLE || !FXW[ROLE]) return;
  document.querySelectorAll('.acts [data-file]').forEach(f => { const a = f.closest('.acts'); if (!a || a.closest('.sheet,button,#pfSheet') || a.querySelector('[data-nt3]')) return; const id = f.dataset.file; if (!id) return; a.insertAdjacentHTML('beforeend', nt3Btn(id, f.dataset.fname || '')) });
  nt3Load() }
__onReady(()=>{{ let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(nt3Scan, 250) }).observe(document.body, { childList: true, subtree: true }) }});
/* the notes sheet */
function nt3Open(plan, name) { if (!plan) return;
  fxSheet('nt3Sheet', `<h3>توضیحات${name ? ' · ' + esc(name) : ''}</h3><p class="note">هر توضیح با نام نویسنده، زمان و کارتابلی که از آن نوشته شده. برای نوشتن «+ توضیح» را بزنید؛ کنار کادر متن، میکروفون برای گفتن هست.</p>
    ${pk3Panel(plan, PK3_STAGE[ROLE] || '', { name: name || '' })}<div class="btns"><button class="btn ghost" type="button" data-fxclose="nt3Sheet" style="flex:1">بستن</button></div>`);
  const sh = $('nt3Sheet'); if (sh && sh.nextElementSibling) document.body.appendChild(sh);
  const sec = document.querySelector('#nt3Sheet .pk3n'); if (sec) { sec.dataset.pk3open = '1'; pk3Fill(sec, true) } }
__onReady(()=>{document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-nt3]'); if (!t) return; e.preventDefault(); e.stopPropagation(); nt3Open(t.dataset.nt3, t.dataset.ntn || '') }, true);});
/* the count follows a saved / edited / deleted note */
{ const _a = api; api = function (action, payload) { const r = _a.apply(this, arguments);
  try { if (action === 'fxNote' && payload && ['add', 'edit', 'del'].includes(payload.op) && r && r.then) r.then(() => { delete NT3.at[payload.id]; nt3Load() }).catch(() => { }) } catch (e) { } return r } }
/* (4) the storekeeper */
try { TI.nt3 = 'M5 4h14v16H5zM8 8h8M8 12h8M8 16h5' } catch (e) { }
{ const _t = TILES.inventory; TILES.inventory = () => _t().concat([{ k: 'nt3', c: 'plan', l: 'توضیحات بیمار', s: 'جستجوی بیمار، دیدن و نوشتن توضیح', n: 0 }]) }
function nt3Find() { fxSheet('nt3Find', `<h3>توضیحات بیمار</h3><label class="f">نام بیمار یا شماره پرونده<input id="nt3Q" autocomplete="off" maxlength="60" placeholder="دست‌کم دو حرف"></label><div class="nt3res" id="nt3Res"></div>
  <div class="btns"><button class="btn ghost" type="button" data-fxclose="nt3Find" style="flex:1">بستن</button></div>`); { const sh = $('nt3Find'); if (sh && sh.nextElementSibling) document.body.appendChild(sh) } setTimeout(() => { try { $('nt3Q').focus() } catch (e) { } }, 60) }
__onReady(()=>{{ let t = 0, seq = 0; document.addEventListener('input', e => { if (!e.target || e.target.id !== 'nt3Q') return; clearTimeout(t); const q = toEn(e.target.value).trim(), my = ++seq;
  t = setTimeout(async () => { const box = $('nt3Res'); if (!box) return; if (q.length < 2) { box.innerHTML = ''; return } box.innerHTML = '<p class="note">در حال جستجو…</p>';
    try { const r = await api('nt3', { op: 'find', q }); if (my !== seq) return; const L = r.items || [];
      box.innerHTML = L.length ? L.map(x => `<button type="button" class="nt3row" data-nt3="${esc(x.id)}" data-ntn="${esc(x.name)}"><b>${esc(x.name || '—')}</b><small>${x.file ? 'پرونده ' + esc(faD(x.file)) : 'بدون شماره پرونده'}</small></button>`).join('') : '<p class="note">بیماری با این مشخصات پیدا نشد.</p>' }
    catch (err) { if (my === seq) box.innerHTML = `<p class="msg err">${esc(err.message)}</p>` } }, 300) }) }
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('.htile[data-tile="nt3"]'); if (!t) return; e.preventDefault(); e.stopPropagation(); nt3Find() }, true);});
