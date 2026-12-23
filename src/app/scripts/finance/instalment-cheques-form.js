const icBlank=part=>({open:false,total:'',pre:'',n:'6',gap:1,first:'',bank:'',part});
let IC=icBlank('s');
function jmAdd(iso,n){const p=jParts(iso);let y=p[0],m=p[1]+n;while(m>12){m-=12;y++}while(m<1){m+=12;y--}const key=(a,b,c)=>a*600+b*40+c;let d=dAdd(iso,Math.round(n*30.44));
  for(let i=0;i<40;i++){const q=jParts(d);if(q[0]===y&&q[1]===m&&(q[2]===p[2]||(q[2]<p[2]&&jParts(dAdd(d,1))[1]!==m)))return d;d=dAdd(d,key(q[0],q[1],q[2])<key(y,m,p[2])?1:-1)}return d}
function icPlan(){const tot=num(IC.total),pre=num(IC.pre),n=Math.max(1,Math.min(36,parseInt(toEn(IC.n),10)||1)),rest=tot-pre,first=parseJ(IC.first||'');if(!tot||rest<=0||!first)return {rows:[],rest,n};
  const unit=100000,base=Math.floor(rest/n/unit)*unit||Math.floor(rest/n),rows=[];for(let i=0;i<n;i++)rows.push({due:jmAdd(first,i*IC.gap),amount:i===0?rest-base*(n-1):base});return {rows,rest,n}}
function icHTML(rest){if(!IC.total&&rest)IC.total=rest.toLocaleString('en-US');if(!IC.first)IC.first=jDay(jmAdd(tDay(),1));const P=icPlan();
  return `<details class="instc"${IC.open?' open':''}><summary>🧮 ماشین‌حساب اقساط — چند چک با یک کلیک</summary>
    <div class="fields"><label class="f">مبلغ کل (تومان)<input id="ic_total" class="price" inputmode="numeric" value="${esc(IC.total)}"></label><label class="f">پیش‌پرداخت (تومان)<input id="ic_pre" class="price" inputmode="numeric" value="${esc(IC.pre)}"></label>
    <label class="f">تعداد چک<input id="ic_n" inputmode="numeric" value="${esc(IC.n)}"></label><label class="f">سررسید اولین چک (شمسی)<input id="ic_first" inputmode="numeric" value="${esc(IC.first)}"></label><label class="f">بانک<input id="ic_bank" value="${esc(IC.bank)}"></label></div>
    <div class="seg"><button type="button" data-icg="1" aria-pressed="${IC.gap===1}">هر ماه</button><button type="button" data-icg="2" aria-pressed="${IC.gap===2}">هر دو ماه</button><button type="button" data-icg="3" aria-pressed="${IC.gap===3}">هر سه ماه</button></div>
    <div class="seg"><button type="button" data-icp="s" aria-pressed="${IC.part==='s'}">پارت جراحی</button><button type="button" data-icp="p" aria-pressed="${IC.part==='p'}">پارت پروتز</button><button type="button" data-icp="" aria-pressed="${IC.part===''}">سایر</button></div>
    <div id="icPrev">${icPrev(P)}</div>
    <p class="note">پیش‌پرداخت را جداگانه با «ثبت پرداخت تازه» ثبت کنید. شماره‌ی هر چک را بعداً می‌توانید در توضیح بنویسید.</p>
    <div class="msg" id="icMsg"></div><div class="btns"><button class="btn" type="button" id="icGo"${P.rows.length?'':' disabled'}>ثبت ${fa(P.rows.length||0)} چک</button></div></details>`}
