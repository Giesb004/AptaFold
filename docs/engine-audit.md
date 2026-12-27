# AptaFold • Audit van de bestaande engine

Basis is Git-commit 7c5e1e8. Onderzocht zijn de gevolgde bronbestanden, worker, projectopslag, import/export, renderpad, publieke assets, pakketlock, build, Pages-workflow en tests. Geen forensische reconstructie van de binaire module. De controles gelden voor de meegeleverde module met [vastgelegde hash](../benchmarks/config.json).

## Rekenpad vóór de wijziging

| Onderdeel | Vaststelling | Betekenis |
|---|---|---|
| main.tsx en model.ts | Eén lineaire streng van 1–300 nt, DNA met ACGT of RNA met ACGU. UI start bij 25 °C en 1 M. Grenzen 0–80 °C en 0,01–2 M. Handmatige dot-bracket en CT-import omzeilen de berekening. | Dit zijn appgrenzen, geen bewezen fysisch geldigheidsgebied. Het keuzetype bepaalt ook bij A/C/G zonder T/U het model. |
| fold.worker.js en run.js | De worker haalt een lokale module op. WASI krijgt vier velden via stdin. Nieuwe instantie per verzoek. JSON komt via stdout. | Geen sequentie in de URL. Fd 2 wordt genegeerd, waardoor bibliotheekwaarschuwingen verloren kunnen gaan. Na 60 s stopt de app de worker. |
| engine/main.c | scanf met %300s, integer DNA-vlag, twee doubles. Laadt eerst DNA Mathews 2004 of RNA Turner 2004, daarna standaardmodel, overschrijft alleen temperature en salt. | Geen impliciete T naar U in dit pad. Interne gedeelde basiscodering betekent geen gebruik van RNA-parameters voor DNA. Zout is monovalent in mol/l. |
| Berekening | vrna_mfe, herschaling aan MFE, vrna_pf, vrna_centroid, vrna_plist_from_probs en vrna_subopt_zuker. Energie van centroid en alternatieven via vrna_eval_structure. | Centroid minimaliseert verwachte paarafstand. De getoonde energie hoort bij die structuur. Ensemble-ΔG betreft de hele verdeling. De afstand zelf wordt weggegooid. |
| Selectie | MFE en centroid blijven beide bestaan bij identieke paren. Daarna maximaal acht unieke Zuker-alternatieven op energie. | Geen volledige enumeratie of tien meest waarschijnlijke toestanden. Een gedeelde eerste plaats is mogelijk. |
| figure.tsx, export.ts | RNAcanvas bepaalt paren en coördinaten. Grafische wijzigingen staan los van berekende structuren. | Een figuur of CT-bestand is geen bewijs voor condities of experimentele validatie. |

## Standaarden en precisie

Gemeten via RNA.md() in de officiële Python-bindings 2.8.0 na de twee loaders. Beide beginnen bij 37 °C en 1,021 M vóór de overschrijving. Gemeenschappelijk zijn dangles=2, min_loop_size=3, noLP=0, noGU=0, noGUclosure=0, special_hp=1, circ=0, gquad=0, logML=0, compute_bpp=1, pf_smooth=1, betaScale=1, sfact=1,07 en max_bp_span=-1. Er is dus geen expliciet verbod op wobble-paren, ook geen aparte appfilter voor G–T. DNA en RNA verschillen onder meer in helical rise (3,4 versus 2,8 Å), backbone (6,76 versus 6 Å) en saltDPXInitFact (−58,389 versus −45,324). De WASM exporteert geen dump van die instellingen. De aanname van dezelfde defaults berust op bronpad en uitvoerpariteit.

MFE komt als float uit de API. Opslag in double herstelt geen verloren cijfers. Structuurenergieën gaan met twee decimalen in kcal/mol naar JSON, ensemble-energie met acht significante cijfers en kansen met zeven. De C-code trekt één af van beide paarindices voor de nulgebaseerde UI. De benchmark zet dot-bracket apart om naar ééngebaseerde paren. De uitvoer volstaat voor de [geteste toleranties](validation-report.md). Ze volstaat niet voor reconstructie van de volledige kansmatrix. Kansen onder 10⁻⁶ ontbreken, een ontbrekende kleurwaarde kan daardoor op nul lijken. Ongepaarde kansen ontbreken. Geen volledige stabiliteitstest bij extreme GC, 300 nt of alle grenscondities.

## Risico’s en eigenaarschap

- **Applicatie.** Voorheen kon een niet-numerieke temperatuur door de vergelijking glippen. De worker vertrouwde HTTP-status en numerieke uitvoer. De adapter controleert nu eindigheid, bereik, chemie, bekende opties, paren en getoonde structuren. De worker controleert HTTP-status. Geen wijziging in rekenparameters, C of selectiebeleid.
- **Resterend.** C controleert niet alle pointers en ruimt allocaties niet apart op. De huidige instantie wordt weggegooid. Voor hergebruik zijn expliciete opruiming, foutcodes, waarschuwingen en geheugentests nodig. Leg ook runtimeversie en modelhash vast in de module zelf. De UI gebruikt nog vaste versietekst. Nieuwe voorspellingen krijgen provenance via de adapter, oude projecten blijven leesbaar zonder achteraf een engine toe te schrijven.
- **Model.** De ingezette standaardrecursies beschrijven geneste secundaire structuren. Geen expliciete ligandbinding, divalente ionen, volledige tertiaire interacties of pseudoknopen. G-quadruplexen zijn hier uitgeschakeld. Andere ViennaRNA-functies zoals cofold, constraints en andere dangle-keuzes zijn niet aangesloten. Dat zijn integratiekeuzes. Vouwenergie voorspelt geen Kd.
- **Uitkomst.** Geen aangetoonde fout in chemiekeuze, indexering of energieomzetting in de 24 vergelijkingen. Beide implementaties gebruiken dezelfde bibliotheek. Een gedeelde modelfout blijft dus mogelijk.

## Build en herkomst

[README](../README.md) fixeert de PyPI-bronhash van 2.8.0 en Zig 0.13.0. engine/build.sh past config.h van de uitgepakte bron aan, sluit onder meer SIMD-, SVM- en zscore-bestanden uit en bouwt wasm32-wasi met -O2 zonder pthreads. Het script valideert de archiefhash niet zelf en onderdrukt compilerwaarschuwingen. Deze audit test het ingecheckte artefact zonder een bit-identieke herbouw te claimen. Vite bouwt worker en PWA. De Pages-pushtrigger volgt main. Zie [licenties](licensing.md) en [testresultaten](validation-report.md).
