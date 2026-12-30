(()=>{
 const d=document,root=d.documentElement;
 const en=root.lang.startsWith("en")&&location.pathname.endsWith("/Distance.html")===false;
 let b=d.querySelector("button#full,button#fullscreen");
 if(!b){
   b=d.createElement("button");
   b.id="board-screen";
   const h=d.querySelector("header .wrap.head > div, header .wrap, header")||d.body;
   h.prepend(b);
   const css=d.createElement("style");
   css.textContent=`#board-screen{float:right;display:inline-flex;align-items:center;justify-content:center;gap:8px;position:relative;z-index:2;width:auto;min-height:42px;padding:9px 15px;margin:0 0 8px 10px;border:1px solid #ffffff70;border-radius:22px;background:#443281;color:#fff;box-shadow:0 2px 6px #15102a22;font:700 15px/1.3 system-ui;cursor:pointer;white-space:nowrap}#board-screen:hover{background:#5940ab}#board-screen:focus-visible{outline:3px solid #ffa93e;outline-offset:3px}#board-screen::before{content:'⛶';font-size:20px;line-height:1}@media(max-width:620px){#board-screen{float:none;display:flex;margin:0 0 12px auto}}@media print{#board-screen{display:none}}`;
   d.head.append(css);
 }
 b.type="button";b.hidden=false;
 const active=()=>d.fullscreenElement||d.webkitFullscreenElement;
 function sync(){
   b.textContent=active()?(en?"Exit full screen":"Volledig scherm sluiten"):(en?"Full screen":"Volledig scherm");
   b.setAttribute("aria-pressed",String(!!active()));
 }
 b.addEventListener("click",async e=>{
   e.stopImmediatePropagation();
   try{
     if(active())await (d.exitFullscreen||d.webkitExitFullscreen).call(d);
     else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
   }catch{
     const msg=d.createElement("div");
     msg.setAttribute("role","status");
     msg.textContent=en?"Full screen unavailable. On a PC, try F11.":"Volledig scherm is niet beschikbaar. Probeer op een pc F11.";
     msg.style.cssText="position:fixed;bottom:15px;left:5%;right:5%;z-index:2147483647;text-align:center;padding:12px;background:#211846;color:white;border-radius:10px;font:16px system-ui";
     (active()||d.body).append(msg);setTimeout(()=>msg.remove(),4500);
   }
   sync();
 },true);
 for(const event of ["fullscreenchange","webkitfullscreenchange"])d.addEventListener(event,sync);
 sync();
})();