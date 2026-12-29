(()=>{
 const a=document.getElementById('wiznova-home-link');
 if(!a)return;
 function position(){
  const w=innerWidth,h=innerHeight;
  const controls=[...document.querySelectorAll('button,a,input,select,textarea,[role=button],summary,[onclick]')].filter(el=>el!==a).map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height&&r.bottom>0&&r.top<h);
  for(const [x,y] of [['right','bottom'],['left','bottom'],['right','top'],['left','top'],['right','middle'],['left','middle']]){
   const left=x==='right'?w-a.offsetWidth-12:12,top=y==='bottom'?h-a.offsetHeight-12:y==='top'?12:h/2;
   if(controls.some(r=>r.right>left-4&&r.left<left+a.offsetWidth+4&&r.bottom>top-4&&r.top<top+a.offsetHeight+4))continue;
   a.style.inset='auto';a.style[x]='max(12px,env(safe-area-inset-'+x+'))';
   if(y==='middle')a.style.top='50%';else a.style[y]='max(12px,env(safe-area-inset-'+y+'))';
   break;
  }
 }
 let timer;function refresh(){clearTimeout(timer);timer=setTimeout(position,160)}
 for(const event of ['resize','scroll','load','click','fullscreenchange'])window.addEventListener(event,refresh,{passive:true});
 position();
})();