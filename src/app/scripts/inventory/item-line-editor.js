/* ---- item lists for pickers (existing items + catalog sizes not yet in stock) ---- */
function i2Cands(){const C=[],seen=new Set();(INV.items||[]).forEach(i=>{const l=i2Lbl(i);if(seen.has(l))return;seen.add(l);C.push({l,item:i.id})});
  catM().forEach(c=>{(c.d||[]).forEach(d=>(catLens(c,d)||[]).forEach(l=>{const spec={kind:'fix',b:c.b,sys:c.sys||'',d,l},lb=invLbl(spec);if(!seen.has(lb)){seen.add(lb);C.push({l:lb,spec})}}));
    (c.h||[]).forEach(h=>['heal','cover'].forEach(k=>{const spec={kind:k,b:c.b,sys:c.sys||'',d:h},lb=invLbl(spec);if(!seen.has(lb)){seen.add(lb);C.push({l:lb,spec})}}))});
  return C.sort((a,b)=>a.l.localeCompare(b.l,'fa'))}
function i2Sheet(){let s=$('i2Sheet');if(!s){s=document.createElement('div');s.className='sheet';s.id='i2Sheet';s.hidden=true;s.innerHTML='<div class="in" id="i2In"></div>';document.body.appendChild(s)}return s}
function i2Close(){const s=$('i2Sheet');if(s)s.hidden=true;INV2.mode='';INV2.recv=null}
const i2SupOpts=sel=>`<option value="">— بدون تأمین‌کننده —</option>`+(INV.sups||[]).filter(s=>s.act!==0||s.id===sel).map(s=>`<option value="${esc(s.id)}"${s.id===sel?' selected':''}>${esc(s.name)}</option>`).join('');
function i2Lines(){const R=INV2.recv,cand=i2Cands();return `<datalist id="i2dlItem">${cand.map(c=>`<option value="${esc(c.l)}">`).join('')}</datalist><div class="ftsc"><table class="tbl ftbl i2lines"><thead><tr><th>قلم</th><th class="num">تعداد</th><th class="num">قیمت واحد (تومان)</th><th class="num">جمع</th><th></th></tr></thead><tbody>${R.lines.map((l,i)=>`<tr><td><input data-i2l="${i}:l" list="i2dlItem" value="${esc(l.l||'')}" placeholder="جستجوی قلم" style="min-width:220px"></td><td><input data-i2l="${i}:n" inputmode="numeric" value="${esc(l.n?faD(l.n):'')}" style="min-width:60px;width:70px"></td><td><input data-i2l="${i}:p" inputmode="numeric" class="mny" value="${l.p?fa(l.p):''}" style="min-width:110px"></td><td class="num" data-i2tot="${i}">${l.n&&l.p?fa(l.n*l.p):''}</td><td><button type="button" class="btn sm ghost" data-i2ldel="${i}" aria-label="حذف ردیف">✕</button></td></tr>`).join('')}</tbody>
  <tfoot><tr><td>جمع</td><td class="num" id="i2SumN">${fa(R.lines.reduce((a,l)=>a+(l.n||0),0))}</td><td></td><td class="num" id="i2SumV">${fa(R.lines.reduce((a,l)=>a+(l.n||0)*(l.p||0),0))}</td><td></td></tr></tfoot></table></div>
  <div class="btns" style="justify-content:flex-start"><button type="button" class="btn sm ghost" id="i2LAdd">+ ردیف</button><button type="button" class="btn sm ghost" id="i2LNew">+ قلم جدید (از کاتالوگ)</button></div>`}
function i2LineSum(){const R=INV2.recv;if(!R)return;R.lines.forEach((l,i)=>{const e=document.querySelector(`[data-i2tot="${i}"]`);if(e)e.textContent=l.n&&l.p?fa(l.n*l.p):''});const a=$('i2SumN'),b=$('i2SumV');if(a)a.textContent=fa(R.lines.reduce((x,l)=>x+(l.n||0),0));if(b)b.textContent=fa(R.lines.reduce((x,l)=>x+(l.n||0)*(l.p||0),0))}
/* ---- events ---- */
document.addEventListener('click',e=>{if(!INV2.pick)return;const t=e.target.closest&&e.target.closest('#inSave,#inClose');if(!t)return;e.stopImmediatePropagation();e.preventDefault();
  if(t.id==='inClose'){INV2.pick=false;$('invMvSheet').hidden=true;$('inSave').textContent='ثبت ورود';return}
  const m=$('inMsg'),k=INV.kind,c=catM()[$('in_cat').value],pv=(S,I)=>S.hidden?toEn(I.value).trim():S.value;
  const spec={kind:k,b:c?c.b:$('in_b').value.trim(),sys:c?c.sys:$('in_sys').value.trim(),d:k==='fix'?pv($('in_dS'),$('in_d')):pv($('in_hS'),$('in_hs')),l:pv($('in_lS'),$('in_l')),name:$('in_name').value.trim(),unit:$('in_unit').value.trim()};
  const err=k==='other'?(!spec.name&&'نام قلم را بنویسید.'):(!spec.b?'برند را انتخاب کنید.':k==='fix'&&(!spec.d||!spec.l)?'قطر و طول فیکسچر را انتخاب کنید.':k!=='fix'&&!spec.d?'سایز را وارد کنید.':'');
  if(err){m.className='msg err';m.textContent=err;return}const n=parseInt(toEn($('in_n').value),10)||1;
  const R=INV2.recv;if(R){i2RecvRead();const ex=R.lines.findIndex(l=>!l.l&&!l.item&&!l.spec);const ln={l:invLbl(spec),spec,n};if(ex>=0)R.lines[ex]=ln;else R.lines.push(ln);}
  INV2.pick=false;$('invMvSheet').hidden=true;$('inSave').textContent='ثبت ورود';$('i2Sheet').hidden=false;i2RecvDraw()},true);
