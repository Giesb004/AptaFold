# Vrij te gebruiken DNA-parameterset

**Besluit.** De set is samengesteld, geverifieerd en **vrijgegeven**: hij drijft sinds [AptaFold Core](../../engines/aptafold-core/README.md) de uitgeleverde applicatie aan. De stapelings- en mismatchlaag is kruisgecontroleerd tegen twee onafhankelijk gelicentieerde implementaties zonder één afwijking.

Er is geen rechtenblokkade meer. Twee punten golden eerder als zodanig en zijn allebei van aard veranderd. De terminale mismatches stonden op naam van een octrooiaanvraag; die is vervallen. De luslaag heeft één bron zonder herkomst per getal, maar die bron is seqfold onder MIT, en MIT staat herdistributie toe. Dat is dus **geen rechtenvraag maar een verifieerbaarheidsvraag**: de getallen mogen mee, ze zijn alleen niet onafhankelijk bevestigd. Dat staat hieronder als zodanig gemarkeerd en in de applicatie zelf vermeld.

Dit is de eerste parameterset die de repository zelf meelevert. Alle eerdere tabellen blijven buiten Git omdat de ViennaRNA-voorwaarden betaalde herdistributie verbieden. MIT en BSD-3 staan herdistributie met bronvermelding juist wel toe. Daarom staat [dna-santalucia.json](../../engines/aptafold-core/free/dna-santalucia.json) wel in de repository en de Mathews 2004-tabellen niet.

De set is **niet** Mathews 2004 en **niet** NUPACK dna04. Hij is grover dan beide. Zie de dekkingstabel hieronder.

## Herkomst en rechten

