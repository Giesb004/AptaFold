# AptaFold Core • Ontwerpspecificatie

Het zelfstandige [DNA-onderzoeksprototype](../../benchmarks/core/) gebruikt een lokaal aangeleverd parameterbestand. Alleen ViennaRNA is in de app geregistreerd. De [stapelingsmodule](stacking.ts) voor vaste paarsets is beschreven in [fase 3](../../benchmarks/literature/phase3.md).

## Lokale onderzoeksinterface

- `await parameters(bytes, tempC, saltM)` uit [dna.ts](dna.ts) controleert de hash van de Uint8Array en accepteert 25 of 37 °C bij 0,050, 0,147, 0,150, 1 of 1,021 M. Voor de [smeltproef](../../benchmarks/experimental/melting.md) is bij 0,100 M een apart raster van 20 tot en met 80 °C in gehele graden beschikbaar. Bewaar de tabellen ongewijzigd.
- `dna(seq, p)` maakt het standaardmodel voor de vergelijking. `dna(seq, p, interaction)` schakelt over op expliciete microtoestanden. De pure functie `interaction(cyclic, end, kind, next)` levert de extra energie in kcal/mol voor left, right, both of coax. De indices zijn nulgebaseerd. Het sluitende paar is omgekeerd georiënteerd. Alleen coax krijgt een volgend uiteinde. De functie kan meermaals worden aangeroepen voor dezelfde invoer. Ontbrekende scores geven een fout.
- De expliciete proefopties `dna(seq, p, "exclusive")` en `dna(seq, p, "junction-proxy")` gebruiken dezelfde eindtermen. De tweede optie staat bovendien coaxiale contacten in gesloten vertakkingen toe via een duplexbenadering. Zie de [vergelijking en beperkingen](../../benchmarks/core/junction.md).
- `pairContrast(model, monoM, mgM)` maakt voor [gevoeligheidsonderzoek](../../benchmarks/core/salt.md) een afzonderlijk model vanuit de 1 M-referentie. De proefcondities staan in `ionContrast`, de basistabellen in `p`. Geen gevalideerde magnesiumoptie voor de app.
- `evaluate(model, db)` geeft de bijdragen per lusklasse in honderdsten kcal/mol en het aantal toestanden als bigint. baseline is de som vóór eventuele expliciete interacties. minimum en free zijn het toestandsminimum en de vrije energie van de hele paarset in kcal/mol.
- `fold(model)` uit [fold.ts](fold.ts) geeft db, mfe, structureFree, ensemble, logZ, een symmetrische nulgebaseerde kansenmatrix probabilities en de vector unpaired. De drie energieën gelden voor de laagste toestand, de bijbehorende paarset en het volledige ensemble in kcal/mol.

## Beschikbare infrastructuur

1. De app maakt een Request met expliciete chemie, sequentie, °C en monovalent zout in M. De [interface](../shared/index.ts) beschrijft validatie, capabilities, predict, versie en herkomst. Een onbekende engine-ID geeft een fout.
2. De worker laadt lokaal de WASM en roept dezelfde [adapter](../viennarna/index.ts) aan als de benchmark. Een ongeldige invoer geeft een melding, een mislukte berekening een exception die als error teruggaat. Resultaten bevatten gelabelde dot-brackets, energie in kcal/mol, eventueel ensemble en nulgebaseerde kansen. De benchmark gebruikt ééngebaseerde paren. Import en tekening blijven aparte paden.
3. Volgende stap vóór registratie van een tweede engine is een assetmanifest per engine met hash, modelversie, geldige gebieden en ondersteunde instellingen. Vervang de vaste URL in model.ts en de vaste informatietekst door die gegevens. Versieer de projectuitvoer en onderscheid structuur-, proxy- en ensemble-energie. Weiger onbekende instellingen. Cache worker en module samen. Externe invoer blijft een bron zonder predict.

## Volgorde en toetsing

