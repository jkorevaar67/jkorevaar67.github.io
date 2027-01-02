# Wiznova — vaste werkinstructies

Deze instructies gelden voor wijzigingen in de hele repository. Lees ook DESIGN.md bij werk aan de vormgeving.

## 1. Geen extra kosten — harde eis

- Kies alleen oplossingen zonder extra financiële kosten, binnen al bestaande abonnementen en gratis gebruikslimieten.
- Activeer geen betaalde API, sleutel met betaalde verbruiksfacturering, proefabonnement, creditbundel, upgrade, betaalde runner, hosting of dienst met automatische verlenging.
- Controleer de actuele voorwaarden als er twijfel bestaat. Als gratis gebruik niet zeker is, kies een lokaal alternatief of stop en meld het aan Jeanet. Ga niet stilzwijgend akkoord met kosten, ook niet tijdelijk.
- Gebruik bij automatisering alleen de standaard gratis GitHub-hosted runner zolang deze repository openbaar is. Geen grotere runners, betaalde opslag of uploads van workflow-artifacts. Bij een private repository: voer de controle lokaal uit.
- Gebruik bij voorkeur bestaande HTML, CSS, JavaScript en de Python-standaardbibliotheek. Geen externe installatie of uitwisseling van repositorygegevens zonder noodzaak en expliciete toestemming.
- Verander bestaande Supabase-, GitHub-, Formspree-, domein- en hostinginstellingen niet zonder opdracht. Bescherm bestaande gratis limieten. Gebruik geen betaalde AI API voor het maken van lessen.

## 2. Behoud wat werkt

- Lees eerst de relevante bronbestanden en hun navigatie/afhankelijkheden. Maak de kleinste wijziging die de opdracht volledig oplost.
- Laat niet-betrokken lespagina's, spelmechanica, beheer, inloggen, reserveringen, WON-toegang, bezoekersteller, weer- en seizoenslogica, publicatiepaden en gedeelde layout intact.
- Verwijder/verplaats geen lessen, spellen, gegevens, oude bestanden of gedeelde scripts zonder onderbouwde controle van verwijzingen en toestemming. Maak geen ongevraagde refactors.
- Werk op een aparte branch en controleer de diff. Publiceer of merge pas na expliciete opdracht voor productie; gebruik geen force-push of destructieve Git-opdrachten.
- Vraag bij tegenstrijdige eisen of onduidelijke lesinhoud om verduidelijking; verzin geen feiten of boekopgaven.

## 3. Lesmateriaal en navigatie

- Bewaak klas, niveau, hoofdstuk, paragraaf, taal en leerdoel. Behoud tweetaligheid waar die hoort. Controleer uitwerkingen, getallen, eenheden, afrondingsregels en antwoordvalidatie.
- BTC-bordlessen: bladvullend, leerlinggericht, toetsenbordbediening, zichtbare knop Volledig scherm/Scherm verlaten; terug naar de eigen klassenpagina én Wiznova (/). Hints stapsgewijs vóór antwoorden; geen docent-instructies op leerlingenschermen.
- Houd spellen passend op mobiel en desktop; behoud levens, score, voortgang, hints en bestaande besturing tenzij de opdracht juist hierover gaat.
- Op WON-proefpagina's: maak nieuwsgierig met voorbeelden, zonder afgeschermde lesinhoud, oplossingen of toegangsgegevens onbedoeld vrij te geven.
- Maak navigatiepaden consistent en controleer de bestaande klas- en spellenroutes. Geen verplichte leerlingdownload tenzij daarom gevraagd.

## 4. Controle vóór oplevering

- Controleer gewijzigde HTML/JS/CSS, de relevante routes, mobiele layout (smal scherm) en desktop/digibord. Test toetsenbord, hints, antwoordcontrole en volledig scherm waar van toepassing.
- Voer `python3 .github/scripts/check_links.py --report-only` uit vanuit de repository-root. Om alle gemelde problemen als fout te behandelen: laat `--report-only` weg. De controle gebruikt geen netwerk of betaalde dienst. Herstel nieuwe, door jouw wijziging veroorzaakte gebroken lokale verwijzingen. Meld bestaande problemen apart.
- Controleer JavaScript-gegenereerde links, externe links en ankers zo nodig handmatig; de statische linkcontrole doet dit niet volledig.
- Gebruik geen hardcoded geheimen en publiceer nooit tokens, wachtwoorden, leerlinggegevens of privégegevens. Deze repository is openbaar. Behoud toegangsbeveiliging.
- Rapporteer na afloop de gewijzigde bestanden, tests, eventuele beperkingen, niet-gecontroleerde onderdelen en eventuele resterende risico's. Meld expliciet als een gratis alternatief ontbreekt; maak nooit kosten.