/* icPrev: base + id1 (a cheque-number input beside each row number) */
function icPrev(P){if(!P.rows.length)return `<div class="empty">${P.rest<=0&&num(IC.total)?'پیش‌پرداخت از مبلغ کل بیشتر است.':'مبلغ و تاریخ را وارد کنید.'}</div>`;
  const h=`<div class="ictab">${P.rows.map((r,i)=>`<div><span>${fa(i+1)}</span><span>${esc(wDay(r.due))} ${esc(jDay(r.due))}</span><b>${fa(r.amount)}</b></div>`).join('')}<div class="tot"><span></span><span>جمع ${fa(P.rows.length)} چک</span><b>${fa(P.rest)}</b></div></div>`;
  IC.nos = IC.nos || {}; return h.replace(/<div><span>([۰-۹]+)<\/span>/g, (m0, n) => { const i = Number(toEn(n)) - 1; return `<div><span>${n} <input class="id1no" data-icno="${i}" inputmode="numeric" placeholder="شماره چک" value="${esc(IC.nos[i] || '')}" aria-label="شماره چک ${n}"></span>` })}
function icRead(){[['total','ic_total'],['pre','ic_pre'],['n','ic_n'],['first','ic_first'],['bank','ic_bank']].forEach(([k,id])=>{const e=$(id);if(e)IC[k]=e.value})}
function icRefresh(){icRead();const P=icPlan();$('icPrev').innerHTML=icPrev(P);const b=$('icGo');b.disabled=!P.rows.length;b.textContent=`ثبت ${fa(P.rows.length||0)} چک`}
/* icGo: id1 version (replaced the base): every cheque needs a number and the bank is required; a cheque counts as recorded only when the server wrote it */
async function icGo(t) { icRead(); const P = icPlan(), m = $('icMsg'); if (!P.rows.length) return; const miss = P.rows.map((r, i) => (IC.nos || {})[i] ? '' : String(i + 1)).filter(Boolean); if (miss.length) { m.className = 'msg err'; m.textContent = 'شماره‌ی چک ' + miss.map(fa).join('، ') + ' را بنویسید.'; return } if (!String(IC.bank || '').trim()) { m.className = 'msg err'; m.textContent = 'بانک را بنویسید.'; return }
  t.disabled = true; let ok = 0, i = 0; const nos = Object.assign({}, IC.nos), { id } = PF, { part, bank } = IC /* another file may be opened while the cheques are sent */, N = P.rows.length, old = [], was = () => old.length ? `چک ${old.map(fa).join('، ')} از قبل در پرونده بود` : '';
  try { for (const r of P.rows) { m.className = 'msg'; m.textContent = `در حال ثبت چک ${fa(i + 1)} از ${fa(N)}…`; const q = await api('payAdd', { id, pay: { kind: 'chq', part, amount: r.amount, due: r.due, no: nos[i] || '', bank: bank || '', note: `قسط ${fa(i + 1)} از ${fa(N)}` }, sendId: uuid() }); if (q && q.dup) old.push(i + 1); else ok++; i++ }
    toast(old.length ? (ok ? `${fa(ok)} چک ثبت شد؛ ` : 'چک تازه‌ای ثبت نشد؛ ') + was() + '.' : `${fa(ok)} چک ثبت شد.`, !!old.length); if (PF && PF.id === id) IC = icBlank(part); refreshFile(); pollQ(true) }
  catch (e) { m.className = 'msg err'; m.textContent = (ok ? `${fa(ok)} چک ثبت شد؛ ` : '') + (old.length ? was() + '؛ ' : '') + `چک ${fa(i + 1)}${i + 1 < N ? ' تا ' + fa(N) : ''} ثبت نشد: ` + e.message; t.disabled = false; if (ok) refreshFile() } }
document.addEventListener('input',e=>{const i=e.target;if(!i.id||!i.id.startsWith('ic_'))return;if(i.id==='ic_total'||i.id==='ic_pre')i.value=fmtInput(i.value);icRefresh()});
document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('instc'))IC.open=e.target.open},true);
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('button');if(!t)return;if(t.dataset.icg){IC.gap=+t.dataset.icg;t.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===t));icRefresh();return}
  if(t.dataset.icp!==undefined){IC.part=t.dataset.icp;t.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===t));return}if(t.id==='icGo'){icGo(t)}});
