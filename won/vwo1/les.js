'use strict';

const $ = id => document.getElementById(id);
const nummer = Number(document.body.dataset.les);
const les = lessen[nummer - 1];
const opslag = 'wiznova-won-vwo1-les-' + nummer;
let concept = {};
try { concept = JSON.parse(localStorage.getItem(opslag)) ?? {}; } catch {}

document.documentElement.style.setProperty('--les', les.kleur);
$('titel').textContent = les.titel;
$('vaardigheid').textContent = les.kop ? les.vaardigheid : 'Les ' + nummer + ' · ' + les.vaardigheid;
$('vraag').textContent = les.vraag;
if (les.materiaal) {
  $('materiaal').hidden = false;
  $('materiaal').textContent = 'Nodig: ' + les.materiaal;
}
for (const stap of les.stappen) {
  const item = document.createElement('li');
  item.textContent = stap;
  $('stappen').append(item);
}

const velden = [];
function veld(ouder, labeltekst, sleutel, opties = {}) {
  const label = document.createElement('label');
  label.textContent = labeltekst;
  const invoer = document.createElement(opties.lang ? 'textarea' : 'input');
  if (opties.lang) invoer.rows = 3;
  else invoer.type = opties.type ?? 'text';
  if (opties.type === 'number') {
    invoer.min = '0';
    invoer.step = '1';
    if (opties.max !== undefined) invoer.max = opties.max;
  }
  invoer.id = sleutel;
  invoer.value = concept[sleutel] ?? '';
  label.append(invoer);
  ouder.append(label);
  if (opties.pdf !== false) velden.push([labeltekst, invoer]);
  return invoer;
}

const [checkvraag, ...check] = les.check;
const juiste = check[3];
$('check-vraag').textContent = checkvraag;
const opties = check.slice(0, 3).map((tekst, i) => {
  const label = document.createElement('label');
  const knop = document.createElement('input');
  knop.type = 'radio';
  knop.name = 'check';
  knop.value = String(i);
  knop.checked = concept.check === knop.value;
  label.append(knop, tekst);
  $('check-opties').append(label);
  return knop;
});
$('check-knop').addEventListener('click', () => {
  const keuze = opties.find(knop => knop.checked);
  $('check-feedback').textContent = !keuze ? 'Kies eerst een antwoord.' :
    Number(keuze.value) === juiste ? 'Klopt. ' + check[4] : 'Bekijk de verschillen tussen de antwoorden en probeer opnieuw.';
});

const meetvelden = [];
let meetgegevens = () => [];
if (les.extra === 'grafiek') {
  $('extra').hidden = false;
  $('extra-titel').textContent = 'Digitale turflijst';
  $('extra-uitleg').textContent = 'Vul per automerk een regel in. De grafiek werkt je telling direct bij.';
  const plus = document.createElement('button');
  plus.type = 'button';
  plus.className = 'secondary';
  plus.textContent = 'Automerk toevoegen';
  const grafiek = document.createElement('ul');
  grafiek.className = 'grafiek';
  grafiek.setAttribute('aria-label', 'Staafgrafiek van de telling');
  const totaaltekst = document.createElement('p');
  totaaltekst.setAttribute('role','status');
  const merken = [];
  function rij() {
    const n = merken.length + 1;
    const element = document.createElement('div');
    element.className = 'rij';
    const merk = veld(element, 'Merk ' + n, 'merk' + n, {pdf:false});
    const aantal = veld(element, 'Aantal', 'aantal' + n, {type:'number', pdf:false});
    merken.push([merk, aantal]);
    meetvelden.push(merk, aantal);
    $('extra-inhoud').insertBefore(element, plus);
    return merk;
  }
  function metingen() {
    return merken.filter(([merk, aantal]) => merk.value.trim() && aantal.value !== '' && aantal.validity.valid)
      .map(([merk, aantal]) => [merk.value.trim(), aantal.valueAsNumber]);
  }
  function tekenGrafiek() {
    const punten = metingen();
    const maximum = Math.max(1, ...punten.map(([, aantal]) => aantal));
    grafiek.replaceChildren();
    for (const [merk, aantal] of punten) {
      const item = document.createElement('li');
      const balk = document.createElement('span');
      balk.className = 'balk';
      balk.style.width = (100 * aantal / maximum) + '%';
      balk.setAttribute('aria-hidden', 'true');
      item.append(merk + ' — ' + aantal, balk);
      grafiek.append(item);
    }
    totaaltekst.textContent = 'Totaal ingevoerd: ' + punten.reduce((som, [, aantal]) => som + aantal, 0);
  }
  $('extra-inhoud').append(plus, totaaltekst, grafiek);
  const aantalRijen = Math.max(3, ...Object.keys(concept).map(sleutel => Number(sleutel.match(/^merk(\d+)$/)?.[1] ?? 0)));
  for (let i=0; i<aantalRijen; i++) rij();
  plus.addEventListener('click', () => rij().focus());
  $('extra-inhoud').addEventListener('input', tekenGrafiek);
  meetgegevens = () => [['Telling per merk', metingen().map(([merk, aantal]) => merk + ': ' + aantal).join('\n') + '\n' + totaaltekst.textContent]];
  tekenGrafiek();
}

