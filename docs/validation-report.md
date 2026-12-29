# Validatierapport • eerste mijlpaal

**Besluit**. Behoud ViennaRNA 2.8.0. Er is geen tweede engine of onafhankelijk gecureerde experimentele testset beschikbaar in deze proef. NUPACK is niet lokaal uitgevoerd. Latere vergelijkingen gebruiken gepubliceerde voorspellingen.

## Softwarecontrole

- De productie-WASM uit 7c5e1e8 en de officiële Python-bindings 2.8.0 zijn met engine/validate.py vergeleken. Alle 24 gevallen slaagden. Vier sequenties per chemie bij (25 °C, 1 M), (37 °C, 1 M) en (25 °C, 0,15 M). Exacte MFE- en centroidnotatie, dezelfde verzameling Zuker-structuren en correcte lengtes. Absolute afwijkingen kleiner dan 0,001 kcal/mol voor structuren, 0,0001 kcal/mol voor het ensemble en 0,00001 voor paarwaarschijnlijkheden. Dit controleert implementatiepariteit binnen één bibliotheek.
- Synthetische tests voor score, ongeldige invoer, chemiekeuze, haarspeld, ongepaarde strengen en gegevensscheiding geslaagd. TypeScript, Vite en PWA-build geslaagd met waarschuwingen over Lucide use-client-directieven. Chromium-test geslaagd inclusief herkomst na verslepen, undo/redo, export SVG/PNG/PDF, offline gebruik en CT-projectherstel. Geen afzonderlijke iOS- of Android-meting.

## Diagnostische ontwikkelset

[Meetbestand](../benchmarks/baseline.json) en [protocol](../benchmarks/README.md). De MFE bij 25 °C en 1 M is vergeleken met geometrische contactselecties uit PDB-coördinaten. Condities zijn niet afgestemd op de experimenten. Twee runs gaven identieke structuren, herkomst en scores bij alle acht gevallen. Geen uitvoerfouten. De gereserveerde set is niet gescoord.

| Groep | n | Sensitiviteit | Precisie | F1 | Paarafstand | Exact aandeel | ms | RSS MiB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| DNA/all | 4 | 0.750 | 0.750 | 0.750 | 2.750 | 0.750 | 49.753 | 79.708 |
| DNA/hairpin | 3 | 1.000 | 1.000 | 1.000 | 0.000 | 1.000 | 46.684 | 79.283 |
| RNA/all | 4 | 0.821 | 0.731 | 0.768 | 6.000 | 0.250 | 54.228 | 84.878 |
| RNA/hairpin | 1 | 1.000 | 1.000 | 1.000 | 0.000 | 1.000 | 34.708 | 76.590 |
| RNA/junction | 1 | 0.684 | 0.722 | 0.703 | 11.000 | 0.000 | 81.202 | 91.438 |
| DNA/aptamer | 1 | 0.000 | 0.000 | 0.000 | 11.000 | 0.000 | 58.962 | 80.984 |
| RNA/aptamer | 2 | 0.800 | 0.600 | 0.684 | 6.500 | 0.000 | 50.501 | 85.742 |

Gemiddelden per record. Per record drie verse Node-processen op Linux, AMD EPYC 9V74. Tijd is de mediaan van predict inclusief WASM-instantie, ensemble en alternatieven, exclusief processtart, lezen, netwerk en UI. Geheugen is de hoogste piek-RSS van die processen inclusief Node. Geen zuivere WASM-heapmeting. De machine beïnvloedt beide maten.

**Afwijkingen.** 1AC7, 1JVE, 1D16 en 1ZIH hebben afstand nul. Bij 1AW4 (AMP-gebonden DNA) ontbreken gedeelde paren, afstand 11. Bij 1F7Y (eiwitcomplex), 1EHT en 1RAW zijn de afstanden 11, 3 en 10. Hiervoor zijn contextverschillen, beperkte modelruimte en fouten in de contactselectie mogelijke verklaringen. Geen causaal onderscheid uit deze proef.

