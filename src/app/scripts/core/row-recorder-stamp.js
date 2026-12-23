/* who1 (2026-12-10): the recorder of a row, as the server stamps it ({n,u,r,k,c?}: k 'u' = personal account, k 'r' = shared role password,
   c = the name the page claimed with a shared password, shown only as «اعلام‌شده»). Old rows have none: every helper then returns '' and the
   caller shows exactly what it showed before. */
function parseRecorder(w){if(!w)return null;if(typeof w==='string'){try{w=JSON.parse(w)}catch(e){return null}}return w&&typeof w==='object'&&w.n?w:null}
function getRecorderName(w){w=parseRecorder(w);if(!w)return '';return w.k==='r'?String(w.n)+' (رمز مشترک)':String(w.n)}
function describeRecorder(w){w=parseRecorder(w);if(!w)return '';return getRecorderName(w)+(w.k==='r'&&w.c?' · اعلام‌شده: '+String(w.c):'')}
/* performer + recorder in one short cell: the same person once; otherwise «performer · ثبت: recorder» */
function joinPerformerAndRecorder(by,w){const n=getRecorderName(w),b=String(by||'').trim();if(!n)return b||'—';if(!b||b==='—')return 'ثبت: '+n;if(b===n||(parseRecorder(w).k==='u'&&b===parseRecorder(w).n))return b;return b+' · ثبت: '+n}
/* the same for cards and lists that showed nothing when nobody was written (old rows: exactly the old text) */
function formatPerformerWithRecorder(by,w){return getRecorderName(w)?joinPerformerAndRecorder(by,w):(by||'')}
/* PDF tables: a cell may carry a second line («\n»: the recorder under the performer / note). buildPdfTable draws each line of
   such a cell at a smaller size, fitted to its column. */
function formatPerformerRecorderLines(by,w){const n=getRecorderName(w),b=String(by||'').trim();if(!n)return b||'—';if(!b||b==='—')return 'ثبت: '+n;if(b===n||(parseRecorder(w).k==='u'&&b===parseRecorder(w).n))return b;return b+'\nثبت: '+n}
