/* surgery-day lists: below the app bar on a phone, below the tiles on a computer; on a computer they end above the save dock */
/* height of the message bar when it stands over this list */
function getOverlappingMessageBarHeight(el){const b=$('m38Bar'),n=b&&!b.hidden&&b.querySelector('.m38n');if(!n)return 0;const x=n.getBoundingClientRect(),y=el.getBoundingClientRect();return x.left<y.right&&y.left<x.right?b.getBoundingClientRect().height:0}
function positionSurgeryPickers(){const v=$('viewSurg');if(!v||v.hidden)return;const ab=document.querySelector('.appbar'),Z=window.ZM?ZM():1,hb=ab?ab.getBoundingClientRect().bottom:0,mob=matchMedia('(max-width:720px)').matches;
  document.querySelectorAll('#viewSurg .sgpick').forEach(el=>{if(mob){el.style.top=Math.max(0,hb)/Z+'px';el.style.maxHeight='';return}
    const t=$('tiles'),tb=t&&!t.hidden&&t.offsetParent?t.getBoundingClientRect().bottom:0,top=Math.max(hb+8,tb+8,84*Z),dk=$('m41Dock'),dh=(dk&&!dk.hidden?dk.getBoundingClientRect().height:0)+getOverlappingMessageBarHeight(el);el.style.top=top/Z+'px';el.style.maxHeight=Math.max(160,innerHeight-top-dh-12)/Z+'px'})}
addEventListener('scroll',()=>requestAnimationFrame(positionSurgeryPickers),{passive:true});
addEventListener('resize',positionSurgeryPickers);
