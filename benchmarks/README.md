# Reproduceerbare controles

Zie ook de [geïntegreerde DNA-benchmark](literature/phase5.md) met de volledige CSr3-selectie en de uitsplitsing per publicatie.

Zie [fase 6](experimental/README.md) voor de NMR-pilot en de grenzen van de onafhankelijke toets.

Gebruik Node 24 (getest met 24.22.3, ingebouwde TypeScript-ondersteuning) vanuit de repositoryroot. Geen netwerkverkeer bij de benchmark. Na npm ci kunnen de volgende opdrachten lokaal draaien.

```sh
npm run test:core
node benchmarks/run.mjs > /tmp/development.json
python engine/validate.py
npm run build
npm test
```

De Python-test vereist ViennaRNA==2.8.0. De browserproef gebruikt Chromium via CHROMIUM of /usr/bin/chromium. Zie [rapport](../docs/validation-report.md). Gebruik voor de benchmark de vastgezette config.json. Elke run controleert versie en SHA-256 van de engine en meldt de dataset-hash. Het rapport bevat getoonde MFE, machinegegevens, tijden en piek-RSS. baseline.json is een meetmoment, geen testoracle voor toekomstige engines. Fouten geven een niet-nul exitcode en worden per record geregistreerd.

## Referenties en scheiding

- development.json is de geopende set. De acht eerder bekeken gevallen blijven hierin. Ook 1LA8 (adduct) en 1AM0 (onvolledige coördinaten) niet gebruiken voor onafhankelijke toetsing.
- heldout.json bevat twee openbare, ongescoorde technische controles. Voer pas na protocolbevriezing expliciet `node benchmarks/run.mjs heldout` uit. Ze zijn geen blinde steekproef. 1ZHU bevat een te korte lus en 1F9L een complex met kobalthexammine.
- De runner controleert beide sets op unieke ID en verbiedt overlap in sequentie (U/T genormaliseerd alleen voor deduplicatie), bron, familie of bronhash. Handmatige familiegroepen zijn voorlopig. Laat vóór nieuwe opname ook homologen, mutanten, truncaties, publicatiereeksen, verwante complexen en mogelijke trainingsdata door een onafhankelijke curator groeperen. Geen automatische bescherming tegen onjuist gelabelde families. Gebruik voor echte validatie een apart beheerde, ongeziene en gehashte set.
- Gebruik voor onafhankelijke annotaties dezelfde recordvelden als development.json met reference=experimental. Verplicht ook curator, method, conditions en license. Vermeld bij conditions temperatuur, buffer en bindingstoestand, inclusief onbekende waarden. Alleen volledig beoordeelde ééngebaseerde paren i<j, één partner per base. Onzekere of deels geannoteerde records uitsluiten tot maskering is ondersteund. Een reviewer moet bewijskwaliteit en rechten bevestigen. De software kan deze niet uit velden afleiden. Geen voorspellingen als referentie. Analyseer afwijkende condities afzonderlijk met vooraf vastgelegde configuraties, want de runner past geen condities per record aan.

## Contacten reconstrueren

Gebruik originele bestanden van https://files.rcsb.org/download/ID.pdb met de hashes uit de JSON. Voer `python benchmarks/extract.py /pad/naar/pdb` uit met Python 3.12. Elke uitvoerregel bevat de setnaam, spatie en JSON-array. Vergelijk na JSON-parsing inclusief de bronhash. Alleen de genoemde ketens en standaardresiduen zijn geschikt. Het script gebruikt SEQRES en ATOM in bestandsvolgorde, controleert aantallen en neemt alternatieve positie A of leeg. Controleer residu-identiteit en volgorde handmatig bij uitbreiding. Chemie uit T of U is alleen een eigenschap van deze tien bestanden.

De diagnostische selectie vereist afstand in index ≥4, C1′–C1′ van 9 tot 12 Å, minstens twee opgegeven zware-atoomcontacten ≤3,5 Å voor GC, AU/AT of GU/GT in minstens de helft van de modellen. Bij meerdere partners vallen betrokken paren weg. Dit is een heuristiek voor softwarecontrole. Er is geen hoektoets, onafhankelijke paarannotatie of bewijs van bezettingsgraad. De criteria kunnen werkelijke contacten missen. Complexiteit is een handmatig gekozen groep per record, geen berekende topologische maat.

## Maten

Exacte indexparen, geen verschuivingsmarge. Voor voorspelling P en referentie R is h de doorsnedegrootte. Sensitiviteit h/|R|, precisie h/|P|, F1 2h/(|P|+|R|), afstand |P△R| en exact 1 bij gelijke sets. Nulnoemers geven null. Gemiddelden wegen elk geldig record gelijk met n per maat. Mislukkingen worden apart geteld. test.mjs gebruikt synthetische softwaregevallen zonder biologische gewichtstoekenning. Het [vervolgprotocol](../docs/roadmap.md) beschrijft de latere onzekerheidsanalyse.
