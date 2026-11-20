/* Atlas S13: keep the existing details menu visible at high zoom.
   A scrollable dropdown is intentional; no document-wide overflow masking. */
(()=>{'use strict';
 const details=document.getElementById('nav-more');
 const list=details?.querySelector('.nav-more-list');
 if(!details||!list)return;
 let last={};
 function fit(){
  list.style.removeProperty('right');
  list.style.removeProperty('max-height');
  list.style.removeProperty('overflow-y');
  list.style.removeProperty('overscroll-behavior');
  if(!details.open||matchMedia('(max-width:920px)').matches)return;
  const bounds=list.getBoundingClientRect();
  // Root CSS zoom scales the rendered box but not offsetWidth.
  const scale=Math.max(.1,bounds.width/Math.max(1,list.offsetWidth));
  const viewportWidth=document.documentElement.clientWidth;
  const overshoot=Math.max(0,bounds.right-(viewportWidth-12));
  const availableShift=Math.max(0,bounds.left-12);
  const move=Math.min(overshoot,availableShift);
  if(move>0)list.style.right=(move/scale)+'px';
  const positioned=list.getBoundingClientRect();
  const availableHeight=Math.max(0,innerHeight-positioned.top-12);
  if(positioned.height>availableHeight){
   list.style.maxHeight=(Math.max(100,availableHeight/scale))+'px';
   list.style.overflowY='auto';
   list.style.overscrollBehavior='contain';
  }
 }
 // Attribute mutation runs before the next browser interaction; toggle fires later.
 new MutationObserver(fit).observe(details,{attributes:true,attributeFilter:['open']});
 window.addEventListener('resize',fit,{passive:true});
 details.addEventListener('toggle',fit);
})();
