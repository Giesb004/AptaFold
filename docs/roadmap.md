# Validatie voor een echte release

**Vries vooraf het protocol in.** Gebruik alle eerder onderzochte gevallen en eerder besproken voorbeelden uitsluitend tijdens ontwikkeling. Kies nieuwe testfamilies zonder overlap in homologen, constructvarianten, publicatie of doelgebonden motief. Gebruik één representatief gewicht per familie. Laat een tweede beoordelaar de testannotaties vastleggen zonder de voorspellingen te zien. Leg alle uitsluitingen, conversies en bronrechten vast. Houd een verborgen testset en een latere onafhankelijke replicatieset apart.

1. **Referenties verzamelen.** Selecteer aanvullende wwPDB-NMR- en kristalstructuren. Stratificeer op DNA/RNA, haarspeld, interne lus, bulge en vertakking, enkelvoudig versus complex, vrij versus gebonden. Voeg rechtmatig verkregen experimentele smeltmetingen als afzonderlijke dataset toe. Literatuurfiguren met alleen rekenvoorspellingen krijgen het label ‘modelreferentie’. Gebruik per familie de oorspronkelijke bron en controleer datarechten. Een openbaar artikel verleent geen automatisch recht om alle figuren te bundelen.
2. **Annotatie vastleggen.** Controleer keten-ID, 5′→3′-richting, SEQRES versus waargenomen residuen en nummering. Gebruik een onafhankelijke, rechtengecontroleerde structurele annotator plus handmatige beoordeling. Masker ontbrekende en ambigue posities in beide sets. Rapporteer uitgesloten pseudoknopen, G-quadruplexen, modificaties en niet-canonieke contacten apart. Verwijder ze nooit stilzwijgend. Een Kd is geen paarannotatie.
3. **Computertest scheiden.** Controleer iedere port tegen de bijbehorende native versie met dezelfde parameters en dezelfde invoer. Neem ties, lege paarsverzamelingen, korte lussen, verbreking van ketens en maximale lengte mee. Vergelijk bij degeneratie de verzameling optimale structuren of evalueer hun energie onder exact hetzelfde model. Een tweede onafhankelijke codebasis kan dezelfde onderliggende parameters delen.
4. **Paarmaten.** Met voorspelling P en referentie R, ieder als unieke paren i<j, is TP de doorsnede. Precisie = TP/|P|, sensitiviteit = TP/|R|, F1 = 2TP/(|P|+|R|), Jaccard = TP/|P∪R| en paarafstand = |P△R|. Noteer deling door nul als niet van toepassing. Rapporteer exacte overeenkomst en beide-lege gevallen apart. Meet top-1 en vooraf vastgelegde top-k afzonderlijk. Kies niet achteraf de beste structuur als hoofduitkomst.
5. **Kansen en energie.** Controleer symmetrie, grenzen en som per nucleotide inclusief ongepaard. Gebruik ongefilterde kansen waar mogelijk. Brier-score en kalibratie alleen met passende ensemblewaarnemingen. NMR-modelfrequenties zijn geen Boltzmann-kansen. Vergelijk ΔG alleen bij gelijke betekenis, eenheden, temperatuur, zout, referentietoestand, stoichiometrie en symmetrie. Voor externe structuurparen kan één vast model beide opnieuw evalueren, apart van de oorspronkelijke cijfers. Nooit Kd, duplex-Tm en vouw-ΔG onderling verwisselen.
6. **Statistiek en vrijgave.** Rapporteer verschillen per familie met vooraf vastgelegde 95%-bootstrapintervallen, steekproefgrootte per categorie, ontbrekende waarden en fouten. Kies vóór inzage in de testset een relevante effectmarge en onderbouw de steekproefgrootte. Geen claim van superioriteit bij onvoldoende onderscheidingsvermogen. Voor een vergelijkingsengine zijn reproduceerbaarheid en correcte modelafbakening vereist. Voor vervanging van de standaard is aanvullend onafhankelijk experimenteel bewijs vereist.

## Architectuurvoorstel

**Eén keuzelijst, twee afzonderlijke gegevenspaden.** Rekenmodules krijgen een gevalideerde aanvraag. Importmodules lezen lokale bestanden. Beide leveren dezelfde grafische representatie op. De huidige ViennaRNA-worker en mfold-import blijven behouden. De enige nu beschikbare bronnen zijn de huidige lokale berekening, CT-import en handmatige structuur. Nieuwe opties verschijnen pas na acceptatie.

