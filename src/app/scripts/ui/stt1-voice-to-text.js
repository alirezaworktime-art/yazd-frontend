/* stt1 (owner, 2026-12-04): voice to text in every note box (every editable <textarea>), on the device itself.
   Speech is turned into Persian text by Vosk (vosk-browser 0.0.8 + vosk-model-small-fa-0.42, both Apache-2.0) running in a Web Worker
   in this browser. The voice never leaves the device and is never stored; the site only serves the two files (/stt/, from the clinic's
   own server), downloaded once per device and then kept by the browser (the model in IndexedDB, keyed by its versioned name).
   A focused note box shows a microphone button in its top-left corner: press = listen, press again (or leave the box) = stop; each
   finished sentence is put at the cursor. Hidden where it cannot work (no microphone API, no secure page, the old Android app shell). */
(function(){
  'use strict';
  var LIB='/stt/vosk-0.0.8.js', MODEL='/stt/fa-0.42.tar.gz', MB=53, KEY='stt1.fa-0.42';
  var AC=window.AudioContext||window.webkitAudioContext;
  if(!(window.isSecureContext&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&AC&&window.Worker&&window.WebAssembly&&window.indexedDB&&window.fetch))return;
  if(window.ImplantApp)return; /* the Android app shell has no microphone permission */
  var doc=document, html=doc.documentElement;
  html.classList.add('stt1on');
  var MIC='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 14.5a3.5 3.5 0 0 0 3.5-3.5V5.5a3.5 3.5 0 0 0-7 0V11a3.5 3.5 0 0 0 3.5 3.5Zm6-3.5a.9.9 0 1 0-1.8 0 4.2 4.2 0 0 1-8.4 0 .9.9 0 1 0-1.8 0 6 6 0 0 0 5.1 5.93V19.5H8.6a.9.9 0 1 0 0 1.8h6.8a.9.9 0 1 0 0-1.8h-2.5v-2.57A6 6 0 0 0 18 11Z"/></svg>';
  var STOP='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor"/></svg>';
  var btn=null, tip=null, ta=null, raf=0, state='idle', sess=null, modelP=null, libP=null, tipT=0;
  function fa(n){return String(n).replace(/\d/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'[d]})}
  function ok(t){
    if(!t||t.tagName!=='TEXTAREA'||t.readOnly||t.disabled||!t.isConnected)return false;
    if(t.closest('[hidden],[aria-hidden="true"]'))return false;
    var r=t.getBoundingClientRect(); return r.width>=120&&r.height>=36;
  }
  function make(){
    if(btn)return;
    btn=doc.createElement('button'); btn.type='button'; btn.className='stt1b'; btn.hidden=true; btn.tabIndex=-1;
    btn.setAttribute('aria-label','تبدیل صدا به متن'); btn.title='تبدیل صدا به متن (روی همین دستگاه)'; btn.innerHTML=MIC;
    tip=doc.createElement('div'); tip.className='stt1t'; tip.hidden=true; tip.setAttribute('role','status'); tip.setAttribute('aria-live','polite');
    /* keep the focus (and the cursor) in the note box while the button is pressed */
    btn.addEventListener('pointerdown',function(e){e.preventDefault()});
    btn.addEventListener('mousedown',function(e){e.preventDefault()});
    btn.addEventListener('click',function(e){e.preventDefault(); if(state==='idle')start(); else if(state==='listen')stop(true);});
    doc.body.appendChild(btn); doc.body.appendChild(tip);
  }
  function z(){return (window.ZM&&window.ZM())||1}
  function place(){
    raf=0; if(!btn)return;
    var t=ta;
    if(!t||!t.isConnected||(state==='idle'&&(doc.activeElement!==t||!ok(t)))){hide();return}
    var r=t.getBoundingClientRect(), vw=window.innerWidth, vh=window.innerHeight, k=z();
    if(r.bottom<4||r.top>vh-4||r.right<4||r.left>vw-4||r.width<120){btn.hidden=true;tip.hidden=true;loop();return}
    btn.hidden=false;
    var bs=36, top=Math.min(Math.max(r.top+5,5), r.bottom-bs-5); /* top-left corner (the resize grip is bottom-left); stays on screen while the box scrolls */
    btn.style.left=((r.left+5)/k)+'px'; btn.style.top=(top/k)+'px';
    if(tip.textContent){
      tip.hidden=false;
      var tw=tip.offsetWidth*k, th=tip.offsetHeight*k, x=Math.min(Math.max(6,r.left), vw-tw-6), y=r.top-th-6;
      if(y<6)y=r.bottom+6; if(y+th>vh-6)y=Math.max(6,top+bs+6);
      tip.style.left=(x/k)+'px'; tip.style.top=(y/k)+'px';
    } else tip.hidden=true;
    loop();
  }
  function loop(){if(!raf)raf=requestAnimationFrame(place)}
  function hide(){if(raf){cancelAnimationFrame(raf);raf=0} if(btn){btn.hidden=true;tip.hidden=true}}
  function say(s,ms){
    if(!tip)return; clearTimeout(tipT); tip.textContent=s||''; tip.classList.toggle('stt1e',false);
    if(ms)tipT=setTimeout(function(){if(state==='idle'){tip.textContent='';loop()}},ms); loop();
  }
  function err(s){say(s,9000); if(tip)tip.classList.add('stt1e')}
  function look(s){
    state=s; if(!btn)return;
    btn.classList.toggle('stt1rec',s==='listen'); btn.classList.toggle('stt1ld',s==='load'||s==='stop');
    btn.innerHTML=s==='listen'?STOP:MIC; btn.disabled=s==='load'||s==='stop';
    btn.setAttribute('aria-label',s==='listen'?'پایان ضبط صدا':'تبدیل صدا به متن'); btn.setAttribute('aria-pressed',s==='listen'?'true':'false');
  }
  function lib(){
    if(window.Vosk&&window.Vosk.createModel)return Promise.resolve();
    if(libP)return libP;
    libP=new Promise(function(ok_,no){var s=doc.createElement('script'); s.src=LIB; s.async=true;
      s.onload=function(){window.Vosk&&window.Vosk.createModel?ok_():no(new Error('lib'))}; s.onerror=function(){no(new Error('lib'))}; doc.head.appendChild(s);});
    libP.catch(function(){libP=null}); return libP;
  }
  /* first use on a device: download the model with a progress line (the browser keeps it; the engine then reads it from that copy) */
  function prefetch(){
    var seen=false; try{seen=localStorage.getItem(KEY)==='1'}catch(e){}
    if(seen)return Promise.resolve();
    return fetch(MODEL,{credentials:'same-origin'}).then(function(r){
      if(!r.ok)throw new Error('http '+r.status);
      var n=+r.headers.get('Content-Length')||MB*1048576, got=0, rd=r.body&&r.body.getReader&&r.body.getReader();
      if(!rd)return r.arrayBuffer();
      return (function next(){return rd.read().then(function(x){if(x.done)return; got+=x.value.length;
        say('آماده‌سازی تبدیل صدا (فقط بار اول روی این دستگاه): '+fa(Math.min(99,Math.floor(got*100/n)))+'٪ از '+fa(MB)+' مگابایت'); return next();})})();
    });
  }
  function model(){
    if(modelP)return modelP;
    modelP=lib().then(prefetch).then(function(){say('آماده‌سازی تبدیل صدا… چند ثانیه');
      return window.Vosk.createModel(location.origin+MODEL,-2)}).then(function(m){try{localStorage.setItem(KEY,'1')}catch(e){} return m});
    modelP.catch(function(){modelP=null}); return modelP;
  }
  function put(t,s){
    s=String(s||'').replace(/\s+/g,' ').trim(); if(!s||!t||!t.isConnected||t.readOnly||t.disabled)return;
    var a=t.selectionStart, b=t.selectionEnd, v=t.value; if(a==null||b==null){a=b=v.length}
    var pre=v.slice(0,a), post=v.slice(b), ins=(pre&&!/\s$/.test(pre)?' ':'')+s+(post&&!/^\s/.test(post)?' ':'');
    var max=t.maxLength>0?t.maxLength:0; if(max&&v.length-(b-a)+ins.length>max){ins=ins.slice(0,Math.max(0,max-(v.length-(b-a)))); if(!ins){err('کادر پر است؛ متن بیشتری جا نمی‌شود.');return}}
    t.setRangeText(ins,a,b,'end');
    t.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function start(){
    var t=ta; if(!ok(t))return;
    look('load'); say('در حال آماده‌سازی…');
    var S={t:t,stream:null,ac:null,node:null,src:null,rec:null,live:false,done:false};
    sess=S;
    var mic=navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    Promise.all([mic,model()]).then(function(v){
      S.stream=v[0];
      if(sess!==S||S.done){end(S);return}
      var m=v[1]; S.ac=new AC();
      S.rec=new m.KaldiRecognizer(S.ac.sampleRate);
      S.rec.on('result',function(x){var s=x&&x.result&&x.result.text; if(s)put(S.t,s); if(S.done&&S.fin)S.fin();});
      S.rec.on('partialresult',function(x){if(!S.done){var p=x&&x.result&&x.result.partial; say(p?p:'بگویید… (برای پایان دوباره بزنید)')}});
      S.rec.on('error',function(){if(!S.done){end(S);look('idle');err('تبدیل صدا متوقف شد؛ دوباره بزنید.')}});
      S.src=S.ac.createMediaStreamSource(S.stream);
      S.node=S.ac.createScriptProcessor(4096,1,1);
      S.node.onaudioprocess=function(e){if(S.live)try{S.rec.acceptWaveform(e.inputBuffer)}catch(x){}};
      var g=S.ac.createGain(); g.gain.value=0; S.src.connect(S.node); S.node.connect(g); g.connect(S.ac.destination);
      if(S.ac.state==='suspended')S.ac.resume();
      S.live=true; look('listen'); say('بگویید… (برای پایان دوباره بزنید)');
    }).catch(function(e){
      end(S); if(sess===S)sess=null; look('idle');
      var n=e&&e.name;
      if(n==='NotAllowedError'||n==='SecurityError')err('اجازه‌ی میکروفون داده نشد. از قفل کنار نشانی سایت، «میکروفون» را «اجازه» کنید و دوباره بزنید.');
      else if(n==='NotFoundError'||n==='OverconstrainedError')err('میکروفونی روی این دستگاه پیدا نشد.');
      else if(n==='NotReadableError')err('میکروفون در دست برنامه‌ی دیگری است؛ آن را ببندید و دوباره بزنید.');
      else err('آماده‌سازی تبدیل صدا ممکن نشد؛ اینترنت را چک کنید و دوباره بزنید.');
    });
  }
  function end(S){
    S.live=false; S.done=true;
    try{S.node&&(S.node.onaudioprocess=null)}catch(e){}
    try{S.src&&S.src.disconnect()}catch(e){} try{S.node&&S.node.disconnect()}catch(e){}
    try{S.stream&&S.stream.getTracks().forEach(function(k){k.stop()})}catch(e){}
    try{S.ac&&S.ac.state!=='closed'&&S.ac.close()}catch(e){}
  }
  /* stop listening; keep=true: wait (max 1.5 s) for the last sentence and put it in the box */
  function stop(keep){
    var S=sess; if(!S)return; sess=null;
    if(!S.rec||!S.live){end(S);look('idle');say('');return}
    S.live=false; look('stop'); say('');
    var fin=function(){if(S.fin){S.fin=null;clearTimeout(S.to);try{S.rec.remove()}catch(e){} look('idle'); if(!ok(ta)||doc.activeElement!==ta)hide(); else loop()}};
    if(keep){S.fin=fin; S.to=setTimeout(fin,1500); try{S.rec.retrieveFinalResult()}catch(e){fin()}} else {S.t=null; S.fin=fin; fin()}
    end(S);
  }
  doc.addEventListener('focusin',function(e){
    var t=e.target; if(!ok(t)){if(state==='idle')hide();return}
    if(sess&&sess.t!==t)stop(true);
    make(); ta=t; if(state==='idle')say(''); loop();
  });
  doc.addEventListener('focusout',function(e){
    if(e.target!==ta)return;
    setTimeout(function(){if(doc.activeElement===ta)return; if(state==='listen'||state==='load')stop(true); if(state==='idle')hide()},0);
  });
  doc.addEventListener('visibilitychange',function(){if(doc.hidden&&sess)stop(true)});
  window.addEventListener('pagehide',function(){if(sess)stop(false)});
})();
