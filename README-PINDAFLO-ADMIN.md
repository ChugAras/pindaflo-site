# Pindaflo foto-moderatie

Deze map bevat de Google Apps Script backend voor het formulier en het privébeheerpaneel.

## Wat dit doet
- Leest inzendingen uit het bestaande tabblad `Form_Responses`.
- Behoudt de drie Google Forms-kolommen: `Tijdstempel`, `naam huisdier`, `foto huisdier`.
- Voegt kolommen toe voor categorie, status en beslisdatum.
- Toont nieuwe inzendingen in een wachtwoordbeveiligd beheerpaneel.
- Bij goedkeuren kiest de beheerder een categorie en wordt de Drive-foto publiek leesbaar gemaakt.
- De openbare feed geeft uitsluitend goedgekeurde foto's terug.

## Installatie
1. Open de gekoppelde spreadsheet en kies **Extensies > Apps Script**.
2. Vervang de inhoud van `Code.gs` met `Code.gs` uit deze map.
3. Maak via **+ > HTML** een bestand met de naam `Admin` (zonder .html) en plak de inhoud van `Admin.html`.
4. Sla op en selecteer de functie `setup`; klik **Uitvoeren** en geef de gevraagde Google-machtigingen.
5. Open **Projectinstellingen > Script Properties** en voeg `ADMIN_PASSWORD` toe met een uniek wachtwoord van minstens 16 tekens. Deel dit wachtwoord nooit.
6. Kies **Implementeren > Nieuwe implementatie > Web-app**. Uitvoeren als: **Ik**. Toegang: **Iedereen**. Publiceer en bewaar de URL.
7. Open de URL om het beheerpaneel te gebruiken. De beheeracties vereisen het wachtwoord.

## Openbare feed
De website kan goedgekeurde foto's ophalen via:
`WEB_APP_URL?feed=1&callback=pindafloCallback`

De website-integratie is bewust nog niet geactiveerd: vul eerst de definitieve Web App URL in en test een goedgekeurde inzending. De feed is alleen-lezen. Houd de Apps Script-code en de spreadsheet onder je eigen Google-account.

## Belangrijke privacy-opmerking
Bij goedkeuren wordt de geüploade Drive-foto ingesteld op **Iedereen met de link – kijker**, omdat de openbare website de afbeelding anders niet kan tonen. Keur alleen foto's goed waarvoor je toestemming hebt om ze openbaar te publiceren.
