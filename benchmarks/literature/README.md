# AptaFold versus gepubliceerde NUPACK-structuren

Zie ook de [afzonderlijke cortisolstudie](cortisol/) met 100 AptaFold-berekeningen en 25.000 sequenties voor de gevoeligheidsanalyse.

De 31 DNA-constructen uit negen papers leveren vier exacte MFE-overeenkomsten. Twaalf zijn exact terug te vinden als ook de centroid en de maximaal acht getoonde Zuker-alternatieven meetellen. De gemiddelde F1 van de MFE is 0,580. Alle vier exacte MFE-overeenkomsten horen bij dezelfde Apt5-familie. Deze beschrijvende uitkomsten zijn gevoelig voor de selectie en het aantal varianten per paper. Geen onafhankelijke waarnemingen, populatie-interval of uitspraak over biologische juistheid.

## Nieuwe zoekoptie op de ontwikkeltak

| Selectie bij 25 °C en 1 M | Exacte figuur gevonden | Aantal unieke structuren per venster |
|---|---:|---|
| Alleen MFE | 4/31 | 1 |
| Standaardlijst inclusief centroid en Zuker | 12/31 | Maximaal 10 |
| Wuchty +1 kcal/mol | 14/31 | 2–111, mediaan 6 |
| Wuchty +2 kcal/mol | 23/30 voltooid | 5–188, mediaan 44 |

Bij PDPN-A77 overschrijdt het venster van 2 kcal/mol de limiet van 200 structuren. Deze zoekopdracht heeft geen resultaat. Van alle 31 pogingen leveren er dus 23 een aantoonbare treffer op. De eerste 16 voorbeelden omvatten relatief veel verwante korte constructen. De uitbreiding verlaagt het aandeel exacte overeenkomsten zonder dat het algoritme is gewijzigd.

Zie [rangschikking en gevoeligheidsanalyse](ranking.md) voor de vraag welke treffers bovenaan staan.

Een treffer betekent dat ten minste één structuur exact dezelfde paren bevat als de transcriptie. Een centroid buiten het venster telt voor dat venster niet mee. De MFE zelf verandert niet. Het venster van 1 kcal/mol vindt alle vier E2-varianten en FKB-1, maar mist beide kanamycineconstructen. Eén daarvan verschijnt wel in de standaardlijst. Bij 2 kcal/mol komen beide terug. SL1, CSL1 en S10 blijven buiten beide vensters. De ruimere zoekruimte maakt een treffer waarschijnlijker. Het model kan daaruit niet automatisch de juiste structuur aanwijzen.

## E2-5-1 uit figuur 4D

Tabel S1 en de opgegeven sequentie komen overeen. De drie stammen in de figuur beginnen bij 1–51, 12–23 en 28–37 en bevatten respectievelijk 11, 4 en 3 paren. Van deze 18 paren komen er 13 terug in de 17 paren van de MFE. De middelste haarspeld ontbreekt en de eerste stam is één paar korter. Paarafstand 9, sensitiviteit 13/18 en precisie 13/17.

```text
5′→3′   GGGACGACCAAAATGGGAGCATTGGTCGTTGTAAAACTGCTTGGTCGTCCC
Fig 4D  (((((((((((((((....))))....(((....)))...)))))))))))
MFE     ((((((((((.......((((......(((....)))))))))))))))))
```

De tweede en derde Zuker-alternatieven bevatten elk één extra paar, respectievelijk 24–40 en 27–39. De figuur zelf ontbreekt in de standaardlijst. Een aparte volledige energievensterberekening met ViennaRNA 2.8.0 via Python geeft zes structuren binnen 1,00 kcal/mol boven het minimum. Vier liggen lager dan de figuur. De figuur is dus de vijfde in deze ordening. De app zoekt met Zuker naar gunstige structuren voor afzonderlijke paren. Dat levert geen volledige energieranglijst op. De ontwikkeltak toont deze structuur als nummer vijf bij een venster van 1 kcal/mol.

## Uitkomsten per construct

Alle energieën zijn **ViennaRNA** in kcal/mol, ook de energiescore van de uit de publicatie afgelezen structuur. F1 en afstand vergelijken de MFE met de figuur. De laatste kolom is de kleinste paarafstand over de standaardlijst, waarbij nul exact betekent.

