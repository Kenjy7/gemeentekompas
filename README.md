# Gemeentekompas (Vue / Nuxt)

> Dit is de Vue-versie van Gemeentekompas, gebouwd met Nuxt. Functioneel is ze gelijk aan de Next.js-versie.

Elke Belgische gemeente in cijfers: hoeveel mensen er wonen, hoe oud ze zijn, wat ze verdienen en wat een huis er kost. Gebouwd op open data van Statbel, met elke gemeente vergeleken met haar gewest en heel België.

![Gemeentepagina](docs/gemeente.png)

## Wat het doet

- **Gemeentepagina** voor alle 565 gemeenten: kerncijfers met vergelijking, een bevolkingspiramide tegenover België, het inkomen per inwoner sinds 2005 en de mediaanprijs van huizen en appartementen sinds 2010.
- **Ranglijst** die je op elke kolom sorteert en per gewest filtert: inwoners, mediaanleeftijd, inkomen, huisprijs, prijsstijging over vijf jaar en betaalbaarheid.
- **Waar kan ik kopen?** Kies een budget en zie in welke gemeenten een doorsneehuis of -appartement daaronder bleef.
- **Vergelijk** tot drie gemeenten naast elkaar, met een deelbare link.
- **Betaalbaarheid**: de mediaanprijs van een huis uitgedrukt in jaarinkomens van de mensen die er wonen.

![Ranglijst](docs/home.png)

## Data

Alle cijfers komen uit drie open-databestanden van [Statbel](https://statbel.fgov.be/nl/open-data) (licentie CC BY 4.0):

| Bestand | Inhoud |
|---|---|
| `TF_SOC_POP_STRUCT_2026` | Bevolking op 1 januari 2026 per gemeente, geslacht, leeftijd en nationaliteit |
| `TF_PSNL_INC_TAX_MUNTY` | Fiscale inkomens per gemeente, inkomstenjaren 2005-2024 |
| `NL_immo_statbel_jaar.xlsx` | Verkopen van onroerende goederen per gemeente en jaar, 2010-2025 |

`scripts/fetch-statbel.mjs` downloadt de bestanden, pakt ze uit (ook de Excel, zonder extra bibliotheek), telt de bevolking op per leeftijdsband, berekent mediaanleeftijden en gewestelijke totalen, en schrijft alles naar één `data/statbel.json` van ongeveer 1 MB. De server leest dat bestand één keer in en serveert per pagina enkel de cijfers die nodig zijn.

Zonder `data/statbel.json` draait de site op een meegeleverde steekproef van 12 gemeenten (`data/statbel.sample.json`, echte cijfers), zodat hij meteen bouwt na het clonen.

## Starten

Vereisten: Node 20 of nieuwer en pnpm.

```bash
pnpm install
pnpm data      # alle 565 gemeenten ophalen bij Statbel (ongeveer een minuut)
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
pnpm test        # unit tests (parsers en berekeningen)
pnpm typecheck
pnpm lint
pnpm build       # productiebuild in .output/, starten met node .output/server/index.mjs
```

## Stack

| Laag | Technologie |
|---|---|
| Framework | Nuxt 4 (Vue 3, server-side rendering, server-API in Nitro), TypeScript |
| Grafieken | Eigen SVG-componenten (lijngrafiek, bevolkingspiramide), geen grafiekbibliotheek |
| Interface | Tailwind CSS 4, licht en donker thema |
| Datapijplijn | Node-script met `fflate` om zip- en xlsx-bestanden uit te pakken |
| Tests | Vitest, met fixtures in het formaat van Statbel |

## Structuur

```
scripts/fetch-statbel.mjs     download en omzetting van de Statbel-bestanden
data/                         dataset (statbel.json na pnpm data, anders de steekproef)
shared/utils/metrics.ts       berekeningen: inkomen, mediaanprijzen, betaalbaarheid
shared/utils/format.ts        getallen en bedragen in Belgische notatie
server/utils/dataset.ts       laadt de dataset en maakt de samenvattingen
server/api/                   JSON-endpoints die de pagina's gebruiken
app/components/               grafieken, ranglijst, zoekveld, budgetzoeker
app/pages/gemeente/[slug].vue gemeentepagina's
```

## Kanttekeningen

- Inkomens zijn netto belastbare inkomens uit de personenbelasting: vrijgestelde inkomens tellen niet mee, en een gemiddelde wordt omhooggetrokken door hoge inkomens.
- Statbel toont een mediaanprijs pas vanaf 16 verkopen. Kleine gemeenten hebben daarom soms geen prijs voor appartementen.
- De cijfers volgen de gemeentegrenzen na de fusies van 2025; Statbel rekent oudere jaren terug naar die grenzen.

## Licentie

Code: MIT, zie [LICENSE](LICENSE). Data: Statbel, CC BY 4.0. Gebouwd door [Kenjy Parent](https://github.com/Kenjy7).