**Onzekerheid.** Eén DNA-aptameer, twee RNA-aptameren en een doelbewust geselecteerde kleine set maken populatie-intervallen misleidend. De vier exacte overeenkomsten zijn allemaal haarspelden. Geen conclusie over algemene nauwkeurigheid of actieve conformatie. Gebruik later gepaarde verschillen per onafhankelijke familie en vooraf vastgelegde intervallen volgens het [protocol](roadmap.md).

## Vervolg op de ontwikkeltak • energievenster

De eerdere metingen en baseline.json horen bij de oorspronkelijke WASM met SHA-256 beginnend met 2a7ecce8. De nieuwe [configuratie](../benchmarks/config.json) fixeert de herbouw met de optionele Wuchty-callback. Alle acht ontwikkelgevallen hebben dezelfde MFE en dezelfde scores als voorheen. De gereserveerde gevallen zijn niet gescoord.

De 24 oorspronkelijke controles zijn opnieuw geslaagd. Per geval zijn tevens de vensters 0 en 1 kcal/mol vergeleken met de officiële ViennaRNA 2.8.0-bindings. Alle 48 vergelijkingen van structuurverzamelingen en energieën slaagden, zonder wijzigingen in MFE, centroid, ensemble en paarwaarschijnlijkheden. De synthetische overlooptest bevestigt dat de workeruitvoer bij meer dan 200 resultaten wordt geweigerd. De Chromium-test controleert de offline zoekopdracht en selectie van de vijfde structuur. Geen fysieke mobiele prestatietest uitgevoerd.

De [aparte literatuurvergelijking](../benchmarks/literature/README.md) omvat nu 31 DNA-constructen uit negen artikelen. Van de 62 zoekopdrachten bij 1 en 2 kcal/mol zijn er 61 op aantal en treffer gecontroleerd met de Python-bindings. De overloop van PDPN-A77 is afzonderlijk bevestigd. De [ensemblevergelijking](../benchmarks/literature/ranking.md) laat bij 1 kcal/mol een stijging van 11 naar 13 exacte top-vijftreffers zien met MEA. De standaardrangschikking blijft ongewijzigd. Deze gegevens zijn uitsluitend voor ontwikkeling.

## Aanvullende vergelijking met gepubliceerde voorspellingen

De [CSr3-analyse](../benchmarks/literature/cortisol/) geeft 17 exacte MFE-treffers, 32 treffers in de standaardlijst en 49 respectievelijk 74 treffers in vensters van 1 en 2 kcal/mol onder 100 DNA-sequenties. Alle 200 vensters kwamen qua kandidaatset overeen met de officiële ViennaRNA-bindings. De invloed van rangschikking wisselt per venster. Deze selectie blijft buiten de experimentele evaluatie.

## Fase 1 van het DNA-onderzoek

De [native validatie](../benchmarks/literature/phase1.md) bevestigt de opgeslagen MFE-uitkomsten en geeft volledige energieën voor beide vaste structuren per construct en model. Mathews 2004 blijft de standaard.

## Fase 2 van het DNA-onderzoek

De [coaxiale MFE-controle](../benchmarks/literature/phase2.md) laat vier extra treffers zien binnen één reeks. In de volledige cortisolselectie haalt d3 37 treffers minder dan d2. De losse d3-evaluator verschilt bij negen van 31 en 431 van 25.000 voorspellingen van de zoekenergie. Behoud d2. Geen d3-ensemble afleiden uit deze berekeningen.

## Fase 3 van het DNA-onderzoek

Het [wiskundige prototype](../benchmarks/literature/phase3.md) telt stapelingstoestanden en berekent vrije energieën en conditionele paarkansen op expliciet opgegeven paarsets. Onafhankelijke enumeratie bevestigt de overdrachtsberekening voor 1.443 lusgeometrieën. De literatuurcontroles tellen mogelijke toestanden zonder nieuwe fysische parameters. De app blijft uitsluitend ViennaRNA gebruiken.

## Fase 4 en controle van de rekentools