| Stap | Aannames en specificatie | Controle vóór uitbreiding |
|---|---|---|
| 1. Parameters | Eén lineair ongemodificeerd ssDNA, één gedocumenteerde temperatuur en buffer. Alle termen met eenheden, teken, symmetrie, referentietoestand, rechten en checksum. RNA apart. | Laat een onafhankelijke beoordelaar alle motiefklassen en uitzonderingen controleren. Stop bij ontbrekende termen. |
| 2. Energie-evaluator | Afzonderlijke bijdragen voor buitenlus, haarspeld, stapeling, bulge, interne lus, multilus en eindtermen. Geen ioncorrectie zonder consistent model. | Handmatig nagerekende motieven, grensgevallen en controles op dubbele telling. Leg afronding vooraf vast. |
| 3. MFE | Zuker–Stiegler met expliciete decompositie en deterministische keuze bij gelijke energie. Documenteer elke lusgrens. | Vergelijk op korte strengen met onafhankelijke volledige enumeratie van alle toegestane structuren. Evalueer ieder traceback opnieuw. |
| 4. Ensemble | McCaskill binnen- en buitenrecursies op dezelfde toestanden. Gebruik f64, Kelvin, consistente gasconstante en log-sum-exp. | Vergelijk Z, −RT ln Z en kansen met enumeratie. Controleer ensemble-energie ≤ MFE, normalisatie inclusief ongepaard en symmetrie. |
| 5. Alternatieven | Definieer energievenster, ties en maximale uitvoer. Houd centroid apart. | Toets volledigheid binnen venster op kleine voorbeelden. Rapporteer afkapping. |
| 6. Vrijgave | Zelfde lokale adapter en vastgezet benchmarkprotocol. | Native/WASM-pariteit, offline- en mobieltests, onafhankelijke familietoets en licentiecontrole. Alleen bij overtuigende winst een standaardwijziging overwegen. |

Bronnen en toepassingsgrenzen staan in het [register](../../docs/scientific-sources.md). Geen waarden uit de bestaande binaire module terugwinnen. Geen materiaal uit beperkte modellen gebruiken.

**Taalkeuze.** Rust biedt gecontroleerde indexering, ownership en een kleine wasm32-kern zonder Python. Controleer panics, geheugenallocatie en verschillen in wiskundebibliotheken. C++ via WASI of Emscripten is aantrekkelijk bij hergebruik van toegestane bestaande bibliotheken. Het vereist controle op pointers, exceptions, bestandstoegang en toolchainlicenties. Vergelijk beide eerst op dezelfde korte evaluator met native referentie, modulaire grootte, piekgeheugen en looptijd. Het eerste wiskundige prototype gebruikt TypeScript voor rechtstreekse tests in Node. Rust blijft een kandidaat voor een latere WASM-versie. Er is nog geen prestatiemeting van deze opties.

## Contactkansen bij een vaste lus

`contactProfile(loop, score)` in [stacking.ts](stacking.ts) gebruikt ééngebaseerde uiteinden en een pure scorefunctie in G/(RT). Het geeft de volledige som, de som zonder coaxiale contacten, de kans daarop en per toegestane contactrand de voorwaardelijk beperkte som en marginale kans. De looptijd is kwadratisch in het aantal uiteinden. Zie [NMR-controle](../../benchmarks/experimental/twj.md).

## Vrij te gebruiken parameterset

[free/index.ts](free/index.ts) laadt [dna-santalucia.json](free/dna-santalucia.json), de eerste parametertabel die deze repository zelf meelevert. `validate(set)` controleert formaat, volledigheid en spiegelsleutels. `at(set, tempC)` rekent ΔH en ΔS om naar ΔG(T) in kcal/mol en geeft `look(tabel, sleutel)`, die beide duplexoriëntaties probeert. `load(bytes, tempC)` doet beide vanuit een bestand.

Sinds de invoering van G·T paart deze set ook wobble; zie de [vergelijking](../../benchmarks/core/free-vs-vienna.md). Uitschakelen met `freeDna(seq, tables, undefined, { wobble: false })`.

Deze set stuurt de vouwcode nog niet aan. `dna()` verwacht de tabelvormen van ViennaRNA en de vrije set heeft een andere modelvorm: geen int11, int21 of int22, één interne en één terminale mismatchtabel in plaats van vier contextafhankelijke, geen NINIO-asymmetrie, en vertakkingsconstanten zonder enthalpie die de temperatuur niet volgen (`temperatureDependent: false`). De referentie is 1 M NaCl en niet de interne 1,021 M van ViennaRNA. [Herkomst, controles en openstaande rechtenvragen](../../benchmarks/core/free.md).
