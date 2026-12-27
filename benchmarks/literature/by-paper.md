# Wegen per publicatie

Heranalyse van de al onderzochte 31 DNA-constructen uit negen papers, zonder CSr3. Elke DOI telt even zwaar. Binnen een DOI telt elk beoordeelbaar construct even zwaar. Een DOI is een voorlopige groepering en garandeert geen onafhankelijke familie. De referenties zijn gepubliceerde voorspellingen.

Primair tellen we exacte treffers in de top vijf. De eerste plaats is een tweede uitkomst. Een ontbrekende referentie in een volledig venster telt als misser. Een afgebroken venster valt voor alle methoden weg. De laatste kolom geeft het bereik van het verschil met energie in procentpunten bij telkens één weggelaten publicatie. Dit is een gevoeligheidsanalyse zonder hertraining of statistisch betrouwbaarheidsinterval.

Herhaal vanuit de repository met `node benchmarks/literature/by-paper.mjs`. De invoer is [ranking.json](ranking.json). Zie [rangschikking](ranking.md) voor de modelkeuzes. E = energie, D = verwachte basenpaarafstand, M = MEA met γ = 1.

## Venster van 1 kcal/mol

Uitgesloten wegens limiet van 200 kandidaten — geen.

| Top | Methode | Ruwe treffers | Per paper (%) | Verschil (pp) | Bereik (pp) |
|---|---|---|---|---|---|
| 5 | energy | 11/31 | 25.0 | 0.0 | 0.0 tot 0.0 |
| 5 | expectedDistance | 12/31 | 36.1 | 11.1 | 0.0 tot 12.5 |
| 5 | MEA1 | 13/31 | 38.3 | 13.3 | 2.5 tot 15.0 |
| 1 | energy | 4/31 | 7.4 | 0.0 | 0.0 tot 0.0 |
| 1 | expectedDistance | 6/31 | 12.0 | 4.6 | 2.1 tot 5.2 |
| 1 | MEA1 | 7/31 | 13.9 | 6.5 | 3.1 tot 7.3 |

Extra controle op de 29 beoordeelbare referenties met minstens één paar. Eerste plaats E / D / M = 4 / 4 / 5. Top vijf E / D / M = 9 / 10 / 11. Dit zijn ongewogen aantallen.