if (les.extra === 'kringloop') {
  $('extra').hidden = false;
  $('extra-titel').textContent = 'Bouw je kringloop';
  $('extra-uitleg').textContent = 'Vul vier stappen in. Lees je kringloop hardop en controleer de terugweg.';
  const cyclus = Array.from({length:4}, (_, i) => veld($('extra-inhoud'), 'Stap ' + (i+1), 'cyclus' + i, {pdf:false}));
  meetvelden.push(...cyclus);
  const schets = document.createElement('p');
  function toon() {
    schets.textContent = cyclus.map((invoer, i) => invoer.value.trim() || 'Stap ' + (i+1)).join(' → ') + ' ↺ terug naar stap 1';
  }
  $('extra-inhoud').append(schets);
  $('extra-inhoud').addEventListener('input', toon);
  meetgegevens = () => [['Schets van de klassenkringloop', schets.textContent]];
  toon();
}

if (les.extra === 'muziek') {
  $('extra').hidden = false;
  $('extra-titel').textContent = 'Meet de muziektest';
  $('extra-uitleg').textContent = 'Start per poging de timer. Noteer daarna het aantal opeenvolgende correcte letters.';
  const tijd = document.createElement('p');
  tijd.className = 'timer';
  tijd.textContent = '1:00';
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const start = document.createElement('button');
  start.type = 'button';
  start.textContent = 'Start 60 seconden';
  const stop = document.createElement('button');
  stop.type = 'button';
  stop.className = 'secondary';
  stop.textContent = 'Stop en herstel timer';
  stop.hidden = true;
  let interval;
  function reset() {
    clearInterval(interval);
    start.disabled = false;
    stop.hidden = true;
  }
  start.addEventListener('click', () => {
    const einde = Date.now() + 60000;
    start.disabled = true;
    stop.hidden = false;
    status.textContent = 'De tijd loopt.';
    tijd.textContent = '1:00';
    interval = setInterval(() => {
      const rest = Math.max(0, Math.ceil((einde - Date.now()) / 1000));
      tijd.textContent = rest === 60 ? '1:00' : '0:' + String(rest).padStart(2, '0');
      if (!rest) {
        status.textContent = 'Tijd om. Noteer de score.';
        reset();
      }
    }, 200);
  });
  stop.addEventListener('click', () => {
    reset();
    tijd.textContent = '1:00';
    status.textContent = 'Timer hersteld.';
    start.focus();
  });
  $('extra-inhoud').append(tijd, start, ' ', stop, status);
  for (const [i, conditie] of ['Stilte','Instrumentaal','Muziek met zang'].entries()) {
    const rij = document.createElement('div');
    rij.className = 'rij';
    veld(rij, conditie + ' · leerling A', 'muziek-a-' + i, {type:'number',max:26});
    veld(rij, conditie + ' · leerling B', 'muziek-b-' + i, {type:'number',max:26});
    $('extra-inhoud').append(rij);
  }
}

const naam = veld($('gegevens'), 'Naam / namen', 'naam', {pdf:false});
const klas = veld($('gegevens'), 'Klas', 'klas', {pdf:false});
for (const [i, vraag] of les.velden.entries()) veld($('antwoorden'), vraag, 'antwoord-' + i, {lang:true});

$('lesformulier').addEventListener('input', () => {
  const bewaar = [naam, klas, ...velden.map(([, invoer]) => invoer), ...meetvelden];
  const data = Object.fromEntries(bewaar.map(invoer => [invoer.id, invoer.value]));
  data.check = opties.find(knop => knop.checked)?.value;
  try {
    localStorage.setItem(opslag, JSON.stringify(data));
    $('concept-status').textContent = 'Concept bewaard in deze browser.';
  } catch {
    $('concept-status').textContent = 'Deze browser kon je concept niet bewaren.';
  }
});

$('lesformulier').addEventListener('submit', event => {
  event.preventDefault();
  const status = $('pdf-status');
  try {
    const gekozen = opties.find(knop => knop.checked);
    const gegevens = [['Naam / namen', naam.value], ['Klas', klas.value],
      ...velden.map(([vraag, invoer]) => [vraag, invoer.value]), ...meetgegevens(),
      ['Snelle check · ' + checkvraag, gekozen ? check[Number(gekozen.value)] : '']];
    const pdf = maakAntwoordPdf((les.kop ?? ('Les ' + nummer)) + ' · ' + les.titel, gegevens);
    const url = URL.createObjectURL(pdf);
    const link = document.createElement('a');
    link.href = url;
    const slug = naam.value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 65);
    const label = les.kop ? les.kop.replace('Digitale hulp · ', 'Digitaal-') : 'Les-' + String(nummer).padStart(2,'0');
    link.download = 'WON-VWO1-' + label + (slug ? '-' + slug : '') + '.pdf';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    status.textContent = 'Je PDF is aangemaakt. Upload het bestand uit je downloads naar je portfolio.';
  } catch {
    status.textContent = 'Het PDF-bestand kon niet worden gemaakt. Je antwoorden staan nog op deze pagina. Probeer het opnieuw.';
  }
});
