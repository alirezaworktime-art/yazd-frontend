/* who1 (2026-12-10): the recorder of a row, as the server stamps it ({n,u,r,k,c?}: k 'u' = personal account, k 'r' = shared role password,
   c = the name the page claimed with a shared password, shown only as «اعلام‌شده»). Old rows have none: every helper then returns '' and the
   caller shows exactly what it showed before. */
function wrP(w){if(!w)return null;if(typeof w==='string'){try{w=JSON.parse(w)}catch(e){return null}}return w&&typeof w==='object'&&w.n?w:null}
function wrN(w){w=wrP(w);if(!w)return '';return w.k==='r'?String(w.n)+' (رمز مشترک)':String(w.n)}
function wrT(w){w=wrP(w);if(!w)return '';return wrN(w)+(w.k==='r'&&w.c?' · اعلام‌شده: '+String(w.c):'')}
/* performer + recorder in one short cell: the same person once; otherwise «performer · ثبت: recorder» */
function wrBy(by,w){const n=wrN(w),b=String(by||'').trim();if(!n)return b||'—';if(!b||b==='—')return 'ثبت: '+n;if(b===n||(wrP(w).k==='u'&&b===wrP(w).n))return b;return b+' · ثبت: '+n}
/* the same for cards and lists that showed nothing when nobody was written (old rows: exactly the old text) */
function wrB(by,w){return wrN(w)?wrBy(by,w):(by||'')}
/* PDF tables: a cell may carry a second line («\n»: the recorder under the performer / note). A table with no such cell is the old impTable,
   untouched; otherwise the same drawing, each line of a two-line cell at a smaller size, fitted to its column. */
function wrBy2(by,w){const n=wrN(w),b=String(by||'').trim();if(!n)return b||'—';if(!b||b==='—')return 'ثبت: '+n;if(b===n||(wrP(w).k==='u'&&b===wrP(w).n))return b;return b+'\nثبت: '+n}
{const _it=impTable;impTable=function(rows,cols0){const o=_it.apply(this,arguments);
  if(!(rows||[]).some(rw=>(rw||[]).some(v=>typeof v==='string'&&v.indexOf('\n')>=0)))return o;
  const rh=44,cols=cols0,W=C.R-C.L;
  o.draw=function(cx,top){let x=C.R;box(cx,C.L,top,W,rh,'#e6e6e6',RULE,1.2);
    cols.forEach(([t,f])=>{T(cx,t,x-12,top+rh/2,{s:18,w:800});x-=W*f});
    rows.forEach((rw,i)=>{const yy=top+rh*(i+1);box(cx,C.L,yy,W,rh,i%2?FAINT:null,'#bbb',1);let xx=C.R;rw.forEach((v,ci)=>{const w=W*cols[ci][1],L=String(v).split('\n').slice(0,2);
      if(L.length<2){let fs=19;while(Wd(cx,L[0],{s:fs})>w-20&&fs>12)fs--;T(cx,L[0],xx-12,yy+rh/2,{s:fs})}
      else L.forEach((s,k)=>{let fs=k?13:15;while(Wd(cx,s,{s:fs})>w-20&&fs>9)fs--;while(Wd(cx,s,{s:fs})>w-20&&s.length>6)s=s.slice(0,-2).trim()+'…';T(cx,s,xx-12,yy+rh/2+(k?10:-9),{s:fs,c:k?'#555':undefined})});
      xx-=w})})};
  return o}}
