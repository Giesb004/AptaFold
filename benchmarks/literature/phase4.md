# Fase 4 • Zout, magnesium en temperatuur

**Besluit.** Behoud de bestaande monovalente ViennaRNA-berekening. De huidige gegevens ondersteunen geen algemene Mg²⁺-correctie voor ssDNA-aptameren. Een gepubliceerde benadering voor mengsels is apart doorgerekend. De uitkomst wordt nergens bij ViennaRNA opgeteld. De app accepteert geen magnesiumparameter.

## Temperatuur en monovalent zout

[Native berekening](phase4.py) met ViennaRNA 2.8.0, DNA Mathews 2004 en dangles=2. Voor beide datasets gebruiken we het eerder vastgelegde [CSr3-raster](cortisol/README.md). De 147 mM komt uit de AptaClux-documentatie als mogelijke standaard. De controle van 150 mM uit ranking.json is een ander werkpunt. Herkomst van de historische voorspellingen en werkelijk gebruikte buffers blijven onzeker.

| °C | M | Exact uit 31 | Gem. F1 (n) | Exact uit 25.000 | Gem. F1 (n) |
|---:|---:|---:|---:|---:|---:|
| 25 | 1 | 4 | 0,5804 (31) | 4.301 | 0,5481 (25.000) |
| 25 | 0,147 | 6 | 0,5897 (29) | 5.723 | 0,5799 (24.998) |
| 37 | 1 | 7 | 0,6494 (29) | 5.338 | 0,5722 (24.998) |
| 37 | 0,147 | 8 | 0,5846 (29) | 3.469 | 0,4330 (24.998) |

F1 per construct is tweemaal het aantal gedeelde paren gedeeld door de som van beide aantallen paren. Twee lege paarsets tellen als exact en vallen buiten het F1-gemiddelde. Bij de 31 betreft dit Apt5.5-28 en Apt5.9-32. De twee extra treffers bij 25 °C en 147 mM zijn precies die twee. Het zijn verwante constructen uit negen publicaties en daarnaast één selectiecohort. De uitkomsten meten overeenstemming met computervoorspellingen. Kies hieruit geen optimale experimentele buffer.

**Gepaarde vergelijking.** Elke rij vergelijkt dezelfde sequenties. Een wissel betekent dat de teruggegeven MFE-paarset verandert. Eventuele andere minima bij gelijke energie zijn niet opgesomd.

| Verandering | Wissels uit 31 | Wissels uit 25.000 | Nieuwe exacte CSr3-treffers | Verloren |
|---|---:|---:|---:|---:|
| 1 → 0,147 M bij 25 °C | 15 | 9.662 | 2.115 | 693 |
| 1 → 0,147 M bij 37 °C | 19 | 13.741 | 614 | 2.483 |
| 25 → 37 °C bij 1 M | 23 | 13.790 | 2.365 | 1.328 |
| 25 → 37 °C bij 0,147 M | 21 | 16.257 | 1.057 | 3.311 |

Voor CSr3 keert de richting van het verschil in exacte overeenkomst bij zoutverlaging om tussen de twee temperaturen. Dit is een eigenschap van de benchmark en het model. Zie [gepaarde tellingen](phase4-cortisol.json). start en end zijn nulgebaseerde indices in runs, in de volgorde van de eerste tabel. Alle vier eerdere aantallen en gemiddelde F1-scores zijn gereproduceerd. In 100.000 berekeningen was de energie van de teruggegeven structuur bij herevaluatie gelijk aan de MFE tot op 0,01 kcal/mol.

## Vaste geometrie en modelkeuze

[CSV](phase4.csv) bevat de geoptimaliseerde db en mfe per conditie. R is de vaste gepubliceerde structuur, B steeds de vaste voorspelling bij 25 °C en 1 M. De kolommen mfe, R, B en gap = R − B staan in **honderdsten kcal/mol**. ensemble staat in **kcal/mol**. De lusbijdragen zijn voor R en B bij elk werkpunt opgeteld en gecontroleerd tegen de native evaluator. Een negatieve gap zegt dat R lager ligt dan B. Een derde structuur kan nog gunstiger zijn.

