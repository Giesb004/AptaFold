# Fase 6 • Experimentele bronnen en technische pilot

**De bevestigende toets voor vrije ssDNA-aptameren staat nog open.** Deze pilot onderzoekt of we NMR-gegevens reproduceerbaar kunnen omzetten in controleerbare paarsets. Elf wwPDB-deposities zijn vastgelegd, vier zijn geometrisch geannoteerd en drie zijn doorgerekend. De experimentele gegevens komen uit andere publicaties dan de 31 computervoorspellingen. De afgeleide paarsets zijn geen onafhankelijk gecureerde gouden standaard.

[Protocol](protocol.md), [register](registry.json), [contacten per modelgroep](pilot.json) en broncontroles zijn vastgelegd in commit e7346fb vóór het vouwen. De scripts lezen uitsluitend de opgegeven lokale bestanden behalve het afzonderlijke downloadscript. Er is geen selectie op basis van voorspelde prestaties.

## Waarnemingen

[Native uitkomsten](results.json) met ViennaRNA 2.8.0, dangles=2, 25 °C en 1 M monovalent zout. Mathews 2004 voor DNA en Turner 2004 voor RNA. Dit zijn gestandaardiseerde vergelijkingscondities. Het model bevat geen specifiek ligand, gevouwen eiwit, lanthanide of gemengd zout.

