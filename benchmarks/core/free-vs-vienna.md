# Vrije set tegenover ViennaRNA, en de invoering van G·T

**Besluit.** G·T is als paartype toegevoegd. Alle twintig stapelingscombinaties met een G·T-paar staan in de interne-mismatchtabel, dus daarvoor is geen enkele waarde geëxtrapoleerd. Aan de helixuiteinden ontbreken wel gegevens; die keuzes zijn hieronder gemarkeerd. Het blijft uitschakelbaar met `{ wobble: false }`.

## Waarom G·T

Vóór deze wijziging kon de vrije set 17 van de 26 gepubliceerde constructen niet eens scoren: ViennaRNA voorspelt daar G·T-paren, en een Watson-Crick-model kan zo'n structuur niet representeren. Het grootste verschil tussen de twee engines was dus geen energieterm maar een ontbrekend paartype.

In het formalisme van SantaLucia is G·T in DNA geen canoniek paar maar een mismatch, gemeten door [Allawi & SantaLucia 1997](https://doi.org/10.1021/bi962590c) en verwanten. De bijbehorende getallen staan in de interne-mismatchtabel van de [vrije set](free.md), onder MIT van seqfold en bevestigd tegen Biopython onder BSD-3. Een G·T als paar toelaten is daarmee een modelkeuze, geen nieuwe parameterbron.

### Dekking

| Wat | Dekking |
|---|---|
| Stapeling van of op een G·T-paar | **20 van 20** aanwezig |
| Terminale mismatch bij een G·T-sluitend paar (haarspeld) | 8 van 32 |
| Initiatieterm voor een G·T-uiteinde | geen |

Twee gemarkeerde keuzes volgen daaruit. Een ontbrekende terminale mismatch levert geen bijdrage, zoals ook bij Watson-Crick-sluiting al gold. En elk helixuiteinde dat geen G-C is krijgt de gemeten A-T-initiatieterm, dus ook een G-T-uiteinde. SantaLucia mat die term voor A-T; hem op G·T toepassen is een uitbreiding, genomen omdat een vrij wobble-uiteinde anders kosteloos zou zijn. Het komt overeen met de terminale niet-GC-conventie van ViennaRNA. **Niet gemeten.**

## Uitkomst op de 26 constructen

Bij 25 °C en 1 M, met de ViennaRNA-route (Mathews 2004) als vergelijking.

| | Zonder G·T | Met G·T |
|---|---:|---:|
| Identieke structuren | 5 / 26 | **7 / 26** |
| Onderlinge paar-F1 tussen de sets | 0,6632 | 0,6254 |
| Niet te kruisevalueren | 17 | **0** |
| Voorspelde wobbleparen, vrije set | 0 | 47 |
| Voorspelde wobbleparen, ViennaRNA | 34 | 34 |

Bij 37 °C: 1 van 26 identiek, onderlinge F1 0,5889, 44 tegen 32 wobbleparen.

De structurele blokkade is weg: elke voorspelling van beide engines is nu door beide te scoren. Het aantal exact gelijke structuren stijgt licht. De onderlinge overeenkomst dáált echter, van 0,6632 naar 0,6254. G·T toevoegen brengt de twee modellen dus niet dichter bij elkaar; het maakt ze alleen vergelijkbaar.

**De vrije set gebruikt G·T te gretig**: 47 wobbleparen tegen 34 bij ViennaRNA, bijna 40 procent meer. Dat past bij de twee gaten hierboven. Een G·T-sluiting zonder terminale-mismatchgegevens krijgt geen straf uit de tabel, en de initiatieterm is overgenomen in plaats van gemeten. Dit is een ijkingskwestie, geen implementatiefout, en zij verdient een eigen toets zodra er meetgegevens zijn.

## Waar het verschil nu zit

Met alles scoorbaar kan per construct worden toegerekend welke lusklasse de keuze omslaat, door voor beide modellen de termsgewijze voorkeur voor de eigen structuur te vergelijken.

| Dominante term | 25 °C | 37 °C |
|---|---:|---:|
| internal | **14** | **13** |
| hairpin | 3 | 6 |
| bulge | 2 | 3 |
| multi | 0 | 3 |
| stack, exterior | 0 | 0 |

De interne lus domineert. Dat wijst rechtstreeks op het bekende gat: de vrije set heeft geen expliciete int11-, int21- en int22-tabellen voor 1×1-, 2×1- en 2×2-lussen en behandelt die met een generieke lengteterm plus mismatches, terwijl ViennaRNA en NUPACK dna04 daar opzoektabellen hebben. Dit is het eerstvolgende aangrijpingspunt met een duidelijke oorzaak.

## Over de F1-kolommen

De gemiddelde paar-F1 tegen de 26 referenties is 0,5722 voor de vrije set en 0,5766 voor ViennaRNA bij 25 °C, en 0,6559 tegen 0,6090 bij 37 °C. **Deze kolommen zijn circulair** en horen geen beslissing te dragen: die 26 referenties zijn zelf computervoorspellingen, grotendeels met NUPACK gemaakt. Dichter bij die tekeningen komen meet overeenkomst met een ander programma, niet biologische juistheid. De getallen staan er als regressiesignaal.

Opvallend is wel dat het eerder gerapporteerde voordeel van de vrije set verdwijnt zodra G·T meedoet: van 0,6231 tegen 0,5766 naar 0,5722 tegen 0,5766. Dat eerdere voordeel kwam dus deels doordat de vrije set structuren die ViennaRNA wél vormde helemaal niet kón vormen.

## Reproductie

```bash
node benchmarks/core/free-vs-vienna.mjs "$par" 25
node benchmarks/core/free-vs-vienna.mjs "$par" 37
```

Het parameterbestand komt uit de [voorbereiding voor Core](README.md#reproductie) en dient uitsluitend voor de vergelijking; de vrije set zelf gebruikt het niet.
