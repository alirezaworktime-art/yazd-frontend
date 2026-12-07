/* stt1 (owner, 2026-12-04): voice to text in every note box (every editable <textarea>), on the device itself.
   Speech is turned into Persian text by Vosk (vosk-browser 0.0.8 + vosk-model-small-fa-0.42, both Apache-2.0) running in a Web Worker
   in this browser. The voice never leaves the device and is never stored; the site only serves the two files (/stt/, from the clinic's
   own server), downloaded once per device and then kept by the browser (the model in IndexedDB, keyed by its versioned name).
   A focused note box shows a microphone button in its top-left corner (or Alt+M): press = listen, press again (or leave the box) = stop;
   each finished sentence is put at the cursor. Hidden where it cannot work (no microphone API, no secure page, the old Android app shell,
   a copy of the site that does not serve /stt/). */
(function(){
  'use strict';
  var LIB='/stt/vosk-0.0.8.js', MODEL='/stt/fa-0.42.tar.gz', MB=53, KEY='stt1.fa-0.42', OKK='stt1.ok';
  var AC=window.AudioContext||window.webkitAudioContext;
  if(!(window.isSecureContext&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&AC&&window.Worker&&window.WebAssembly&&window.indexedDB&&window.fetch))return;
  if(window.ImplantApp)return; /* the Android app shell has no microphone permission */
  var doc=document, html=doc.documentElement;
  var MIC='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 14.5a3.5 3.5 0 0 0 3.5-3.5V5.5a3.5 3.5 0 0 0-7 0V11a3.5 3.5 0 0 0 3.5 3.5Zm6-3.5a.9.9 0 1 0-1.8 0 4.2 4.2 0 0 1-8.4 0 .9.9 0 1 0-1.8 0 6 6 0 0 0 5.1 5.93V19.5H8.6a.9.9 0 1 0 0 1.8h6.8a.9.9 0 1 0 0-1.8h-2.5v-2.57A6 6 0 0 0 18 11Z"/></svg>';
  var STOP='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5" fill="currentColor"/></svg>';
  var btn=null, tip=null, ta=null, raf=0, state='idle', sess=null, modelP=null, libP=null, tipT=0, tipK='', idleT=0;
  var liveM=null, clipFor=null, clips=[], lastKey='', lastTop=null, fc=0;
  var BS=36, TITLE='تبدیل صدا به متن (روی همین دستگاه؛ Alt+M)';
  var T2=window.STT2&&window.STT2.merge?window.STT2:null; /* stt2: dental terms (ui/stt2-dental-terms.js) */

  /* the button shows only where this copy of the site really serves the files (not on a copy without /stt/) */
  var ready=false; try{ready=localStorage.getItem(OKK)==='1'}catch(e){}
  if(ready)html.classList.add('stt1on');
  fetch(LIB,{method:'HEAD',credentials:'same-origin'}).then(function(r){
    var good=r.ok&&/javascript/.test(r.headers.get('Content-Type')||'');
    if(!good&&r.status!==404&&!r.ok)return; /* 5xx (e.g. a restart during a deploy): keep what this device knew */
    ready=good; html.classList.toggle('stt1on',good);
    try{if(good)localStorage.setItem(OKK,'1'); else localStorage.removeItem(OKK)}catch(e){}
    if(!good){if(sess)stop(false); hide()} else if(ta&&doc.activeElement===ta){make();loop()}
    else if(doc.activeElement&&doc.activeElement.tagName==='TEXTAREA'&&ok(doc.activeElement)){make();ta=doc.activeElement;loop()}
  },function(){/* offline: keep what this device knew */});

  function fa(n){return String(n).replace(/\d/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'[d]})}
  function shown(t){return !!(t&&t.isConnected&&t.getClientRects().length>0&&!t.closest('[hidden]'))}
  function ok(t){
    if(!ready||!t||t.tagName!=='TEXTAREA'||t.readOnly||t.disabled||!shown(t))return false;
    if(t.closest('[aria-hidden="true"]'))return false;
    var r=t.getBoundingClientRect(); return r.width>=120&&r.height>=36;
  }
  function make(){
    if(btn)return;
    btn=doc.createElement('button'); btn.type='button'; btn.className='stt1b'; btn.hidden=true; btn.tabIndex=-1;
    btn.setAttribute('aria-label','تبدیل صدا به متن'); btn.setAttribute('aria-pressed','false'); btn.setAttribute('aria-keyshortcuts','Alt+M'); btn.title=TITLE; btn.innerHTML=MIC;
    tip=doc.createElement('div'); tip.className='stt1t'; tip.hidden=true; tip.setAttribute('role','status'); tip.setAttribute('aria-live','polite');
    /* keep the focus (and the cursor) in the note box while the button is pressed */
    btn.addEventListener('pointerdown',function(e){e.preventDefault()});
    btn.addEventListener('mousedown',function(e){e.preventDefault()});
    btn.addEventListener('click',function(e){e.preventDefault(); toggle()});
    doc.body.appendChild(btn); doc.body.appendChild(tip);
  }
  function toggle(){if(state==='idle')start(); else if(state==='listen')stop(true)}
  function z(){return (window.ZM&&window.ZM())||1}
  /* the part of the note box really on screen: inside every scrolling/clipping parent and the visible viewport (phones: above the keyboard) */
  function clipList(t){
    clips=[]; clipFor=t;
    for(var p=t.parentElement;p&&p!==doc.body&&p!==html;p=p.parentElement){
      var cs=getComputedStyle(p); if(cs.overflowX!=='visible'||cs.overflowY!=='visible')clips.push(p);
      if(cs.position==='fixed')break;
    }
  }
  function view(){
    var vv=window.visualViewport;
    if(!vv)return {l:0,t:0,r:window.innerWidth,b:window.innerHeight};
    return {l:vv.offsetLeft,t:vv.offsetTop,r:vv.offsetLeft+vv.width,b:vv.offsetTop+vv.height};
  }
  function visible(t,r,v){
    if(clipFor!==t)clipList(t);
    var a={l:Math.max(r.left,v.l),t:Math.max(r.top,v.t),r:Math.min(r.right,v.r),b:Math.min(r.bottom,v.b)};
    for(var i=0;i<clips.length;i++){var q=clips[i].getBoundingClientRect(); a.l=Math.max(a.l,q.left); a.t=Math.max(a.t,q.top); a.r=Math.min(a.r,q.right); a.b=Math.min(a.b,q.bottom)}
    return a;
  }
  /* nothing (a sticky header or footer, a dialog, a menu) may lie over the button's place: the point must belong to the note box itself */
  function free(t,x,y,bs){
    var c=bs/2, d=c*0.72, p=[[x+c,y+c],[x+c,y-1],[x+c,y+bs+1],[x-1,y+c],[x+bs+1,y+c],[x+c-d,y+c-d],[x+c+d,y+c-d],[x+c-d,y+c+d],[x+c+d,y+c+d]]; /* centre, the circle's edge + 1 px */
    for(var i=0;i<p.length;i++){var s=doc.elementsFromPoint(p[i][0],p[i][1]), j=0; while(j<s.length&&(btn.contains(s[j])||s[j]===tip))j++; if(s[j]!==t)return false}
    return true;
  }
  function place(){
    raf=0; if(!btn)return;
    var t=ta;
    if(sess&&!shown(sess.t))stop(false); /* the box was closed or hidden while listening */
    if(!t||!ready||!shown(t)||(state==='idle'&&(doc.activeElement!==t||!ok(t)))){hide();return}
    var r=t.getBoundingClientRect(), k=z(), v=view(), a=visible(t,r,v), cs=getComputedStyle(t);
    var rtl=cs.direction==='rtl', ow=t.offsetWidth||1, bw=(parseFloat(cs.borderLeftWidth)||0)+(parseFloat(cs.borderRightWidth)||0);
    var sb=rtl&&t.scrollHeight>t.clientHeight?Math.max(0,t.offsetWidth-t.clientWidth-bw)*(r.width/ow):0; /* RTL: the scrollbar is on the left */
    var bs=BS*k, x=r.left+5*k+sb;
    if(++fc%20===0)lastKey=''; /* now and then look again (a menu may have opened over the box) */
    var key=[r.left,r.top,r.right,r.bottom,a.l,a.t,a.r,a.b,sb,k].join(','), top=null;
    if(key===lastKey)top=lastTop;
    else{
      lastKey=key;
      if(r.width>=120&&x>=a.l&&x+bs<=a.r){
        var y0=Math.max(r.top,a.t)+5*k, y1=Math.min(r.bottom,a.b)-bs-5*k; /* top-left corner (the resize grip is bottom-left); follows the box while it scrolls */
        for(var y=y0;y<=y1;y+=Math.max(12,bs/2)){if(free(t,x,y,bs)){top=y;break}}
      }
      lastTop=top;
    }
    if(top===null){btn.hidden=true;tip.hidden=true;loop();return}
    btn.hidden=false;
    btn.style.left=(x/k)+'px'; btn.style.top=(top/k)+'px';
    if(tip.textContent){
      tip.hidden=false;
      var tw=tip.offsetWidth*k, th=tip.offsetHeight*k, tx=Math.min(Math.max(v.l+6,r.left),v.r-tw-6), ty=Math.max(r.top,a.t)-th-6;
      if(ty<v.t+6)ty=Math.min(r.bottom,a.b)+6; if(ty+th>v.b-6)ty=Math.max(v.t+6,top+bs+6);
      tip.style.left=(tx/k)+'px'; tip.style.top=(ty/k)+'px';
    } else tip.hidden=true;
    loop();
  }
  function loop(){if(!raf)raf=requestAnimationFrame(place)}
  function hide(){if(raf){cancelAnimationFrame(raf);raf=0} lastKey=''; if(btn){btn.hidden=true;tip.hidden=true}}
  /* kind: 'e' error (stays 9 s); 'l' preparing (shown only while a press waits for it); 'q' the same, not read aloud again; 'p' words being heard */
  function say(s,kind,ms){
    if(!tip)return; clearTimeout(tipT); kind=s?kind||'':''; tipK=kind;
    tip.textContent=s||''; tip.classList.toggle('stt1e',kind==='e'); tip.classList.toggle('stt1one',kind==='p'||kind==='l'||kind==='q');
    tip.setAttribute('aria-live',kind==='p'||kind==='q'?'off':'polite');
    if(ms)tipT=setTimeout(function(){if(state==='idle'){tip.textContent='';tipK='';loop()}},ms); loop();
  }
  function err(s){say(s,'e',9000)}
  function look(s){
    state=s; if(!btn)return;
    btn.classList.toggle('stt1rec',s==='listen'); btn.classList.toggle('stt1ld',s==='load'||s==='stop');
    btn.innerHTML=s==='listen'?STOP:MIC; btn.disabled=s==='load'||s==='stop';
    btn.setAttribute('aria-label',s==='listen'?'پایان ضبط صدا':'تبدیل صدا به متن'); btn.setAttribute('aria-pressed',s==='listen'?'true':'false');
    btn.title=s==='listen'?'پایان ضبط صدا (Alt+M)':TITLE;
  }
  function lib(){
    if(window.Vosk&&window.Vosk.Model)return Promise.resolve();
    if(libP)return libP;
    libP=new Promise(function(ok_,no){var s=doc.createElement('script'); s.src=LIB; s.async=true;
      s.onload=function(){window.Vosk&&window.Vosk.Model?ok_():no(new Error('lib'))}; s.onerror=function(){no(new Error('lib'))}; doc.head.appendChild(s);});
    libP.catch(function(){libP=null}); return libP;
  }
  function sayL(s,quiet){if(sess&&state==='load')say(s,quiet?'q':'l')}
  /* first use on a device: download the model with a progress line (the browser keeps it; the engine then reads it from that copy) */
  function prefetch(){
    var seen=false; try{seen=localStorage.getItem(KEY)==='1'}catch(e){}
    if(seen)return Promise.resolve();
    var tries=0;
    return (function go(){return fetch(MODEL,{credentials:'same-origin'}).then(function(r){
      if(r.status===503&&tries<6){tries++; sayL('آماده‌سازی تبدیل صدا: چند دستگاه با هم دانلود می‌کنند؛ چند لحظه صبر کنید…'); return new Promise(function(w){setTimeout(w,10000)}).then(go)}
      if(!r.ok)throw new Error('http '+r.status);
      var n=+r.headers.get('Content-Length')||MB*1048576, got=0, last=-1, rd=r.body&&r.body.getReader&&r.body.getReader();
      if(!rd)return r.arrayBuffer();
      return (function next(){return rd.read().then(function(x){if(x.done)return; got+=x.value.length;
        var pc=Math.min(99,Math.floor(got*100/n)); if(pc!==last){sayL('آماده‌سازی تبدیل صدا (فقط بار اول روی این دستگاه): '+fa(pc)+'٪ از '+fa(MB)+' مگابایت',last>=0); last=pc}
        return next();})})();
    })})();
  }
  /* the engine settles on its 'load' answer, on any error of its worker, or after 15 minutes; a failed one is closed, so a new press tries
     again; one that breaks later (an error of the model or its worker) is thrown away too, so the next press starts a new one */
  function engine(){
    return new Promise(function(res,rej){
      var m=null, done=false, to=0;
      function fail(e){if(done){if(liveM===m)drop();return} done=true; clearTimeout(to); try{m&&m.worker&&m.worker.terminate()}catch(x){} rej(e||new Error('model'))}
      try{m=new window.Vosk.Model(location.origin+MODEL,-2)}catch(e){fail(e);return}
      to=setTimeout(function(){fail(new Error('timeout'))},900000);
      m.on('load',function(x){if(done)return; if(x&&x.result){done=true;clearTimeout(to);liveM=m;res(m)} else fail(new Error('load'))});
      m.on('error',function(x){fail(new Error((x&&x.error)||'model'))});
      try{m.worker.addEventListener('error',function(){fail(new Error('worker'))})}catch(e){}
    });
  }
  function model(){
    if(modelP)return modelP;
    var p=modelP=lib().then(prefetch).then(function(){sayL('آماده‌سازی تبدیل صدا…'); return Promise.all([engine(),T2&&T2.load()]).then(function(v){return v[0]})})
      .then(function(m){try{localStorage.setItem(KEY,'1')}catch(e){} return m});
    p.then(settled,function(){if(modelP===p)modelP=null; settled()});
    return p;
  }
  function drop(){var p=modelP; modelP=null; liveM=null; if(p)p.then(function(m){try{m.worker.terminate()}catch(e){}},function(){})}
  function settled(){if(!sess&&(tipK==='l'||tipK==='q'))say('')}
  /* after 10 idle minutes the engine is closed (its memory freed); the next press reads it again from this device */
  function rest(){
    clearTimeout(idleT);
    idleT=setTimeout(function(){
      if(sess||state!=='idle'||!modelP)return; drop();
    },600000);
  }
  function put(t,s){
    s=String(s||'').replace(/\s+/g,' ').trim(); if(!s||!shown(t)||t.readOnly||t.disabled)return;
    var a=t.selectionStart, b=t.selectionEnd, v=t.value; if(a==null||b==null){a=b=v.length}
    var pre=v.slice(0,a), post=v.slice(b), ins=(pre&&!/\s$/.test(pre)?' ':'')+s+(post&&!/^\s/.test(post)?' ':'');
    var max=t.maxLength>0?t.maxLength:0; if(max&&v.length-(b-a)+ins.length>max){ins=ins.slice(0,Math.max(0,max-(v.length-(b-a)))); if(!ins){err('کادر پر است؛ متن بیشتری جا نمی‌شود.');return}}
    t.setRangeText(ins,a,b,'end');
    t.dispatchEvent(new Event('input',{bubbles:true}));
    return {t:t,a:a,ins:ins};
  }
  /* the words heard last are still a guess (no pause yet): when the box is left, put that guess in at once, so a Save pressed right
     away saves it; the engine's final form of the same words then replaces it (if the guess is still there, untouched) */
  function flush(S){
    if(!S)return; pump(S,true);
    if(!S.part||S.fl||!S.t)return; S.fl=put(S.t,S.part)||null; S.part='';
  }
  /* stt2: put the waiting sentences in, in order, each with the dental terms heard at its time; force: do not wait any more */
  function pump(S,force){
    while(S.q.length){
      var it=S.q[0];
      if(!force&&S.tr&&S.tres<it.at&&S.tgot<it.at+8)return;
      S.q.shift();
      var s=it.s;
      try{s=it.w&&it.w.length?T2.merge(it.w,S.hits,S.G):T2.fix(it.s,S.G); if(!s)s=it.s}catch(e){s=it.s}
      var last=it.w&&it.w.length?+it.w[it.w.length-1].end:0; if(last)S.hits=S.hits.filter(function(h){return h.e>last-0.05});
      final(S,s);
    }
  }
  function final(S,s){
    var f=S.fl; if(!f){put(S.t,s);return} S.fl=null;
    var t=f.t; s=String(s||'').replace(/\s+/g,' ').trim(); if(!s||!shown(t)||t.value.slice(f.a,f.a+f.ins.length)!==f.ins)return;
    var ins=(/^\s/.test(f.ins)?' ':'')+s+(/\s$/.test(f.ins)?' ':''), max=t.maxLength>0?t.maxLength:0;
    if(max&&t.value.length-f.ins.length+ins.length>max)return;
    var c=t.selectionStart, e=f.a+f.ins.length; t.setRangeText(ins,f.a,e,'preserve');
    if(c!=null&&c>=e)t.setSelectionRange(c+ins.length-f.ins.length,c+ins.length-f.ins.length);
    t.dispatchEvent(new Event('input',{bubbles:true}));
  }
  function heard(p){p=String(p||''); return p.length>80?'…'+p.slice(-80):p}
  var LISTEN='بگویید… (برای پایان دوباره بزنید)';
  function start(){
    var t=ta; if(!ok(t))return;
    clearTimeout(idleT);
    var S={t:t,stream:null,ac:null,node:null,src:null,rec:null,live:false,done:false,sent:0,got:0,want:-1,fin:null,to:0,part:'',fl:null,tr:null,G:null,tgot:0,tres:0,hits:[],q:[]};
    sess=S; look('load'); say('در حال آماده‌سازی…','l');
    var mic=navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    Promise.all([mic,model()]).then(function(v){
      S.stream=v[0];
      if(sess!==S||S.done){end(S);return}
      var m=v[1]; S.ac=new AC();
      S.rec=new m.KaldiRecognizer(S.ac.sampleRate);
      /* stt2: a second recognizer on the same sound listens only for the dental terms; a sentence waits (at most 8 pieces, ~0.7 s)
         until that recognizer has heard the same sound, then gets its terms. Any trouble with it: the sentence goes in as heard. */
      if(T2)try{var G=T2.grammar(); S.rec.setWords(true); S.tr=new m.KaldiRecognizer(S.ac.sampleRate,JSON.stringify(G.phrases)); S.tr.setWords(true); S.G=G}catch(e){S.tr=null}
      var tback=function(){S.tgot++; pump(S); if(S.fin&&S.got>=S.want&&(!S.tr||S.tgot>=S.want))S.fin()};
      if(S.tr){
        S.tr.on('result',function(x){var r=x&&x.result; try{if(r&&r.result)S.hits=S.hits.concat(T2.hits(r.result,S.G))}catch(e){} S.tres=S.tgot+1; tback()});
        S.tr.on('partialresult',function(){tback()});
        S.tr.on('error',function(){try{S.tr.remove()}catch(e){} S.tr=null; pump(S,true); if(S.fin&&S.want>=0&&S.got>=S.want)S.fin()});
      }
      /* every audio piece gets exactly one answer, in order; the answer after the last piece is the last sentence */
      var back=function(){S.got++; if(S.fin){if(S.want>=0&&S.got>=S.want&&(!S.tr||S.tgot>=S.want))S.fin(); else wait(S)}};
      S.rec.on('result',function(x){var r=x&&x.result, s=r&&r.text; S.part=''; if(s){if(S.tr){S.q.push({s:s,w:r.result||[],at:S.got+1}); pump(S)} else {var f2=s; if(T2)try{f2=T2.fix(s,S.G)||s}catch(e){} final(S,f2)}} else if(!S.q.length)S.fl=null; if(!S.done)say(LISTEN,'q'); back()});
      S.rec.on('partialresult',function(x){var p=x&&x.result&&x.result.partial; if(!S.fl)S.part=p||''; if(!S.done){if(p)say(heard(p),'p'); else if(tipK==='p')say(LISTEN,'q')} back()});
      S.rec.on('error',function(){if(S.done){back();return} end(S); pump(S,true); try{S.rec.remove()}catch(e){} try{S.tr&&S.tr.remove()}catch(e){} S.tr=null; drop(); if(sess===S){sess=null;look('idle');err('تبدیل صدا متوقف شد؛ دوباره بزنید.');rest()}});
      S.src=S.ac.createMediaStreamSource(S.stream);
      S.node=S.ac.createScriptProcessor(4096,1,1);
      S.node.onaudioprocess=function(e){if(S.live)try{S.rec.acceptWaveform(e.inputBuffer);S.sent++; if(S.tr)try{S.tr.acceptWaveform(e.inputBuffer)}catch(y){try{S.tr.remove()}catch(z){} S.tr=null; pump(S,true)}}catch(x){}};
      var g=S.ac.createGain(); g.gain.value=0; S.src.connect(S.node); S.node.connect(g); g.connect(S.ac.destination);
      if(S.ac.state==='suspended')S.ac.resume();
      S.live=true; look('listen'); say(LISTEN);
    }).catch(function(e){
      end(S); if(sess!==S)return; sess=null; look('idle'); rest();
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
  /* stop listening; keep=true: wait for the answer to every piece already heard and for the last sentence, and put them in the box */
  function stop(keep){
    var S=sess; if(!S)return; sess=null;
    if(!S.rec||!S.live){end(S);look('idle');say('');rest();return}
    end(S); flush(S); look('stop'); say('');
    S.fin=function(){if(!S.fin)return; S.fin=null; clearTimeout(S.to); pump(S,true); try{S.rec.remove()}catch(e){} try{S.tr&&S.tr.remove()}catch(e){} S.tr=null; look('idle'); rest(); if(!ok(ta)||doc.activeElement!==ta)hide(); else loop()};
    if(!keep){S.t=null; S.q=[]; S.fin(); return}
    S.want=S.sent+1; wait(S);
    try{S.tr&&S.tr.retrieveFinalResult()}catch(e){try{S.tr.remove()}catch(x){} S.tr=null}
    try{S.rec.retrieveFinalResult()}catch(e){S.fin()}
  }
  /* a slow device answers late: keep waiting while answers come; 4 s with none = the rest is lost (said, and the engine renewed) */
  function wait(S){
    clearTimeout(S.to);
    S.to=setTimeout(function(){if(!S.fin)return; var lost=S.got<S.want; S.fin(); if(lost){drop(); err('بخشی از آخرین گفته‌ها به متن تبدیل نشد؛ اگر لازم است دوباره بگویید.')}},4000);
  }
  doc.addEventListener('focusin',function(e){
    var t=e.target; if(!ok(t)){if(state==='idle')hide();return}
    if(sess&&sess.t!==t)stop(true);
    make(); ta=t; lastKey=''; if(state==='idle')say(''); loop();
  });
  doc.addEventListener('focusout',function(e){
    if(e.target!==ta)return;
    if(sess&&sess.t===ta&&sess.live)flush(sess); /* before a Save button's click reads the box */
    setTimeout(function(){if(doc.activeElement===ta)return; if(state==='listen'||state==='load')stop(true); if(state==='idle')hide()},0);
  });
  doc.addEventListener('keydown',function(e){
    if(e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&e.code==='KeyM'&&e.target===ta&&ok(ta)){e.preventDefault(); make(); if(state==='idle'&&btn.hidden)return; toggle()}
  });
  doc.addEventListener('visibilitychange',function(){if(doc.hidden&&sess)stop(true)});
  window.addEventListener('pagehide',function(){if(sess)stop(false)});
})();
