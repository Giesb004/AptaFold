# Cortisolselectie CSr3

[Zhao et al., Briefings in Bioinformatics](https://doi.org/10.1093/bib/bbaf680) schrijven de secundaire structuren bij de voorbewerking van AptaClux toe aan NUPACK. Het openbare bestand bevat per rij een DNA-sequentie en een dot-bracketstructuur. Versie, berekeningsmodus en feitelijke ionenconcentraties en temperatuur zijn niet per berekening vastgelegd. We vergelijken met deze gepubliceerde voorspellingen. We hebben NUPACK zelf niet uitgevoerd.

Alle 25.000 sequenties zijn uniek, 39 nt lang en afkomstig uit één selectieronde. Er zijn 7.521 verschillende structuren, waarvan één zonder basenparen (twee rijen). We controleren de lengte, het alfabet, de haakjes, de minimale afstand en de paartypen AT, CG en GT in beide richtingen. Geen exacte sequentie komt voor in de [eerdere 31 constructen](../). Verwante varianten blijven mogelijk. Bindingsactiviteit en experimentele structuur zijn hier niet vastgesteld.

## AptaFold op 100 van deze 25.000 rijen

We namen de 100 laagste SHA-256-hashes van de sequentietekst, zonder de structuur te gebruiken. De rijnummers beginnen bij 1 na de kopregel. De lokale AptaFold-adapter gebruikt ViennaRNA 2.8.0 in WebAssembly met DNA Mathews 2004 bij 25 °C en 1 M monovalent zout.

| Zoekmethode | Alle paren exact gelijk | Aantal kandidaten (mediaan bij vensters) |
|---|---:|---:|
| Minimum vrije energie (MFE) | 17/100 | 1 |
| Standaardlijst inclusief centroid en Zuker | 32/100 | maximaal 10 per lijst |
| Tot 1 kcal/mol boven MFE | 49/100 | 7,5 |
| Tot 2 kcal/mol boven MFE | 74/100 | 38,5 |

Een treffer ergens in een lange lijst zegt weinig over de eerste suggestie. Geen venster overschreed de grens van 200 kandidaten. Centroidstructuren buiten het venster tellen niet mee bij de vensters.

### Waar staat de gepubliceerde structuur?

De [rangschikking](../ranking.py) gebruikt de volledige ViennaRNA-kansen via Python op dezelfde kandidaatsets. Elke cel telt de exacte treffers onder 100 sequenties, inclusief missers buiten het venster in de noemer.

| Venster (kcal/mol) | Volgorde | Eerste | Top 3 | Top 5 | Top 10 | Top 5 erbij / eruit t.o.v. energie |
|---|---|---:|---:|---:|---:|---:|
| 1 | Energie | 17 | 31 | 38 | 47 | — |
| 1 | Verwachte basenpaarafstand | 27 | 39 | 43 | 47 | 5 / 0 |
| 1 | MEA (γ = 1) | 23 | 39 | 42 | 48 | 4 / 0 |
| 2 | Energie | 17 | 32 | 41 | 59 | — |
| 2 | Verwachte basenpaarafstand | 13 | 30 | 39 | 49 | 8 / 10 |
| 2 | MEA (γ = 1) | 18 | 31 | 39 | 48 | 6 / 8 |

De winst bij het kleine venster keert om bij het grotere. Behoud de huidige standaard. Toets een vooraf vastgelegde rangschikking eerst op andere families. Deze verkennende groep mag daarna niet als blinde toets dienen. Eén selectieronde biedt geen basis voor een betrouwbaarheidsinterval over onafhankelijke families.

## Gevoeligheid van de MFE op alle 25.000 rijen

Deze vier runs gebruiken de officiële Python-bindings van ViennaRNA 2.8.0 met DNA Mathews 2004. De keuze van 0,147 M komt uit de AptaClux-documentatie als mogelijke standaard. We weten niet of de auteurs die instelling voor dit bestand gebruikten. Geen Mg²⁺-correctie.

| °C | Zout (M) | Exact | Percentage | Gemiddelde F1 |
|---:|---:|---:|---:|---:|
| 25 | 1 | 4.301 | 17,204% | 0,5481 |
| 25 | 0,147 | 5.723 | 22,892% | 0,5799 |
| 37 | 1 | 5.338 | 21,352% | 0,5722 |
| 37 | 0,147 | 3.469 | 13,876% | 0,4330 |

F1 per rij is tweemaal het aantal gedeelde paren gedeeld door de som van beide aantallen paren. Twee lege structuren tellen als exact en vallen buiten het F1-gemiddelde. [Alle tellingen](cohort.json) bevatten ook de gezamenlijke precisie, sensitiviteit en paarafstand. De hogere overeenkomst bij 25 °C en 0,147 M bewijst geen optimale bufferconditie.

## Herhalen vanuit de repository

Gebruik Node 24, Python met ViennaRNA 2.8.0 en de vastgelegde WASM uit de repository. Alleen het ophalen van de openbare bron vereist netwerktoegang na installatie.

```sh
set -e
cd benchmarks/literature/cortisol
curl -fLsS 'https://raw.githubusercontent.com/zibin-zhao/DL-SELEX/0b62e0259f3d56f6bf9042ac0ca34a268e771eb7/DL%20models%20comparison/AptaClux%20(this%20work)/CSr3_combined.csv' -o /tmp/CSr3_combined.csv
python -B cohort.py /tmp/CSr3_combined.csv
node sample.mjs /tmp/CSr3_combined.csv > sample.json
python -B verify.py /tmp/CSr3_combined.csv
git diff --exit-code -- cohort.json sample.json summary.json
```

Beide routes controleren de bronhash. De WASM-test controleert de gelijkheid van MFE-structuur, ensemble-energie en gerapporteerde paarkansen bij vensterwisseling. De Python-controle verifieert de selectie, MFE-structuur, paarmaten, het voorkomen van de referentie in de standaardlijst en de hashes van alle 200 gesorteerde kandidaatsets. Dit controleert overeenstemming tussen uitvoeringen van dezelfde bibliotheek. De rangschikking is alleen onderzocht in deze benchmark.
