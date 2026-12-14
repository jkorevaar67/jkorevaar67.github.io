/* Wiznova: homepage and chooser use the existing shared chapter-catalog.js.
   The newest section is the highest chapter/section number within each class. */
(function () {
  'use strict';
  const btcChapter = document.querySelector('[data-btc-vwo4-h3]');
  if (btcChapter) {
    const lessons = [
      [1, '3.1A', 'Standaard goniometrische berekeningen'],
      [2, '3.1B', 'Berekeningen met gelijkvormigheid'],
      [3, '3.3A', 'Vergelijkingen met wortels'],
      [4, '3.3B', 'Bijzondere rechthoekige driehoeken'],
      [6, '3.4A–B', 'De sinusregel'],
      [7, '3.4C', 'De cosinusregel']
    ];
    for (const [number, section, title] of lessons) {
      const card = document.createElement('article');
      const heading = document.createElement('h3');
      heading.textContent = title;
      const reference = document.createElement('p');
      reference.textContent = 'Les ' + number + ' · § ' + section;
      const link = document.createElement('a');
      link.className = 'button';
      link.href = 'BTC-VWO4-WiskundeB-H3.html#les-' + number;
      link.textContent = 'Open les ' + number + ' →';
      card.append(heading, reference, link);
      btcChapter.append(card);
    }
  }
  const labels = {mavo2:'MAVO 2', havo3:'HAVO 2', vwo3:'VWO 3', vwo5wisb:'VWO 5 Wiskunde B'};
  const kinds = {learn:'Leren', exercise:'Oefenen', test:'Test maken'};
  const catalog = Array.isArray(window.WIZNOVA_CATALOG) ? [...window.WIZNOVA_CATALOG] : [];
  // VWO 5 uses one practice site per section. Keep the shared catalog intact.
  const practiceSite = item =>
    item.group === 'vwo5wisb' && Number(item.chapter) === 7 && Number(item.section) === 4
      ? '/vwo5/7-4/'
      : page(item, 'exercise') || page(item, 'learn');
  const goniometry = catalog.find(item => item.group === 'vwo5wisb' && Number(item.chapter) === 8 && Number(item.section) === 1);
  if (goniometry) goniometry.pages = {exercise:'goniometrie-oefenen.html'};
  const hasGoniometricEquations = catalog.some(item => item?.group === 'vwo5wisb' &&
    Number(item.chapter) === 8 && Number(item.section) === 3 && page(item, 'exercise'));
  if (!hasGoniometricEquations) {
    catalog.push({
      group: 'vwo5wisb',
      chapter: 8,
      section: 3,
      chapterTitle: 'Goniometrische functies',
      title: 'Goniometrische vergelijkingen',
      pages: {exercise:'vwo5wisb-chapter-8-3-exercise.html'}
    });
  }
  if (!catalog.some(item => item?.group === 'vwo5wisb' && Number(item.chapter) === 7 &&
      Number(item.section) === 4 && page(item, 'exercise'))) {
    catalog.push({
      group: 'vwo5wisb', chapter: 7, section: 4,
      chapterTitle: 'Meetkunde met coördinaten',
      title: 'Afstanden en raaklijnen bij cirkels',
      pages: {exercise:'vwo5wisb-chapter-7-4-exercise.html'}
    });
  }
  function page(item, kind) {
    const path = item.pages?.[kind];
    if (typeof path !== 'string' || !path.trim()) return null;
    try {
      const url = new URL(path, document.baseURI);
      return url.origin === location.origin && ['http:', 'https:', 'file:'].includes(url.protocol) ? path : null;
    } catch (_) { return null; }
  }
  function itemsFor(group) {
    const unique = new Map();
    for (const item of catalog) {
      if (!item || item.group !== group || !/^\d+$/.test(String(item.chapter)) ||
          !/^\d+$/.test(String(item.section)) || !Object.keys(kinds).some(kind => page(item, kind))) continue;
      unique.set(item.chapter + '.' + item.section, item);
    }
    return [...unique.values()].sort((a,b) => Number(a.chapter)-Number(b.chapter) || Number(a.section)-Number(b.section));
  }
  function title(item) { return item.chapter + '.' + item.section + ' · ' + item.title; }
  function latestContent(container, item) {
    if (!item) { container.hidden = true; return; }
    container.hidden = false;
    const heading = document.createElement('h3');
    heading.textContent = 'Nieuw · ' + title(item);
    const actions = document.createElement('div');
    for (const [kind, label] of (item.group === 'vwo5wisb' ? [['exercise','Open oefensite']] : Object.entries(kinds))) {
      const href = item.group === 'vwo5wisb' ? practiceSite(item) : page(item,kind);
      if (!href) continue;
      const a = document.createElement('a');
      a.className = 'button'; a.href = href; a.textContent = label;
      actions.append(a);
    }
    container.replaceChildren(heading,actions);
  }
  for (const container of document.querySelectorAll('[data-latest-class]')) {
    latestContent(container,itemsFor(container.dataset.latestClass).at(-1));
  }
  const chapter = document.getElementById('chapter');
  if (!chapter) return;
  const $ = id => document.getElementById(id);
  const requestedGroup = new URLSearchParams(location.search).get('klas');
  // HAVO 2 has a legacy catalog key. Accept both old and new links.
  const group = requestedGroup === 'havo2' ? 'havo3' : requestedGroup;
  const items = labels[group] ? itemsFor(group) : [];
  if (group === 'havo3' && !items.length) {
    $('heading').textContent = 'HAVO 2';
    const card = $('latest-section');
    const heading = document.createElement('h2');
    heading.textContent = 'Hoofdstuk 3 · Lineaire formules';
    card.replaceChildren(heading);
    for (const [url, label] of [
      ['HAVO2-H3-interactieve-bijlessen.html', 'Open de interactieve lessen'],
      ['HAVO2-H3-metrolijn.html', 'Oefen met Metrolijn 3']
    ]) {
      const link = document.createElement('a');
      link.className = 'button';
      link.href = url;
      link.textContent = label;
      card.append(link, document.createTextNode(' '));
    }
    card.hidden = false;
    chapter.closest('.card').hidden = true;
    return;
  }
  const practiceOnly = group === 'vwo5wisb';
  if (practiceOnly) { $('activity').value = 'exercise'; $('activity').closest('label').hidden = true; $('start').textContent = 'Open oefensite'; }
  const latest = items.at(-1);
  $('heading').textContent = labels[group] || 'Kies eerst je klas';
  latestContent($('latest-section'), practiceOnly ? undefined : latest);
  function selected() {
    return items.find(item => String(item.chapter) === chapter.value && String(item.section) === $('section').value);
  }
  function update() {
    const item = selected();
    const href = item && (practiceOnly ? practiceSite(item) : page(item,$('activity').value));
    $('start').disabled = !href;
    $('empty').textContent = !labels[group] ? 'Kies eerst je klas via de link bovenaan.' :
      !items.length ? 'Voor deze klas staat nog geen lesmateriaal klaar.' :
      !href ? 'Deze activiteit is voor deze paragraaf nog niet beschikbaar.' : '';
    $('start').onclick = () => { if (href) location.href = href; };
  }
  function sections() {
    $('section').replaceChildren();
    for (const item of items.filter(item => String(item.chapter) === chapter.value)) {
      $('section').add(new Option(title(item) + (!practiceOnly && item === latest ? ' (nieuwste)' : ''),String(item.section)));
    }
    $('section').disabled = !$('section').options.length;
    update();
  }
  chapter.replaceChildren();
  const seen = new Set();
  for (const item of items) {
    const key = String(item.chapter);
    if (seen.has(key)) continue;
    seen.add(key);
    chapter.add(new Option(item.chapter + ' · ' + item.chapterTitle,key));
  }
  chapter.disabled = !seen.size;
  chapter.onchange = sections;
  $('section').onchange = update;
  $('activity').onchange = update;
  sections();
})();


// Register visits by pupils who open a lesson directly.
if (location.hostname === 'wiznova.nl' && !document.querySelector('script[src^="/visitor-counter.js"]')) {
  const visitorCounter = document.createElement('script');
  visitorCounter.src = '/visitor-counter.js?v=entry-1';
  document.head.append(visitorCounter);
}
