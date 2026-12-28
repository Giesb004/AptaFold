# Fase 5 • Geïntegreerde DNA-benchmark

**Advies.** Behoud de MFE en de standaardlijst als uitgangspunt. Bied bij vervolgonderzoek een afzonderlijke rangschikking op verwachte paarafstand binnen +1 kcal/mol aan als te toetsen hypothese. Een breder venster geeft meer dekking, maar de rangschikking die bij +1 goed scoort werkt bij +2 minder goed. Het voordeel verschilt ook tussen de twee datasets. Er is geen onafhankelijke biologische validatie of voorspelling door Core.

## Volledige CSr3-selectie

Bij 25 °C en 1 M monovalent zout geven alle 25.000 sequenties een complete standaardlijst en een compleet venster van +1 kcal/mol. Bij +2 vallen 376 vensters buiten de grens van 200 kandidaten. Voor deze rijen geven we geen rang. De eerdere steekproef van 100 bevatte geen overschrijdingen.

| Kandidaten en ordening | n | Top 1 | Top 3 | Top 5 | Top 10 | Gedekt |
|---|---:|---:|---:|---:|---:|---:|
| Standaardlijst | 25.000 | 4.301 | 6.977 | 8.345 | 9.702 | 9.702 |
| +1 energie | 25.000 | 4.301 | 8.106 | 9.952 | 11.698 | 12.525 |
| +1 verwachte paarafstand | 25.000 | 5.439 | 8.952 | 10.354 | 11.839 | 12.525 |
| +1 MEA | 25.000 | 5.280 | 8.725 | 10.188 | 11.780 | 12.525 |
| +2 energie | 24.624 | 4.263 | 8.167 | 10.435 | 13.569 | 19.197 |
| +2 verwachte paarafstand | 24.624 | 3.667 | 7.367 | 9.390 | 11.983 | 19.197 |
| +2 MEA | 24.624 | 4.220 | 7.606 | 9.307 | 11.793 | 19.197 |

**Eerste keuze.** Bij +1 kcal/mol stijgt het aandeel exacte eerste keuzes van 17,204% voor energie naar 21,756% voor verwachte paarafstand. Gemiddelde F1 stijgt van 0,5481 naar 0,5706 en de gemiddelde paarafstand daalt van 5,89 naar 4,92. Precisie stijgt van 0,5114 naar 0,5750, sensitiviteit daalt van 0,6179 naar 0,5912. MEA heeft een iets hogere F1 van 0,5709. De centroid heeft een lagere gemiddelde afstand van 4,56 maar slechts 3.014 exacte treffers. Het beoordelingscriterium is dus relevant.

**Top vijf.** Bij +1 wint verwachte paarafstand ten opzichte van energie 1.419 treffers en verliest er 1.017. Dat is netto +1,608 procentpunt. Bij +2 wint dezelfde methode er 2.305 en verliest er 3.350, netto −4,244 procentpunt. Bij +2 levert energie ook 1.128 meer treffers op dan MEA. In de negen artikelen ligt de richting voor +2 anders.

**Dezelfde 24.624 rijen.** Bij verbreding van +1 naar +2 groeit de dekking van 12.274 naar 19.197, een winst van 6.923. Daarvan bereiken 598 extra referenties de top vijf bij sortering op energie. Bij verwachte paarafstand daalt de top vijf van 10.215 naar 9.390. De standaardlijst omvat 9.588 referenties op deze rijen. Daarvan ontbreken er 82 in +2. Zelfs een breed venster dekt de standaardlijst dus niet volledig. De mediaan van het aantal kandidaten is 8 bij +1 en 42 bij +2 over de respectieve complete lijsten.

**MFE-varianten.** De standaard heeft 4.301 exacte overeenkomsten, d0 heeft 3.043, d1 heeft 4.253, d3 heeft 4.264 en Mathews 1999 heeft 1.589. De beperkte winst voor 1999 onder de 31 constructen keert hier niet terug.

**Rekenkosten.** In de native CSr3-run was de middelste gemeten tijd voor MFE 0,82 ms, voor de standaardlijst 10,32 ms en voor de vensters +1 en +2 respectievelijk 5,57 en 10,55 ms. Het 95e percentiel voor +2 was 28,90 ms. De hoogste procespiek trad op bij +2 (253.552 KiB). Dit omvat de Python-controles en het volledig genereren van te grote vensters. De meting is niet rechtstreeks overdraagbaar op de begrensde webapp.

## De 31 constructen uit negen publicaties

| Kandidaten en ordening | n | Top 1 | Top 3 | Top 5 | Top 10 | Gedekt |
|---|---:|---:|---:|---:|---:|---:|
| Standaardlijst | 31 | 4 | 9 | 9 | 12 | 12 |
| +1 energie | 31 | 4 | 8 | 11 | 11 | 14 |
| +1 verwachte paarafstand | 31 | 6 | 11 | 12 | 13 | 14 |
| +1 MEA | 31 | 7 | 10 | 13 | 13 | 14 |
| +2 energie | 30 | 4 | 8 | 11 | 14 | 23 |
| +2 verwachte paarafstand | 30 | 6 | 10 | 13 | 14 | 23 |
| +2 MEA | 30 | 7 | 11 | 13 | 13 | 23 |