| Tabel | n | Primaire bron | Kruiscontrole | Rechten |
|---|---:|---|---|---|
| stack | 10 | SantaLucia & Hicks 2004, geharmoniseerd uit [SantaLucia 1998](https://doi.org/10.1073/pnas.95.4.1460) | 14/14 gelijk aan Biopython `DNA_NN4` | Tijdschriftartikelen |
| init | 4 | SantaLucia & Hicks 2004, initiatie en symmetrie | idem | Tijdschriftartikelen |
| internalMismatch | 51 | Allawi & SantaLucia 1997/1998, [Peyret et al. 1999](https://doi.org/10.1021/bi9825091), Watkins & SantaLucia 2005 | 51/51 gelijk aan `DNA_IMM1` | Tijdschriftartikelen |
| terminalMismatch | 48 | SantaLucia & Peyret 2001, octrooiaanvraag WO 01/94611 (vervallen) | 48/48 gelijk aan `DNA_TMM1` | Vrij bruikbaar |
| danglingEnd | 32 | [Bommarito, Peyret & SantaLucia 2000](https://doi.org/10.1093/nar/28.9.1929) | 32/32 gelijk aan `DNA_DE1` | Tijdschriftartikel |
| hairpinLoop | 30 | Door seqfold toegeschreven aan SantaLucia & Hicks 2004 | **geen** | Herkomst per getal niet gedocumenteerd |
| bulgeLoop | 30 | idem | **geen** | idem |
| internalLoop | 30 | idem | **geen** | idem |
| multibranch | 4 | Alleen seqfold, geen bronvermelding | **geen** | Onbekend |
| specialHairpin | 131 | Door seqfold toegeschreven aan de tri- en tetralusbonussen van 2004 | **geen** | Herkomst per getal niet gedocumenteerd |

De compilatie komt uit [seqfold](https://github.com/Lattice-Automation/seqfold) `src/core/data.rs` onder MIT, © 2019 Lattice Automation. De kruiscontrole gebruikt [Biopython 1.86](https://github.com/biopython/biopython/blob/biopython-186/Bio/SeqUtils/MeltingTemp.py), dat voor dat bestand een BSD-3-Clause-keuze biedt. Beide vermeldingen staan in [additional-notices.txt](../../public/additional-notices.txt). Zie verder [rechten](../../docs/licensing.md) en [bronnen](../../docs/scientific-sources.md).

**Over terminalMismatch.** Biopython schrijft deze tabel toe aan octrooiaanvraag WO 01/94611, niet aan een artikel. De aanvraag is vervallen: prioriteit 7 juni 2000, indiening 7 juni 2001, publicatie 13 december 2001, verval omstreeks 7 december 2002, en twintig jaar vanaf indiening liep hoe dan ook in juni 2021 af. Een octrooi beschermt bovendien een methode en niet gemeten getallen. De tabel wordt daarom als vrij bruikbaar behandeld, herverspreid onder de MIT- en BSD-3-voorwaarden van de implementaties waaruit de waarden zijn overgenomen en bevestigd. Geen juridisch oordeel; de vervallen status is buiten deze repository vastgesteld en is vanuit deze sessie niet te verifiëren.

**De tabel dekt alleen Watson-Crick sluitende paren.** Dat is een datavraag, geen rechtenvraag: er staan nul G·T-sluitende ingangen in, bij geen enkele bron. Zie de [G·T-vergelijking](free-vs-vienna.md).

**Let op bij de luslaag.** Voor hairpinLoop, bulgeLoop, internalLoop, multibranch en specialHairpin is geen tweede vrij gelicentieerde implementatie gevonden. De getallen zijn dus niet onafhankelijk bevestigd en seqfold documenteert de herkomst niet per getal. Herdistributie is toegestaan, want seqfold staat onder MIT; wat ontbreekt is bevestiging, niet toestemming. Dit is precies de laag die de [smeltreeks](../experimental/melting.md) als zwak aanwijst.

## Controles

[free.mjs](free.mjs) controleert de meegeleverde set zonder netwerk of externe bestanden. Met de twee bronbestanden als argument volgt bovendien de volledige kruiscontrole.

- **Structuur.** Formaatcodering, aanwezigheid van alle tien stappen, luslengten 1 tot en met 30 aaneengesloten, elke waarde een eindig paar ΔH en ΔS. Een gewijzigd formaat, een ontbrekende stap en een misvormde waarde worden alle drie geweigerd.
- **Spiegeling.** Een duplexsleutel `XY/ZW` beschrijft dezelfde stapeling als `WZ/YX`. De set bewaart één oriëntatie en de controle bevestigt dat geen tabel beide tegelijk bevat. Bij de 338 sleutels van seqfold waren er nul tegenstrijdige spiegelparen; de gededupliceerde aantallen 48 en 32 komen exact overeen met Biopython.
- **Eenheidsomrekening.** ΔG(T) = ΔH − T ΔS / 1000. Voor de tien stappen is het resultaat bij 37 °C vergeleken met de ΔG₃₇-kolom die in dezelfde publicatie naast ΔH en ΔS staat. Die kolom is een onafhankelijke uitdrukking van dezelfde metingen, dus dit toetst de omrekening en niet de overname. De grootste afwijking is **0,0147 kcal/mol**, verenigbaar met afronding op twee decimalen.
- **Temperatuurgedrag.** Stapelingen zijn stabiliserend en worden zwakker bij stijgende temperatuur. Lustermen zijn destabiliserend en groeien met de temperatuur. Langere lussen kosten meer, met drie gedocumenteerde uitzonderingen waar de gepubliceerde tabellen zelf niet monotoon zijn: haarspeld 5, bulge 2 en interne lus 13.
- **Kruiscontrole.** 507 vergelijkingen tegen beide bronbestanden, **nul afwijkingen**.

```
{"tables":{"stack":10,"init":4,"internalMismatch":51,"terminalMismatch":48,
"danglingEnd":32,"hairpinLoop":30,"bulgeLoop":30,"internalLoop":30,
"multibranch":5,"specialHairpin":131},"worstStackDeviation":0.0147,
"upstream":{"checked":507,"disagree":0}}
```

## Verschil met de huidige evaluator

De bestaande [vaste-structuurevaluator](../../engines/aptafold-core/dna.ts) verwacht de tabelvormen van ViennaRNA. De vrije set heeft een andere modelvorm en is dus geen directe vervanging. Ontbrekend ten opzichte van de huidige route:

1. **int11, int21 en int22.** Expliciete tabellen voor 1×1-, 2×1- en 2×2-interne lussen ontbreken. De vrije set behandelt die met de generieke luslengte plus mismatchtermen. NUPACK dna04 heeft deze tabellen wel, uit Peyret. Hier zitten de grootste te verwachten verschillen.
2. **Contextafhankelijke mismatches.** ViennaRNA heeft aparte tabellen voor haarspeld, multilus, buitenlus en interne lus. De vrije set heeft één interne en één terminale mismatchtabel.
3. **NINIO-asymmetrie.** Geen asymmetrieterm voor ongelijke interne lussen.
4. **Temperatuurafhankelijke vertakking.** `multibranch` is een viertal gewone ΔG-waarden zonder enthalpie: `close + branch × n + unpaired × k`, of `close + tight` bij nul ongepaarde basen. Deze term **volgt de temperatuur niet**. De loader markeert dat expliciet met `temperatureDependent: false`. Voor smelt- en temperatuurreeksen is dit onbruikbaar en moet een eigen term komen.
5. **Zout.** De referentie is 1 M NaCl, niet de interne 1,021 M van ViennaRNA. De twee referentiepunten zijn niet uitwisselbaar. Het bestaande [zoutmodel](salt.md) is op de ViennaRNA-geometrie geijkt en mag niet zonder meer op deze set worden toegepast.

Punten 1 tot en met 3 maken de set grover maar laten hem werken. Punt 4 is een echte blokkade voor een deel van het bestaande onderzoek. Punt 5 vraagt een aparte keuze. Voor punt 1 is apart nagegaan welke gemeten data vrij beschikbaar is; zie de [inventarisatie van interne lussen](internal-loops.md).

## Reproductie

De bronbestanden blijven buiten Git. Voer uit vanuit de projectmap.

```bash
set -eo pipefail
work=$(mktemp -d)
curl -fLsS https://raw.githubusercontent.com/Lattice-Automation/seqfold/main/src/core/data.rs -o "$work/data.rs"
curl -fLsS https://raw.githubusercontent.com/biopython/biopython/biopython-186/Bio/SeqUtils/MeltingTemp.py -o "$work/MeltingTemp.py"
node benchmarks/core/free.mjs
node benchmarks/core/free.mjs "$work/data.rs" "$work/MeltingTemp.py"
```

De eerste opdracht controleert uitsluitend wat de repository meelevert. De tweede voegt de kruiscontrole toe. Beide moeten `"disagree":0` geven. Let op dat seqfold `main` volgt: bij een wijziging stroomopwaarts verandert de SHA-256 in het `attribution`-veld van de set en moet de kruiscontrole opnieuw worden beoordeeld.

## Dangling ends en de vertakkingsterm

Twee ontbrekende stukken zijn alsnog ingebouwd, en de uitkomst is niet wat de doorlichting verwachtte.

**Dangling ends.** De tabel van Bommarito, Peyret & SantaLucia 2000 lag ingelezen en omgerekend klaar maar werd nergens gebruikt: `extra()` gooide een fout en `micro` stond op `false`, dus geen enkel helixuiteinde kreeg een bijdrage. Dat is nu verholpen. Een base naast een helixuiteinde mag erop stapelen, en de recursies behandelen dat als een toestand van de lus: de base wordt door precies één helix opgenomen, zodat een dangle alleen wordt aangerekend waar werkelijk een ongepaarde base ligt en een junctie die strak tegen haar helices aan ligt niets krijgt.

Dat laatste is het hele punt. Een eerste poging kende de bijdrage onvoorwaardelijk toe, zoals ViennaRNA bij dangles=2 doet, en las de buur uit de sequentie zonder te vragen of die zelf gepaard was. Dat liep aantoonbaar mis: het aantal vertakkingen schoot van 1 naar 22 van de 26 en de eenzame basenparen verdrievoudigden van 9 naar 25. Met beide zijden opgeteld was het nog erger dan met één. De toestandsversie houdt de eenzame basenparen op 9, onder de 12 van ViennaRNA, en brengt het aantal basenparen op 369 tegen 366 in de tekeningen.

Eén base op één streng is een dangling end, twee bases, één op elke streng, een terminale mismatch. Beide tabellen hebben het sluitende paar in kolom 1, geverifieerd op alle 48 respectievelijk 32 ingangen; wat verschilt is aan welke kant de ongepaarde bases liggen. De sleutelopbouw is met de hand gecontroleerd tegen seqfold `src/core/fold.rs` regels 485–507 en vastgelegd in [free-fold.mjs](free-fold.mjs), omdat een verkeerd om gebouwde sleutel stil nul zou opleveren terwijl elke consistentietoets blijft slagen.

**Enthalpie voor de vertakkingsterm.** `close`, `branch`, `unpaired` en `tight` stonden als kale ΔG zonder enthalpie, dus een drieweg-junctie kostte evenveel bij 25 als bij 95 °C terwijl de rest van de set uit ΔH/ΔS-paren bestaat. Ze staan nu als [ΔH, ΔS] met ΔH = 0: de term wordt als zuiver entropisch opgevat, waardoor ΔG₃₇ de gepubliceerde waarde houdt en de kosten met de temperatuur meegroeien. Dat is dezelfde natuurkunde als de Jacobson-Stockmayer-term die de set al voor luslengte gebruikt. **Het is een aanname over lussluiting, geen meting**, en staat als zodanig in het herkomstblok.

### Wat het oplevert, en wat niet

| | zonder | met toestanden | tekening | ViennaRNA |
|---|---:|---:|---:|---:|
| Vertakkingen gevonden | 1/26 | 9/26 | 5/26 | 5/26 |
| Basenparen | 361 | **369** | 366 | — |
| Eenzame basenparen | 9 | 9 | — | 12 |
| Gemiddelde paar-F1 | 0,6288 | 0,5433 | — | 0,5766 |

De paar-F1 tegen de tekeningen **daalt**. Dat is eerlijk te melden en niet weg te praten. Twee dingen daarbij. Die F1 is circulair: de tekeningen zijn zelf voorspellingen, meestal bij 37 °C met een ander programma, en de randvoorwaarde van dit project is om ze te gebruiken om verschillen toe te rekenen en niet om te scoren. En de reden om de term in te bouwen is dat hij gemeten, geciteerd en kruisgecontroleerd is, niet dat hij een getal verbetert.

Er is bovendien een argument dat los van elke dataset staat. De vertakkingsterm komt uit seqfold, en seqfold past dangling ends wél toe in multiloops, onder precies de voorwaarde dat er ongepaarde bases liggen (`fold.rs` regels 689–725). De set werd dus geijkt mét die term. Hem weglaten terwijl de vertakkingsterm wel werd overgenomen, was de inconsistentie; nu staan beide er.

De onafhankelijke smeltreeks beweegt niet: 6,72 gemiddelde fout, +2,76 bias, luslengte-effect 2,20 kcal/mol, byte-identiek aan daarvoor. Die constructen zijn kale stam-lussen zonder vrije buur en zonder junctie, dus ze raken geen van beide wijzigingen. Ze bevestigen noch weerleggen dus iets.

Prestatie: de extra toestanden verdubbelen de rekentijd, van 293 naar 616 ms bij 100 nt.

### Coaxiale stapeling

Nu Core vertakkingen vindt, wordt het ontbreken van coaxiale stapeling relevanter: dat is juist de term die twee helices in een vertakking tegen elkaar stabiliseert. Of daar vrije meetdata voor bestaat, is apart uitgezocht en vastgelegd in [coaxial.md](coaxial.md). Kort: nee, niet bruikbaar. Geen vrije implementatie bevat DNA-coaxparameters, ViennaRNA zelf evenmin, en het hele DNA-coaxmodel van de Nearest Neighbor Database bestaat uit één getal dat uit de RNA-set is overgenomen. De benadering die Core al kent, de stapelterm van een doorlopende duplex, is precies wat die referentie voorschrijft.
