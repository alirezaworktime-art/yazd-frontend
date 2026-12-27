async function runLabStepAction(b){const lid=b.dataset.lid,sid=b.dataset.sid,op=b.dataset.l2step;const has=v=>v&&(v.steps||[]).some(t=>t.id===sid)?v:null;
  /* the open order first: only it has the note already written */
  const x=has(labWorkflow.ord&&labWorkflow.ord.order&&labWorkflow.ord.order.id===lid?Object.assign({},labWorkflow.ord.order,{steps:labWorkflow.ord.steps}):null)||has(labBoard.items.find(i=>i.id===lid)),s=x&&x.steps.find(v=>v.id===sid);if(!s)return;
  const p={lid,sid,op};
  if(op==='done'){const r=await askLabDialog('تکمیل «'+s.dname+'» — #'+formatLabOrderNumber(x.no),[{k:'text',l:'یادداشت (اختیاری)',type:'textarea',full:1}],'تکمیل');if(!r)return;p.text=r.text}
  if(op==='note'){const r=await askLabDialog('یادداشت مرحله‌ی «'+s.dname+'»',[{k:'text',l:'یادداشت',type:'textarea',full:1,req:1,v:s.note||''}]);if(!r)return;p.text=r.text}
  if(op==='reopen'){const r=await askLabDialog('برگشت به مرحله‌ی «'+s.dname+'»',[{type:'html',html:'<p class="note full">این مرحله و همه‌ی مراحل بعد از آن دوباره باز می‌شوند و برگشت به نام طراح و کارمند مرحله ثبت می‌شود.</p>'},{k:'text',l:'دلیل برگشت',type:'textarea',full:1,req:1}],'برگشت');if(!r)return;p.text=r.text}
  if(op==='skip'){const r=await askLabDialog('رد شدن از «'+s.dname+'»',[{k:'text',l:'دلیل (اختیاری)',type:'textarea',full:1}],'رد شدن');if(!r)return;p.text=r.text}
  if(op==='assign'){const D=await loadLabDefinitions(),st=D.staff.filter(u=>u.active&&(u.depts||[]).map(Number).includes(Number(s.dept))),other=D.staff.filter(u=>u.active&&!st.includes(u));
    const r=await askLabDialog('ارجاع «'+s.dname+'» به شخص مشخص',[{k:'uid',l:'کارمند',type:'select',full:1,v:s.asg||'',opts:[['','— بدون ارجاع (همه‌ی دپارتمان) —']].concat(st.map(u=>[u.id,u.name+' · همین دپارتمان']),other.map(u=>[u.id,u.name]))}],'ثبت');if(!r)return;p.uid=r.uid}
  b.disabled=true;try{const j=await api('labStep',p);toast(op==='accept'?'پذیرش شد.':(op==='done'||op==='quick')?(j.all?'همه‌ی مراحل انجام شد؛ آماده‌ی ارسال.':'تکمیل شد.'):'ثبت شد.');await pollLab(true);if(labWorkflow.ord&&labWorkflow.ord.order&&labWorkflow.ord.order.id===lid)loadLabOrder(lid,true)}
  catch(e){if(/فایل/.test(e.message)&&(op==='done'||op==='quick')){toast(e.message,1);if(!(labWorkflow.ord&&labWorkflow.ord.order&&labWorkflow.ord.order.id===lid))openLabOrderSheet(lid)}else alertMsg(e.message),toast(e.message,1)}finally{b.disabled=false}}
async function sendLabOrderToClinic(lid,b){const x=labBoard.items.find(i=>i.id===lid);const r=await askLabDialog('ارسال به کلینیک — '+(x?x.name:''),[{k:'note',l:'یادداشت برای کلینیک (اختیاری)',type:'textarea',full:1}],'ارسال شد');if(!r)return;
  if(b)b.disabled=true;try{await api('labSet',{lid,st:'ready',note:r.note||'',by:currentUserName||'لابراتوار'});toast('ارسال شد؛ کلینیک باخبر شد.');await pollLab(true);if(labWorkflow.ord&&labWorkflow.ord.order&&labWorkflow.ord.order.id===lid)loadLabOrder(lid,true)}catch(e){alertMsg(e.message);toast(e.message,1)}finally{if(b)b.disabled=false}}

