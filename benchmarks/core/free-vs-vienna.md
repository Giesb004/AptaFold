# Vrije set tegenover ViennaRNA, en de invoering van G·T

**Besluit.** G·T is als paartype toegevoegd. Alle twintig stapelingscombinaties met een G·T-paar staan in de interne-mismatchtabel, dus daarvoor is geen enkele waarde geëxtrapoleerd. Aan de helixuiteinden ontbreken wel gegevens; die keuzes zijn hieronder gemarkeerd. Het blijft uitschakelbaar met `{ wobble: false }`.

## Waarom G·T

Vóór deze wijziging kon de vrije set 17 van de 26 gepubliceerde constructen niet eens scoren: ViennaRNA voorspelt daar G·T-paren, en een Watson-Crick-model kan zo'n structuur niet representeren. Het grootste verschil tussen de twee engines was dus geen energieterm maar een ontbrekend paartype.

In het formalisme van SantaLucia is G·T in DNA geen canoniek paar maar een mismatch, gemeten door [Allawi & SantaLucia 1997](https://doi.org/10.1021/bi962590c) en verwanten. De bijbehorende getallen staan in de interne-mismatchtabel van de [vrije set](free.md), onder MIT van seqfold en bevestigd tegen Biopython onder BSD-3. Een G·T als paar toelaten is daarmee een modelkeuze, geen nieuwe parameterbron.

### Dekking

| Wat | Dekking |
|---|---|
| Stapeling van of op een G·T-paar | **20 van 20** aanwezig |
| Terminale mismatch bij een G·T-sluitend paar (haarspeld) | **0 van 32** |
| Initiatieterm voor een G·T-uiteinde | geen |

De terminale-mismatchtabel bevat uitsluitend Watson-Crick sluitende paren: A/T, C/G, G/C en T/A, elk met twaalf mismatches, samen de 48 ingangen. Geen enkele bron heeft hier meer, en dat is een datavraag en geen rechtenvraag: de metingen zijn nooit voor een wobble-sluiting gedaan.

### Spiegelen mag hier niet

Een eerdere telling meldde 8 van 32. Dat waren allemaal spiegeltreffers, en die zijn onjuist. In deze tabellen betekent het eerste paar het sluitende paar van de helix en het tweede de ongepaarde mismatch; die rollen zijn niet verwisselbaar. De spiegeling van `GA/TT` is `TT/AG`, en dat beschrijft een Watson-Crick sluitend paar met een G·T-mismatch — de helix zit aan de andere kant, dus het is een andere meting. Acht van de 32 G·T-haarspeldgevallen kregen zo stilzwijgend een waarde die bij iets anders hoort.

In `stack()` blijft spiegelen wél geldig: daar zitten beide paren in de helix en leest de stapeling vanaf elke streng hetzelfde. Het onderscheid staat nu in de code, met `exact()` voor de mismatchtabellen en de spiegelende opzoeking alleen voor stapelingen.

Twee keuzes blijven **niet gemeten**. Een ontbrekende terminale mismatch levert geen bijdrage. En elk helixuiteinde dat geen G-C is krijgt de gemeten A-T-initiatieterm, dus ook een G-T-uiteinde; SantaLucia mat die term voor A-T, en hem op G·T toepassen is een uitbreiding, genomen omdat een vrij wobble-uiteinde anders kosteloos zou zijn. Het komt overeen met de terminale niet-GC-conventie van ViennaRNA.

## Uitkomst op de 26 constructen

Bij 25 °C en 1 M, met de ViennaRNA-route (Mathews 2004) als vergelijking.

| | Zonder G·T | Met G·T |
|---|---:|---:|
| Identieke structuren | 5 / 26 | **7 / 26** |
| Onderlinge paar-F1 tussen de sets | 0,6632 | 0,5857 |
| Niet te kruisevalueren | 17 | **0** |
| Voorspelde wobbleparen, vrije set | 0 | 48 |
| Voorspelde wobbleparen, ViennaRNA | 34 | 34 |

De structurele blokkade is weg: elke voorspelling van beide engines is nu door beide te scoren. Het aantal exact gelijke structuren stijgt licht. De onderlinge overeenkomst dáált echter, van 0,6632 naar 0,6254. G·T toevoegen brengt de twee modellen dus niet dichter bij elkaar; het maakt ze alleen vergelijkbaar.

**De vrije set gebruikt G·T te gretig**: 48 wobbleparen tegen 34 bij ViennaRNA, veertig procent meer. Dat past bij de twee gaten hierboven. Een G·T-sluiting krijgt geen bijdrage uit de terminale-mismatchtabel, en de initiatieterm is overgenomen in plaats van gemeten.

Deze overmaat is met de huidige gegevens **niet te verhelpen**. Het verwachte effect van de spiegelfout repareren was dat de telling richting 34 zou zakken; zij ging van 47 naar 48. De ontbrekende 32 ingangen bestaan bij geen enkele vrije bron, dus ze invullen zou neerkomen op getallen verzinnen. Dit verdient een eigen toets zodra er meetgegevens voor wobble-sluitingen zijn, en tot dan blijft het een gemarkeerde modelkeuze.

## Waar het verschil nu zit

Met alles scoorbaar kan per construct worden toegerekend welke lusklasse de keuze omslaat, door voor beide modellen de termsgewijze voorkeur voor de eigen structuur te vergelijken.

| Dominante term | 25 °C | 37 °C |
|---|---:|---:|
| internal | **15** | **13** |
| hairpin | 2 | 6 |
| bulge | 2 | 3 |
| multi | 0 | 3 |
| stack, exterior | 0 | 0 |

De interne lus domineert. Dat wijst rechtstreeks op het bekende gat: de vrije set heeft geen expliciete int11-, int21- en int22-tabellen voor 1×1-, 2×1- en 2×2-lussen en behandelt die met een generieke lengteterm plus mismatches, terwijl ViennaRNA en NUPACK dna04 daar opzoektabellen hebben. Dit is het eerstvolgende aangrijpingspunt met een duidelijke oorzaak.

## Over de F1-kolommen

De gemiddelde paar-F1 tegen de 26 referenties is 0,5789 voor de vrije set en 0,5766 voor ViennaRNA bij 25 °C. **Deze kolommen zijn circulair** en horen geen beslissing te dragen: die 26 referenties zijn zelf computervoorspellingen, grotendeels met NUPACK gemaakt. Dichter bij die tekeningen komen meet overeenkomst met een ander programma, niet biologische juistheid. De getallen staan er als regressiesignaal.

Opvallend is wel dat het eerder gerapporteerde voordeel van de vrije set verdwijnt zodra G·T meedoet: van 0,6231 tegen 0,5766 naar 0,5789 tegen 0,5766. Dat eerdere voordeel kwam dus deels doordat de vrije set structuren die ViennaRNA wél vormde helemaal niet kón vormen.

## Reproductie

```bash
node benchmarks/core/free-vs-vienna.mjs "$par" 25
node benchmarks/core/free-vs-vienna.mjs "$par" 37
```

Het parameterbestand komt uit de [voorbereiding voor Core](README.md#reproductie) en dient uitsluitend voor de vergelijking; de vrije set zelf gebruikt het niet.
