const journaal = [
  'Vertrek · 1831. De expeditie brengt kusten in kaart. Jij houdt het natuurjournaal bij. Welke vier gegevens zet je standaard bij elke vondst?',
  'Zuid-Amerika. Vergelijk het pantser van een levend gordeldier met het idee van een fossiele vondst met platen. Beschrijf alleen wat je op de afbeelding kunt aanwijzen. Bedenk welke gegevens je van het fossiel nodig hebt.',
  'Galápagos. Je wilt weten of dieren op verschillende eilanden verschillen. Hoe geef je elk monster een label zodat onderzoekers de vindplaatsen later nog kunnen vergelijken?'
];

function verbindKeuze(selector, callback) {
  const knoppen = [...document.querySelectorAll(selector)];
  knoppen.forEach(knop => knop.addEventListener('click', () => {
    knoppen.forEach(item => item.setAttribute('aria-pressed', String(item === knop)));
    callback(knop);
  }));
}

document.querySelector('#journaal').textContent = journaal[0];
verbindKeuze('[data-stop]', knop => {
  const index = Number(knop.dataset.stop);
  document.querySelector('#journaal').textContent = journaal[index];
  document.querySelector('#voyagemarker').style.left = (index * 47) + '%';
});

const fossielen = {
  ammoniet: ['Fossiel van een ammoniet met spiraalvormige schelp', 'Volg de buitenrand en daarna de ribbels. Waar begint het patroon?'],
  bot: ['Afbeelding van een lang, los bot', 'Vergelijk de breedte van het uiteinde met het midden. Welke foto of meting zou je nog willen zien?'],
  'kaak-a': ['Kaak A met brede, geribbelde kiezen', 'Bekijk het kauwvlak. Waar zie je brede of platte delen?'],
  'kaak-b': ['Kaak B met gevarieerde tanden en kiezen', 'Zoek een puntige tand en een breder vlak. Wat zou elk deel kunnen doen?']
};
const veren = {
  archaeopteryx: ['Fossiel van Archaeopteryx', 'Zoek in het fossiel naar het lange benige staartdeel en naar afdrukken van veren. Kijk welke sporen je zelf kunt aanwijzen.'],
  dons: ['Kleine donzige veer met losse vertakkingen', 'Bekijk hoe los de vertakkingen liggen. Welke functie kan een luchtige structuur hebben?'],
  slagpen: ['Vleugel met enkele grotere slagpennen', 'Vergelijk de stevige schacht en de samenhangende rand met dons. Wat verandert er aan vorm en oppervlak?']
};

function toonSpecimen(beeld, uitleg, sleutel, gegevens) {
  beeld.classList.remove('arrives');
  beeld.style.transform = '';
  beeld.src = 'assets/' + sleutel + '.webp';
  beeld.alt = gegevens[0];
  uitleg.textContent = gegevens[1];
  void beeld.offsetWidth;
  beeld.classList.add('arrives');
}

const fossielbeeld = document.querySelector('#fossil-image');
const zoom = document.querySelector('#zoom');
verbindKeuze('[data-fossil]', knop => {
  const sleutel = knop.dataset.fossil;
  toonSpecimen(fossielbeeld, document.querySelector('#fossil-note'), sleutel, fossielen[sleutel]);
  zoom.value = '1';
});
zoom.addEventListener('input', () => { fossielbeeld.style.transform = 'scale(' + zoom.value + ')'; });

verbindKeuze('[data-feather]', knop => {
  const sleutel = knop.dataset.feather;
  toonSpecimen(document.querySelector('#feather-image'), document.querySelector('#feather-note'), sleutel, veren[sleutel]);
});

let aandeelSmal;
let generatie;
const resultaten = document.querySelector('#finch-result');
const logboek = document.querySelector('#lab-log');
const verder = document.querySelector('#advance');

function toonStand(voedsel) {
  const smal = Math.round(aandeelSmal * 1000) / 10;
  const stevig = Math.round((1 - aandeelSmal) * 1000) / 10;
  const getal = n => n.toLocaleString('nl-NL', {maximumFractionDigits: 1}) + '%';
  document.querySelector('#narrow-bar').style.width = smal + '%';
  document.querySelector('#strong-bar').style.width = stevig + '%';
  resultaten.textContent = 'Generatie ' + generatie + ' · smal ' + getal(smal) + ' · stevig ' + getal(stevig);
  const rij = logboek.insertRow();
  [generatie, voedsel, getal(smal), getal(stevig)].forEach(waarde => {
    rij.insertCell().textContent = waarde;
  });
  verder.disabled = generatie >= 12;
}

function beginOpnieuw() {
  aandeelSmal = .5;
  generatie = 0;
  logboek.replaceChildren();
  toonStand('Start');
}

verder.addEventListener('click', () => {
  if (generatie >= 12) return;
  const kleineZaden = document.querySelector('input[name="food"]:checked').value === 'small';
  const smalleNakomelingen = aandeelSmal * (kleineZaden ? 1.5 : .85);
  const stevigeNakomelingen = (1 - aandeelSmal) * (kleineZaden ? .85 : 1.5);
  aandeelSmal = smalleNakomelingen / (smalleNakomelingen + stevigeNakomelingen);
  generatie += 1;
  toonStand(kleineZaden ? 'Klein' : 'Hard');
});
document.querySelector('#reset').addEventListener('click', beginOpnieuw);
beginOpnieuw();
