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

## DNA-parameters voor fase 1

De [native controle](../benchmarks/literature/phase1.md) toetst één werkpunt. De volgende keuzes gelden voor een toekomstige onafhankelijke evaluator van één lineaire streng.

| Bron | Thermodynamische betekenis | Toepassing en grens |
|---|---|---|
| [SantaLucia 1998, tabellen 1 en 2 en vergelijking 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC19045/) | Geharmoniseerde DNA-duplexstappen, initiatie en symmetrie. Het artikel bespreekt extrapolatie vanaf 37 °C en de rol van ΔCp. | Vergelijk alleen dezelfde georiënteerde Watson-Crick-stappen bij gelijk referentiezout. Geen bimoleculaire initiatie, concentratie- of symmetrieterm per intramoleculaire stam. |
| [SantaLucia & Hicks 2004](https://doi.org/10.1146/annurev.biophys.32.110601.141800) en [Biopython 1.86](https://github.com/biopython/biopython/blob/biopython-186/Bio/SeqUtils/MeltingTemp.py) | DNA_NN4 verwijst naar de review, DNA_NN3 naar Allawi & SantaLucia 1997. Interne en terminale mismatches en overhangen hebben afzonderlijke bronnen. | Bruikbaar als duplexcontrole na toetsing van oriëntatie, eindcorrecties en eenheden. Tm_NN geeft een concentratieafhankelijke smelttemperatuur. De tabellen vormen samen geen complete lusparameterisatie. |
| [seqfold 0.10.2](https://pypi.org/project/seqfold/0.10.2/#files) | README verwijst voor DNA naar de review van 2004. src/core/data.rs bevat ook lus-, vertakkings- en speciale haarspeldgegevens. De omzetting in fold.rs gebruikt ΔH in kcal/mol en ΔS in cal/(mol K). | Kandidaat voor vergelijking per motief. De gegenereerde tabellen documenteren geen volledige herkomst per getal. Geen uitwisseling van losse lusconstanten zonder controle van de bijbehorende scorefunctie. |
| ViennaRNA 2.8.0 Mathews 1999 en 2004 | ΔG37 en ΔH per tabel, afkapping per geschaalde term, aparte zoutbehandeling. De 2004-header meldt asymmetrie in de oorspronkelijke stapelingsenthalpieën. | Behoud oriëntatie en versie. De 1999-header meldt lacunes voor 1×n, 2×3 en coaxiale stapeling. Geen reparatie met gegevens uit een andere set. |
| [Fornace et al. supplement S1.2–S1.7](https://doi.org/10.1021/acssynbio.9b00523.s001), [model](https://docs.nupack.org/4.1/model/) en [definities](https://docs.nupack.org/4.1/definitions/) | S13–S15 gebruiken temperatuuronafhankelijke ΔH en ΔS. Historisch dna04 omvat aanvullende bronnen voor stapeling. De 4.1-documentatie onderscheidt dna04.1, .2 en .3 met revisies voor GT en terminale mismatches. | Een gelijke temperatuuromrekening volstaat niet voor uitwisselbaarheid. Een lusvrije energie over stapelingstoestanden verschilt van de energie van één toestand. Zadeh 2011 identificeert de gebruikte versie in latere papers niet. |

**Temperatuur en zout.** De omzetting ΔG(T) = ΔH − TΔS is algebraïsch verenigbaar met ΔG37 en ΔH via ΔS = (ΔH − ΔG37)/310,15 bij consistente eenheden en constante ΔH en ΔS. Een losse ΔG37 ondersteunt alleen het referentiepunt. De adapter accepteert 0–80 °C. Voor dit hele interval is geen gemeenschappelijk experimenteel geldigheidsbereik voor alle motieven vastgesteld. Ook 25 °C is hier een softwarecontrole. Bij grote extrapolaties moet de aanname over warmtecapaciteit opnieuw worden getoetst. De duplexmetingen van Owczarzy 2008 onderbouwen geen algemene Mg²⁺-term per lus. Pas evenmin de zoutcorrectie uit S1.2 toe boven op ViennaRNA.

**Brondekking.** Voor SantaLucia 1998 is de volledige tekst geraadpleegd, voor Fornace het abstract en het oorspronkelijke supplement (Figshare 12939702, bestand 24642288). Voor SantaLucia & Hicks, Zadeh en Owczarzy is de controle beperkt tot de abstracts en bovenstaande openbare implementatie- of modeldocumentatie. Er is geen volledige verificatie van hun numerieke tabellen of supplementen. De [rechtencontrole](licensing.md#parameterbronnen-fase-1) laat daardoor nog geen volledige onafhankelijke parameterset toe.

## Coaxiale stapeling in fase 2

De [benchmark](../benchmarks/literature/phase2.md) gebruikt uitsluitend ingebouwde ViennaRNA-parameters. De volgende experimentele artikelen zijn beoordeeld via de abstracts. Hun getallen zijn niet overgenomen.

- [Bommarito, Peyret & SantaLucia 2000](https://doi.org/10.1093/nar/28.9.1929) onderzochten de 32 mogelijke enkelvoudige DNA-overhangen bij een Watson-Crick-paar. De bijdrage hangt onder meer af van het sluitende paar. Een overhang is geen contact tussen twee helices.
- [Efficiency of coaxial stacking depends on the DNA duplex structure](https://doi.org/10.1080/07391102.2003.10506940) vergelijkt helixgrenzen bij aansluitend gehybridiseerde oligonucleotiden. [Yakovchuk et al. 2006](https://doi.org/10.1093/nar/gkj454) gebruikten onderbrekingen en gaten in duplexen om de temperatuur- en zoutgevoeligheid van stapeling te onderzoeken. Beide systemen verschillen geometrisch van een vertakking in één streng.
- [Single-molecule FRET aan een DNA-driewegvertakking](https://doi.org/10.1016/j.bpc.2018.12.001) onderzoekt Mg²⁺-afhankelijke herschikking tussen alternatieve coaxiale configuraties bij een bulge. Het aantal aangrenzende helixuiteinden in een paarset bepaalt de ruimtelijke voorkeur dus niet volledig. Geen algemene Mg²⁺-correctie afgeleid.

**Vervolg.** De vraag of er vrij herdistribueerbare én gemeten DNA-coaxparameters bestaan, is later apart uitgezocht; de bevindingen, met de volledig gelezen pagina's van de Nearest Neighbor Database en de rechtenstatus van RNAstructure, staan in [benchmarks/core/coaxial.md](../benchmarks/core/coaxial.md).

**Modelkeuze.** [Fornace et al., supplement S1.7.3–4, S2.6 en S7.3.2](https://doi.org/10.1021/acssynbio.9b00523.s001) en de [publieke definities](https://docs.nupack.org/4.1/definitions/) beschrijven mogelijke stapelingstoestanden in zowel gesloten vertakkingen als buitenlussen. In deze beschrijving zijn coaxiale contacten beperkt tot direct aansluitende eindparen. Een eindpaar kan niet aan twee coaxiale contacten tegelijk deelnemen. Ook concurreren dangling ends en coaxiale contacten om dezelfde uiteinden. Een lineaire buitenlus sluit niet cyclisch. Het supplement verwijst voor DNA onder meer naar Peyret (2000). Een volledige rechten- en herkomstcontrole van die numerieke bron ontbreekt.

Bij vaste paarset en toestand ω is Gω één score. Voor de paarset is de bijdrage van de toegestane toestanden −RT ln Σω exp(−Gω/RT), met consistente eenheden en elke unieke toestand één keer. Een constante lusbijdrage mag buiten de som staan als die uit alle Gω is weggelaten. De laagste toestand en de vrije energie van de paarset zijn verschillende grootheden. ViennaRNA d3 onderzoekt een beperktere MFE-ruimte. De partitiefunctie gebruikt bij d1 en d3 volgens de documentatie d2. Er zijn daarom geen d3-paarkansen uit deze route gerapporteerd.

Voor fase 3 eerst kleine lineaire en cyclische lussen onafhankelijk enumereren. Controleer wederzijdse uitsluiting, de lege toestand, twee gelijkwaardige toestanden en de limiet van één toestand voordat een recursie op grotere structuren wordt toegepast. Dit kan zonder nieuwe DNA-parameters. Voor echte voorspellingen blijven een samenhangende scoringsfunctie en vrijgegeven parameters nodig.

## Ionen en temperatuur in fase 4

De [vergelijking](../benchmarks/literature/phase4.md) scheidt de bestaande monovalente referentie van een historische hypothese over DNA in mengsels. De volgende artikelen zijn voor deze fase in volledige tekst geraadpleegd, behalve waar anders vermeld.

- [Yao et al. 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10386259/) behandelen elektrostatische effecten voor helices en lussen met Debye-Hückel-afscherming en tegenioncondensatie. Het experimentele zwaartepunt ligt bij RNA. Zie [ViennaRNA 2.8.0 salt.c](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/params/salt.c) en [params.c](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/params/params.c) voor de toepassing op de tabellen. De bibliotheek gebruikt 1,021 M als intern referentiepunt. De vergelijking gebruikt de werkelijke verschillen tussen 1 en 0,147 M. De invoergrenzen van de app zijn geen experimenteel bewijs voor alle toegelaten waarden.
- [SantaLucia 1998](https://pmc.ncbi.nlm.nih.gov/articles/PMC19045/) rapporteert voor de zoutcoëfficiënt −0,114 een standaardafwijking van 0,033 kcal/mol en voor vergelijking 7 een afwijking van 0,60 kcal/mol bij 26 duplexen korter dan 17 bp. Die cijfers zijn geen onzekerheidsintervallen voor aptameren. De mengselterm en de uitbreiding naar paarsets in de diagnostische berekening volgen [Fornace et al., supplement S1.2](https://doi.org/10.1021/acssynbio.9b00523.s001). De bron verwijst voor magnesium onder andere naar Peyret 2000 en Koehler & Peyret 2005. De onderliggende regressie is hier niet onafhankelijk herhaald. De historische bovengrens van 1 M wijkt af van de [4.1-documentatie voor dna04.1 en dna04.2](https://docs.nupack.org/4.1/model/). Geen uitspraak over de exacte implementatie van andere versies.
- [Owczarzy et al. 2008, abstract](https://doi.org/10.1021/bi702363u) onderzochten duplexen met onder meer Mg²⁺, K⁺, Na⁺, Tris en dNTP's. De competitie hangt af van concentratie, lengte en GC-gehalte. De verhouding √[Mg²⁺]/[Mon⁺] beschrijft regimes binnen die studie. Gebruik die grens niet als aan-uitknop voor gemengde aptameerbuffers. Een Tm-correctie levert geen unieke ΔG voor een individuele lus.
- [Huguet et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5728412/) vonden motiefafhankelijke bijdragen bij mechanische ontvouwing van DNA in MgCl₂ met Tris. Die resultaten motiveren een aparte toets op stammen. Zij dekken geen complete verzameling interne lussen of vertakkingen bij gemengd zout.
- [Tan & Chen 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2440479/) modelleren vrije energie van lussen als functie van ketenlengte, eindafstand en Na⁺/Mg²⁺. Het onderzochte rekenraster omvat 0,001–1 M Na⁺ en 0,0001–0,1 M Mg²⁺. De afstanden en ionverdeling volgen niet eenduidig uit dot-bracket. Geometrie, specifieke coördinatie en ligandbinding beperken de overdraagbaarheid.

Voor experimentele toetsing zijn per construct minimaal de gemeten grootheid, temperatuur, pH, buffersamenstelling, chelatoren, magnesiumdefinitie (toegevoegd, vrij of activiteit), ligandtoestand en onzekerheid nodig. Vergelijk bij voorkeur dezelfde vrije streng bij meerdere ioncondities. Scheid stammen, haarspelden en vertakkingen. Als een correctie alleen van het aantal paren afhangt, verschuift zij alle stapelingstoestanden van één paarset gelijk. Hun onderlinge kansen blijven dan gelijk, terwijl de gewichten tussen paarsets wel veranderen. Een algemeen model moet de gewijzigde gewichten consistent in zowel minimum als partitiefunctie verwerken.

## Vrij te gebruiken DNA-parameterset

De [samenstelling en controles](../benchmarks/core/free.md) leggen per tabel de primaire publicatie, de kruiscontrole en de rechtenstatus vast. Nieuw ten opzichte van de bovenstaande inventarisatie is dat de stapelings-, mismatch- en overhangtabellen nu numeriek zijn bevestigd tegen twee onafhankelijk gelicentieerde implementaties, met 507 vergelijkingen en nul afwijkingen. Daarmee vervalt voor die tabellen het eerdere voorbehoud dat de controle tot abstracts beperkt bleef.

Voor de luslaag geldt dat voorbehoud onverminderd. Er is geen tweede vrije implementatie om tegen te controleren en de toeschrijving aan SantaLucia & Hicks 2004 komt van seqfold, niet uit de publicatie zelf. De vertakkingsconstanten hebben stroomopwaarts geen bronvermelding en bevatten geen enthalpie, zodat zij de temperatuur niet volgen. Dit raakt direct de lengteafhankelijkheid die de [smeltreeks](../benchmarks/experimental/melting.md) als afwijkend aanwijst: de zwakste laag van het model is ook de laag met de zwakste herkomst.

De ΔG₃₇-kolom die in SantaLucia & Hicks 2004 naast ΔH en ΔS staat, is gebruikt als onafhankelijke controle op de eenheidsomrekening, niet als invoer. De grootste afwijking over de tien stappen is 0,0147 kcal/mol.