| Onderdeel | Contract |
|---|---|
| Bron | Soort berekening, import of literatuur. Software, versie, bron-ID, referentie, bestandschecksum, datum en zekerheid van transcriptie. |
| Mogelijkheden | Per module ondersteunde chemie, aantal strengen, temperatuur, ionen, energietypen, P-matrix en beperkingen. Onbekende opties blokkeren of als metadata registreren. |
| Invoer | Geordende lijst strengen met stabiele ID en expliciete chemie. Bewaar experimentele buffer en werkelijk toegepaste instellingen apart met eenheid. Geen automatische conversie. |
| Uitvoer | Paren als (streng, positie) per uiteinde, intern één vaste indexconventie. Afgeleide dot-bracket alleen indien verliesvrij. Energie heeft type, eenheid, model, bron en eventuele ontbreekreden. |
| Uitvoering | Eigen worker per actieve berekening, lokaal geladen WASM met versie en hash. Annuleren, tijd- en geheugenbegrenzing. Geen externe fallback. |
| Presentatie | Losse coördinaten, kleuren, selectie, labels en geschiedenis per structuur. RNAcanvas en de LAMP CRISPR V2-stijl blijven intact. Alleen identieke strengen standaard rechtstreeks vergelijken. |
| Opslag | Versieer JSON met migratie. Houd bestaande projecten leesbaar. Test export/import inclusief onbekende velden. Archiveer wetenschappelijke broninformatie los van optionele figuurtekst. |

**NUPACK-import.** Begin bij rechtmatig verstrekte, ongecomprimeerde resultaten met sequentie, dot-bracket en expliciete modelvelden. Ondersteun karakter- en indexconventies alleen na tests met geautoriseerde voorbeelden. NUPACK kan strenggrenzen met + en ook gecomprimeerde notatie gebruiken. Weiger voorlopig meerdere strengen, matrices zonder eenduidige dimensies en niet-ondersteunde syntax. Bewaar proxy- en stackenergie afzonderlijk. Geen pickle, uitvoerbare bestanden of stilzwijgend standaardmodel. Een tweede tekening alleen is onvoldoende om een invoerformaat te valideren.

**PWA.** Controleer de bestaande relatieve GitHub Pages-paden, lokale lettertypen en offline cache. Houd voor de eerste browserproef één thread aan. Veronderstel geen SharedArrayBuffer of speciale COOP/COEP-headers. Meet per engine de downloads, koude en warme start, piekgeheugen en looptijd bij 30, 75, 150 en 300 nt op Android Chrome, iOS Safari en desktop. Onderzoek een optionele lokaal gecachte module als de download te groot is. Toon offlinebeschikbaarheid expliciet. Controleer bij updates dat worker en WASM dezelfde versie hebben. Automatische tests moeten netwerkverkeer met sequenties uitsluiten en verifiëren dat verslepen, roteren, annoteren en exporteren de paren en oorspronkelijke energieën intact laten.

## Planning en beslismomenten

Raming in persoonsdagen voor één ervaren ontwikkelaar, exclusief wachttijd voor licenties, externe expertise en nieuwe laboratoriummetingen. De fasen zijn opties. Niet alle routes hoeven te worden uitgevoerd.

| Fase | Inspanning | Vrijgavevoorwaarde |
|---|---:|---|
| Bronregistratie, mogelijkheden en projectmigratie | 3–6 | Oude projecten openen, onbekende versie blijft onbekend, geen regressie in CT of ViennaRNA |
| Referentieweergave en vergelijking | 4–8 | Correcte paren, maskering, gelijke schaal, SVG/PNG/PDF en metadata getest |
| Gecontroleerde externe import | 3–7 per formaat | Rechten en echte voorbeeldbestanden beschikbaar, negatieve tests slagen |
| seqfold-WASM-proef buiten productie | 4–8 | Expliciete chemie, parameterrechten, native pariteit, mobiel geheugen en offline werking |
| RNAstructure-proef, alternatief | 12–25 | GPL- en datatoets vooraf, daarna C++-port en native MFE/PF-controle |
| Onafhankelijke benchmark en rapportage | 10–20 plus wetenschappelijke beoordeling | Vooraf vastgelegd protocol, gescheiden families, reproduceerbare resultaten en beperkingen |
| Mg²⁺ of echte mengselthermodynamica | Onderzoeksproject, nog niet planbaar | Volledig samenhangend model, rechten en onafhankelijke validatie op toepasselijke condities |


**Prioriteit voor Core.** De eerste adapter en meetsoftware bestaan nu. Reserveer eerst tijd voor onafhankelijke annotatie en parameterrechten. Bouw vervolgens een kleine energie-evaluator en controleer alle motieftypen afzonderlijk. Pas daarna volgen MFE, PF en kansen volgens het [ontwikkelplan](../engines/aptafold-core/README.md). De ramingen voor alternatieve ports omvatten geen zelfstandige nieuwe engine. Een betrouwbare raming daarvan hangt af van beschikbaarheid van parameters en gevalideerde referenties. Geen wijziging van de standaard zonder vooraf vastgelegde uitkomst en positief onafhankelijk resultaat.