| Construct | Figuur | MFE | Figuurenergie | F1 | Afstand | Min. afstand |
|---|---|---:|---:|---:|---:|---:|
| E2-5-1 | 4D | −17,07 | −16,21 | 0,743 | 9 | 1 |
| E2-5 | 3B | −18,06 | −17,20 | 0,743 | 9 | 1 |
| E2-5-GC | 3D | −18,95 | −18,21 | 0,800 | 7 | 1 |
| E2-5-2GC | 3E | −19,52 | −19,37 | 0,800 | 7 | 0 |
| FKB-1 | 3a | −12,92 | −11,98 | 0,143 | 24 | 3 |
| s25_Kana6-1 | 2 | −5,52 | −4,15 | 0,667 | 6 | 3 |
| s25_Kana6-5 | 2 | −7,37 | −6,15 | 0,696 | 7 | 0 |
| Apt5 | 2A | −3,21 | −3,21 | 1 | 0 | 0 |
| Apt5.1-24 | 2C | −1,46 | −1,46 | 1 | 0 | 0 |
| Apt5.5-28 | 2C | −0,18 | 0 | 0 | 3 | 0 |
| Apt5.9-32 | 2C | −0,18 | 0 | 0 | 3 | 0 |
| Apt5.13-36 | 2C | −1,75 | −1,75 | 1 | 0 | 0 |
| Apt5.17-40 | 2C | −1,75 | −1,75 | 1 | 0 | 0 |
| SL1 | 2A | −5,25 | −2,12 | 0 | 20 | 14 |
| CSL1 | 2B | −9,29 | −4,54 | 0,583 | 10 | 6 |
| S10 | 3A | −14,95 | −11,36 | 0,457 | 19 | 17 |
| MMC1 | 4 | -11,37 | -9,06 | 0,897 | 3 | 0 |
| MMC2 | 4 | -10,49 | -9,06 | 0,867 | 4 | 1 |
| MMC3 | 4 | -7,68 | -6,25 | 0,867 | 4 | 1 |
| MMC4 | 4 | -8,58 | -7,71 | 0,609 | 9 | 0 |
| PDPN-A1 | 3A | -12,80 | -9,53 | 0,000 | 36 | 12 |
| PDPN-A5 | 3A | -11,03 | -9,73 | 0,293 | 29 | 0 |
| PDPN-A6 | 3A | -13,86 | -12,09 | 0,294 | 24 | 0 |
| PDPN-A77 | 3A | -7,35 | -4,61 | 0,000 | 30 | 17 |
| PDPN-A289 | 3A | -12,96 | -9,91 | 0,000 | 31 | 24 |
| PDPN-A1498 | 3A | -12,75 | -8,51 | 0,370 | 17 | 3 |
| AptFAP-A1 | 2A | -13,11 | -12,23 | 0,524 | 20 | 4 |
| AptFAP-A2 | 2B | -11,15 | -10,26 | 0,919 | 3 | 3 |
| AptFAP-A3 | 2C | -11,89 | -10,07 | 0,895 | 4 | 3 |
| AptFAP-A4 | 2D | -16,89 | -15,56 | 0,857 | 6 | 5 |
| AptFAP-A5 | 2E | -12,69 | -10,87 | 0,970 | 1 | 1 |

## Bronnen en keuzes

