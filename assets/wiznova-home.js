(()=>{
 let a=document.getElementById('wiznova-home-link');
 if(!a)return;
 const en=location.pathname.startsWith('/en/btc-lessen/');
 if((en||location.pathname.startsWith('/wiznova/btc-lessen/'))&&!/\/(?:index\.html)?$/.test(location.pathname)){
  const group=document.createElement('div'),school=document.createElement('a');
  group.style.cssText='position:fixed;bottom:12px;right:12px;z-index:2147483646;display:flex;flex-direction:column;align-items:flex-end;gap:4px';
  a.style.position='static';a.textContent='⌂ Wiznova Home';
  school.style.cssText=a.style.cssText;school.style.background='#392e69';school.style.color='#fff';
  school.href=en?'/en/':'/wiznova/btc-lessen/';school.textContent=en?'← My class · TVWO 1':'← Mijn klas · VWO 4';
  a.before(group);group.append(a,school);a=group;
 }
 function position(){
  const w=innerWidth,h=innerHeight;
  const controls=[...document.querySelectorAll('button,a,input,select,textarea,[role=button],summary,[onclick]')].filter(el=>!a.contains(el)).map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height&&r.bottom>0&&r.top<h);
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