/* after a reload the lab view was drawn empty until the first poll (about 10 s later): load the list right away */
__onReady(()=>{{let n=0;const t=setInterval(()=>{try{if(++n>20){clearInterval(t);return}if(typeof ROLE==='undefined'||ROLE!=='lab')return;clearInterval(t);const v=$('viewLab');if(v&&!v.hidden&&!LB.ver)Promise.resolve(pollLab(true)).catch(()=>{})}catch(e){clearInterval(t)}},300)}});