Verkennende zoekactie via Europe PMC met `BODY:"NUPACK" AND TITLE_ABS:aptamer AND OPEN_ACCESS:Y` (157 treffers bij de zoekactie). Selectie uit de zoekresultaten op beschikbare tekst, ondubbelzinnige toeschrijving, leesbare figuren en verifieerbare DNA-sequenties. Geen systematische review. Een vermelding van NUPACK of een kansmatrix alleen volstaat niet. Zo zijn in [dit artikel](https://doi.org/10.3390/ijms25031814) de structuren in figuur 2A/B van mfold. Data zijn eigen feitelijke transcripties zonder kopieën van figuren. De paperversies en eventuele NUPACK-instellingen zijn niet zelf uitgevoerd.

- [Alkhamis et al., JACS Au](https://pmc.ncbi.nlm.nih.gov/articles/PMC12848694/), figuren 3 en 4, supplement tabel S1. De ingekorte onderstam in figuur 3 is aangevuld aan de hand van de sequenties en de tekst over de gemeenschappelijke stam van elf paren. De mutanten volgen de getekende vervangingen. Artikel CC BY-NC-ND 4.0. Het oorspronkelijke E2 uit figuur 1 is een ander construct.
- [Ke et al., Sensors](https://pmc.ncbi.nlm.nih.gov/articles/PMC11768667/), figuur 3a en supplement tabel S1. Naast de beschreven P1 en P2 tellen ook de getekende 4–11 en 5–10 mee. Het eerste paar van de korte haarspeld begint bij base 4. Inclusief G–T. CC BY 4.0.
- [Samokhvalov et al., IJMS](https://pmc.ncbi.nlm.nih.gov/articles/PMC12653048/), tabel 1 en figuur 2, twee 42-mers. Volgens de figuur NUPACK 4.2 bij 25 °C en zoutlabels 0,305 Na⁺ en 0,01 Mg²⁺. Extra run met 0,305 M monovalent zout, aangenomen dat de labels in M staan. Beide MFE-paarsets blijven gelijk aan de standaardrun. Mg²⁺ ontbreekt in AptaFold. CC BY 4.0.
- [Islam et al., Scientific Reports](https://pmc.ncbi.nlm.nih.gov/articles/PMC7900183/), tabel 1 en figuur 2A–C. Apt5 zonder primerregio's en vijf fragmenten volgens paneel B. Twee ongepaarde voorspellingen ook expliciet in de tekst. Bij deze twee is sensitiviteit ongedefinieerd en F1 nul omdat de MFE wel paren bevat. CC BY 4.0.

- [Chen et al., Chemical Science](https://doi.org/10.1039/d4sc04424j), figuur 2A–C. Losse ongemodificeerde SL1 en CSL1. De legenda vermeldt 37 °C. Ook bij die temperatuur en de aangenomen 1 M blijft de MFE-F1 respectievelijk 0 en 0,583. Geen gemodificeerde constructen opgenomen.
- [Teng et al., Analytical Chemistry](https://doi.org/10.1021/acs.analchem.3c01995), figuur 3A en tabel S2. Volledige S10. De expliciete NUPACK-vermelding in de tekst betreft S10. De twee verkorte varianten zijn daarom buiten beschouwing gelaten.

- [Alkhamis et al., Nucleic Acids Research](https://doi.org/10.1093/nar/gkaa849), figuur 4 en supplement tabel S1. MMC1–4 zijn de vier benoemde volledige kandidaten met een verifieerbare sequentie en diagram. Geen extrapolatie naar de overige 25. CC BY 4.0.
- [Tsai et al., Biosensors](https://doi.org/10.3390/bios14100464), tabel 1 en figuur 3A, zes PDPN-constructen van 76 nt. NUPACK 4.0. Volg de kleurvolgorde van de basen vanaf het 5′-uiteinde en tel dwarsverbindingen. Paneel B is mfold en uitgesloten. CC BY 4.0.
- [Zhang et al., Molecules](https://doi.org/10.3390/molecules28041682), tabel 1 met beide constante P1/P2-regio’s en figuur 2A–E. Vijf AptFAP-constructen van 80 nt. Gebruik de omcirkelde MFE-paren op beide assen van de kanskaart, gecontroleerd tegen de getekende stammen. De losse gekleurde stippen zijn geen geselecteerde paren. De figuur vermeldt 37 °C. Ook die berekeningen staan in results.json. CC BY 4.0.
- [Tweede artikel van Zhang et al.](https://doi.org/10.3390/molecules28093838), tabel 1. AptLRP6-A1, A2 en A3 hebben dezelfde volledige sequenties als respectievelijk AptFAP-A4, A2 en A5. Niet apart meegeteld. De vierde kandidaat blijft buiten de set omdat de paarmapping nog onvoldoende bevestigd is.

Standaardvergelijking bij 25 °C, 1 M monovalent, DNA Mathews 2004. Volledige NUPACK-instellingen zijn niet voor alle papers vastgesteld. Geen experimentele buffer als rekeninstelling verondersteld. Er is geen bewijs dat alle figuren dezelfde soort modeluitkomst tonen. Transcriptie door één beoordelaar kan fouten bevatten. Gebruik deze voorbeelden uitsluitend voor ontwikkeling en houd hun families buiten toekomstige onafhankelijke toetsing.

## Herhalen vanuit de repositoryroot

```sh
node benchmarks/literature/compare.mjs > benchmarks/literature/results.json
python benchmarks/literature/check.py
python benchmarks/literature/ranking.py
```

Node 24, Python met ViennaRNA==2.8.0. De eerste stap gebruikt dezelfde lokale adapter en vastgezette WASM als AptaFold. De tweede controleert MFE en energie met de officiële Python-bindings. Voor beide vensters zijn per construct ook het aantal unieke structuren en de aan- of afwezigheid van de figuur gecontroleerd. Zie [invoer](references.json) met stammen als [i,j,aantal] vanaf 1 naar binnen en [alle uitkomsten](results.json) inclusief ontbrekende en extra paren. De vijf fragmenten worden rechtstreeks uit Apt5 gesneden. De experimentele benchmarkbestanden blijven gescheiden.
