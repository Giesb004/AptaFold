# Wetenschappelijke basis per model

Een publicatie beschrijft een methode. Voor implementatie gelden daarnaast afzonderlijke rechten op software, tekst, tabellen en datasets. Waar hieronder geen expliciete licentie staat, is voor die materialen geen vrije herdistributie vastgesteld. De literatuurbeoordeling gebruikt openbare documentatie en bibliografische gegevens, waaronder abstracts. Er is geen volledige reconstructie van parameterbestanden uitgevoerd.

| Studie | Onderzocht materiaal en toetsing | Betekenis en begrenzing voor AptaFold |
|---|---|---|
| [SantaLucia 1998](https://doi.org/10.1073/pnas.95.4.1460) | Vergelijking en harmonisatie van experimentele DNA-nearest-neighborgegevens voor onder meer oligomeren en polymeren | Basis voor duplexthermodynamica en zoutinterpretatie. Geen apart distributiepakket of volledige Mg²⁺-lusbeschrijving. |
| [SantaLucia & Hicks 2004](https://doi.org/10.1146/annurev.biophys.32.110601.141800) | Overzicht van DNA-motieven, mismatch-, lus- en stapelingsmetingen | Referentie voor modelkeuzen. Geen zelfstandig gevalideerde aptameerengine. Controleer herkomst per parameter. |
| [Owczarzy et al. 2008](https://doi.org/10.1021/bi702363u) | Experimentele smeltprofielen van DNA-duplexen met Mg²⁺ en monovalente ionen, lengte- en GC-afhankelijkheid | Biopython bevat een Tm-implementatie. Geen overdraagbare vrije-energiecorrectie voor iedere lus of vertakking. |
| [Tan & Chen 2008](https://doi.org/10.1529/biophysj.108.131524) | Tightly Bound Ion-model, empirische functies voor Na⁺/Mg²⁺, looplengte en eindafstand, getoetst aan DNA- en RNA-haarspelden | Relevant voor hairpins, bulges en interne lussen. Geometrie is niet volledig bepaald door dot-bracket. Geen vrij inzetbare complete PWA-kern geverifieerd. |
| [Huguet et al. 2017](https://doi.org/10.1093/nar/gkx1161) | DNA-ontvouwing op enkelmolecuulniveau, nearest-neighbor-energieën in magnesium en vergelijking met smeltdata | Interessant voor stammen. Geen volledig gemengd-zoutmodel voor lussen. Artikel CC BY-NC, controleer materiaalrechten en commercieel bereik apart. |
| [Zadeh et al. 2011](https://doi.org/10.1002/jcc.21596) | Algoritmen en toepassing voor complexen en mengsels | Historische NUPACK-basis. Geen volledige specificatie van 4.1 of experimentele validatie van alle structuren. Softwarelicentie hierboven. |
| [Fornace et al. 2020](https://doi.org/10.1021/acssynbio.9b00523) | Dynamische programmering voor interagerende strengen, stacking en schaalbaarheid | Verklaart verschillen in toestandsruimte. Algoritmische tests onderbouwen geen biologische activiteit. Geen automatische rechten op NUPACK-tabellen. |
| [Arteaga et al. 2023](https://doi.org/10.1016/j.bpj.2022.12.025) | RNA-duplexen bij 0,5, 1,5, 3 en 10 mM Mg²⁺ zonder monovalente kationen. Tm en ΔG° bij 37 °C | Geen basis voor willekeurige gemengde buffers bij 25 °C of voor multibranch-lussen. Geen volledige engine aangetoond. |
| [Yao et al. 2023](https://doi.org/10.1186/s13015-023-00236-0) | Monovalente zoutcorrecties voor RNA, modelanalyse en vergelijking met experimentele gegevens | Geïmplementeerd vanaf ViennaRNA 2.6. Artikel CC BY, code onder ViennaRNA-voorwaarden. Geen Mg²⁺-model. |
| [Zhao et al. 2020](https://doi.org/10.1016/j.bpj.2020.07.042) | Sequentie-, lus- en ionafhankelijkheid bij RNA-haarspelden | Mechanistische referentie voor RNA. Geen generieke DNA- of browserengine aangetoond. |
| [von Ahsen et al. 2001](https://doi.org/10.1093/clinchem/47.11.1956) | Tm onder PCR-condities met onder meer Mg²⁺ en dNTP's | Een natriumequivalent gecombineerd met ViennaRNA zou een nieuwe, onbewezen benadering zijn. Niet aanbieden als Mg²⁺-voorspelling. |

**Waarom geen optelsom van studies?** De nultoestand, referentiezoutconcentratie, ionactiviteit, vrije versus totale Mg²⁺, temperatuurafhankelijkheid en definitie van een stack moeten overeenkomen. Een correctie boven op een reeds gecorrigeerde energie kan een effect dubbel tellen. Een aangepaste energie ná het vouwen verandert de gezochte minimumstructuur en partitiefunctie niet. Een ander model vereist consistente scoring tijdens de hele zoek- en ensembleberekening. Daarom is een enkele magnesiumknop op het bestaande model wetenschappelijk niet te verdedigen.

## Algoritmen en parameters

- [Lorenz et al. 2011](https://doi.org/10.1186/1748-7188-6-26), ViennaRNA Package 2.0. De concrete referentie is [v2.8.0](https://github.com/ViennaRNA/ViennaRNA/tree/v2.8.0/misc) met ingebouwde DNA Mathews 2004 en RNA Turner 2004. De namen verwijzen naar de laders in engine/main.c. Hergebruik hier uitsluitend binnen de bestaande bibliotheek onder de [pakketvoorwaarden](licensing.md). Geen losse tabellen overgenomen voor Core.
- [Zuker & Stiegler 1981](https://doi.org/10.1093/nar/9.1.133), minimumenergie via dynamische programmering. [Zuker 1989](https://doi.org/10.1126/science.2468181), suboptimale vouwingen. [McCaskill 1990](https://doi.org/10.1002/bip.360290621), partitiefunctie en paarmarginalen. Methodereferenties, geen softwarelicenties.
- [Publieke documentatie NUPACK 4.1](https://docs.nupack.org/4.1/model/) uitsluitend voor de functievergelijking. Softwarekandidaten en gebruiksgrenzen staan in [licensing.md](licensing.md). Bij niet-vastgezette webdocumentatie is de release nog te controleren vóór enig hergebruik.

## Archiefdata

Versie per invoer via SHA-256 van het oorspronkelijke PDB-bestand in de twee JSON-bestanden. CC0 betreft archiefgegevens. De contactselectie is eigen diagnostische code. Bronnen volgens JRNL in de bestanden.

| Set | Keten | Publicatie |
|---|---|---|
| development | [1AC7](https://www.rcsb.org/structure/1AC7) A | <https://doi.org/10.1093/NAR/25.8.1537> |
| development | [1JVE](https://www.rcsb.org/structure/1JVE) A | <https://doi.org/10.1023/A:1014987532546> |
| development | [1D16](https://www.rcsb.org/structure/1D16) A | <https://doi.org/10.1016/0022-2836(90)90020-M> |
| development | [1ZIH](https://www.rcsb.org/structure/1ZIH) A | <https://doi.org/10.1006/JMBI.1996.0690> |
| development | [1F7Y](https://www.rcsb.org/structure/1F7Y) B | <https://doi.org/10.1006/JMBI.2000.4204> |
| development | [1AW4](https://www.rcsb.org/structure/1AW4) A | <https://doi.org/10.1016/S1074-5521(97)90115-0> |
| development | [1EHT](https://www.rcsb.org/structure/1EHT) A | <https://doi.org/10.1038/NSB0897-644> |
| development | [1RAW](https://www.rcsb.org/structure/1RAW) A | <https://pubmed.ncbi.nlm.nih.gov/8756406/> |
| heldout | [1ZHU](https://www.rcsb.org/structure/1ZHU) A | <https://doi.org/10.1038/NSB1195-1012> |
| heldout | [1F9L](https://www.rcsb.org/structure/1F9L) A | <https://doi.org/10.1006/JMBI.1999.3421> |

## CSr3

[Zhao et al., Structure-enhanced deep learning accelerates aptamer selection for small molecule families like steroids](https://doi.org/10.1093/bib/bbaf680), sectie over gegevensvoorbewerking voor AptaClux. De [DL-SELEX-release](https://github.com/zibin-zhao/DL-SELEX/tree/0b62e0259f3d56f6bf9042ac0ca34a268e771eb7) bevat CSr3_combined.csv. [Reproductie en beperkingen](../benchmarks/literature/cortisol/).

Andere kandidaten voor handmatige controle zijn [Seq-3, Seq-6, Seq-19 en Seq-54 bij 37 °C, figuur 4](https://doi.org/10.1039/c8ra08642g), [Apt-5, Apt-26 en Apt-28](https://doi.org/10.1039/c9ra00785g) en [LL4, figuur 2A](https://doi.org/10.1016/j.omtn.2019.10.005). Deze figuren tellen hier niet mee. Controleer eerst volledige constructgrenzen en individuele paren, vooral bij afgekorte varianten.
