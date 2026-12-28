# Monovalent zout en een afzonderlijke magnesiumproef

**Besluit.** De zelfstandige DNA-kern ondersteunt nu ook 50, 147 en 150 mM monovalent zout bij 25 en 37 °C. De vergelijkingen bevestigen de implementatie van de minimumenergie bij gedeelde aannamen. Voor ensemblekansen is er een reproduceerbaar verschil bij een specifieke luslengte. De app en haar standaardinstellingen blijven ongewijzigd.

## Model en herkomst

[De TypeScript-berekening](../../engines/aptafold-core/salt.ts) volgt de elektrostatische beschrijving van [Yao et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC10386259/). De experimentele onderbouwing betreft vooral RNA. Voor vergelijking met DNA Mathews 2004 gebruiken we de geometrie uit de DNA-modelinstellingen van ViennaRNA 2.8.0 (stijging 3,4 Å en ruggengraatstap 6,76 Å), 20 Å tussen helixassen in het staafmodel, de diëlektrische functie, interpolatie voor de lusterm en de referentie van 1,021 M uit [salt.c](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/params/salt.c). Met dank aan de ViennaRNA-auteurs en het Institute for Theoretical Chemistry, University of Vienna. Zie [rechten](../../docs/licensing.md).

Voor K₀(x) en E₁(x) integreren we respectievelijk exp(−x cosh u) en exp(−x exp u) met de Simpsonregel op [0,6] in 512 stappen. De zoutbijdrage is een verschil ten opzichte van de referentie. Een stack krijgt de helixterm. Haarspelden met k vrije basen gebruiken k+1 verbindingen, bulges en interne lussen k+2. De multilus gebruikt een lineaire kleinste-kwadratenbenadering voor 6–24 verbindingen op de onafgeronde luscorrecties. De afgeronde helling geldt per vrije base, per helixuiteinde en eenmaal bij sluiting. De sluiting krijgt ook het afgeronde intercept. Zie [params.c](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/params/params.c#L639-L650). Afronding op 0,01 kcal/mol gebeurt vóór vouwen. De eerdere coaxiale duplexbenadering krijgt geen extra correctie voor het contact zelf.

## Vergelijking met native ViennaRNA

[Meetbestand](salt.json) met dezelfde kolommen als de [oorspronkelijke proef](README.md). De zes nieuwe condities geven dezelfde gehele zouttermen voor lengtes 0–100, de stack en beide multiluscoëfficiënten. Alle 2.496 synthetische vaste motieven en alle 786 minima van A en B100 komen overeen op 0,01 kcal/mol. Bij 777 minima komt ook de gekozen structuur overeen. De negen andere keuzes zijn energetisch gelijkwaardig volgens Core. De volledige eerdere vergelijking op 1 en 1,021 M bleef ongewijzigd.

| °C | mM | Exact A (31) | Exact B100 (100) |
|---:|---:|---:|---:|
| 25 | 50 | 5 | 27 |
| 25 | 147 | 6 | 20 |
| 25 | 150 | 6 | 20 |
| 37 | 50 | 7 | 7 |
| 37 | 147 | 8 | 16 |
| 37 | 150 | 8 | 16 |

Exact betreft gepubliceerde computervoorspellingen. De tabel levert geen optimale buffer of bewijs van biologische juistheid.

## Grensgeval in de partitiefunctie

De grootste absolute afwijking met de standaard native paarwaarschijnlijkheden is 0,140906 bij 37 °C en 50 mM. Voor s25_Kana6-1, paar 6–37 (ééngebaseerd), geeft Core 0,409885 en de bestaande WASM 0,268979. De afwijking betreft ook het ensemble van structuren waarin dat paar kan voorkomen.

- [Vaste native controles](boundary.py) dwingen precies één structuur af, met afvlakking uit. Bij 37 °C en 50 mM heeft een haarspeld met 30 vrije basen een eindige MFE van 6,97 kcal/mol en rapporteert de partitiefunctie +∞ als vrije energie. Hetzelfde gebeurt bij een bulge met 29 vrije basen. Beide hebben 31 verbindingen. Dit treedt ook op bij 147 mM, 150 mM en 1 M. Bij 30 of 32 verbindingen en bij de referentie 1,021 M blijven de onderzochte uitkomsten eindig.
- [WASM-controle](wasm-salt.mjs) met één G, 30 A en één C. Slechts twee structuren zijn toegestaan. De analytische paarkans 1/(1+exp(ΔG/RT)) en Core geven 0,00001226135. De uitgeleverde module rapporteert dit paar niet, hoewel de verwachte waarde boven haar uitvoergrens 0,000001 ligt. De twee naburige lengtes geven wel een paar.
- In de broncode vult de [PF-initialisatie](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/params/params.c#L720-L742) de tabel tot MAXLOOP (30). De [haarspeld](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/eval/exp_eval_hairpin.c#L72-L78) en [interne lus](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/eval/exp_eval_internal.c#L105-L116) gebruiken ook index 31. Dit is een waarschijnlijke verklaring voor de ontbrekende gewichten bij deze versie.
- [Gerichte controle](boundary.json) op A over zes condities met native afvlakking uit. Als uitsluitend het controlescript de lussen met 31 verbindingen uit Core weglaat, daalt het maximale absolute kansverschil van 0,141530 naar 0,000950. De grootste afwijking in ensemble-energie daalt van 0,174656 naar 0,001159 kcal/mol. Restverschillen zijn niet volledig verklaard. Core behoudt alle toegestane lussen.

## Gevoeligheid voor een ander ionmodel

[Resultaten](ions.json) op 31 constructen bij 147 mM. De rij met mgM null is het bovenstaande monovalente model. Alle andere rijen gebruiken de [historische aanname uit fase 4](../literature/phase4.md) van [Fornace et al., S5–S8](https://doi.org/10.1021/acssynbio.9b00523.s001) als apart contrast. Bij de onveranderde 1 M-basis komt per paar −0,114 ln(c + 3,3 √m) T/310,15 kcal/mol met concentraties in M. De kleine 1 M-sluitterm blijft deel van die vaste basis. De berekening weigert een tweede contrast of een andere referentie. De vrije verschuiving per paar blijft onafgerond en telt eenmaal mee in de vaste evaluator, minimumzoektocht en beide partitiedoorgangen.

| °C | Mg²⁺ (mM) | Gewijzigd t.o.v. 0 mM in dezelfde proef | Gemiddeld verwacht aantal paren | Exact |
|---:|---:|---:|---:|---:|
| 25 | 0 | 0 | 12,54 | 6 |
| 25 | 1 | 4 | 13,00 | 6 |
| 25 | 5 | 5 | 13,33 | 6 |
| 37 | 0 | 0 | 11,66 | 5 |
| 37 | 1 | 9 | 12,31 | 7 |
| 37 | 5 | 10 | 12,78 | 7 |

Zelfs zonder magnesium verschillen de twee modellen bij 10 van 31 structuren op 25 °C en 13 van 31 op 37 °C. De stijging van het verwachte aantal paren volgt uit de formule. Deze proef onderscheidt geen specifieke bindingsplaatsen, vrije versus totale Mg²⁺-concentratie of effecten op de geometrie van vertakkingen. Geen vrijgave als magnesiumvoorspeller.

## Reproductie

Gebruik de [voorbereiding](README.md#reproductie) voor Python, de bron-CSV, het officiële parameterbestand en de werkmap. Voer daarna uit vanuit de projectmap.

```bash
node benchmarks/core/test.mjs "$par"
python3 -B benchmarks/core/salt.py "$csv" > "$work/salt.ndjson"
node benchmarks/core/compare.mjs "$par" "$work/salt.ndjson" low > "$work/salt.json"
python3 -B benchmarks/core/boundary.py
node benchmarks/core/wasm-salt.mjs "$par" "$work/salt.ndjson"
node benchmarks/core/boundary.mjs "$par" "$work/salt.ndjson" > "$work/boundary.json"
node benchmarks/core/ions.mjs "$par" > "$work/ions.json"
for file in salt boundary ions
do
  diff -u "benchmarks/core/$file.json" "$work/$file.json"
done
```

## Combinatie met stapeling

De [gecombineerde proef](combined.json) kruist bij 25 °C en 147 mM de vier bovenstaande ioninstellingen met de drie [stapelingsvarianten](junction.md). De 31 referenties zijn gepubliceerde voorspellingen. De proef omvat 372 vouwberekeningen. De eerste rij gebruikt het elektrostatische model. De overige rijen gebruiken afzonderlijk de historische verschuiving per paar ten opzichte van 1 M.

| Ionmodel | F1 basis | F1 exclusief | F1 coaxiaal |
|---|---:|---:|---:|
| Monovalent | 0,5897 | 0,5981 | 0,6136 |
| Per paar, 0 mM Mg²⁺ | 0,6041 | 0,6397 | 0,6333 |
| Per paar, 1 mM Mg²⁺ | 0,6205 | 0,6268 | 0,6190 |
| Per paar, 5 mM Mg²⁺ | 0,6141 | 0,6268 | 0,6188 |

F1 is bij 29 constructen gedefinieerd. Twee lege paarsets tellen bij exacte overeenkomst wel mee. Voor alle vier de rijen zijn er 6/31 exacte treffers voor basis en exclusief en 10/31 voor coaxiaal. Buiten E2-5 blijven alle varianten op 6/27. De gemiddelde negatieve logkans van de gepubliceerde structuur neemt in elke rij toe wanneer coaxiale contacten worden toegestaan. De winst in exacte minima vertaalt zich dus niet in een betere gemiddelde logscore. Deze proef geeft geen bewijs voor een optimale ioninstelling. [Reproductie en afzonderlijke smeltproef](../experimental/melting.md#reproductie).
