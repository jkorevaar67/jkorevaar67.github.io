(()=>{
 const host=document.createElement('div');
 document.body.append(host);
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>
 *{box-sizing:border-box}dialog{border:none;border-radius:24px;width:min(440px,92vw);max-height:90dvh;overflow:auto;padding:28px;background:linear-gradient(145deg,#efeaff,white 52%);color:#292043;font:17px/1.5 system-ui;box-shadow:0 18px 90px #22143f55}dialog::backdrop{background:#21173691;backdrop-filter:blur(3px)}
 h2{line-height:1.15;font-size:clamp(25px,5vw,32px);letter-spacing:-.03em;margin:20px 0 8px}small{font-weight:750;color:#5837a4}p{margin:8px 0 16px}
 button,input,textarea{font:inherit;border:1px solid #ccc5e4;border-radius:12px;padding:10px 12px;color:inherit;background:white}
 button{cursor:pointer;font-weight:700}button:focus-visible,input:focus,textarea:focus{outline:3px solid #f8b940}button:disabled{opacity:.55}
 .send{background:#5631ac;color:white;border:0;width:100%}#close{position:absolute;top:14px;right:14px;line-height:1;font-size:22px}
 label{font-weight:650;display:block;font-size:15px;margin:12px 0}input,textarea{display:block;width:100%;margin-top:4px;font-size:16px}textarea{resize:vertical}#later{display:block;margin:10px auto 0;background:none;border:0;font-size:15px;color:#5631ac}#status:empty{display:none}
 </style><dialog aria-labelledby="question"><button id="close" aria-label="Sluiten">×</button><small id="group"></small>
 <h2 id="question">Wil je graag verder kijken?</h2>
 <button class="send" id="open" style="margin-top:14px" autofocus>Stuur dan nu een bericht →</button>
 <form hidden><input type="hidden" name="_subject"><label>Je e-mailadres<input name="email" type="email" required autocomplete="email" maxlength="254"></label>
 <label>Je bericht<textarea name="bericht" required rows="3" maxlength="2000"></textarea></label>
 <button class="send">Verstuur bericht</button></form>
 <p id="status" role="status"></p><button id="later">Verder kijken</button></dialog>`;
 const $=s=>root.querySelector(s),box=$('dialog'),form=$('form'),open=$('#open'),send=$('form button'),status=$('#status');
 let current='';
 function show(group){
  if(!group||box.open||send.disabled)return;
  if(group!==current){
   current=group;$('#group').textContent='WON · '+group;
   form.elements._subject.value='Wiznova · WON · '+group;
   form.elements.bericht.value='Ik wil graag meer weten over de WON-lessen voor '+group+'.';
   form.hidden=true;open.hidden=false;status.textContent='';
  }
  box.showModal();
 }
 $('#close').onclick=$('#later').onclick=()=>box.close();
 open.onclick=()=>{open.hidden=true;form.hidden=false;form.elements.email.focus()};
 form.onsubmit=async e=>{
  e.preventDefault();
  if(send.disabled||!form.reportValidity())return;
  if(!form.elements.bericht.value.trim()){status.textContent='Vul je bericht in.';return}
  send.disabled=true;status.textContent='Je bericht wordt verstuurd…';
  try{
   const response=await fetch('https://formspree.io/f/xeaazyeo',{method:'POST',headers:{Accept:'application/json'},body:new FormData(form),signal:AbortSignal.timeout(20000)});
   if(!response.ok)throw Error();
   form.hidden=true;status.textContent='Bedankt! Je bericht is verstuurd.';$('#later').focus()
  }catch{status.textContent='Verzending niet bevestigd. Controleer je verbinding en probeer het opnieuw.'}
  finally{send.disabled=false}
 };
 const match=location.pathname.match(/^\/won\/(havo|vwo)(\d)\b/i);
 if(match)show(match[1].toUpperCase()+' '+match[2]);
 else{
  const year=document.querySelector('#won-jaar'),level=document.querySelector('#won-niveau');
  year?.addEventListener('change',()=>{if(year.value&&level.value&&!['havo3','vwo1','vwo2','vwo3'].includes(level.value+year.value))show(level.value.toUpperCase()+' '+year.value)});
 }
})();