/* ===== actions ===== */
function findLabOrderStep(lid, sid) { let x = (labBoard.items || []).find(i => i.id === lid); if ((!x || !(x.steps || []).some(v => v.id === sid)) && labWorkflow.ord && labWorkflow.ord.order && labWorkflow.ord.order.id === lid) x = Object.assign({}, labWorkflow.ord.order, { steps: labWorkflow.ord.steps || [] }); const S = x ? (x.steps || []).slice().sort((a, b) => a.idx - b.idx) : [], s = S.find(v => v.id === sid); return { x, S, s } }
/* the active staff for a stage: the people of its department first; without a stage the designers first */
function listLabStaffOptions(D, dept) { if (dept === null) { const S = (D.staff || []).filter(u => u.active), O = S.filter(u => u.designer).concat(S.filter(u => !u.designer)); return { A: [], O, opts: O.map(u => [u.id, u.name + (u.designer ? ' · طراح' : '')]) } }
   const S = (D.staff || []).filter(u => u.active), dep = Number(dept), A = S.filter(u => (u.depts || []).map(Number).includes(dep)), O = S.filter(u => !A.includes(u)); return { A, O, opts: A.map(u => [u.id, u.name + ' · همین دپارتمان']).concat(O.map(u => [u.id, u.name])) } }
/* the «به چه کسی ارجاع شود؟» choice of the start sheet. stage = the stage the work starts at (null: work type not chosen yet); picked = the person chosen by hand, kept when the stage
   changes ('' = left for later), undefined = nobody chosen yet: the only person of the department is taken. need: the department has several people, one must be chosen */
function buildLabStartAssignee(D, stage, picked) {
  const o = listLabStaffOptions(D, stage ? stage.dept : null), one = o.A.length === 1, need = o.A.length > 1; if (stage && isFinalShippingStep({ dname: stage.name })) return { html: '<option value="">— ارجاع ندارد —</option>', value: '', need: false, note: '' };
  const value = picked !== undefined && (picked === '' || o.opts.some(q => q[0] === picked)) ? picked : one ? o.A[0].id : '', blank = need ? '— انتخاب کنید —' : one ? 'بعداً در میز کار' : o.opts.length ? '— بعداً در میز کار —' : '— کارمند فعالی نیست —';
  const list = o.opts.map(([v, l]) => `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(l)}</option>`).join(''), none = `<option value=""${value ? '' : ' selected'}>${blank}</option>`;
  const note = !o.opts.length ? 'هیچ کارمند فعالی نیست. سرپرست لابراتوار از «تنظیم‌های پایه ← کارمندان» حساب بسازد.' : !stage ? 'طراح‌ها اول آمده‌اند؛ با انتخاب نوع کار، کارمندان همان دپارتمان اول می‌آیند.'
    : 'شروع از «' + stage.name + '»' + (one && value === o.A[0].id ? ' — تنها کارمند این دپارتمان خودکار انتخاب شد.' : !o.A.length ? ' — این دپارتمان کارمند فعالی ندارد؛ از بقیه انتخاب کنید.' : '');
  return { html: one ? list + none : none + list, value, need, note } }
