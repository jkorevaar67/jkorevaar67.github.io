(()=>{
 const host=document.createElement('div');
 document.body.append(host);
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>
 *{box-sizing:border-box}dialog{border:none;border-radius:24px;width:min(440px,92vw);max-height:90dvh;overflow:auto;padding:28px;background:linear-gradient(145deg,#efeaff,white 52%);color:#292043;font:17px/1.5 system-ui;box-shadow:0 18px 90px #22143f55}dialog::backdrop{background:#eee9fc;backdrop-filter:blur(3px)}
 h2{line-height:1.15;font-size:clamp(25px,5vw,32px);letter-spacing:-.03em;margin:20px 0 8px}small{font-weight:750;color:#5837a4}p{margin:8px 0 16px}
 button,input,textarea{font:inherit;border:1px solid #ccc5e4;border-radius:12px;padding:10px 12px;color:inherit;background:white}
 button{cursor:pointer;font-weight:700}button:focus-visible,input:focus,textarea:focus{outline:3px solid #f8b940}button:disabled{opacity:.55}
 .send{background:#5631ac;color:white;border:0;width:100%}#close{position:absolute;top:14px;right:14px;line-height:1;font-size:22px}
 label{font-weight:650;display:block;font-size:15px;margin:12px 0}input,textarea{display:block;width:100%;margin-top:4px;font-size:16px}textarea{resize:vertical}#later{display:block;margin:10px auto 0;background:none;border:0;font-size:15px;color:#5631ac}#status:empty{display:none}
 </style><dialog aria-labelledby="question"><button id="close" aria-label="Terug naar WON">×</button><small id="group"></small>
 <h2 id="question">Wil je graag verder kijken?</h2>
 <button class="send" id="open" style="margin-top:14px" autofocus>Stuur dan nu een bericht →</button>
 <form hidden><input type="hidden" name="_subject"><label>Je e-mailadres<input name="email" type="email" required autocomplete="email" maxlength="254"></label>
 <label>Je bericht<textarea name="bericht" required rows="3" maxlength="2000"></textarea></label>
 <button class="send">Verstuur bericht</button></form>
 <p id="status" role="status"></p><button id="later">← Terug naar WON</button></dialog>`;
 const $=s=>root.querySelector(s),box=$('dialog'),form=$('form'),open=$('#open'),send=$('form button'),status=$('#status');
 let current='';
 const key='won-docent-tab';
 const classes=['havo3','vwo1','vwo2','vwo3'];
 const locked=new Set();
 let local=false;
 function active(){try{return local||sessionStorage.getItem(key)==='1'}catch{return local}}
 function setActive(value){local=value;try{if(value)sessionStorage.setItem(key,'1');else sessionStorage.removeItem(key)}catch{}}
 const stop=document.createElement('button');
 stop.textContent='Sluit docentweergave';
 stop.hidden=true;
 stop.style.cssText='position:fixed;right:12px;bottom:12px;z-index:9999;background:#432675;color:white;font-size:14px';
 root.append(stop);
 function update(){
  stop.hidden=!active();
  const link=document.querySelector('#won-reeks-link');
  if(link&&active())link.textContent='Open lessenreeks →';
  if(!active())return;
  if(box.open)box.close();
  for(const item of locked)item.inert=false;
  locked.clear();
 }
 function leave(){
  setActive(false);stop.hidden=true;
  location.replace('/won/#groepen');
 }
 stop.onclick=leave;
 function openClass(){
  const group=(document.querySelector('#won-niveau')?.value||'')+(document.querySelector('#won-jaar')?.value||'');
  if(!classes.includes(group))return false;
  location.assign('/won/'+group+'/?v=docent3');
  return true;
 }
 function show(group){
  if(!group||box.open||send.disabled)return;
  if(active()&&(!overview||openClass()))return;
  if(!overview)for(const child of document.body.children)if(child!==host&&child.tagName!=='SCRIPT'&&!child.inert){locked.add(child);child.inert=true;}
  if(group!==current||form.hidden&&open.hidden){
   current=group;$('#group').textContent='WON · '+group;
   form.elements._subject.value='Wiznova · WON · '+group;
   form.elements.bericht.value='Ik wil graag meer weten over de WON-lessen voor '+group+'.';
   form.hidden=true;open.hidden=false;status.textContent='';
  }
  box.showModal();
 }
 const overview=/^\/won\/(index\.html)?$/.test(location.pathname);
 function back(){if(overview)box.close();else location.replace('/won/#groepen')}
 box.addEventListener('close',()=>{if(!overview&&!active())location.replace('/won/#groepen')});
 box.addEventListener('cancel',e=>{e.preventDefault();back()});
 $('#close').onclick=$('#later').onclick=back;
 open.onclick=()=>{open.hidden=true;form.hidden=false;form.elements.email.focus()};
 form.onsubmit=async e=>{
  e.preventDefault();
  if(send.disabled||!form.reportValidity())return;
  if(!form.elements.bericht.value.trim()){status.textContent='Vul je bericht in.';return}
  send.disabled=true;status.textContent='Je bericht wordt verstuurd…';
  try{
   const response=await fetch('https://formspree.io/f/xeaazyeo',{method:'POST',headers:{Accept:'application/json'},body:new FormData(form),signal:AbortSignal.timeout(20000)});
   if(!response.ok)throw Error();
   form.hidden=true;status.textContent='Bedankt! Je aanvraag is verstuurd. Je ontvangt een reactie per e-mail.';$('#later').focus()
  }catch{status.textContent='Verzending niet bevestigd. Controleer je verbinding en probeer het opnieuw.'}
  finally{send.disabled=false}
 };
 document.addEventListener('keydown',e=>{
  if(e.code!=='KeyW'||!e.shiftKey||!e.altKey||e.ctrlKey||e.metaKey||e.repeat||send.disabled)return;
  e.preventDefault();
  if(active()){leave();return}
  if(overview&&box.open){
   const group=document.querySelector('#won-niveau').value+document.querySelector('#won-jaar').value;
   if(!classes.includes(group)){status.textContent='Voor deze klas is nog geen lessenreeks beschikbaar.';return}
  }
  const go=overview&&box.open;
  setActive(true);update();
  if(go)openClass();
 },true);
 window.addEventListener('pageshow',e=>{
  if(!e.persisted)return;
  local=false;
  if(!overview&&!active()){location.reload();return}
  update();
 });
 update();
 const match=location.pathname.match(/^\/won\/(havo|vwo)(\d)\b/i);
 if(!overview&&!match)show(/bronnen|citeren|apa-|pws-/.test(location.pathname)?"Bronnenonderzoek":"WON-lessen");
 else if(match)show(match[1].toUpperCase()+' '+match[2]);
 else{
  const year=document.querySelector('#won-jaar'),level=document.querySelector('#won-niveau');
  const ask=()=>{if(year.value&&level.value)show(level.value.toUpperCase()+' '+year.value)};
  year?.addEventListener('change',ask);
  year?.addEventListener('won-aanvraag',ask);
 }
})();