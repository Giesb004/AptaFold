# Licenties en distributie


- [ViennaRNA 2.8.0](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/COPYING) staat gebruik en aanpassing toe onder voorwaarden. Geen betaalde herdistributie behalve mediakosten. Vermeld auteurs en het Institute for Theoretical Chemistry, Universiteit van Wenen. Neem bij commerciële productintegratie contact op. Controleer afzonderlijke componenten zoals NAVIEW. Deze licentie is niet gelijk aan MIT.
- [seqfold](https://pypi.org/project/seqfold/0.10.2/) vermeldt MIT. Bewaar copyright en licentietekst. De [Rust-configuratie](https://github.com/Lattice-Automation/seqfold/blob/main/Cargo.toml) scheidt de optionele Python-binding van de kern. Onderzoek wasm32, Rayon zonder threads en de herkomst van de energiegegevens vóór distributie. Het succesvol draaien van een Python-wheel bewijst geen browsercompatibiliteit. Controleer molecuuldetectie bij T/U-loze sequenties. Blokkeer ambiguïteit als expliciete invoer ontbreekt.
- [RNAstructure](https://rna.urmc.rochester.edu/RNAstructureDownload.html) vermeldt GPL versie 2. [Fold](https://rna.urmc.rochester.edu/Text/Fold.html), [partition](https://rna.urmc.rochester.edu/Text/partition.html) en de [componentenlijst](https://rna.urmc.rochester.edu/Overview/Components.html) tonen het relevante bereik. Onderzoek een C++-build met lokale parameterbestanden en virtueel bestandssysteem. Controleer licenties van tabellen per versie. Bij distributie van een GPL-binary zijn onder meer overeenkomstige broncode en licentieverplichtingen relevant. De extra ViennaRNA-vergoedingsbeperking maakt een gecombineerd afgeleid werk problematisch. Een aparte worker garandeert geen juridische scheiding. Ook de eigen applicatie heeft nog geen algemene opensourcelicentie. Geen gezamenlijke bundel zonder beoordeling.
- [mfold](https://www.unafold.org/download/Academic_License.txt) kent een beperkte interne academische licentie. [UNAFold 4.0](https://www.unafold.org/Dinamelt/software/obtaining-unafold.php) vereist volgens RPI ook voor niet-commercieel gebruik een licentie. Behoud de lokale CT-import. De [mfold-documentatie](https://www.unafold.org/mfold/documentation/mfold-documentation.php#ION) beschrijft een DNA-oligomeercorrectie met Mg²⁺ en een polymeercorrectie zonder Mg²⁺. Deze condities mogen niet automatisch aan ieder CT-bestand worden toegekend.
- De [NUPACK-licentie](https://docs.nupack.org/4.1/#license) sluit onder de standaardvoorwaarden distributie en web- of GUI-integratie uit, vereist een actief betaald abonnement en beperkt AI-gebruik van de software. Ook een localhost-koppeling is geen vrijstelling. [Bijzondere licenties](https://www.nupack.org/download/overview) vallen buiten het gratis doel. Geen eigen proxy, scraping, codevertaling of kopie van tabellen. Een onafhankelijke parser van rechtmatig verkregen gebruikersgegevens is de meest kansrijke route. Controleer per formaat en gebruik de uitvoerrechten. Er is geen algemene toestemming voor herpublicatie van andermans resultaten vastgesteld.
- [LinearPartition](https://github.com/LinearFold/LinearPartition) gebruikt een benadering voor RNA-ensembleberekeningen. De [licentie](https://github.com/LinearFold/LinearPartition/blob/master/LICENSE) beperkt betaalde verspreiding. [EternaJS](https://github.com/eternagame/EternaJS/tree/dev/lib) bevat Emscripten-koppelingen voor onder meer Vienna2, LinearFold en EternaFold. Dat is een technisch precedent, geen algemene toestemming om de onderdelen te kopiëren. Een aangeleerde score mag niet zonder fysische onderbouwing als kcal/mol worden gepresenteerd.
- [Biopython MeltingTemp](https://github.com/biopython/biopython/blob/master/Bio/SeqUtils/MeltingTemp.py) biedt een BSD-3-Clause-keuze voor dit bestand. Bruikbaar voor aparte duplex-Tm-analyse na controle van afhankelijkheden. Geen engine voor complete secundaire structuren.

## Huidige distributie

AptaFold 1.0.0 vermeldt UNLICENSED. Openbare toegang geeft derden geen algemene herdistributielicentie. Beslis hierover afzonderlijk vóór publicatie van een zelfstandige bibliotheek. Dit is een technische inventarisatie, geen juridische vrijgave.

- [ViennaRNA en meegeleverde notices](../public/ViennaRNA-LICENSE.txt) omvatten verwijzingen naar naview en Cephes. Controleer bij herbouw de daadwerkelijk gelinkte objecten, libc en afzonderlijke bronheaders. De bestaande WASM blijft ongewijzigd. De tekst bij een binair bestand bewijst op zichzelf geen volledige rechtenketen.
- [Npm-inventaris](npm-licenses.csv) omvat ook bouw-, test- en platformspecifieke pakketten. Afgeleid uit package-lock.json v3, kolom license is de verklaring van de leverancier. [Bestaande notices](../THIRD-PARTY.txt) en [aanvullingen](../public/additional-notices.txt) behouden. Controleer de uiteindelijke bundel ook tegen Vite notices. RNAcanvas layout en base-pairs zijn MIT, Inter OFL-1.1. Behoud lettertypelicentie en iconencredits. Er zijn geen nieuwe npm-afhankelijkheden.
- [wwPDB-archief](https://www.rcsb.org/pages/policies) onder CC0 voor archiefdata. Bron en oorspronkelijke publicatie staan in het register. Geen webafbeeldingen of artikelen overgenomen. Controleer aanvullende annotaties apart. Externe CT-invoer verleent geen recht om die gegevens door te publiceren.
- Python 3 en de officiële ViennaRNA 2.8.0-bindings zijn lokale testmiddelen. Zig 0.13.0 is de gedocumenteerde buildtool. Geen nieuwe distributie van toolchains. Voor eventuele nieuwe parameterdata per bestand auteur, revisie, hash, licentie, wijzigingen en verplichte vermeldingen vastleggen en laten beoordelen. Ontbrekende toestemming blokkeert opname.

## CSr3-benchmark

[DL-SELEX, MIT-licentie](https://github.com/zibin-zhao/DL-SELEX/blob/0b62e0259f3d56f6bf9042ac0ca34a268e771eb7/LICENSE), © 2024 Zibin ZHAO. [Publicatie](https://pmc.ncbi.nlm.nih.gov/articles/PMC12713628/) onder CC BY 4.0. Voor deze analyse halen gebruikers het bronbestand rechtstreeks bij de auteurs op. We publiceren eigen controles, rijnummers, hashes en afgeleide statistieken. Er is geen externe code, bron-CSV, figuur of NUPACK-software overgenomen. Controleer afzonderlijke datarechten vóór eventuele herdistributie van de CSV.

## Parameterbronnen fase 1

Alleen controlecode en afgeleide energieresultaten zijn opgenomen. De externe bronbestanden blijven buiten de repository.

- ViennaRNA v2.8.0, commit 5d2bc728c30e6b98b6bfdbc2cca79809244e145f. Met dank aan de ViennaRNA-auteurs en het Institute for Theoretical Chemistry, University of Vienna. Zie [COPYING](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/COPYING) en de voorwaarden bovenaan. [phase1.mjs](../benchmarks/literature/phase1.mjs) controleert beide Git-blob-ID’s. De 1999-header noemt David Mathews en RNAstructure. De pakketlicentie geeft geen geverifieerde aparte rechtenketen voor extractie van alle tabellen. De diagnostische wijzigingen bestaan uitsluitend in procesgeheugen.
- [Biopython 1.86 MeltingTemp.py](https://github.com/biopython/biopython/blob/biopython-186/Bio/SeqUtils/MeltingTemp.py), SHA-256 4f3cbc585ffd68d54386d40f5edb113a7c2eae4aa4388c6b496bceecdec06500. Sebastian Bassi en Markus Piotrowski. Bij keuze voor [BSD-3-Clause](https://github.com/biopython/biopython/blob/biopython-186/LICENSE) copyright, voorwaarden en disclaimer behouden, bij binaries in begeleidend materiaal, geen impliciete aanbeveling. Controleer geciteerde brongegevens apart.
- [seqfold 0.10.2 bronarchief](https://pypi.org/project/seqfold/0.10.2/#files), SHA-256 45e090094ff240371301bde9926b781fcef6ce7e8a9da98df5580918a51b83af. MIT, © 2019 Lattice Automation. Behoud copyright en toestemmingstekst bij kopieën of substantiële delen. De verwijzing naar de oorspronkelijke Python-data in de gegenereerde Rust-code is onvoldoende voor vrijgave van elke tabel.
- Wetenschappelijke artikelen en het supplement van Fornace zijn methodereferenties. Geen tabellen, illustraties, NUPACK-bestanden of programmacode daaruit opgenomen. Voor Core blijven broncontrole per motief en onafhankelijke beoordeling open.

## Fase 4

[De losse analyse](../benchmarks/literature/phase4-ions.py) berekent een gepubliceerde wiskundige relatie met de in [S5–S8](https://doi.org/10.1021/acssynbio.9b00523.s001) vermelde coëfficiënten. De herkomst en beperkingen staan in het [bronnenregister](scientific-sources.md#ionen-en-temperatuur-in-fase-4). Geen NUPACK-software, parameterbestanden, brontabellen of figuren gebruikt. Deze controle verleent geen distributierechten op materiaal van de auteurs. Geen nieuwe parameters in de app of Core. De CSr3-bron blijft bij de auteurs.

## NMR-pilot fase 6

De [structuurregistratie](../benchmarks/experimental/registry.json) verwijst naar openbare [wwPDB-archiefgegevens onder CC0](https://www.rcsb.org/pages/policies). Bronvermelding per depositie via PDB-ID en primaire DOI. De PDB-bestanden blijven buiten de repository. De contactaantallen zijn lokaal afgeleid. De teksten, figuren en supplementen van de publicaties zijn niet overgenomen.

[Biotite 1.5.0](https://pypi.org/project/biotite/1.5.0/) is uitsluitend een lokaal analysehulpmiddel. Het geïnstalleerde pakket vermeldt BSD-3-Clause, © 2017 The Biotite contributors. Bij herdistributie van de software copyright, voorwaarden en disclaimer behouden en geen aanbeveling door auteurs suggereren. Er zijn geen Biotite-code, bibliotheken of modeltabellen in de PWA opgenomen.

## DNA-prototype van AptaFold Core

De [lokale lezer](../engines/aptafold-core/dna.ts) accepteert uitsluitend het ongewijzigde [dna_mathews2004.par](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/misc/dna_mathews2004.par) uit ViennaRNA 2.8.0. De [controlebeschrijving](../benchmarks/core/) vermeldt SHA-256, schaalconventies, constanten en zoutcontrole. Met dank aan de ViennaRNA-auteurs en het Institute for Theoretical Chemistry, University of Vienna. De voorwaarden en onzekerheid over afzonderlijke tabelrechten uit fase 1 blijven gelden. Geen opname van dit bestand in Git, app of offlinecache. Geen vrijgave voor herdistributie van een nieuwe parameterset.

## Zoutberekening in Core

De [bronnen en modelconventies](../benchmarks/core/salt.md) zijn vastgelegd voor ViennaRNA 2.8.0 en de afzonderlijke gepubliceerde gevoeligheidsformule. Met dank aan de ViennaRNA-auteurs en het Institute for Theoretical Chemistry, University of Vienna. Behoud de hierboven genoemde voorwaarden bij verdere verspreiding en beoordeel de implementatie vóór productintegratie. De numerieke integratie gebruikt eigen TypeScript zonder Cephes of nieuwe externe tabellen. Er zijn geen bestanden of programmabibliotheken van NUPACK opgenomen.

## DNA-smeltproef

[Kuznetsov, Ren, Woodson en Ansari, Nucleic Acids Research 36 (2008) 1098–1112](https://doi.org/10.1093/nar/gkm1083), tabel 1, [CC BY-NC 2.0 UK](https://creativecommons.org/licenses/by-nc/2.0/uk/). De natriumreeks is in dit artikel toegeschreven aan Shen, Kuznetsov en Ansari (2001). De niet-commerciële onderzoeksproef leest het artikel lokaal en berekent eigen verschillen en gevoeligheidsbereiken. De brontabel, HTML, figuren en ruwe meetbestanden blijven buiten de repository en de app. Controleer hergebruik en afgeleide gegevens afzonderlijk vóór commerciële distributie.

## Vrij te gebruiken DNA-parameterset

Dit is de eerste parametertabel die de repository zelf meelevert. [Volledige herkomst en controles](../benchmarks/core/free.md).

- [seqfold 0.10.2](https://github.com/Lattice-Automation/seqfold), `src/core/data.rs`, MIT, © 2019 Lattice Automation. MIT staat herdistributie en commercieel gebruik toe mits copyright en licentietekst behouden blijven. Beide staan in [additional-notices.txt](../public/additional-notices.txt). De compilatie in [dna-santalucia.json](../engines/aptafold-core/free/dna-santalucia.json) vermeldt de SHA-256 van het gelezen bronbestand.
- [Biopython 1.86](https://github.com/biopython/biopython/blob/biopython-186/Bio/SeqUtils/MeltingTemp.py) biedt voor dit bestand een BSD-3-Clause-keuze. Alleen gebruikt als onafhankelijke kruiscontrole. Er is geen Biopython-code of -afhankelijkheid opgenomen; de vermelding staat er omdat de getallen zijn vergeleken.
- **Vervallen, geen blokkade meer.** De terminale mismatches zijn door Biopython toegeschreven aan octrooiaanvraag SantaLucia & Peyret 2001, WO 01/94611. Die aanvraag is vervallen: prioriteit 7 juni 2000, indiening 7 juni 2001, publicatie 13 december 2001, verval omstreeks 7 december 2002; twintig jaar vanaf indiening liep in juni 2021 af. Een octrooi beschermt een methode, niet gemeten getallen. De tabel wordt als vrij bruikbaar behandeld. Geen juridisch oordeel; de status is buiten deze repository vastgesteld en vanuit de sessie niet te verifiëren.
- **Geen blokkade, wel een open punt.** Voor de lustabellen, de vertakkingsconstanten en de speciale haarspelden is geen tweede vrij gelicentieerde implementatie gevonden en documenteert seqfold de herkomst niet per getal. Dat raakt de verifieerbaarheid, niet de rechten: seqfold staat onder MIT en staat herdistributie toe. De applicatie vermeldt dit punt zelf onder het vouwmodel. Terugkoppeling naar de oorspronkelijke publicatie per tabel blijft wenselijk.

## AptaFold staat onder MIT

De uitgeleverde applicatie bevat ViennaRNA niet meer. De voorwaarden daarvan verbieden betaalde herdistributie, en zolang die engine meegeleverd werd kon AptaFold zelf geen vrije licentie krijgen. De engine blijft in de repository voor kruiscontroles en voor RNA, maar wordt alleen door een ontwikkelbouw geladen, via een dynamische import; `dev/fold.wasm` staat buiten de gepubliceerde bestanden en de productiebundel haalt geen enkel WebAssembly-bestand op. Dat wordt door de browsertest afgedwongen.

Daarmee is [LICENSE](../LICENSE) MIT geworden en `package.json` navenant. De parameterset is geen vervanging van Mathews 2004 of NUPACK dna04 en pretendeert dat niet.
