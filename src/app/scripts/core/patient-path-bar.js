/* ---------- patch-ux: مربع‌های تازه، نوار مسیر بیمار، جست‌وجو با دکمه‌ی کار، برگرداندن، یک‌ضرب‌ها، صدا، وضعیت ذخیره، راهنما، فرم پذیرش ---------- */
/* 2. patient path bar */
/* a paper file that waits only for «معاینه» / «پیگیری» (arc.sub): saved closed for the queues and the money, but nothing says the treatment was finished.
   Gives the day of every step that is really recorded (paper lines, visits and stages on the site); null for every other file. */
function paperSubSteps(j){const d=(j&&j.data)||{},a=d.arc;if(!a||!a.sub||!a.sub.k)return null;
  const lines=(Array.isArray(a.lines)?a.lines:[]).filter(l=>l&&l.day),log=((j.pros||{}).log||[]).filter(g=>g&&!/^(ورود از پرونده‌ی کاغذی|ویرایش پرونده‌ی کاغذی|پرونده‌ی کاغذی؛)/.test(String(g.note||'')));
  const NS={ifail:1,pon:1,aox:1,ovd:1,sgd:1,unc:1,crw:1,tmp:1,esx:1,dnt:1,cbct:1,anes:1,heal:1,heal2:1,oth:1,pros:1},noon=x=>x?x+'T12:00:00Z':'';
  const line=f=>noon(lines.filter(f).map(l=>l.day).sort().pop()),step=(...ks)=>line(l=>l.k==='pros'&&ks.includes(l.ty)),lg=k=>{const g=log.filter(x=>x.k===k);return g.length?g[g.length-1].at:''};
  const visit=k=>noon((j.appts||[]).filter(x=>x.kind===k&&x.st==='done').map(x=>x.day).sort().pop()),ses=((j.surg||{}).sessions||[]).find(x=>x&&!x.arc);
  return {surg:noon(lines.filter(l=>!NS[l.k]).map(l=>l.day).sort()[0])||(ses?ses.savedAt||ses.at:''),sut:visit('suture'),unc:line(l=>l.k==='unc')||visit('uncover'),impr:lg('impr')||step('impr','crimpr')||visit('impr'),lab:lg('lab')||lg('tryin')||step('rscr','rabt')||visit('tryin')||visit('rscr')||visit('rabt'),
    deliv:lg('done')||step('deliv','deliv2')||((j.pros||{}).stage==='done'?visit('deliv'):'')}} /* a done delivery visit before that is the immediate temporary */
