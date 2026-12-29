/* ---------- surgery day ---------- */
const QUADRANT_NAMES={UR:'بالا راست',UL:'بالا چپ',LR:'پایین راست',LL:'پایین چپ'};
const NUMBERED_QUADRANT_NAMES={q1:'بالا راست',q2:'بالا چپ',q3:'پایین چپ',q4:'پایین راست'};
const BRAND_GROUP_BY_NAME={'ایرانی':'ir','کره‌ای':'ko','کره ای':'ko','کره اي':'ko','کره':'ko','ایتالیایی':'it','ایتالیا':'it','سوئیسی':'sw','سوییسی':'sw','سوئیس':'sw',ir:'ir',ko:'ko',it:'it',sw:'sw',root:'rt',Root:'rt',ROOT:'rt','روت':'rt','رووت':'rt',rt:'rt'};
const findBrandGroupKey=n=>{n=String(n||'').trim();const own=BRANDS.find(b=>b.own&&b.n===n);return own?own.k:BRAND_GROUP_BY_NAME[n]||''};
function formatCatalogText(c){return (c||[]).map(x=>[getBrandGroupName(x.g),x.b,x.sys,(x.d||[]).join(', '),(x.l||[]).join(', '),(x.h||[]).join(', ')].join(' | ').replace(/( \| )+$/,'')).join('\n')}
function parseCatalogText(t){const list=[];const nums=v=>String(v||'').split(/[,،\s]+/).map(x=>toEnglishDigits(x).replace(/[^\d.×x*]/g,'')).filter(Boolean);let err='';
  String(t||'').split('\n').map(l=>l.trim()).filter(Boolean).forEach((l,i)=>{const f=l.split(/\s*[|｜]\s*/);const g=findBrandGroupKey(f[0]);
    if(f.length<3){err=err||`سطر ${formatNumber(i+1)}: حداقل «گروه | برند | سیستم» لازم است.`;return}if(!g){err=err||`سطر ${formatNumber(i+1)}: گروه قیمتی باید یکی از این‌ها باشد: ${BRANDS.map(b=>b.n).join('، ')}.`;return}
    list.push({g,b:f[1].trim(),sys:(f[2]||'').trim(),d:nums(f[3]),l:nums(f[4]),h:String(f[5]||'').split(/[,،]+/).map(x=>toEnglishDigits(x).trim()).filter(Boolean)})});
  return err?{err}:{list}}
