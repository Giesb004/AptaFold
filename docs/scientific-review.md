# AptaFold Core • Wetenschappelijke haalbaarheid

**Advies voor enkelstrengs DNA**. Behoud ViennaRNA als referentie. Onderzoek een onafhankelijke implementatie van een volledig beschreven nearest-neighbor-model pas na controle van alle lusparameters en gebruiksrechten. Een betere voorspelling voor vrije ssDNA-aptameren is een te toetsen hypothese. Een gebonden complex kan juist andere contacten stabiliseren. Eén gepubliceerde tekening is geen optimalisatiedoel.

Zie het [bronnenregister](scientific-sources.md), de [rechten](licensing.md), het [ontwerp](../engines/aptafold-core/README.md) en de [pilot](validation-report.md).

## Waarom dezelfde invoer kan verschillen

De [NUPACK 4.1-modelgids](https://docs.nupack.org/4.1/model/) noemt voor enkel materiaal **dna04.3** als huidige afkorting achter dna en **rna06** achter rna. De eerdere vermelding van dna04.2 als algemene standaard is achterhaald. De historische versie van een paper mag niet worden afgeleid uit de huidige standaard. De 4.1-gids noemt bij de expliciete DNA-zoutbereiken dna04.1 en dna04.2. Neem die grenzen niet zonder versiecontrole over voor dna04.3. Voor enkel RNA met rna06 vermeldt de gids alleen 0 M Mg²⁺.

De [definities](https://docs.nupack.org/4.1/definitions/) onderscheiden drie energieniveaus. Bij het stacking-ensemble kan één secundaire structuur meerdere stapelingstoestanden hebben. De MFE-proxy bevat de gunstigste individuele stapelingstoestand. De gerapporteerde structuurenergie combineert de toestanden binnen die structuur. De ensemble-energie omvat de volledige verzameling toegelaten structuren van het complex. De laagste individuele toestand hoeft niet bij de structuur met de laagste samengestelde vrije energie te horen.

ViennaRNA gebruikt hier standaard dangles=2. Volgens [model.h](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/model.h) geeft dangles=3 beperkte coaxiale stacking voor aangrenzende helices in multiloops bij MFE en evaluatie. Deze keuze levert geen overeenkomstige volledige partitiefunctie. Een schakelaar die beide berekeningen presenteert alsof ze hetzelfde model gebruiken, zou misleiden.

Ook de betekenis van meerdere strengen verschilt. Een structuur van een vast A+B-complex, een bindingsvrije energie en een evenwichtsconcentratie in een mengsel zijn verschillende uitkomsten. De [NUPACK-analyse](https://docs.nupack.org/4.1/analysis/) onderscheidt complex en test tube. Voor een mengsel zijn onder meer stoichiometrie, toegelaten complexen, beginconcentraties, symmetrie en standaardtoestand nodig. De huidige vergelijking van meerdere illustraties modelleert geen mengsel.

### Functievergelijking

| Functie | AptaFold nu | NUPACK 4.1 als referentie | Vrije kandidaat of grens |
|---|---|---|---|
| Enkelstrengs DNA en RNA | Ja, apart | Ja, versiegebonden | seqfold en RNAstructure ondersteunen beide. Controleer expliciete chemie bij alleen A/C/G. |
| MFE en alternatieven | MFE, centroid, Zuker | Proxystructuren, suboptimale proxy's | RNAstructure Fold biedt alternatieven. seqfold is hier alleen MFE-kandidaat. |
| Partitiefunctie, ensemble-ΔG, paar-P | Ja, via ViennaRNA | Ja, op complexniveau | RNAstructure partition is kandidaat. Geen equivalent aangetoond voor seqfold. |
| Temperatuur | Instelbaar | Instelbaar, standaard 37 °C | Beiden via gedocumenteerde temperatuurinvoer, controleer Kelvin versus °C. |
| Monovalente ionen | Eén effectieve invoer | Materiaal- en versiegebonden | Geen gevalideerde vervanging voor gemengde buffers aangetoond. |
| Mg²⁺ | Geen | Ondersteunde DNA-modellen | Externe resultaten met herkomst kunnen worden getoond. |
| Coaxiale stacking en dangling ends | Dangles=2, geen volledige coaxaansluiting | Expliciete stacking-ensembles | RNAstructure heeft coaxiale recursies. Gelijke energiedefinitie is niet aangetoond. |
| Meerdere strengen | Alleen losse panelen | Complex en mengsel | ViennaRNA cofold en RNAstructure bifold zijn opties voor twee strengen. Geen volledige test-tube-equivalentie. |
| DNA/RNA-hybriden | Nee | Apart gemengd model in 4.1 | Buiten eerste fase. Nooit T/U vervangen om dit te simuleren. |

## Gerangschikte routes, licenties en browserkansen

Rangorde voor de huidige publieke, gratis PWA. De criteria zijn onderbouwing binnen de beoogde functie, verspreidingsrechten, technische haalbaarheid en extra functies. Een niet-opgeloste licentie blokkeert publicatie ongeacht de andere scores.

| Rang | Route | Wetenschappelijke onderbouwing | Verspreiding | Browser | Meerwaarde |
|---|---|---|---|---|---|
| 1 | ViennaRNA behouden en uitbreiden | Sterk voor ondersteunde secundaire thermodynamica | Voorwaardelijk | Bewezen | Evaluatie van ingevoerde structuren, betere ensembleweergave |
| 2 | Lokale referentie-import | Hoog voor getrouwe weergave bij exacte bron | Alleen rechtmatig beschikbare data | Hoog | Direct reproduceerbare figuren en vergelijking |
| 3 | seqfold 0.10.2 | Tweede MFE-implementatie, apart te toetsen | MIT voor code, data-audit nodig | Kansrijk, onbewezen | Onafhankelijke rekencontrole voor DNA en RNA |
| 4 | RNAstructure | Sterke kandidaat voor tweede MFE en PF | GPLv2, juridische en technische toets | Zwaarder, onbewezen | Grootste aanvullende wetenschappelijke breedte |
| 5 | LinearPartition en EternaFold | RNA-specifieke benadering of aangeleerd model | Per pakket toetsen | Er bestaan browserporteringen van verwante engines | Beperkt voor korte DNA-aptameren |
| 6 | Zelfstandig samengesteld Mg²⁺-model | Onvoldoende aangetoond | Rechten per bron onduidelijk | Onbekend | Langetermijnonderzoek |


## Keuze voor onafhankelijk onderzoek

Een exacte dynamische programmering met begrensde interne lussen is haalbaar voor korte lineaire strengen. Een secundaire structuur krijgt bijdragen van stammen, haarspelden, interne lussen, uitstulpingen, vertakkingen en de buitenlus. De regels voor ongepaarde uiteinden moeten onderling consistent zijn. Zonder volledige parameters kan zelfs een correcte recursie systematisch verkeerde structuren rangschikken. Een extra algoritme met dezelfde parameters test vooral de implementatie.

Gebruik één ondubbelzinnige ontleding voor minimumenergie en partitiefunctie. Een dubbele telwijze kan de minimumenergie ongemoeid laten maar de kansen vervormen. Houd alternatieve minima, centroid en thermische steekproeven apart. Een energierang is geen kans. Pseudoknopen, G-quadruplexen, modificaties en ligand- of eiwitbinding vereisen eigen toestandsruimten en data. Geen van deze uitbreidingen gaat nu aan.

Het monovalente model en de experimentele gegevens voor Mg²⁺ hebben verschillende geldigheidsgebieden. De literatuur in het register levert geen aangetoond complete, vrij herdistribueerbare set voor alle ssDNA-lussen in gemengde buffers. Een duplex-smelttemperatuur omzetten in een correctie per lus mist een thermodynamische afleiding. Meet eerst prestaties bij overeenkomende condities.
