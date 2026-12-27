# Welke structuur staat bovenaan?

**Advies.** Behoud de huidige standaard. De rangschikking op basis van het ensemble is interessant als extra weergave. Bij het venster van 1 kcal/mol stijgt het aantal gepubliceerde structuren in de eerste vijf van 11 naar 13. Bij twee van de zes Apt5-constructen is de referentie een open streng. Alleen al die twee en E2-5-2GC verklaren de stijging van vier naar zeven eerste plaatsen bij MEA. Dat is te weinig onafhankelijk bewijs voor een andere standaard.

## Vergelijking op dezelfde kandidaten

Elk getal telt volledige overeenstemming met de gepubliceerde paren binnen de eerste k plaatsen. Als de lijst korter is dan k telt de gehele lijst. De rangschikking heeft geen toegang tot de referentie. Onvindbare structuren blijven in de noemer. De zoekopdracht voor PDPN-A77 boven 200 kandidaten levert alleen in de tweede groep een ontbrekende uitkomst.

| Venster boven MFE | Ordening | n | Eerste | Top 3 | Top 5 | Top 10 | Top 5 bij gelijk gewicht per artikel |
|---|---|---:|---:|---:|---:|---:|---:|
| 1 kcal/mol | Energie | 31 | 4 | 8 | 11 | 11 | 25,0% |
| 1 kcal/mol | Verwachte paarafstand | 31 | 6 | 11 | 12 | 13 | 36,1% |
| 1 kcal/mol | MEA, γ=1 | 31 | 7 | 10 | 13 | 13 | 38,3% |
| 2 kcal/mol | Energie | 30 | 4 | 8 | 11 | 14 | 25,0% |
| 2 kcal/mol | Verwachte paarafstand | 30 | 6 | 10 | 13 | 14 | 29,4% |
| 2 kcal/mol | MEA, γ=1 | 30 | 7 | 11 | 13 | 13 | 30,0% |

Bij E2-5-1 verschuift de referentie bij 1 kcal/mol van positie 5 naar 3 onder beide ensemblecriteria. Bij FKB-1 van 13 naar 2 of 4. MMC4 gaat juist van 3 naar 5. Bij het ruimere venster verschuift MMC4 zelfs naar positie 28 onder beide ensemblecriteria. Meer kandidaten kunnen een bestaande treffer dus naar beneden drukken.

## Rekenwijze

Gebruik [ranking.py](ranking.py) met de officiële ViennaRNA 2.8.0-bindings. Het script bepaalt per venster de kandidaten opnieuw en controleert groepsgrootte en aanwezigheid van de referentie tegen de lokale WASM-uitvoer. De volledige paarmatrix komt uit de partitiefunctie van de hele streng, zonder renormalisatie binnen het venster. De app bewaart een afgekorte matrix. Dit onderzoek wijzigt de browsercode niet.

Voor kandidaat S, paarmarginaal pᵢⱼ en ongepaarde kans qᵢ gelden de volgende regels.

- Energie oplopend in kcal/mol. Bij gelijke waarden eerst de gerapporteerde MFE en daarna lexicografisch op dot-bracket. Dit kan bij ties afwijken van de volgorde binnen de interface.
- Verwachte symmetrische paarafstand minimaliseren. Laat de constante verwachte hoeveelheid paren weg en minimaliseer |S| − 2∑₍ᵢ,ⱼ₎∈S pᵢⱼ. Controle tegen de officiële centroidafstand als de centroid beschikbaar is.
- MEA maximaliseert het verwachte aantal correct weergegeven nucleotiden bij γ=1. Tel tweemaal de kans van elk getekend paar en de ongepaarde kansen voor alle losse basen. De berekening wordt per kandidaat getoetst aan n × (1 − ensemble_defect). Dit is de beste kandidaat in de beperkte lijst. Een globale MEA-structuur kan erbuiten vallen.
- Bij gelijke ensemblescores op tien decimalen beslist eerst energie en vervolgens dezelfde tie-regel. Geen aanpassing van gewichten aan individuele papers. De laatste kolom middelt de trefkansen over de negen publicaties.

Methoden volgens [Ding et al. 2005](https://doi.org/10.1093/bioinformatics/bti719), [Lu et al. 2009](https://doi.org/10.1261/rna.1643609) en de [ViennaRNA-documentatie](https://viennarna.readthedocs.io/en/latest/). De scores beschrijven het gekozen thermodynamische model. Ze zijn geen meting van biologische activiteit.

## Gevoeligheid van de MFE

Alle 31 constructen. Eén instelling per keer gewijzigd tegenover DNA Mathews 2004, 25 °C, 1 M monovalent en dangles=2. Alleen geneste secundaire structuren. De onderstaande experimentele softwarevergelijkingen zijn geen nieuwe appinstellingen.

| Instelling | Andere MFE-paarset dan standaard | Exact gelijk aan publicatie |
|---|---:|---:|
| Standaard | 0 | 4 |
| 37 °C | 23 | 7 |
| 0,15 M monovalent | 15 | 6 |
| Geen dangling ends, dangles=0 | 9 | 5 |
| DNA Mathews 1999 | 22 | 5 |

De zeven constructen waarvoor een publicatietemperatuur van 37 °C is vastgelegd zijn SL1, CSL1 en de vijf AptFAP-constructen. Alleen AptFAP-A4 komt bij die temperatuur exact overeen. De overige 37 °C-runs zijn gevoeligheidsproeven. De analyse identificeert geen oorzaak van de verschillen met NUPACK. De parameterwissel verandert meerdere termen tegelijk. De dangle-test is geen toets van coaxiale stacking. Mg²⁺ is nergens gesimuleerd.

Dit is een verkennende ontwikkelset met verwante varianten en handmatige transcripties. De resultaten kunnen veranderen bij andere doelwitten, onjuist afgelezen paren of andere buffers. De eerstvolgende onafhankelijke toets moet complete families en publicaties apart houden. Zie de [metingen per construct](ranking.json) en het [bronregister](README.md).
