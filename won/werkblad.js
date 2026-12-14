const formulier = document.querySelector('#werkblad');
const knop = formulier.querySelector('button[type=submit]');
const statusvak = document.querySelector('#status');
const statusProgress = document.querySelector('#voortgang');
const velden = Array.from(formulier.querySelectorAll('[data-antwoord]'));
const bewijsveld = formulier.querySelector('#bewijs');
const beeldvoorbeeld = formulier.querySelector('#bewijsvoorbeeld');
const sleutel = 'wiznova-won-vwo2-' + formulier.dataset.les;
let bewijsUrl;
let laatstePdf;
let concept = {};

try {
  concept = JSON.parse(localStorage.getItem(sleutel) || '{}') || {};
} catch {
  // Het werkblad blijft beschikbaar als browseropslag uitstaat.
}

for (const veld of velden) {
  veld.value = concept[veld.name] || '';
}
function toonVoortgang() {
  const aantal = velden.slice(2).filter(veld => veld.value.trim()).length;
  statusProgress.textContent = aantal + ' van ' + (velden.length - 2) + ' antwoorden ingevuld';
}
toonVoortgang();

formulier.addEventListener('input', () => {
  toonVoortgang();
  try {
    localStorage.setItem(sleutel, JSON.stringify(Object.fromEntries(velden.map(veld => [veld.name, veld.value]))));
  } catch {
    // De PDF-knop heeft geen lokale opslag nodig.
  }
});

bewijsveld.addEventListener('change', () => {
  if (bewijsUrl) URL.revokeObjectURL(bewijsUrl);
  const bestand = bewijsveld.files[0];
  bewijsUrl = bestand ? URL.createObjectURL(bestand) : undefined;
  beeldvoorbeeld.hidden = !bewijsUrl;
  if (bewijsUrl) beeldvoorbeeld.src = bewijsUrl;
  else beeldvoorbeeld.removeAttribute('src');
});

formulier.addEventListener('submit', async gebeurtenis => {
  gebeurtenis.preventDefault();
  const eersteLegeVeld = velden.find(veld => !veld.value.trim());
  if (eersteLegeVeld) {
    statusvak.textContent = 'Vul de gevraagde velden in voordat je de PDF maakt.';
    eersteLegeVeld.focus();
    return;
  }
  knop.disabled = true;
  statusvak.textContent = 'Je PDF wordt gemaakt…';
  let bitmap;
  try {
    const bestand = bewijsveld.files[0];
    if (bestand) {
      if (bestand.size > 12 * 1024 * 1024) throw Error('Kies een afbeelding van maximaal 12 MB.');
      try {
        bitmap = await createImageBitmap(bestand);
      } catch {
        throw Error('Gebruik voor je bewijs een leesbare JPG-, PNG- of WebP-afbeelding.');
      }
    }
    const antwoorden = velden.map(veld => [veld.labels[0].textContent.trim(), veld.value.trim()]);
    const pdf = maakAntwoordPdf(formulier.dataset.titel, antwoorden, bitmap);
    if (laatstePdf) URL.revokeObjectURL(laatstePdf);
    laatstePdf = URL.createObjectURL(pdf);
    const naam = velden[0].value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 60) || 'leerling';
    const download = document.createElement('a');
    download.href = laatstePdf;
    const activiteit = formulier.dataset.les;
    const voorvoegsel = activiteit.startsWith('tijger-') ? 'WON-project-' : 'WON-les-';
    download.download = voorvoegsel + activiteit + '-' + naam + '.pdf';
    document.body.append(download);
    download.click();
    download.remove();

    const opnieuw = document.createElement('a');
    opnieuw.href = laatstePdf;
    opnieuw.download = download.download;
    opnieuw.textContent = 'Download de PDF opnieuw';
    statusvak.replaceChildren('Je PDF is klaar. Lever dit bestand in op de afgesproken plek. ', opnieuw);
  } catch (fout) {
    statusvak.textContent = fout.message || 'De PDF kon niet worden gemaakt. Probeer het opnieuw.';
  } finally {
    bitmap?.close();
    knop.disabled = false;
  }
});


// Register visits by pupils who open a lesson directly.
if (location.hostname === 'wiznova.nl' && !document.querySelector('script[src^="/visitor-counter.js"]')) {
  const visitorCounter = document.createElement('script');
  visitorCounter.src = '/visitor-counter.js?v=entry-1';
  document.head.append(visitorCounter);
}