PDPN-A77 overschrijdt de limiet bij +2 kcal/mol. Op de 30 gezamenlijke gevallen groeit de dekking bij uitbreiding van +1 naar +2 van 14 naar 23. De top vijf op energie blijft 11. Bij MEA blijft het aantal 13, maar drie eerdere treffers verdwijnen en er komen drie andere bij. De standaardlijst bevat één referentie die zelfs bij +2 buiten het venster blijft.

Bij +1 neemt het aantal top-vijftreffers met MEA ten opzichte van energie toe van 11 tot 13. Bij gelijk gewicht per publicatie is het verschil +13,33 procentpunt, met een bereik van +2,5 tot +15 bij weglating van telkens één artikel. Bij +2 komt verwachte paarafstand bij gelijk gewicht op +4,44 procentpunt, met een ondergrens van nul in de weglatingsanalyse. Kleine groepen hebben veel invloed.

De centroid geeft zeven exacte eerste keuzes, inclusief twee lege referenties. De MFE met Mathews 1999 levert vijf treffers en gemiddeld F1 0,5691 tegen vier en 0,5804 met Mathews 2004. De acht treffers van d3 zijn geconcentreerd in Apt5 en E2-5. Deze voorbeelden geven geen robuuste reden voor een andere standaard.

## Protocol en grenzen

Alle rijen gebruiken ViennaRNA 2.8.0, één lineaire DNA-streng, 25 °C en 1 M monovalent zout. Mathews 2004 met dangles=2 is de referentie. De vier temperatuur- en zoutcondities van [fase 4](phase4.md) blijven apart. De modellen krijgen geen toegang tot de referenties bij het genereren of sorteren van kandidaten.

- **A** telt de 31 [gepubliceerde voorspellingen](README.md) uit negen artikelen. De negen benoemde constructreeksen vallen in dit bestand samen met de negen DOI-groepen. Eén rij per methode en reeks staat onder A-series. De labels zijn een voorlopige indeling. Zo zijn SL1 en CSL1 samengevoegd, evenals Apt5 en de vijf fragmenten. Er is geen onafhankelijke homologietoets uitgevoerd.
- **B** bevat alle 25.000 rijen van [CSr3](cortisol/), één selectieronde uit één publicatie. **B100** is de eerder bevroren steekproef van 100 rijen op sequentiehash binnen B. De steekproef dient voor regressiecontrole en telt nergens nogmaals mee in B. Er is geen annotatie van onafhankelijke families in deze selectie.
- Beide sets bevatten computervoorspellingen. De oorspronkelijke buffers, softwareversies en keuze tussen MFE en andere structuurdefinities zijn niet overal bekend. Alle resultaten zijn verkennend. De gereserveerde experimentele gegevens blijven buiten deze vergelijking.

### Dertien rapportregels per groep

1. **mfe**, **1999**, **d0**, **d1** en **d3** rapporteren elk één MFE-structuur. Bij 1999 verandert alleen de parameterlader. Bij d0, d1 en d3 verandert uitsluitend de instelling voor helixuiteinden. De waarschuwingen voor [Mathews 1999](phase1.md) en voor [d3-scores](phase2.md) blijven gelden. Geen d3-ensembleberekening.
2. **standard** volgt de kaartvolgorde van de app. Eerst MFE en centroid, dan maximaal acht unieke Zuker-alternatieven op energie. Gelijke MFE en centroid bezetten twee kaarten, voor de rang tellen we de paarset één keer. **centroid** is afzonderlijk als enkele voorspelling opgenomen. Bij gelijke Zuker-energie beslist de native volgorde. Voor CSL1 wisselen plaatsen 6 en 7 ten opzichte van WASM, voor PDPN-A289 plaatsen 7 en 8. Alle 31 standaardsets komen overeen, deze wissels raken geen gerapporteerde top-k-grens.
3. **window1** en **window2** bevatten alle unieke Wuchty-kandidaten binnen respectievelijk 1 en 2 kcal/mol boven het minimum. Een centroid buiten het venster telt niet mee. De drie ordeningen gebruiken [dezelfde vaste regels](ranking.md) uit [ranking.py](ranking.py). Energie oplopend, verwachte paarafstand oplopend of MEA met γ=1 aflopend. De laatste twee gebruiken de volledige native paarkansen. Bij gelijke score na afronding op tien decimalen beslissen energie, voorkeur voor de MFE en lexicografische dot-bracketvolgorde. Dit zijn benchmarkordeningen. De app sorteert het venster op energie en kan bij een gelijke energie een andere volgorde tonen.

[Core](phase3.md) heeft nog geen onafhankelijke energieset of sequentiebrede vouwrecursie. Een rang voor Core of de afzonderlijke magnesiumhypothese zou daarom geen vergelijkbare voorspelling voorstellen. Geen NUPACK-software uitgevoerd.

### Hoe de tabellen te lezen

