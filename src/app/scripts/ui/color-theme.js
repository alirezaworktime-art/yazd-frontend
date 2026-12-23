/* ---------- extras: theme, patient file, archive filters, reception helpers, overview strip, patient summary ---------- */
/* theme: auto → light → dark */
const THEMES=['auto','light','dark'],THEME_LBL={auto:'خودکار',light:'روشن',dark:'تیره'};
function applyTheme(t){if(t==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=t;const b=$('themeBtn');if(b){b.title='حالت نمایش: '+THEME_LBL[t];b.dataset.t=t}}
function nextTheme(){let t='auto';try{t=localStorage.getItem('implantTheme')||'auto'}catch(e){}const n=THEMES[(THEMES.indexOf(t)+1)%3];try{localStorage.setItem('implantTheme',n)}catch(e){}applyTheme(n);toast('حالت نمایش: '+THEME_LBL[n])}
try{applyTheme(localStorage.getItem('implantTheme')||'auto')}catch(e){}
