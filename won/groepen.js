'use strict';

const niveauKeuze = document.querySelector('#won-niveau');
niveauKeuze.querySelector('option[value="mavo"]')?.remove();
const jaarKeuze = document.querySelector('#won-jaar');
const lesvak = document.querySelector('#won-lessen');
const titel = document.querySelector('#won-les-titel');
const melding = document.querySelector('#won-melding');
const lijst = document.querySelector('#won-lijst');
let reeks = document.querySelector('#won-reeks');
let reeksLink = document.querySelector('#won-reeks-link');
if (!reeks || !reeksLink) {
  reeks = document.createElement('p');
  reeksLink = document.createElement('a');
  reeksLink.className = 'button';
  reeks.append(reeksLink);
  lesvak.insertBefore(reeks, lijst);
}
const params = new URLSearchParams(location.search);
niveauKeuze.value = ['havo','vwo'].includes(params.get('niveau')) ? params.get('niveau') : '';
jaarKeuze.value = niveauKeuze.value ? params.get('jaar') ?? '' : '';
let niveau = niveauKeuze.value;
let jaar = jaarKeuze.value;
function toonGroep(){
 document.querySelector('#won-jaar-veld').hidden=!niveau;
 lesvak.hidden=!jaar;
 lijst.hidden=true;
 melding.textContent='';
 if(!jaar)return;
 titel.textContent=niveau.toUpperCase()+' · Leerjaar '+jaar;
 reeks.hidden=false;
 reeksLink.textContent='Vraag toegang aan →';
 reeksLink.href='#groepen';
 reeksLink.onclick=e=>{e.preventDefault();jaarKeuze.dispatchEvent(new Event('won-aanvraag'))};
}
function bewaarKeuze() {
  const url = new URL(location.href);
  if (niveau) url.searchParams.set('niveau', niveau);
  else url.searchParams.delete('niveau');
  if (jaar) url.searchParams.set('jaar', jaar);
  else url.searchParams.delete('jaar');
  history.replaceState(null, '', url);
  toonGroep();
}

niveauKeuze.addEventListener('change', () => {
  niveau = niveauKeuze.value;
  jaarKeuze.value = '';
  jaar = '';
  bewaarKeuze();
});

jaarKeuze.addEventListener('change', () => {
  jaar = jaarKeuze.value;
  bewaarKeuze();
});

toonGroep();


// Register visits by pupils who open a lesson directly.
if (location.hostname === 'wiznova.nl' && !document.querySelector('script[src^="/visitor-counter.js"]')) {
  const visitorCounter = document.createElement('script');
  visitorCounter.src = '/visitor-counter.js?v=entry-1';
  document.head.append(visitorCounter);
}
