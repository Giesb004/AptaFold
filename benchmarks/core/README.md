# AptaFold Core voor korte DNA-strengen

Deze proef toetst een zelfstandige TypeScript-implementatie aan ViennaRNA 2.8.0. Beide gebruiken Mathews 2004. De uitkomsten toetsen de implementatie van dit model. De referenties in A en CSr3 zijn gepubliceerde voorspellingen. De [NMR-pilot](../experimental/) en gereserveerde families blijven buiten deze vergelijking.

## Model en grenzen

1. **Parameterkeuze.** Voor de vergelijking is de [officiële DNA-set](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/misc/dna_mathews2004.par) vastgezet. De [analyse van fase 1](../literature/phase1.md) geeft onvoldoende grond voor een wissel naar 1999 of vermenging met duplexparameters. Alleen lokale invoer met SHA-256 `9031bd67d4f40e72e8b8bd8e6b973dc18bf100e8d9faf14e42ab7c814ad92103` wordt geaccepteerd. Zie [rechten](../../docs/licensing.md). Geen tabellen meegeleverd.
2. **Vaste structuur.** [dna.ts](../../engines/aptafold-core/dna.ts) ontleedt geneste paren in haarspelden, stacks, bulges, interne lussen, multilussen en de buitenlus. Eindtermen zitten in de bijbehorende lus. Eén lineaire ongemodificeerde streng van 1–100 A/C/G/T, AT, CG en GT in beide richtingen, minimaal drie basen binnen elk paar. Maximaal 30 ongepaarde basen per interne lus of bulge. Langere haarspelden gebruiken logaritmische extrapolatie. Geen pseudoknopen, G-quadruplexen, ligand, Mg²⁺ of RNA.
3. **Minimum.** [fold.ts](../../engines/aptafold-core/fold.ts) berekent per interval een gesloten paar B, buitenste suffix X of multilussegment M0/M1/M2 met minimaal nul, één of twee takken. De eerste minimale decompositie wint bij gelijke energie. In segmenten komt een ongepaarde basis eerst. Elke teruggelezen structuur wordt opnieuw geëvalueerd.
4. **Ensemble.** Dezelfde decomposities bepalen ln Z via log-sum-exp. De omgekeerde doorgang berekent buitengewichten. Voor een paar is de kans exp(ln binnen + ln buiten − ln Z). De rest per positie is de ongepaarde kans. Dezelfde discrete energieën gelden voor minimum en ensemble. Met de vaste lusgrens is de tijd kubisch in de lengte en het geheugen kwadratisch.
5. **Stapeling.** Standaard geldt de dangles=2-conventie met naburige basen, inclusief aangrenzende helixuiteinden. Optioneel vervangt een expliciete functie de dangle- en mismatchtermen aan multilus en buitenlus. Elke vrije buur kan dan eenmaal worden gebruikt. Direct aangrenzende uiteinden kunnen samen één coaxiale toestand vormen, ook over de sluiting van de multilus. Deze route kost tot vierdegraads tijd. [Fase 3](../literature/phase3.md) beschrijft de vaste paarsets. De zoekfunctie minimaliseert over individuele toestanden en sommeert voor Z over alle toestanden van alle structuren. De paarset van de goedkoopste toestand hoeft niet de waarschijnlijkste paarset te zijn. Voor deze route ontbreken fysisch gevalideerde DNA-scores. De [vervolgproef](junction.md) vergelijkt exclusieve eindtoewijzing met een duplexbenadering voor coaxiale contacten.
6. **Vergelijking.** [reference.py](reference.py) genereert lokale controlewaarden met de native bindings. [compare.mjs](compare.mjs) leest ze pas bij de vergelijking. De kern zelf roept geen ViennaRNA aan. De cohortproef gebruikt afzonderlijke processen en bewaart alleen totalen.

### Eenheden en conventies

De oorspronkelijke proef gebruikt 25 of 37 °C en monovalent zout 1 of 1,021 M. De [zoutproef](salt.md) voegt 50, 147 en 150 mM toe. De waarde 1,021 M is een controle bij de referentieconcentratie. Met T in kelvin gebruiken we H − (H − G₃₇) T/310,15, afgekapt richting nul in honderdsten kcal/mol. Voor haarspelden boven 30 komt bij de waarde voor 30 de afgekapt berekende term 107,856 × T/310,15 × ln(lengte/30) in dezelfde eenheid. R = 0,00198717 kcal/(mol K). De gehele zouttermen bij 1 en 1,021 M zijn nul behalve +0,01 kcal/mol per multilus bij 1 M. Het controlescript verifieert deze termen tegen de native parameterstructuur en de lusfunctie voor lengtes 1–100, onafhankelijk van de benchmarkuitkomsten. Geen interpolatie naar andere buffers. Zie ViennaRNA [parameters](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/params/params.c), [zout](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/params/salt.c) en [wetenschappelijke bronnen](../../docs/scientific-sources.md).