[Resultaten en herhaalcommando's](../benchmarks/literature/phase4.md). De monovalente referentie is behouden. Geen magnesiuminvoer toegevoegd.

| Lokale controle | Uitkomst |
|---|---|
| python3 -B engine/validate.py | 24 combinaties (DNA en RNA, vier sequenties per chemie, drie condities). Native en WASM stemmen overeen voor MFE, centroid, ensemble-energie, paarkansen, Zuker-alternatieven en Wuchty-vensters van 0 en 1 kcal/mol. |
| Fase 4 | 124 extra native/WASM-vergelijkingen geslaagd. Bij 100.000 native CSr3-berekeningen klopten de terugberekende MFE-energieën. |
| Eerdere onderzoekstools | CSV's fase 1 en fase 2 voor 31 constructen bytegelijk. Fase 3 inclusief 25.000 geometrieën geslaagd. check.py, compare.mjs, ranking.py, de tabellen uit by-paper.mjs en de CSr3-steekproef via sample.mjs en verify.py gecontroleerd. De handmatige interpretatie onder de tabellen wordt niet door by-paper.mjs gegenereerd. |
| npm run test:core, node ct.test.mjs en node benchmarks/run.mjs | Synthetische tests en CT-controles geslaagd. Acht ontwikkelgevallen zonder fouten. De gereserveerde testset bleef gesloten. |
| npm ci, npm run build en npm test | Lokale build met PWA geslaagd. Chromium controleerde onder meer offline DNA-berekeningen, handmatige invoer, vergelijking, CT-import, projectherstel en SVG-, PNG-, PDF- en JSON-export. De eerste PDF-download overschreed vier seconden. Alleen de PDF-test kreeg 30 seconden en controleert nu ook de PDF-header. De volledige test slaagde daarna. |

Deze tests gebruiken de bestaande WASM en een lokale Chromium-sessie. Geen herbouw van de native bibliotheek of test op fysieke mobiele apparaten. De technische controles valideren geen biologische nauwkeurigheid.

## Fase 5 • Geïntegreerde benchmark

[Rapport, methode en herhaalcommando's](../benchmarks/literature/phase5.md). Eén lokaal protocol vergelijkt MFE-varianten, centroid, de standaardlijst en twee energievensters met drie ordeningen. Exacte overeenkomst, F1, precisie, sensitiviteit, paarafstand, top-k en dekking hebben expliciete noemers. De vergelijking per artikel en constructreeks blijft gescheiden van CSr3. De nieuwe benchmark gebruikt geen gereserveerde testfamilies en verandert geen appinstellingen.

## Fase 6 • Experimentele bronnen

De [NMR-pilot](../benchmarks/experimental/README.md) registreert elf deposities, annoteert vier en vergelijkt drie met de native referentie en de appadapter. Het protocol en de afgeleide paarsets zijn vóór voorspelling vastgelegd in e7346fb. De twee DNA-vergelijkingen betreffen gebonden complexen, de RNA-vergelijking een vrij aptameer. De reserves zijn ongescoord. Er is nog geen onafhankelijk beoordeelde vrije ssDNA-testset. De primaire vergelijking uit het [protocol](../benchmarks/experimental/protocol.md) blijft open.

## Zelfstandig DNA-onderzoeksprototype

De [vergelijking van AptaFold Core](../benchmarks/core/) omvat volledige opsomming op korte strengen, vaste motieven, vier combinaties van temperatuur en zout en de CSr3-selectie. Alle 524 MFE-waarden voor A en B100 komen overeen met native ViennaRNA 2.8.0 bij gedeelde parameters. De partitie- en kansberekeningen vertonen meetbare verschillen. Expliciete coaxiale stapeling is alleen algoritmisch getoetst. De experimentele validatie en rechtencontrole blijven open. ViennaRNA blijft de enige actieve engine.

## Vervolgproef met coaxiale stapeling

De [vergelijking van drie modellen](../benchmarks/core/junction.md) laat vier extra exacte treffers zien binnen één publicatie. Buiten die reeks daalt de gemiddelde paar-F1 bij het toevoegen van coaxiale contacten van 0,5597 naar 0,5182. Bij CSr3 blijft het aantal exacte treffers tussen beide proefvarianten gelijk op 18 van 100. De duplexbenadering blijft beperkt tot onderzoek.

## NMR-controle van de armkeuze

De [lokale driewegproef](../benchmarks/experimental/twj.md) reproduceert de gerapporteerde voorkeur voor A/B in TWJ1 en A/C in TWJ10–12 bij opgegeven lussen. Eén verwante ontwikkelreeks, afwijkende zoutcondities en ontbrekende gemeten populaties beperken de interpretatie. De bestaande vouwregels, parameterkeuze en productiestandaard blijven behouden.

## Zout en de partitiefunctie van ViennaRNA 2.8.0

De [zoutproef](../benchmarks/core/salt.md) bevestigt 786 van 786 minimumenergieën bij 50, 147 en 150 mM. Voor paarwaarschijnlijkheden is een grensgeval gereproduceerd met native ViennaRNA en de bestaande WASM. Bij bepaalde lussen met 31 ruggengraatverbindingen lijkt de partitiefunctie toestanden over te slaan. Beoordeel daarop gebaseerde kansen en rangschikkingen met die beperking. De afzonderlijke Mg²⁺-proef toetst modelgevoeligheid. De app is ongewijzigd.

## DNA-smeltreeks en gecombineerde ionproef

De [poly(dT)-proef](../benchmarks/experimental/melting.md) geeft gemiddeld 8,56 °C overschatting bij de vaste stam voor vijf verwante constructen in nominale 100 mM NaCl. De 305 combinaties van sequentie en temperatuur komen overeen met native ViennaRNA voor vaste energie en MFE. De magnesiumbuffers vallen buiten het toepassingsgebied van de mengselformule. De [combinatie van stapeling en ionmodellen](../benchmarks/core/salt.md#combinatie-met-stapeling) geeft uitsluitend extra exacte treffers binnen E2-5. Geen aanpassing van de standaard.

## Vrij te gebruiken DNA-parameterset

De [samengestelde set](../benchmarks/core/free.md) is de eerste parametertabel in de repository zelf. De stapelings-, mismatch- en overhangtabellen zijn kruisgecontroleerd tegen seqfold onder MIT en Biopython onder BSD-3: 507 vergelijkingen, nul afwijkingen, en de omrekening van ΔH en ΔS naar ΔG₃₇ reproduceert de gepubliceerde kolom binnen 0,0147 kcal/mol. De luslaag rust op één bron zonder herkomst per getal en de terminale mismatches komen uit een octrooiaanvraag. De set is daarom samengesteld en geverifieerd, maar niet vrijgegeven, en stuurt de vouwcode niet aan. De app en haar standaardinstellingen blijven ongewijzigd.

## Vrije set tegen de gemeten smeltreeks

De [vergelijking](../benchmarks/experimental/free-melting.md) zet de vrije parameterset naast de ViennaRNA-set op de vijf gemeten poly(dT)-haarspelden. De gemiddelde absolute fout daalt van 8,56 naar 6,72 °C en de bias van +8,56 naar +2,76, maar de spreiding stijgt van 13,9 naar 19,8: de vrije set onderschat de korte lus en overschat de lange, zodat de fouten elkaar in het gemiddelde deels opheffen. Voor de lengteafhankelijkheid bij 37 °C geeft de vrije set 2,20 kcal/mol tegen 2,34 voor ViennaRNA en 4,63 volgens de meting. Twee onafhankelijk samengestelde sets uit dezelfde traditie komen dus op vrijwel hetzelfde en beide op ongeveer de helft van het gemeten effect. Het gebrek zit in de vorm van de lusterm, niet in de parameterwaarden. De app blijft ongewijzigd.

## Geijkte luscorrectie

De [fit](../benchmarks/experimental/free-melting.md#een-geijkte-luscorrectie-en-waarom-hij-uit-staat) op de vijf gemeten poly(dT)-haarspelden brengt de RMSE van 7,60 naar 0,59 °C met twee parameters, binnen de meetonzekerheid van ±1 °C. Buiten die reeks is er tegenbewijs: op de 26 gepubliceerde constructen daalt de gemiddelde paar-F1 van 0,6231 naar 0,5312, met 5 verbeteringen tegen 14 verslechteringen (tekentoets p = 0,064) en een stijging van het aantal voorspelde haarspelden van 33 naar 58. De correctie staat daarom uit. De ongewijzigde vrije set komt op deze verzameling boven de ViennaRNA-route uit, 0,6231 tegen 0,5766, maar die referenties zijn zelf computervoorspellingen en vormen een regressiecontrole, geen biologisch bewijs.

## Fout in de 1×1-interne-lusbranch

Bij een 1×1 interne lus koppelde de vrije evaluator de twee sluitende paren aan elkaar alsof zij stapelen, met de ongepaarde basen overgeslagen, en viel bij complementaire paren terug op de canonieke stapelingsenergie. Daardoor was een verzonnen 1×1-lus goedkoper dan een doorlopende helix en werden perfecte stammen opgebroken. De branch gebruikt nu de interne-mismatchtabel en valt nooit terug op de canonieke waarde. Alle vrije-setmetingen van vóór deze commit zijn vervallen; de smeltreeks is ongewijzigd omdat die constructen geen 1×1 interne lus bevatten. De opsommingscontrole slaagde ook vóór de fix, omdat zij de evaluator met zichzelf vergelijkt en niet met de fysica.

## G·T als paartype in de vrije set

De [vergelijking](../benchmarks/core/free-vs-vienna.md) voert G·T in. Alle twintig stapelingscombinaties met een G·T-paar staan in de interne-mismatchtabel, dus geen waarde is geëxtrapoleerd; aan de helixuiteinden ontbreken gegevens en zijn twee keuzes gemarkeerd als niet gemeten. Het aantal constructen dat beide engines kunnen scoren gaat van 9 naar 26 en het aantal identieke structuren van 5 naar 7 van de 26 bij 25 °C, terwijl de onderlinge paar-F1 daalt van 0,6632 naar 0,6254. De vrije set voorspelt 47 wobbleparen tegen 34 bij ViennaRNA, wat op onderschatte kosten aan de uiteinden wijst. Met alles scoorbaar ligt de resterende afwijking overwegend bij de interne lus, 14 van 19 gevallen bij 25 °C, wat wijst op de ontbrekende int11-, int21- en int22-tabellen. De app blijft ongewijzigd.

## Spiegelfout in de mismatchtabellen

Bij het nalopen van de G·T-dekking bleek de opzoeking in de terminale- en interne-mismatchtabel op spiegeling terug te vallen. Dat is daar onjuist: het eerste paar is het sluitende paar van de helix en het tweede de ongepaarde mismatch, en spiegelen verwisselt die rollen. Acht van de 32 G·T-sluitende haarspeldgevallen kregen daardoor een waarde die bij een Watson-Crick sluiting met G·T-mismatch hoort. De opzoeking is nu exact voor beide mismatchtabellen; in `stack()` blijft spiegelen geldig, omdat beide paren daar in de helix zitten. De terminale-mismatchtabel blijkt bovendien nul G·T-sluitende ingangen te bevatten, bij geen enkele bron: dat is een datavraag en geen rechtenvraag. Na de correctie blijven 7 van de 26 structuren gelijk aan ViennaRNA bij 25 °C, daalt de onderlinge paar-F1 van 0,6254 naar 0,5857 en gaat de wobbletelling van 47 naar 48. De app blijft ongewijzigd.

## Core wordt de uitgeleverde engine

De applicatie draait nu op [AptaFold Core](../engines/aptafold-core/README.md) met de [vrije parameterset](../benchmarks/core/free.md). ViennaRNA blijft in de repository voor kruiscontroles en voor RNA, maar wordt alleen door een ontwikkelbouw geladen; de productiebundel haalt geen WebAssembly-bestand meer op en de browsertest dwingt dat af. Daarmee verviel de laatste reden dat AptaFold zelf geen vrije licentie kon krijgen en staat de repository onder MIT. De voorraad gepubliceerde bestanden gaat van 31 naar 29 en van ongeveer 6,5 MB naar 1,63 MB.

Wat de engine levert: minimum, partitiefunctie, paarkansen, centroïde, monovalent zout en magnesium, voor één lineaire DNA-streng van 1 tot 100 nucleotiden. Wat zij niet levert: RNA, Wuchty-enumeratie van alternatieven, coaxiale stapeling en meerstrengscomplexen.

## G·T binnen de helix

G·T is toegelaten als paartype, maar uitsluitend binnen een helix: nooit als sluitend paar van een haarspeld, bulge, interne lus of multilus, en nooit aan een helixuiteinde. Daar reikt de meetdata, en niet verder: alle twintig stapelingscombinaties met een G·T-paar staan in de interne-mismatchtabel, terwijl de terminale-mismatchtabel nul G·T-sluitingen bevat. De begrenzing is uitgedrukt als oneindige kosten in `hairpin`, `inner` en `end`, zodat de recursie en de evaluator dezelfde structuren uitsluiten; de opsommingstest bevestigt dat met 500 uitgesloten van 2.152 structuren en overeenstemming tot 10⁻¹⁵. Op de 26 constructen daalt het aantal voorspelde wobbleparen van 48 naar 10, tegen 34 bij ViennaRNA.

## Tekenlaag

De diagramopbouw is vervangen door een eigen [radiale layout](../radial.ts) in de trant van RNAplot en VARNA. Elke helix is een rechte ladder, elke lus een cirkel waarvan de straal volgt uit de koordelengtes, en de buitenlus een grondlijn die 5′ en 3′ onderaan zet. De layout rekent in één doorgang en simuleert niets, dus dezelfde structuur geeft altijd hetzelfde diagram. De [toets](../radial.test.mjs) controleert op negen structuren dat paren even breed zijn, gestapelde paren evenwijdig lopen met gelijke stijging, en geen twee basen elkaar naderen tot minder dan anderhalve letterhoogte. Dat laatste geldt ook voor een multilus van 78 nucleotiden en een vierweg-junctie.

## Alternatieve structuren en de toegestane condities

Core gaf aanvankelijk alleen het minimum en, als die afweek, het centroïde. Voor veel aptameren viel er dan één structuur te zien, waar de vorige engine er tot tien gaf. Daar is een echte Zuker-suboptimaalpass voor gebouwd: dezelfde omgekeerde doorloop als de partitiefunctie, maar met een minimum in plaats van een som, zodat elke cel de goedkoopste afronding van alles buiten zichzelf kent. Voor elk paar dat de sequentie kan maken levert dat de goedkoopste structuur die dat paar maakt. De lijst wordt ontdubbeld en begrensd op acht alternatieven binnen vijf kcal/mol. De [opsommingstest](../benchmarks/core/free-fold.mjs) controleert op 203 alternatieven dat elke gerapporteerde structuur werkelijk bestaat, de beloofde energie heeft, uniek is en gesorteerd staat.

Daarnaast noemt elke engine nu zelf de condities die zij aanvaardt. De invoervelden nemen die over als `min` en `max` en tonen de marge, en een project dat onder een andere engine is bewaard wordt bij het laden binnen de marge getrokken in plaats van op een foutmelding te blijven staan. Dat laatste trof wie nog een project had staan met de 2 M die ViennaRNA toestond en Core niet.

## ViennaRNA terug als tweede engine

De applicatie biedt nu drie bronnen: AptaFold Core, ViennaRNA 2.8.0 en mfold via CT-import. De engine hoort bij de aptameer en wordt met het project bewaard, zodat een voorspelling altijd terugvindbaar is naar het model dat haar maakte. Bij wisselen verhuizen de condities mee: elke engine geeft zelf op welke temperatuur, zoutsterkte en moleculesoort zij aanvaardt, de invoervelden nemen dat over, en een waarde buiten de nieuwe marge wordt bijgetrokken in plaats van op een foutmelding te eindigen. Onder ViennaRNA komen RNA en het Wuchty-energievenster terug; onder Core zijn die uitgeschakeld.

Het WebAssembly-bestand van 5 MB staat buiten de precache en wordt pas opgehaald bij de eerste keer dat ViennaRNA gekozen wordt, waarna de runtimecache het offline beschikbaar houdt. De precache blijft daarmee op 1,67 MB. Zonder verbinding en zonder eerdere ophaalactie meldt de applicatie dat met zoveel woorden.

Dit heeft een licentiegevolg dat elders volledig staat beschreven: de uitgeleverde bundel mag gratis worden verspreid maar niet verkocht. AptaFolds eigen code blijft MIT en een bouw zonder ViennaRNA is dat overal.

## Dangling ends ingebouwd, en een correctie op de doorlichting

De doorlichting van Core wees uit dat de dangling-end-tabel wel werd ingelezen maar nergens gebruikt, terwijl die juist de best onderbouwde tabel van de set is: Bommarito, Peyret & SantaLucia 2000, 32 van 32 ingangen identiek aan Biopython. Die is nu ingebouwd, samen met een enthalpie voor de vertakkingsterm. De werking, de afwegingen en de meetresultaten staan in [benchmarks/core/free.md](../benchmarks/core/free.md).

Twee dingen moeten hier recht worden gezet, omdat ze in de doorlichting verkeerd zijn voorgesteld.

**ViennaRNA reproduceert de getekende juncties niet.** De doorlichting meldde "tekening 5/26, ViennaRNA 5/26" naast elkaar, wat de indruk wekt dat ViennaRNA de getekende vertakkingen terugvindt. Dat doet het niet. Het vindt hetzelfde *aantal* op grotendeels *andere* plaatsen: van de vijf overlapt er één, s25_Kana6-5. De vier fentanyl-aptameren worden alle vier met een drieweg-junctie getekend, en ViennaRNA voorspelt daar net zo goed een geneste structuur als Core. Het beeld dat Core als enige de juncties mist, klopt niet.

**De verwachting dat dangling ends Core naar de tekeningen zouden bewegen, is getoetst en onjuist gebleken.** De doorlichting redeneerde dat de rangschikking ongeveer 1 à 2 kcal/mol scheef stond en dat de ontbrekende term van die orde van grootte was. Die redenering was gebouwd op afstanden tot de tekeningen, en die afstanden zijn circulair. Na inbouwen daalt de gemiddelde paar-F1 van 0,6288 naar 0,5433 en stijgt het aantal gevonden vertakkingen tot 9 van de 26. De structurele gezondheid gaat er wel op vooruit: het aantal basenparen komt op 369 tegen 366 in de tekeningen, en de eenzame basenparen blijven op 9, onder de 12 van ViennaRNA.

De term blijft staan, om redenen die niet van die dataset afhangen: de getallen zijn gemeten, geciteerd en kruisgecontroleerd, ze staan op de geometrie waarvoor ze gemeten zijn, de implementatie is exact tegen volledige opsomming geverifieerd, en de vertakkingsterm die de set al gebruikte werd door seqfold mét deze term geijkt. Hem weglaten was de inconsistentie.

De opsomming dekt nu ook de nieuwe toestanden: 2.152 structuren over vier condities, met afwijkingen van 4,4·10⁻¹⁶ op het minimum, 1,8·10⁻¹⁵ op de partitiefunctie en 3,6·10⁻¹⁵ op de paarkansen. Daarvoor moest de referentie in de opsommingstest wel worden bijgesteld: een structuur weegt in de partitiefunctie met haar som over stapeltoestanden, niet met haar beste toestand. De gerapporteerde ensemble-energie sluit die toestanden nu dus in, wat het paneel Over AptaFold vermeldt.
