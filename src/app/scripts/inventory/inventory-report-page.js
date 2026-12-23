/* ---- view ---- */
/* updateInventoryTabs / renderInventoryTab merge three layers: inv2 (rep/cnt/po), pa9 (storekeeper tab «ifin»: isStorekeeper, renderPurchaseTab) and fix6b A7 (storekeeper tab «icat»: renderInventoryCatalogView). */
function updateInventoryTabs(){const r=canReadStockReports();document.querySelectorAll('[data-iseg="rep"],[data-iseg="po"]').forEach(b=>b.hidden=!r);document.querySelectorAll('[data-iseg="cnt"]').forEach(b=>b.hidden=!canManageStock());
  if((!r&&['rep','po'].includes(inventoryState.seg))||(!canManageStock()&&inventoryState.seg==='cnt'))inventoryState.seg='fix';
  document.querySelectorAll('[data-iseg="ifin"]').forEach(b=>b.hidden=!isStorekeeper());if(!isStorekeeper()&&inventoryState.seg==='ifin')inventoryState.seg='fix';
  document.querySelectorAll('[data-iseg="icat"]').forEach(b=>b.hidden=currentRole!=='inventory');if(currentRole!=='inventory'&&inventoryState.seg==='icat')inventoryState.seg='fix'}
function renderInventoryTab(B,force){$('invTools').hidden=true;if(inventoryState.seg==='icat')return renderInventoryCatalogView(B,force);if(inventoryState.seg==='ifin')return renderPurchaseTab(B,force);const v=inventoryState.seg,cur=B.querySelector('[data-i2view]');if(cur&&cur.dataset.i2view===v&&!force){if(v==='cnt')updateStockCountDifferences();return}
  if(v==='rep')return renderStockReportsView(B);if(v==='cnt')return renderStockCountView(B);if(v==='po')return renderPurchaseOrdersView(B)}
function renderStockReportsView(B){if(!stockReportState.per){stockReportState.per=presetDateRange('m');stockReportState.pk='m'}const d=STOCK_REPORTS[stockReportState.rep];
  B.innerHTML=`<div class="i2rep" data-i2view="rep"><aside class="i2nav">${STOCK_REPORT_GROUPS.map(([g,L])=>`<div class="i2grp"><b>${esc(g)}</b>${L.map(([k,t])=>`<button type="button" class="i2card" data-i2rep="${k}" aria-current="${k===stockReportState.rep}">${esc(t)}</button>`).join('')}</div>`).join('')}</aside>
    <section class="i2main"><label class="f i2sel">گزارش<select id="i2Sel">${STOCK_REPORT_GROUPS.map(([g,L])=>`<optgroup label="${esc(g)}">${L.map(([k,t])=>`<option value="${k}"${k===stockReportState.rep?' selected':''}>${esc(t)}</option>`).join('')}</optgroup>`).join('')}</select></label><div class="i2hd"><h3>${esc(d.t)}</h3><small class="note" id="i2Rng">${esc(describeStockReportRange(stockReportState.res&&stockReportState.res.kind===d.k?stockReportState.res:null))}</small></div><div class="i2bar">${buildStockReportFiltersHtml(d)}</div><div class="msg" id="i2Msg"></div><div id="i2Out">${stockReportState.res&&stockReportState.res.kind===d.k?'':'<div class="empty">بازه و فیلترها را انتخاب کنید و «نمایش گزارش» را بزنید.</div>'}</div></section></div>`;
  if(stockReportState.res&&stockReportState.res.kind===d.k)showStockReportResult(stockReportState.res);
  hideDuplicateInventoryReports(B)}

async function runStockReport(){const d=STOCK_REPORTS[stockReportState.rep],m=$('i2Msg'),e=readStockReportFilters();if(e){m.className='msg err';m.textContent=e;return}
  if(d.k==='kardex'&&!stockReportState.f.item){m.className='msg err';m.textContent='برای کاردکس یک قلم را انتخاب کنید.';return}
  const f={};d.f.forEach(k=>{if(stockReportState.f[k])f[k]=stockReportState.f[k]});const p={};d.p.forEach(k=>{if(stockReportState.p[k]!==undefined&&stockReportState.p[k]!=='')p[k]=stockReportState.p[k]});
  if(d.k==='bud')p.months=listMonthsInRange(stockReportState.per.from,stockReportState.per.to).map(x=>({k:x.k,from:x.from,to:x.to}));
  m.className='msg';m.textContent='در حال ساختن گزارش…';stockReportState.busy=true;
  try{const j=await api('invReport',{kind:d.k,from:stockReportState.per.from,to:stockReportState.per.to,f,p},{timeout:30000});stockReportState.res=j;m.textContent='';showStockReportResult(j)}
  catch(err){m.className='msg err';m.textContent=err.message}finally{stockReportState.busy=false}}