/* drawn by pathBar (finance/patient-file-treatment-course.js), which first marks «طرح درمان» done when a plan was already written */
function drawPathBar(j){
  /* the stages, from the file's own dates */
  const base=j=>{const sg=j.surg||{},ses=sg.sessions||[],pr=j.pros||{},log=pr.log||[],ap=j.appts||[],td=getTehranDayIso();
  const lg=k=>{const g=log.filter(x=>x.k===k);return g.length?g[g.length-1].at:''};const apDone=ks=>{const a=ap.filter(x=>ks.includes(x.kind)&&x.st==='done').sort((a,b)=>a.day<b.day?1:-1)[0];return a?a.day+'T12:00:00Z':''};
  const S=[['پذیرش',j.createdAt],['طرح درمان',j.consultAt||((j.status==='confirmed'||j.status==='modified')?j.doneAt:'')],['مشاوره',(j.status==='confirmed'||j.status==='modified')?(j.doneAt||j.updatedAt):''],['جراحی',ses.length?(ses[0].savedAt||ses[0].at):''],['بخیه',apDone(['suture'])],['انکاوری',apDone(['uncover'])||lg('impr')],['قالب',lg('impr')],['لابراتوار',lg('lab')||lg('tryin')],['تحویل',pr.stage==='done'?lg('done'):'']];
  let cur=0;S.forEach((x,i)=>{if(x[1])cur=i+1}); /* the step after the last one done; a step that was passed over stays neutral */
  const lost=j.queue==='lost'||j.queue==='undecided';
  return `<div class="pbar${lost?' lost':''}">${S.map(([l,d],i)=>`<span class="ps${d?' ok':''}${i===cur?' cur':''}"><i></i><b>${l}</b><small>${d?esc(formatJalaliDate(d)):i===cur?(lost?(j.queue==='lost'?'انصراف':'مردد'):'مرحله‌ی بعدی'):''}</small></span>`).join('')}</div>`};
  /* a paper file (j.data.arc) — stages before the chosen stage and the paper lines count as done; any error keeps the plain bar */
  const A18_R = { sut: 0, unc: 1, heal: 1, imprw: 2, impr: 2, lab: 3, rabt: 3, frame: 3, jig: 3, bite: 3, tryin: 3, deliv: 4, done: 5 };
  const paper=j=>{ const html = base(j); try {
    const a = j && j.data && j.data.arc; if (!a) return html;
    const pr = j.pros || {}, sg = j.surg || {}, ses = sg.sessions || [], ap = j.appts || [], log = pr.log || [];
    const rec = paperSubSteps(j), closed = a.open === false || pr.stage === 'done'; const st = closed ? 'done' : (a.stage && A18_R[a.stage] !== undefined ? a.stage : (pr.stage || ''));
    const rank = A18_R[st]; if (rank === undefined) return html;
    const lines = Array.isArray(a.lines) ? a.lines : [], lday = k => { const d = lines.filter(l => l && l.k === k && l.day).map(l => l.day).sort().pop(); return d ? d + 'T12:00:00Z' : '' };
    const lg = k => { const g = log.filter(x => x.k === k); return g.length ? g[g.length - 1].at : '' };
    const apDone = ks => { const x = ap.filter(y => ks.includes(y.kind) && y.st === 'done').sort((p, q) => p.day < q.day ? 1 : -1)[0]; return x ? x.day + 'T12:00:00Z' : '' };
    const ent = a.at || j.createdAt || '', first = lines.map(l => l && l.day).filter(Boolean).sort()[0]; const surgD = first ? first + 'T12:00:00Z' : (ses.length ? (ses[0].savedAt || ses[0].at) : '');
    const dn = (need, own) => own || (rank > need ? (lday('unc') && need >= 1 ? lday('unc') : ent) : '');
    const S = rec ? [['پذیرش', j.createdAt || ent], ['طرح درمان', j.data.fx4c ? j.consultAt || j.doneAt : ''], ['مشاوره', j.data.fx4c ? j.doneAt : ''], ['جراحی', rec.surg], ['بخیه', rec.sut], ['انکاوری', rec.unc], ['قالب', rec.impr], ['لابراتوار', rec.lab], ['تحویل', rec.deliv]]
      : [['پذیرش', j.createdAt || ent], ['طرح درمان', ent], ['مشاوره', ent], ['جراحی', surgD || ent],
      ['بخیه', dn(0, apDone(['suture']))], ['انکاوری', lday('unc') || apDone(['uncover']) || (rank > 1 ? ent : '')], ['قالب', lg('impr') || (rank > 2 ? ent : '')], ['لابراتوار', lg('lab') || lg('tryin') || (rank > 3 ? ent : '')], ['تحویل', closed ? (lg('done') || ent) : '']];
    let cur = 0; S.forEach((x, i) => { if (x[1]) cur = i + 1 });
    if (rec) cur = pr.stage === 'done' ? S.length : Math.max(cur, 4 + rank); /* done: the next step is the exam or the follow-up, which is not on the bar; else the stage chosen for the file */
    const lost = j.queue === 'lost' || j.queue === 'undecided';
    return `<div class="pbar${lost ? ' lost' : ''}">${S.map(([l, d], i) => `<span class="ps${d ? ' ok' : ''}${i === cur ? ' cur' : ''}"><i></i><b>${l}</b><small>${d ? esc(formatJalaliDate(d)) : i === cur ? (lost ? (j.queue === 'lost' ? 'انصراف' : 'مردد') : 'مرحله‌ی بعدی') : ''}</small></span>`).join('')}</div>`;
  } catch (e) { return html } };
  return paper(j)}
/* the step in progress in the middle of the bar; only the bar itself scrolls, never the window around it */
function centerPathStep(bar){const c=bar&&bar.querySelector('.ps.cur');if(!c||bar.scrollWidth<=bar.clientWidth)return;const b=bar.getBoundingClientRect(),r=c.getBoundingClientRect();bar.scrollLeft+=((r.left+r.right)-(b.left+b.right))/2/(window.ZM?ZM():1)}
