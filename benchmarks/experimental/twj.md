# Welke armen stapelen in een DNA-driewegvertakking?

De [duplexbenadering](../core/junction.md) geeft voor twee tegengestelde NMR-voorkeuren de juiste richting bij een opgegeven vertakking. Deze verkennende controle rechtvaardigt geen nieuwe energieparameters. De gekozen publicaties geven voor deze vergelijking geen gemeten vrije-energieverschillen tussen de armcombinaties onder de modelcondities.

## Experimentele basis

- [Van Buuren et al. 2000](https://doi.org/10.1006/jmbi.2000.4224), abstract en [1EZN](https://www.rcsb.org/structure/1EZN). TWJ1 heeft A/B-stapeling. De depositie vermeldt 293 K, pH 7 en 50 mM NaCl. Deze controle met tegenovergestelde voorkeur is toegevoegd na inzage in de eerste drie uitkomsten.
- [Wu et al. 2004](https://pmc.ncbi.nlm.nih.gov/articles/PMC434450/), figuren 1 en 2 en de bespreking van de NOE-contacten, [1SNJ](https://www.rcsb.org/structure/1SNJ). TWJ10, TWJ11 en TWJ12 vertonen A/C-stapeling. De auteurs gebruikten 50 mM NaCl, 0,1 mM EDTA en pH 6,5. De spectra omvatten 25 °C en 5 °C. Alleen TWJ11 heeft hier een eigen coördinatenset. De twee varianten volgen uit figuur 1C door verwisseling van het paar 19–26 of van de paren 6–31 en 7–30.
- Alle vier zijn verwante modelconstructen van 36 basen met dezelfde vertakking en twee vrije thymines. Ze vormen één ontwikkelreeks. Ze tellen niet mee als onafhankelijke aptameerfamilies of als gereserveerde validatiegevallen.

De scripts lezen keten A en toetsen de bestanden op SHA-256. Per arm nemen we het midden van de twee C1′-atomen van het eindpaar. De mediane afstand tussen die middelpunten in 1EZN is 5,33 Å voor A/B en 16,82 Å voor A/C (26 modellen). In 1SNJ is dit 17,17 Å en 4,93 Å (12 modellen). Dit ondersteunt de nummering en de geometrische interpretatie. De labels komen uit de publicaties. Afstand alleen bewijst geen stapeling en de NMR-modellen zijn geen steekproef van evenwichtspopulaties.

## Lokale berekening

De armen eindigen op A (8,17), B (18,27) en C (7,30), ééngebaseerd. In lusvolgorde C, A, B hebben de tussenruimten lengte 0, 0 en 2. B/C valt af door T28 en T29. Twee haarspelden hebben slechts twee vrije basen en vallen buiten de Core-vouwregels. We gebruiken daarom alleen de eindtermen bij een vastgelegde vertakking. De overige lusbijdragen zijn constant tussen de toestanden en vallen weg bij normalisatie. De modelconditie van 25 °C en 1 M komt uit de eerdere vergelijking. Extrapolatie naar 50 mM is niet getoetst.

| Construct | NMR | P(A/B) | P(A/C) | P(geen coaxiaal contact) | G(A/C) − G(A/B) in kcal/mol |
|---|---|---:|---:|---:|---:|
| TWJ1 | A/B | 0,726 | 0,233 | 0,041 | +0,673 |
| TWJ10 | A/C | 0,244 | 0,711 | 0,045 | −0,635 |
| TWJ11 | A/C | 0,244 | 0,711 | 0,045 | −0,635 |
| TWJ12 | A/C | 0,378 | 0,551 | 0,071 | −0,223 |

Alle getallen in de laatste vier kolommen zijn **modeluitkomsten**. TWJ10 en TWJ11 verschillen buiten de directe eindparen en krijgen daardoor per definitie dezelfde score. De gerapporteerde quasi-haarspeld bij de vertakking heeft geen eigen term in dit model. De vergelijking toetst geen volledige vouwvoorspelling, absolute kansen of bindingsactiviteit.

[contactProfile](../../engines/aptafold-core/stacking.ts) berekent per mogelijk contact de verhouding tussen de partitiefunctie met dat contact verplicht en de volledige partitiefunctie van de lus. De kans op geen coaxiaal contact volgt uit een aparte som zonder zulke contacten. Bij grotere vertakkingen kunnen meerdere contacten tegelijk voorkomen. Dan zijn de afzonderlijke kansen geen verdeling over elkaar uitsluitende gebeurtenissen. [De opsomming](../literature/phase3.mjs) toetst alle marginale kansen en de kans zonder contact op 1.443 geometrieën. Deze driewegproef vergelijkt bovendien rechtstreeks met de acht toestanden, vier zonder contact en twee per armcombinatie.

## Reproductie

Gebruik vanuit de projectmap Node 24, Python 3.12 en het [lokale parameterbestand](../core/README.md#reproductie).

```bash
set -eo pipefail
curl -fsSL https://files.rcsb.org/download/1SNJ.pdb -o "$work/1SNJ.pdb"
curl -fsSL https://files.rcsb.org/download/1EZN.pdb -o "$work/1EZN.pdb"
python3 benchmarks/experimental/twj.py "$work/1SNJ.pdb" "$work/1EZN.pdb" > "$work/geometry.json"
node benchmarks/experimental/twj.mjs "$par" "$work/geometry.json" > "$work/twj.json"
diff -u benchmarks/experimental/twj.json "$work/twj.json"
node benchmarks/literature/phase3.mjs
```

[Meetbestand](twj.json). De [wwPDB-archiefgegevens](https://www.rcsb.org/pages/policies) vallen onder CC0. De bronbestanden en publicatiefiguren blijven buiten Git. Geen nieuwe tabel of softwareafhankelijkheid.