const toothTxt=keys=>{const g={};keys.forEach(k=>{(g[k.slice(0,2)]=g[k.slice(0,2)]||[]).push(Number(k[2]))});return ['UR','UL','LR','LL'].filter(q=>g[q]).map(q=>QUADRANT_NAMES[q]+': '+g[q].sort((a,b)=>a-b).map(formatNumber).join('، ')).join(' · ')};
/* one line per used section: what is in it (teeth, counts, options) — used for the plan summary, sessions and the surgery report. */
function describePlanSection(S,x){const s=S[x.id];if(!s)return '';const p=[];const on=Object.keys(s.sel).filter(k=>s.sel[k]);
  const th=on.filter(isTooth);if(th.length)p.push(toothTxt(th));
  if(x.cnt)[['U','فک بالا'],['L','فک پایین']].forEach(([j,l])=>{if(parseNumber(s.jc[j]))p.push(`${x.cnt==='jaw'?'Full EXT':'تعداد کل'} ${l}: ${formatNumber(parseNumber(s.jc[j]))}`)});if(x.both&&parseNumber(s.cnt))p.push(`مجموع دو فک: ${formatNumber(parseNumber(s.cnt))}`);
  const ch=on.filter(k=>!isTooth(k));if(ch.length)p.push(ch.map(k=>NUMBERED_QUADRANT_NAMES[k]||(x.groups&&x.groups[k.split(':')[0]]&&x.groups[k.split(':')[0]].l?x.groups[k.split(':')[0]].l+' '+k.split(':')[1]:k.split(':').slice(1).join(':')||k)).join('، '));
  if(x.price==='aox'&&p.length){p.push(s.isel['t:long']?'لانگ':'کلاسیک');if(!s.isel['t:long'])['U','L'].forEach(j=>{const m=getAllOnXBaseMix(s,j);if(m.N&&m.p!==m.N)p.push(`فک ${j==='U'?'بالا':'پایین'}: ${describeAllOnXBaseMix(s,j)}`)});if(s.isel['t:long']&&(s.ip.ln||'').trim())p.push('توضیحات: '+s.ip.ln.trim())}
  (s.sp||[]).forEach(r=>{if(r.k||r.b)p.push('مورد خاص '+(r.k?(isTooth(r.k)?toothTxt([r.k]):QUADRANT_NAMES[r.k]||r.k):'')+' '+[r.b,r.d?'Ø'+r.d:'',r.l?'L'+r.l:''].filter(Boolean).join(' '))});
  (x.items||[]).forEach(it=>{const q=itemQty(s,it);if(!q)return;if(it.type==='toggle'){p.push(it.l);return}if(it.tn){p.push(`${it.l}: `+Object.keys(s.isel).filter(k=>s.isel[k]&&k.startsWith(it.k+':')).map(k=>{const q=k.split(':')[1],tt=listSelectedItemTeeth(s,it,q);return tt.length?toothTxt(tt):q}).join('، '));return}if(it.qn){p.push(`${it.l}: `+Object.keys(s.isel).filter(k=>s.isel[k]&&k.startsWith(it.k+':')).map(k=>k.split(':')[1]+' ('+formatNumber(parseNumber(s.icnt[k])||1)+' عدد)').join('، '));return}if(it.type==='count')p.push(`${it.l}: ${formatNumber(q)}`);else p.push(`${it.l}: ${Object.keys(s.isel).filter(k=>s.isel[k]&&k.startsWith(it.k+':')).map(k=>k.split(':')[1]).join('، ')}`)});
  if((s.text||'').trim()&&x.text)p.push(`${x.text}: ${s.text.trim()}`);
  if(x.id==='cbct'&&p.length)p.unshift(s.isel['m:ct']?CT_SCAN_ORDER_TEXT:'CBCT');
  let t=p.join(' — ');
  /* GBR units per tooth */
  try { if (x && x.id === 'gbr') { const s = S[x.id] || {}; const L = Object.keys(s.sel || {}).filter(k => s.sel[k] && isTooth(k) && parseNumber((s.icnt || {})['gn:' + k]) > 1).map(k => toothTxt([k]) + ': ' + formatNumber(parseNumber(s.icnt['gn:' + k])) + ' عدد'); if (L.length) t += (t ? ' — ' : '') + 'تعداد GBR: ' + L.join('، ') } } catch (e) { }
  try { if (x && x.id === 'gbr') { const s = S[x.id] || {}; const L = Object.keys(s.sel || {}).filter(k => s.sel[k] && isTooth(k) && parseNumber((s.icnt || {})['gs:' + k]) > 0).map(k => toothTxt([k]) + ': ' + formatNumber(parseNumber(s.icnt['gs:' + k]))); if (L.length) t += (t ? ' — ' : '') + '★ GBR ستاره‌دار (سهم جراح): ' + L.join('، ') } } catch (e) { }
  /* surgery session: the GBR totals */
  try { const g = x && x.id === 'gbr' && S && getGbrTotals(S.gbr); if (g && (clampGbrUnits(g.n) + clampGbrUnits(g.s))) { const p = [];
  if (clampGbrUnits(g.n)) p.push('GBR: ' + formatNumber(clampGbrUnits(g.n)) + ' عدد'); if (clampGbrUnits(g.s)) p.push('GBR ستاره‌دار: ' + formatNumber(clampGbrUnits(g.s)) + ' عدد'); t = p.join(' — ') + (t ? ' — ' + t : '') } } catch (e) { }
  return t}

function listPlanSectionLines(S){return PLAN_SECTIONS.filter(x=>isSectionUsed({s:S,brand:'ko',pay:{}},x)).map(x=>({t:x.t,d:describePlanSection(S,x)||'—'}))}
const describeImplant=m=>m?[m.b,m.sys].filter(Boolean).join(' ')+(m.d||m.l?` · ${m.d?'Ø'+m.d:''}${m.d&&m.l?' × ':''}${m.l?'L'+m.l:''}`:'')+(m.ht?` · ${baseCoverLabel(m.ht)}${m.hs?' '+m.hs:''}`:'')+(m.rs&&m.rs!=='new'?' · '+IMPLANT_REASON_LABELS[m.rs]:''):'';