let shownStockTableIds=[];
/* filters are kept per report (an item chosen for the kardex does not narrow the other reports) */
function selectStockReport(k){stockReportState.fs[stockReportState.rep]=stockReportState.f;stockReportState.rep=k;stockReportState.f=stockReportState.fs[k]||(stockReportState.fs[k]={});renderInventoryTab($('invBody'),true)}
function showStockReportResult(j){const d=STOCK_REPORTS[j.kind],O=$('i2Out');if(!O)return;const r=$('i2Rng');if(r)r.textContent=describeStockReportRange(j);shownStockTableIds=[];stockReportState.chart=null;
  const L=j.items||{},lb=id=>getStockItemLabelOrDeleted(L[id]),T=(id,title,cols,rows,o={})=>{shownStockTableIds.push(id);return buildAndStoreFinanceTable('i2'+id,title,cols,rows,Object.assign({cap:500},o))};
  const html=(STOCK_REPORT_RENDERERS[j.kind]||(()=>''))(j,T,lb);O.innerHTML=(j.trunc?'<div class="banner">نتیجه بیش از ۳۰٬۰۰۰ حرکت داشت؛ بازه را کوتاه‌تر کنید.</div>':'')+html+(stockReportState.chart?buildBarChartHtml(stockReportState.chart):'');
  const info='بازه: '+describeStockReportRange(j)+' · فیلترها: '+describeStockReportFilters();shownStockTableIds.forEach((id,i)=>{const x=financeTables['i2'+id];if(x&&!i)x.sub=info+(x.sub?' · '+x.sub:'')})}
/* column helpers */
const buildItemColumn=(lb,k='item')=>({k,l:'قلم',v:r=>lb(r[k])});
const buildDateColumn=(k,l='تاریخ')=>({k,l,t:'d'});
const buildCountColumn=(k,l)=>({k,l,t:'n'});
const buildMoneyColumn=(k,l)=>({k,l,t:'m'});
const buildPercentColumn=(k,l)=>({k,l,t:'p'});
const buildTextColumn=(k,l,v)=>({k,l,v});
const ESTIMATED_COLUMN={k:'est',l:'ارزش',v:r=>r.est?'تخمینی':''};
const buildPatientColumn=()=>({k:'name',l:'بیمار',v:r=>r.name||'—',f:r=>['manager','accountant'].includes(currentRole)&&r.ref?`<button type="button" class="lnk" data-file="${esc(r.ref)}" data-fname="${esc(r.name||'')}">${esc(r.name||'—')}</button>`:esc(r.name||'—')});
const buildFixtureSpecLabel=s=>s?buildStockItemLabel(Object.assign({kind:'fix'},s)):'';
function sumRowsByKey(rows,key,lab,fields){const A={};rows.forEach(r=>{const k=key(r),x=A[k]||(A[k]={k,l:lab(r)});fields.forEach(([f,fn])=>{x[f]=(x[f]||0)+(fn?fn(r):(Number(r[f])||0))})});return Object.values(A)}
function buildBarChartHtml(c){const mx=Math.max(1,...c.bars.map(b=>b.v));return `<section class="sys i2chart"><div class="sys-h"><b>${esc(c.title)}</b></div><div class="usage">${c.bars.map(b=>`<div class="ubar"><span>${esc(b.l)}</span><i style="width:${Math.max(2,b.v/mx*100)}%"></i><b>${formatAccountingNumber(b.v)}</b></div>`).join('')}</div></section>`}
function buildPurchaseBudgetFormHtml(j){const ms=listMonthsInRange(j.from,j.to);return `<div class="i2bud"><b>ثبت بودجه</b><div class="fields"><label class="f">ماه<select id="i2bMon">${ms.map(m=>`<option value="${m.k}">${esc(m.l)}</option>`).join('')}</select></label><label class="f">گروه<select id="i2bGrp">${Object.entries(STOCK_GROUP_LABELS).map(([k,l])=>`<option value="${k}">${esc(l)}</option>`).join('')}</select></label><label class="f">مبلغ (تومان)<input id="i2bAmt" inputmode="numeric" class="mny"></label><button type="button" class="btn sm" id="i2bSave">ذخیره‌ی بودجه</button></div></div>`}

/* ---- inventory for the manager / accountant: only «گزارش‌ها» and the two stock tabs; the report select (duplicate of the side list) and the duplicate reports go ---- */
const DUPLICATE_INVENTORY_REPORTS = ['users', 'bysup', 'pers', 'kpi'];
function hideDuplicateInventoryReports(B) { try { if (currentRole === 'manager' || currentRole === 'accountant') { const s = B.querySelector('.i2sel'); if (s) s.remove(); DUPLICATE_INVENTORY_REPORTS.forEach(k => { const b = B.querySelector(`.i2card[data-i2rep="${k}"]`); if (b) b.remove() }) } } catch (e) {} }