async function referLabStep(lid, sid) { const { x, s } = findLabOrderStep(lid, sid); if (!s) return; let D; try { D = await loadLabDefinitions() } catch (e) { D = { staff: [] } }
  const o = listLabStaffOptions(D, s.dept); if (!o.opts.length) { alertMsg('هنوز کارمند فعالی تعریف نشده. اول در «کارمندان» حساب بسازید.'); return }
  const bk = (x.data || {}).back, r = await askLabDialog(`ارجاع «${s.dname}» — #${formatLabOrderNumber(x.no)} ${x.name}`, [{ type: 'html', html: `<p class="note full">${bk && bk.sid === s.id ? 'برگشت از ' + esc(bk.from || '') + ': ' + esc(bk.text || '') + '<br>' : ''}کار در «کارهای من» همین فرد می‌نشیند و فقط او می‌تواند این مرحله را انجام دهد.</p>` }, { k: 'uid', l: 'انجام‌دهنده', type: 'select', full: 1, v: s.asg || (o.A.length === 1 ? o.A[0].id : ''), opts: [['', '— انتخاب کنید —']].concat(o.opts) }], 'ارجاع'); if (!r) return;
  if (!r.uid) { alertMsg('انجام‌دهنده را انتخاب کنید.'); return }
  await api('labStep', { lid, sid, op: 'assign', uid: r.uid }); showDoneAndRefreshLab('ارجاع شد.') }
async function returnLabStepToReception(lid, sid) { const { x, s } = findLabOrderStep(lid, sid); if (!s) return;
  const r = await askLabDialog(`برگشت «${s.dname}» به پذیرش — #${formatLabOrderNumber(x.no)}`, [{ type: 'html', html: '<p class="note full">کار از «کارهای من» شما برداشته می‌شود و با همین دلیل به میز کار پذیرش برمی‌گردد تا دوباره ارجاع شود.</p>' }, { k: 'text', l: 'دلیل برگشت', type: 'textarea', full: 1, req: 1 }], 'برگشت به پذیرش'); if (!r) return;
  if (!String(r.text || '').trim()) { alertMsg('دلیل برگشت را بنویسید.'); return }
  await api('labStep', { lid, sid, op: 'back', text: r.text }); showDoneAndRefreshLab('کار به پذیرش برگشت.') }