| DOI | n | Top 5 E / D / M | Eerste E / D / M |
|---|---|---|---|
| [10.1021/acs.analchem.3c01995](https://doi.org/10.1021/acs.analchem.3c01995) | 1 | 0 / 0 / 0 | 0 / 0 / 0 |
| [10.1021/jacsau.5c01357](https://doi.org/10.1021/jacsau.5c01357) | 4 | 4 / 4 / 4 | 0 / 1 / 1 |
| [10.1038/s41598-021-83640-z](https://doi.org/10.1038/s41598-021-83640-z) | 6 | 6 / 6 / 6 | 4 / 5 / 6 |
| [10.1039/d4sc04424j](https://doi.org/10.1039/d4sc04424j) | 2 | 0 / 0 / 0 | 0 / 0 / 0 |
| [10.1093/nar/gkaa849](https://doi.org/10.1093/nar/gkaa849) | 4 | 1 / 1 / 1 | 0 / 0 / 0 |
| [10.3390/bios14100464](https://doi.org/10.3390/bios14100464) | 6 | 0 / 0 / 0 | 0 / 0 / 0 |
| [10.3390/ijms262211234](https://doi.org/10.3390/ijms262211234) | 2 | 0 / 0 / 0 | 0 / 0 / 0 |
| [10.3390/molecules28041682](https://doi.org/10.3390/molecules28041682) | 5 | 0 / 0 / 1 | 0 / 0 / 0 |
| [10.3390/s25020569](https://doi.org/10.3390/s25020569) | 1 | 0 / 1 / 1 | 0 / 0 / 0 |

## Venster van 2 kcal/mol

Uitgesloten wegens limiet van 200 kandidaten — PDPN-A77.

| Top | Methode | Ruwe treffers | Per paper (%) | Verschil (pp) | Bereik (pp) |
|---|---|---|---|---|---|
| 5 | energy | 11/30 | 25.0 | 0.0 | 0.0 tot 0.0 |
| 5 | expectedDistance | 13/30 | 29.4 | 4.4 | 0.0 tot 5.0 |
| 5 | MEA1 | 13/30 | 30.0 | 5.0 | 2.5 tot 5.6 |
| 1 | energy | 4/30 | 7.4 | 0.0 | 0.0 tot 0.0 |
| 1 | expectedDistance | 6/30 | 12.0 | 4.6 | 2.1 tot 5.2 |
| 1 | MEA1 | 7/30 | 13.9 | 6.5 | 3.1 tot 7.3 |

Extra controle op de 28 beoordeelbare referenties met minstens één paar. Eerste plaats E / D / M = 4 / 4 / 5. Top vijf E / D / M = 9 / 11 / 11. Dit zijn ongewogen aantallen.

| DOI | n | Top 5 E / D / M | Eerste E / D / M |
|---|---|---|---|
| [10.1021/acs.analchem.3c01995](https://doi.org/10.1021/acs.analchem.3c01995) | 1 | 0 / 0 / 0 | 0 / 0 / 0 |
| [10.1021/jacsau.5c01357](https://doi.org/10.1021/jacsau.5c01357) | 4 | 4 / 4 / 4 | 0 / 1 / 1 |
| [10.1038/s41598-021-83640-z](https://doi.org/10.1038/s41598-021-83640-z) | 6 | 6 / 6 / 6 | 4 / 5 / 6 |
| [10.1039/d4sc04424j](https://doi.org/10.1039/d4sc04424j) | 2 | 0 / 0 / 0 | 0 / 0 / 0 |
| [10.1093/nar/gkaa849](https://doi.org/10.1093/nar/gkaa849) | 4 | 1 / 1 / 2 | 0 / 0 / 0 |
| [10.3390/bios14100464](https://doi.org/10.3390/bios14100464) | 5 | 0 / 0 / 0 | 0 / 0 / 0 |
| [10.3390/ijms262211234](https://doi.org/10.3390/ijms262211234) | 2 | 0 / 0 / 0 | 0 / 0 / 0 |
| [10.3390/molecules28041682](https://doi.org/10.3390/molecules28041682) | 5 | 0 / 2 / 1 | 0 / 0 / 0 |
| [10.3390/s25020569](https://doi.org/10.3390/s25020569) | 1 | 0 / 0 / 0 | 0 / 0 / 0 |

## Interpretatie

Bij 1 kcal/mol komt de volledige top-vijfwinst van afstand uit één paper met één construct (FKB-1). MEA voegt daarnaast één treffer uit de AptFAP-reeks toe. Daardoor kan een winst van twee constructen een verschil van 13,3 procentpunt per publicatie geven. Bij beide vensters komen alle exacte eerste keuzes van MEA uit slechts twee papers. Twee van deze treffers zijn volledig ongepaarde Apt5-varianten. Bij referenties met paren wint MEA op de eerste plaats nog één treffer ten opzichte van energie.

De [CSr3-steekproef](cortisol/) gaf bij 2 kcal/mol juist minder top-vijftreffers met MEA dan met energie. Houd de standaardvolgorde aan. De verschillende aantallen kandidaten en de kleine groepen beperken de interpretatie.

## Protocol voor een volgende, onafhankelijke toets

Leg voor het berekenen van nieuwe voorspellingen een versie en hash van de referenties vast. Laat een onafhankelijke curator de volledige paren, ketengrenzen, experimentele methode, ligandstatus, meetcondities, licentie en familie beoordelen. Sluit eerder onderzochte families, truncaties en homologen uit. Houd contactschattingen uit PDB-coördinaten, gepubliceerde computervoorspellingen en experimentele annotaties gescheiden. Houd DNA en RNA en gebonden en vrije toestanden apart.

Gebruik voor de primaire DNA-toets ViennaRNA 2.8.0, Mathews 2004, 25 °C, 1 M, dangles 2 en het venster van 1 kcal/mol met de bestaande tie-breaks. Vergelijk MEA met energie op het gepaarde verschil in exacte top-vijftreffers, gemiddeld per familie. Rapporteer ook het aandeel afgebroken berekeningen en een analyse waarin afgebroken vensters als misser meetellen. Behandel afstand, 2 kcal/mol, top één, F1 en de analyse zonder ongepaarde referenties als secundair. Geef de afzonderlijke familie-uitkomsten en onderzoek de invloed van telkens één weggelaten familie. Deze toets is nog niet uitgevoerd.