- [metrics.csv](phase5/metrics.csv) geeft per methode n volledige lijsten en limit uitgesloten vensters boven 200 kandidaten. De native controle somt het venster eerst op en markeert dan de overschrijding. De WASM stopt tijdens het genereren. Er wordt nooit een gedeeltelijke lijst gescoord. Voor de gevraagde taak over alle rijen ligt het onbekende aantal treffers tussen de waargenomen treffers en dat aantal plus limit.
- top1, top3, top5 en top10 zijn absolute aantallen exacte overeenkomsten binnen de eerste k unieke paarsets. Is de lijst korter, dan telt de hele lijst. Voor een enkele voorspelling zijn alle vier gelijk. covered telt de exacte treffers op enige positie. Een ontbrekende referentie in een volledige lijst telt als misser. medianCandidates is de mediaan van de lijstlengten.
- Voor de eerste kandidaat P en referentie R is h de grootte van de doorsnede. Precisie is h/|P|, sensitiviteit h/|R|, F1 is 2h/(|P|+|R|) en de paarafstand is |P|+|R|−2h. Het gemiddelde per maat gebruikt alleen gedefinieerde waarden, met afzonderlijke noemers in de N-kolommen. exactEmpty telt exact gelijke lege paarsets. Voor deze rijen zijn F1, precisie en sensitiviteit ongedefinieerd.
- [paired.csv](phase5/paired.csv) vergelijkt per venster de top vijf van beide alternatieve ordeningen met energie. gained en lost zijn wissels op dezelfde rijen, deltaPP is het netto verschil in procentpunten. Voor A geven equalPaperPP en omitMinPP/omitMaxPP het gemiddelde met gelijke gewichten per publicatie en het bereik na telkens één weglating. Dit is gevoeligheid voor de groepskeuze. Een betrouwbaarheidsinterval dat alle sequenties onafhankelijk veronderstelt is hier ongeschikt.
- [matched.csv](phase5/matched.csv) vergelijkt +1 met +2 op uitsluitend de gezamenlijke volledige gevallen. Een winst in dekking kan samengaan met verlies van eerdere treffers in de top vijf.
- [standard.csv](phase5/standard.csv) vergelijkt beide vensters en alle drie ordeningen op diezelfde gezamenlijke gevallen met de standaardlijst. gained en lost zijn hier steeds ten opzichte van die lijst.
- [performance.csv](phase5/performance.csv) meet per modus in een eigen Python-proces de wandtijd per sequentie inclusief fold_compound, de voor die modus vereiste berekeningen en rangschikking. De venstertijden omvatten alle drie ordeningen en interne consistentiecontroles. De standaardtijd omvat de centroid. Geen bestandstoegang of vergelijking met de publicatie binnen de timer. medianMs is de middelste waarneming (bovenste bij even aantal), p95Ms het 95e percentiel volgens de dichtstbijzijnde hogere rang. peakKiB is de Linux-piek-RSS van het hele proces inclusief invoer, Python en bindings. Deze meting is geen browserlatentie. De meetprocessen deelden in deze cloudrun CPU-tijd. Absolute tijden kunnen sterk variëren.

## Herhalen

Gebruik Linux, Python 3.12 en de officiële ViennaRNA 2.8.0-binding zoals in [fase 1](phase1.md). De [runner](phase5.py) start een nieuw [rekenproces](phase5_worker.py) per dataset en modus. Dit voorkomt vermenging van globale parametertabellen. Gebruik voor de volledige run het [CSr3-bestand](cortisol/README.md#herhalen-vanuit-de-repository) van de auteurs. Het programma controleert de bronhash, de steekproef en de opgeslagen controles. Alle berekeningen zijn lokaal. De gerapporteerde invoerhashes staan in [run.json](phase5/run.json).

Vanuit de repository, eerst de snelle test met alleen de 31 constructen:

```sh
set -e
cd benchmarks/literature
python3 -B phase5_test.py
tmp=$(mktemp -d)
python3 -B phase5.py "$tmp/klein"
```

Volledige run en vergelijking met de bewaarde uitkomsten in dezelfde shell:

```sh
python3 -B phase5.py "$tmp/volledig" /tmp/CSr3_combined.csv
for file in metrics.csv paired.csv matched.csv; do
  cmp "$tmp/volledig/$file" "phase5/$file"
done
```

De volledige run berekent acht modi per dataset en kan meerdere minuten duren. De tijd en piek-RSS worden afzonderlijk opgeslagen en niet op bytegelijkheid getest. De runner bewaart alleen samenvattingen en bronhashes. De tijdelijke records bevatten geen sequenties. De CSr3-bron en de individuele voorspellingen van de auteurs blijven buiten de repository.

De controles vergelijken onder meer de native eerste structuur en rang met ranking.json, de d1- en d3-structuren met fase 2, de 100 MFE-hashes en 200 vensterverzamelingen met de WASM-steekproef en de volledige CSr3-MFE-, d1- en d3-uitkomsten met de tellingen en F1-gemiddelden van fase 2. De tweede uitvoering van dezelfde bibliotheek toetst de reproduceerbaarheid van de software. Experimentele juistheid vereist een afzonderlijke toets.