/* picks (order page): how many teeth and which day; fewer teeth than what is left records the progress and the stage stays in hand */
async function finishLabStep(lid, sid, picks) { const { x, S, s } = findLabOrderStep(lid, sid); if (!s) return; let D; try { D = await loadLabDefinitions() } catch (e) { D = { staff: [] } }
  const dp0 = findLabDepartment(s.dept) || {}, f = dp0.flags || {}, fk = getDepartmentFileKind(dp0) || 'other', p = findLabStepPart(x, s), tot = Math.max(1, ((p ? p.teeth : (x.data || {}).teeth) || []).length), dc = Number(s.dc) || 0, n = Math.min(picks ? picks.n : tot, Math.max(1, tot - dc)), partly = dc + n < tot;
  const nx = S.find(t => t.idx > s.idx && (t.part || '') === (s.part || '') && t.st === 'pend' && !isFinalShippingStep(t) && !(t.grp && t.grp === s.grp));
  let nxH = '<p class="note">این آخرین مرحله‌ی ساخت است؛ سفارش به «آماده‌ی خروج» پذیرش می‌رود.</p>';
  if (partly) nxH = `<p class="note">با این ثبت ${formatNumber(dc + n)} از ${formatNumber(tot)} دندان انجام می‌شود؛ مرحله هنوز تمام نیست و باز می‌ماند.${picks.day ? ' تاریخِ انتخاب‌شده با پایان مرحله ثبت می‌شود.' : ''}</p>`;
  else if (nx && nx.asg) nxH = `<p class="note">مرحله‌ی بعد «${esc(nx.dname)}» از قبل به <b>${esc(nx.asg_name || '')}</b> ارجاع شده است.</p>`;
  else if (nx) { const o = listLabStaffOptions(D, nx.dept); nxH = `<label class="f full">مرحله‌ی بعد «${esc(nx.dname)}» پیش چه کسی برود؟<select id="m36nx">${o.A.length === 1 ? '' : '<option value="">پذیرش تعیین کند</option>'}${o.opts.map(([v, l]) => `<option value="${esc(v)}"${o.A.length === 1 && o.A[0].id === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}${o.A.length === 1 ? '<option value="">پذیرش تعیین کند</option>' : ''}</select><small class="note">اگر دپارتمان بعدی فقط یک نفر دارد، خودکار انتخاب می‌شود.</small></label>` }
  const sh = createSheet('m36DoneSh', `<h3>${partly ? 'ثبت بخشی از' : 'پایان'} «${esc(s.dname)}» — #${formatLabOrderNumber(x.no)} ${esc(x.name)}</h3><div class="fields">
    <div class="f full">۱. فایل این مرحله ${f.upload && !partly ? '' : '(اختیاری)'}${(resetLabFileBoxes('m36f'), buildLabFileBoxHtml('m36f', fk, 'فایل «' + (LAB_FILE_BOX_LABELS[fk] || 'این بخش') + '»', 0, !!f.upload && !partly && !(labWorkflow.me || {}).sup))}</div>
    <div class="full">۲. ${nxH}</div><label class="f full">۳. یادداشت برای نفر بعد (اختیاری)<input id="m36note"></label></div>
    <div class="msg" id="m36DoneM"></div><div class="btns"><button class="btn m36b-ok" type="button" id="m36DoneOk">${partly ? 'ثبت' : 'ثبت پایان و ارسال'}</button><button class="btn ghost" type="button" id="m36DoneNo">انصراف</button></div>`);
  sh.style.zIndex = 66; sh.hidden = false; $('m36DoneNo').onclick = () => sh.hidden = true;
  $('m36DoneOk').onclick = async () => { const b = $('m36DoneOk'), m = $('m36DoneM'), fl = null; b.disabled = true; m.className = 'msg'; m.textContent = 'در حال ثبت…';
    try { await uploadAllLabBoxFiles(sh, lid, (n, q) => { m.textContent = 'بارگذاری «' + n + '» — ' + formatNumber(Math.round(q * 100)) + '٪' });
      const j = await sendLabOnce({ op: 'perf', lid, sid, n, day: (picks && picks.day) || '', note: $('m36note').value.trim(), next: ($('m36nx') || {}).value || '', nextSid: $('m36nx') && nx ? nx.id : '' });
      sh.hidden = true; showDoneAndRefreshLab(j.dc < j.tot ? 'ثبت شد: ' + formatNumber(j.dc) + ' از ' + formatNumber(j.tot) + ' دندان.' : j.all ? 'مرحله تمام شد؛ سفارش آماده‌ی خروج است.' : 'مرحله تمام شد و به نفر بعد رفت.') }
    catch (e) { m.className = 'msg err'; m.textContent = e.message; b.disabled = false } } }
__onReady(()=>{document.addEventListener('click', async e => { const t = e.target.closest && e.target.closest('[data-m36],[data-m36tile]'); if (!t) return;
  if (t.dataset.m36tile) { referralBenchState.tile = t.dataset.m36tile; referralBenchState.q = ''; renderLab(); return }
  const lid = t.dataset.lid, sid = t.dataset.sid, op = t.dataset.m36; if (t.disabled) return;
  try { if (op === 'ref') await referLabStep(lid, sid); else if (op === 'back') await returnLabStepToReception(lid, sid); else if (op === 'done') { const picks = t.dataset.lsfPicks ? readLabStagePicks() : undefined; if (picks === null) return; await finishLabStep(lid, sid, picks) }
    else if (op === 'acc') { t.disabled = true; await api('labStep', { lid, sid, op: 'accept' }); showDoneAndRefreshLab('کار شروع شد.') }
    else if (op === 'accfor') { const { s } = findLabOrderStep(lid, sid); if (!s) return; t.disabled = true; await api('lab5', { op: 'acceptFor', lid, sid, uid: s.asg }); showDoneAndRefreshLab('به نام ' + (s.asg_name || '') + ' شروع شد.') } }
  catch (x) { t.disabled = false; alertMsg(x.message) } });});
