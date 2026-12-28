# Coaxiale stapeling in gesloten DNA-vertakkingen

**Besluit.** Behoud de huidige standaard. De vier extra exacte treffers in set A komen uit één E2-5-publicatie. Buiten die reeks daalt de gemiddelde paar-F1 bij het toelaten van coaxiale contacten. De 100 CSr3-sequenties laten daarbij geen extra exacte treffer zien.

## Opzet

We vergelijken bij 25 °C en 1 M drie varianten op dezelfde 31 constructen en de eerder vastgelegde CSr3-steekproef. In alle gevallen gelden dezelfde [Mathews 2004-tabellen en grenzen](README.md). De proef gebruikt geen nieuwe numerieke parameters. Zie [bronnen](../../docs/scientific-sources.md#coaxiale-stapeling-in-fase-2) en [rechten](../../docs/licensing.md).

- **Basis** gebruikt de bestaande dangles=2-conventie.
- **Exclusief** kent elke vrije buur hoogstens eenmaal toe. Een helixuiteinde kan vrij blijven, de linker- of rechterbuur gebruiken of beide tegelijk via de mismatchtabel. De proef gebruikt de geschaalde dangle- en mismatchwaarden rechtstreeks. Elke toegestane keuze telt als een afzonderlijke toestand, ook bij identieke energie.
- **Coaxiaal** voegt aan exclusief direct aansluitende helixparen in gesloten vertakkingen toe. Beide uiteinden verliezen hun terminale straf en krijgen samen de stapelterm voor een doorlopende duplex. De twee takbijdragen blijven staan. Beide eindparen zijn omgekeerd ten opzichte van hun richting in de lus. Bij contact met de sluitende helix komt die als eerste in de tabel. Anders volgen de helices elkaar in strengvolgorde. Een gestapeld uiteinde is niet beschikbaar voor een andere interactie. De buitenlus krijgt geen coaxiale optie.

De benadering volgt het idee achter [ViennaRNA d3](../literature/phase2.md) maar laat ook twee binnenste helices in een driewegvertakking stapelen. Effectieve duplex- en eindtermen zijn niet gevalideerd als afzonderlijke microscopische energieniveaus in een DNA-vertakking. De telling kan entropie dubbel meenemen. Het betreft een gevoeligheidsanalyse. Alleen het verschil tussen exclusief en coaxiaal isoleert de extra toestanden.

## Resultaten

Elke cel geeft exacte treffers, gemiddelde paar-F1 en gemiddelde negatieve logkans van de gepubliceerde paarset in natuurlijke logeenheden.

| Groep | Basis | Exclusief | Coaxiaal |
|---|---:|---:|---:|
| A (31) | 4 / 0,5804 / 5,340 | 4 / 0,5870 / 5,610 | 8 / 0,5803 / 5,965 |
| A zonder E2-5 (27) | 4 / 0,5521 / 5,746 | 4 / 0,5597 / 6,203 | 4 / 0,5182 / 6,606 |
| CSr3 (100) | 17 / 0,5679 / 4,546 | 18 / 0,5570 / 4,836 | 18 / 0,5614 / 4,847 |

De exacte treffers en F1 gelden voor de paarset van de goedkoopste individuele toestand. De negatieve logkans is G(paarset)/(RT) + ln Z met alle toegestane stapelingen van die paarset in G. Lager betekent meer kans voor de publicatiestructuur op logaritmische schaal. Toevoeging van coaxiale toestanden verlaagt de minimumenergie bij 11 van 31 en 2 van 100. De gekozen paarset verandert bij respectievelijk 10 en 2. De modelkans op minstens één contact is 1 − Z(exclusief)/Z(coaxiaal), gemiddeld 35,9% en 6,6%. Dit zijn geen gemeten frequenties. De publicaties leveren computationele voorspellingen. De analyse zonder E2-5 is verkennend. [Alle resultaten per DOI](junction.json).

## Controle met native ViennaRNA 2.8.0

De minima van basis en exclusief zijn respectievelijk 31/31 gelijk aan d2 en 31/31 aan d1. Voor coaxiaal komen 28/31 overeen met d3. De drie afwijkende Core-structuren bevatten elk één driewegvertakking met twee direct aansluitende binnenste helices. Onderstaande waarden in kcal/mol gebruiken voor de vaste structuur een volledig afgedwongen MFE-zoekopdracht. De losse d3-evaluator heeft [bekende afwijkingen](../literature/phase2.md).

| Construct | Native d3 vrij | Native d3 op Core-structuur | Native d1 op Core-structuur | Core coaxiaal |
|---|---:|---:|---:|---:|
| S10 | −15,41 | −15,25 | −13,66 | −15,78 |
| PDPN-A1 | −12,69 | −11,64 | −11,64 | −13,06 |
| AptFAP-A4 | −16,69 | −15,38 | −15,38 | −16,96 |

Bij S10 is er ook een contact mogelijk met de sluitende helix. Bij de andere twee ontbreekt die mogelijkheid en blijft de energie van de vastgezette structuur in d3 gelijk aan d1. Dit past bij het verschil in toegestane geometrieën. Een lagere modelenergie bewijst hier geen hogere biologische nauwkeurigheid.

## Herhalen

Volg de [instructies voor de lokale bestanden](README.md#reproductie) tot en met het genereren van refs.ndjson en voer in dezelfde shell uit.

```bash
node benchmarks/core/test.mjs "$par"
node benchmarks/core/junction.mjs "$par" "$work/refs.ndjson" > "$work/junction.json"
diff -u benchmarks/core/junction.json "$work/junction.json"
python3 -B benchmarks/core/junction.py
```

De laatste opdracht leest de opgeslagen afwijkingen en toont per construct het aantal mogelijke contacten met de sluitende helix, tussen ingesloten helices en buiten de lus. Dan volgen de vier energiekolommen in honderdsten kcal/mol. De volledige opsomming omvat nu zes instellingen op zeven korte strengen met 6.798 beoordelingen. De tests controleren ook dat het uitsluiten van coaxiale contacten de bijbehorende toestanden daadwerkelijk verwijdert.
