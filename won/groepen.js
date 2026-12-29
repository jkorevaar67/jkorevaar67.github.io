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
let catalogus;
let weergave = 0;

function laadCatalogus() {
  catalogus ??= fetch('/won/lessen.json', {cache: 'no-cache'}).then(response => {
    if (!response.ok) throw Error('Leslijst niet bereikbaar.');
    return response.json().then(data => {
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        throw Error('Ongeldige leslijst.');
      }
      return data;
    });
  }).catch(error => {
    catalogus = undefined;
    throw error;
  });
  return catalogus;
}

async function toonGroep() {
  const aanvraag = ++weergave;
  document.querySelector('#won-jaar-veld').hidden = !niveau;
  lesvak.hidden = !jaar;
  lijst.replaceChildren();
  lijst.hidden = true;
  reeks.hidden = true;
  if (!jaar) return;

  const groep = niveau + jaar;
  const reekstitels = {
    havo3: 'Open de lessenreeks Kritisch bronnenonderzoek →',
    vwo3: 'Open de lessenreeks Kritisch bronnenonderzoek →',
    vwo1: 'Open Onderzoek in actie →',
    vwo2: 'Open de WON-lessen en het Tijgerproject →'
  };
  const heeftReeks = Object.hasOwn(reekstitels, groep);
  reeks.hidden = !heeftReeks;
  if (heeftReeks) {
    reeksLink.href = '/won/' + groep + '/';
    reeksLink.textContent = reekstitels[groep];
  }
  titel.textContent = niveau.toUpperCase() + ' · Leerjaar ' + jaar;
  melding.textContent = heeftReeks ? '' : 'Lessen laden…';
  let lessen;
  try {
    lessen = (await laadCatalogus())[groep] ?? [];
    if (!Array.isArray(lessen)) throw Error('Ongeldige leslijst voor deze groep.');
  } catch {
    if (aanvraag === weergave && !heeftReeks) {
      melding.textContent = 'De leslijst kon niet laden. Vernieuw de pagina om het opnieuw te proberen.';
    }
    return;
  }
  if (aanvraag !== weergave) return;

  for (const les of lessen) {
    if (!les || !/^[a-z0-9-]+\.html$/.test(les.bestand)) continue;
    const link = document.createElement('a');
    link.href = '/won/lessen/' + groep + '/' + les.bestand;
    link.textContent = les.titel;
    const item = document.createElement('li');
    item.append(link);
    lijst.append(item);
  }
  lijst.hidden = !lijst.childElementCount;
  melding.textContent = lijst.hidden && !heeftReeks ? 'Voor deze groep zijn nog geen lessen gepubliceerd.' : '';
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