## Resultaten

- Volledige opsomming op zeven korte strengen met acht instellingen geeft 56 controles en 9.064 beoordelingen. De minima, ln Z, ensemble-energie en alle paar- en ongepaarde kansen komen binnen 10⁻⁸ overeen. De opsomming deelt de energiefuncties met de zoekcode en gebruikt voor stapeling de aparte vaste-structuurmodule.
- De grensproef met 50 herhalingen van GC bij 37 °C en 1,021 M geeft bij beide implementaties 48 paren rond vier vrije basen en −100,00 kcal/mol. Herhaalde berekening, symmetrie en normalisatie zijn gecontroleerd.
- Alle 416 synthetische motiefgevallen per conditie geven dezelfde energie als native ViennaRNA op 0,01 kcal/mol. Voor 31 constructen uit A en de vaste 100 uit CSr3 zijn bij vier condities alle 524 minima gelijk. Ook de vaste gepubliceerde en de native gekozen structuren geven dezelfde energie bij herevaluatie. 510 van 524 gekozen structuren zijn identiek. De overige 14 zijn gelijkwaardige minima volgens Core.
- De grootste absolute verschillen met de standaardpartitiefunctie zijn 0,06685 kcal/mol voor de ensemble-energie en 0,01100 voor een paarkans. Alleen in een extra controle zetten we pf_smooth op 0. De maxima worden dan 0,00941 kcal/mol en 0,00628. Bij 1,021 M liggen beide dan onder 0,00002. Afvlakking en zoutbehandeling verdienen afzonderlijk onderzoek. Exacte ensemblepariteit is niet aangetoond.
- [comparison.json](comparison.json) geeft per conditie en set het aantal gelijke structuren met ViennaRNA (same), exacte treffers tegen de publicatie (exact), gemiddelde paar-F1 met aantal gedefinieerde waarden (defined), maximale absolute verschillen voor ensemble-energie en paarkans (maxDelta, maxPair), dezelfde maxima zonder afvlakking (maxRaw, maxPairRaw) en de gemiddelde absolute kansafwijking over alle i < j (mae). F1 ontbreekt alleen bij twee lege paarsets. Bij 25 °C en 1 M zijn er 4/31 en 17/100 exacte treffers.

## Volledige CSr3-selectie

Bij 25 °C en 1 M zijn [25.000 minima](cohort.json) gelijk aan native ViennaRNA. Core evalueert elke native structuur opnieuw op dezelfde energie. Bij 24.778 sequenties is ook de gekozen structuur gelijk. De 222 andere keuzes bij gelijke energie geven netto 15 extra overeenkomsten met de publicatie. Core haalt 4.316/25.000 (17,264%) en ViennaRNA 4.301/25.000 (17,204%). De gemiddelde paar-F1 van Core bedraagt 0,54859. Dit is één selectieronde met mogelijk verwante varianten. B100 is hiervan een deelverzameling. Het verschil van 0,060 procentpunt biedt geen bewijs van betere biologische voorspellingen. De volledige proef vergelijkt alleen minima en paarsets.

## Reproductie

Voer dit uit vanuit de projectmap met Bash, Node 24 en Python 3.12. Haal de bron-CSV op volgens de [CSr3-instructies](../literature/cortisol/README.md). De loader controleert de hash. Houd de tussengegevens buiten Git.

```bash
set -eo pipefail
work=$(mktemp -d)
python3 -m pip install --target "$work/lib" ViennaRNA==2.8.0
export PYTHONPATH="$work/lib"
par="$work/2004.par"
csv=/tmp/CSr3_combined.csv
curl -fLsS https://raw.githubusercontent.com/ViennaRNA/ViennaRNA/v2.8.0/misc/dna_mathews2004.par -o "$par"
node benchmarks/core/test.mjs "$par"
python3 -B benchmarks/core/reference.py "$csv" > "$work/refs.ndjson"
node benchmarks/core/compare.mjs "$par" "$work/refs.ndjson" > "$work/comparison.json"
diff -u benchmarks/core/comparison.json "$work/comparison.json"
python3 -B benchmarks/core/cohort.py "$csv" | node benchmarks/core/cohort.mjs "$par" > "$work/cohort.json"
diff -u benchmarks/core/cohort.json "$work/cohort.json"
```

Controleer bij andere platforms eventuele verschillen in de laatste decimalen van drijvendekommagetallen afzonderlijk.

## Vrij te gebruiken parameterset

De [vrije set](free.md) is apart van bovenstaande vergelijking. Zij levert eigen tabellen mee onder MIT- en BSD-3-voorwaarden en wordt nog niet door de vouwcode gebruikt. Controleer met `node benchmarks/core/free.mjs`, of met de twee bronbestanden als argument voor de volledige kruiscontrole.