| PDB | Materiaal en toestand | MFE-paren | Referentie | Gedeeld | Precisie | Sensitiviteit | F1 | Paarafstand | Exacte rang binnen +1 kcal/mol |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| [7QB3](https://www.rcsb.org/structure/7QB3) | DNA met Lu³⁺ | 9 | 10 | 5 | 0,556 | 0,500 | 0,526 | 9 | Afwezig in 1 kandidaat |
| [1DB6](https://www.rcsb.org/structure/1DB6) | DNA met argininamide | 6 | 7 | 6 | 1,000 | 0,857 | 0,923 | 1 | Afwezig in 2 kandidaten |
| [2JWV](https://www.rcsb.org/structure/2JWV) | Vrij RNA | 9 | 9 | 9 | 1,000 | 1,000 | 1,000 | 0 | 1 van 1 bij alle ordeningen |

Er is geen zinvolle vergelijking van rangschikkingen mogelijk. Twee referenties ontbreken in het hele venster en de derde heeft maar één kandidaat. Door de verschillende chemie en ligandtoestand zou een gezamenlijk gemiddelde weinig zeggen. Uit de afwijkingen bij gebonden DNA is de invloed van ligandbinding, meetcondities, referentieprojectie en modelbeperkingen niet afzonderlijk af te leiden.

- **7QB3** heeft 20 modellen. De twee geometrische selectiemethoden vinden dezelfde tien paren. [Andrałojć et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC9828363/) beschrijven onder meer de G17–T23-wobble en C18–G22 in helix III. De MFE deelt de vijf buitenste paren. De Lu-structuur en de aanvullende paramagnetische experimenten mogen niet als een vrije DNA-referentie worden behandeld.
- **1DB6** heeft tien modellen. Het ontbrekende paar is 9–16. Contact 4–18 komt in vijf modellen aanvullend voor, met concurrerende partners. Zonder alle voorspelde en geannoteerde verbindingen die 4 of 18 raken, blijven vier van vijf referentieparen over (F1 0,889). Zie het [abstract van de NMR-studie](https://doi.org/10.1021/bi9915061) over ligandafhankelijke paring.
- **2JWV** heeft tien modellen. De [NMR-publicatie](https://pmc.ncbi.nlm.nih.gov/articles/PMC2275087/) rapporteert acht Watson-Crick-paren en één U–G-paar met NOESY- en HNN-COSY-onderbouwing. De eerdere afstandsregel mist U13–G18. Biotite vindt dit contact in alle modellen. De exacte overeenkomst geldt alleen voor deze negen paren. De overige interacties in het RNA blijven buiten de score.
- **2ARG** heeft negen modellen. Beide methoden vinden negen paren. De verbinding 10–15 kruist zowel 13–21 als 14–20. Het [argininamidecomplex](https://www.rcsb.org/structure/2ARG) blijft als geheel buiten de score. De twee argininamideconstructen zijn conservatief bij elkaar gehouden.

## Afbakening en meetcondities

Alle records betreffen oplossing-NMR, keten A. De [registratie](registry.json) bevat per ID de DOI, SHA-256, chemie, modelaantal, temperatuur in kelvin, pH en ligandcodes. De onderstaande samenvatting gebruikt REMARK 210 en waar aangegeven de oorspronkelijke studie. Onbekend betekent dat de informatie in de geraadpleegde beschrijving ontbreekt. Vrij betekent zonder het specifieke doelmolecuul.

| PDB | Selectie en relevante omstandigheden |
|---|---|
| 7QB3 | 298 K, pH 6,2, 10 mM cacodylaat en 150 mM NaCl. Meerdere lanthanidemonsters, waaronder 700 µM LuCl₃. |
| 1DB6 | 293 en 278 K, pH 6,2, 10 mM natriumfosfaat, 0,05 mM EDTA en 0–25 mM NaCl, 8–10 equivalenten argininamide. |
| 2ARG | 277 K, pH 6,35, D₂O. Zout onbekend. |
| 2JWV | 298 K. PDB vermeldt pH 7,0. Het artikel noemt 50 mM NaCl en bij de gelcontrole pH 6,8. Deze beschrijvingen zijn afzonderlijk gehouden. |
| [8IF5](https://doi.org/10.1093/nar/gkad541) | Gereserveerd, DNA met aflatoxine B1. 278 K, pH 7,5, 10 mM gedeutereerd Tris, 50 mM NaCl en 50 mM MgCl₂. |
| [1TOB](https://www.rcsb.org/structure/1TOB) | Gereserveerd, RNA met tobramycine. 298 K, pH 6,8, zout onbekend. De drie HET-codes zijn onderdelen van het ligand. |
| [8Y0F](https://pmc.ncbi.nlm.nih.gov/articles/PMC11260122/) | Vrij sgc8c, 277 K, pH 7, 10 mM natriumfosfaat, 5 mM MgCl₂. De NMR-studie noemt C10–G12 met slechts één tussenliggende base. Niet representabel met de gewone minimumluslengte. |
| [22QK en 21IL](https://doi.org/10.1002/anie.8380078) | Apt38/Sero38, identieke 38-mer zonder en met serotonine. Beide 298 K, pH 7,4 en 7,3. Voor 22QK is het zout in de PDB-monsterregel onbekend. Voor 21IL staan 20 mM kaliumfosfaat, 100 mM KCl, 20 mM MgCl₂ en 2 mM serotonine vermeld. Beide hebben volgens het abstract een G-quadruplexkern. Geen gewone duplexscore en geen geïsoleerd ligandeffect. |
| [9HIO](https://doi.org/10.1038/s41467-026-78792-3) | RKEC1 met dopamine, 278 en 298 K, pH 7,4, 20 mM natriumfosfaat, 140 mM NaCl, 2 mM MgCl₂. Volgens het abstract ontbreekt een gewone Watson-Crick-duplex. Een lege projectie zou een gevouwen complex onterecht als open kunnen belonen. |
| [2L5K](https://www.rcsb.org/structure/2L5K) | Anti-MUC1, toestand niet vastgesteld, 298 en 264,5 K, pH 6,5. SEQRES bevat 27 residuen inclusief N68, REMARK 465 noemt vier ontbrekende posities. Geen stilzwijgende inkorting tot de 23 zichtbare residuen. |

## Onderbouwing en beperkingen

De [annotatie](annotate.py) gebruikt Biotite 1.5.0 met alle kandidaatcontacten per NMR-model. De API gebruikt geometrische [base-paircriteria](https://www.biotite-python.org/latest/apidoc/biotite.structure.base_pairs.html), [interactieranden](https://www.biotite-python.org/latest/apidoc/biotite.structure.base_pairs_edge.html) en de cis/trans-oriëntatie. Dit is geen uitvoering van DSSR. De waterstoffen zijn aanwezig. Biotite koppelt ze op afstand aan donoren wanneer het PDB-atoombestand geen BondList bevat. De bijbehorende waarschuwing is verwacht. NMR-coördinaten bevatten modelaannames en soms expliciete paarrestricties. Twee annotaties op dezelfde coördinaten zijn geen twee onafhankelijke experimenten.

In pilot.json zijn de drietallen i, j en aantal modellen eengebaseerd voor de posities. cisWW bevat de toegestane basetypen met twee Watson-Crick-randen in cis, other de overige gevonden contacten. Alleen unanieme cisWW-paren worden in pairs opgenomen. legacy is de afzonderlijke [afstandsschatting](../extract.py). Een niet opgenomen contact bewijst geen afwezigheid van structuur. De score geldt uitsluitend voor de gekozen projectie.

De controle vergelijkt IDs, groepslabels, brondigests, publicaties en exacte sequenties (U/T genormaliseerd) met de relevante eerdere registers. De CSr3-bron wordt geverifieerd. 2L5K is uitgesloten vóór sequentievergelijking. Volledige homologiedetectie en onafhankelijke handmatige beoordeling ontbreken. De twee reserves zijn alleen op metadata en sequentie gecontroleerd, niet geannoteerd of gevouwen. Beide zijn gebonden en dus ongeschikt voor de primaire vrije-DNA-toets. De bestaande held-out-structuren zijn niet gescoord.

Een aanvullende kandidaat voor onafhankelijke literatuurcuratie is de [MN4/MN19-studie](https://pmc.ncbi.nlm.nih.gov/articles/PMC7499103/), met imino-uitwisseling in vrije en gebonden vormen. Houd beide varianten samen. Controleer bij MN19 welke signalen in vrije vorm door snelle uitwisseling ontbreken. Een niet waargenomen iminoresonantie is onvoldoende reden om een base als ongepaard te annoteren. Geen resultaten of paren uit deze studie in de pilot.

## Reproductie

Python 3.12 en Node 24, vanuit de repository. Alleen het installeren en ophalen van de openbare gegevens vereist netwerktoegang. Haal de [CSr3-bron voor de overlapcontrole](../literature/cortisol/README.md#herhalen-vanuit-de-repository) afzonderlijk op. Een gewijzigde PDB-revisie stopt de hashcontrole en vereist bronbeoordeling.

```sh
set -e
cd benchmarks/experimental
tmp=$(mktemp -d)
python3 -m pip install --target "$tmp/lib" biotite==1.5.0 numpy==2.5.5 ViennaRNA==2.8.0
export PYTHONPATH="$tmp/lib" MPLCONFIGDIR="$tmp/mpl"
python3 -B fetch.py "$tmp/pdb"
python3 -B freeze.py "$tmp/pdb" /tmp/CSr3_combined.csv > "$tmp/pilot.json"
cmp "$tmp/pilot.json" pilot.json
python3 -B test_phase6.py
python3 -B evaluate.py > "$tmp/results.json"
cmp "$tmp/results.json" results.json
node check.mjs
```

[De evaluator](evaluate.py) verifieert de protocol- en referentiehashes en gebruikt afzonderlijke processen voor DNA en RNA. [De WASM-controle](check.mjs) vergelijkt de MFE, paarmaten en aanwezigheid in het venster met de bestaande appadapter. De referenties en resultaten zijn opnieuw gegenereerd en bytegelijk bevonden.

De afzonderlijke [DNA-smeltproef](melting.md) toetst de lengteafhankelijkheid van haarspelden op één ontwikkelreeks.