Bij E2-5-1 verschuift gap bij 1 M van +0,86 naar −0,09 kcal/mol bij opwarming. Bij 147 mM verschuift die van +0,75 naar −0,21. In geen van deze vier gevallen is de gepubliceerde structuur de teruggegeven MFE.

De [aparte gevoeligheidsberekening](phase4-ions.py) toetst de hypothese uit [Fornace et al. 2020, supplement S1.2, S5–S8](https://doi.org/10.1021/acssynbio.9b00523.s001). Per paar is de verschuiving ten opzichte van 1 M monovalent zonder magnesium in kcal/mol

    −0,114 × ln(c + 3,3 × √m) × T / 310,15

Hier zijn c en m de **getalswaarden in mol/l** van respectievelijk Na⁺ + K⁺ + NH₄⁺ en Mg²⁺, T in kelvin. De eenheden zitten in de empirische coëfficiënten. De natuurlijke logaritme volgt ook uit [SantaLucia 1998, vergelijking 7](https://pmc.ncbi.nlm.nih.gov/articles/PMC19045/). De helling komt uit korte duplexen. Het supplement breidt de correctie uit naar structuren door het halve fosfaataantal te benaderen met het aantal basenparen en een zout-onafhankelijke enthalpie aan te nemen. Het model verwaarloost onder andere specifieke bindingsplaatsen en afzonderlijke luseffecten. Gebruik hier alleen het historische domein van 0,05–1 M monovalent en 0–0,2 M Mg²⁺. De analyseroutine beperkt de temperatuur tot de twee geteste waarden.

| c = 147 mM | m = 0 mM | m = 1 mM | m = 5 mM |
|---|---:|---:|---:|
| 25 °C | +0,210118 | +0,151330 | +0,105937 |
| 37 °C | +0,218575 | +0,157421 | +0,110201 |

Dit zijn modeluitkomsten per paar voor illustratieve ioncondities. Het verschil tussen kolommen geeft de bijdrage van de gewijzigde Mg²⁺-invoer binnen deze benadering. Er zijn geen gemeten Mg²⁺-condities voor deze constructen verondersteld. De berekening zet totaal magnesium niet om in vrij magnesium.

**Toets zonder Mg²⁺.** Bij zoutverlaging is de voorspelde verandering van gap in dit historische model evenredig met het verschil in aantal paren. Van 31 constructen hebben er zes evenveel paren in R en B, waaronder vier identieke paarsets. Voor de twee verschillende paarsets geeft ViennaRNA wel een verschuiving (−0,02 en +0,44 bij 25 °C, −0,01 en +0,45 bij 37 °C). Bij elke temperatuur hebben zeven constructen tegengestelde tekens voor de verschuiving van gap in beide modellen. De modellen zijn dus zelfs in de monovalente limiet niet onderling verwisselbaar. Dit bepaalt niet welk model fysisch beter is.

## Reproductie

Python 3.12.14 met ViennaRNA 2.8.0 en Node 24.22.3. Gebruik de [fase 1-omgeving](phase1.md) en het [bronbestand van CSr3](cortisol/README.md#herhalen-vanuit-de-repository). Voer vanuit de repository uit.

```sh
set -e
cd benchmarks/literature
tmp=$(mktemp -d)
python3 -B phase4.py > "$tmp/phase4.csv"
cmp "$tmp/phase4.csv" phase4.csv
node phase4.mjs
python3 -B phase4-ions.py
python3 -B phase4.py /tmp/CSr3_combined.csv > "$tmp/cohort.json"
cmp "$tmp/cohort.json" phase4-cortisol.json
```

[WASM-controle](phase4.mjs) vergelijkt 124 MFE-structuren en energieën, centroidstructuren en ensemble-energieën (tolerantie 0,0001 kcal/mol) met de native uitkomsten en controleert de afwijzing van Mg²⁺. Zie de [wetenschappelijke afweging](../../docs/scientific-sources.md#ionen-en-temperatuur-in-fase-4) en het [testverslag](../../docs/validation-report.md#fase-4-en-controle-van-de-rekentools).
