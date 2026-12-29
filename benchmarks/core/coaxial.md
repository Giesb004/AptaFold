# Bestaat er vrije meetdata voor coaxiale stapeling in DNA?

**Besluit.** Niet inbouwen. Er ís gemeten DNA-coaxdata, maar geen enkele vrije implementatie bevat haar, er is geen tweede bron om tegen te kruiscontroleren, en de metingen laten zelf zien dat coaxiale stapeling geen naaste-buurgrootheid is. De benadering die Core al heeft — de stapelterm van een doorlopende duplex — blijkt bovendien precies wat de standaard vrije referentie óók doet.

## Wat er in vrije implementaties zit: niets

Direct nagekeken in deze sessie:

| Bron | Licentie | DNA-coaxtabel |
|---|---|---|
| seqfold 0.10.2 `src/core/data.rs` | MIT | **geen**; de set heeft tien DNA-tabellen, coax zit er niet bij |
| Biopython `SeqUtils.MeltingTemp` | BSD-3 | **geen**; de vier tabellen die wij gebruiken dekken NN, interne en terminale mismatches en dangling ends |
| ViennaRNA 2.8.0 `dna_mathews2004.par` | zie [rechten](../../docs/licensing.md) | **geen**; 36 tabellen, en het woord `coax` komt er nul keer in voor |

Dat laatste verdient nadruk. De engine waar Core al die tijd tegen vergeleken is, heeft zelf geen coaxparameters. Wat ViennaRNA in `d3` doet, is dezelfde soort benadering als de onze: coax afleiden uit de gewone stapeltabel. Het vorige [junctieonderzoek](junction.md) noemde dat al "het idee achter ViennaRNA d3".

## Wat RNAstructure heeft, en wat dat blijkt te zijn

RNAstructure (Mathews-groep, GPL v2) is de enige vrije implementatie met expliciete DNA-coaxbestanden: `dnacoaxial.dat`, `dnacoaxstack.dat`, `dnatstackcoax.dat`. De bijbehorende Nearest Neighbor Database beschrijft het model. Deze pagina's zijn in volledige tekst gelezen.

De [DNA-coaxpagina](https://rna.urmc.rochester.edu/NNDB/dna/dna_coaxial_stacking.html) zegt letterlijk:

> In flush coaxial stacking, the free energy and enthalpy changes of the coaxial stack are approximated using the helical nearest neighbor parameters Watson-Crick-Franklin **as though there is no break in the backbone**.

En voor de mismatch-variant:

> The stack of the mismatch on the adjacent helix, where there is no break in the backbone, **is approximated using the terminal mismatch parameters**.

De [volledige DNA-parametertabel](https://rna.urmc.rochester.edu/NNDB/parameter_tables/dna/dna_coax.htm) bestaat daarmee uit drie regels:

| Parameter | ΔG°₃₇ |
|---|---|
| Flush coaxiale stapeling | gebruik de helixstapelterm |
| Mismatch, doorlopende ruggengraat | gebruik de terminale mismatchterm |
| Mismatch, onderbroken ruggengraat | **−2,1 kcal/mol** |

Het hele DNA-coaxmodel van de NNDB is dus **één getal**. Al het andere hergebruikt tabellen die AptaFold al heeft.

Over dat ene getal drie waarnemingen, alle drie direct nagekeken. Het is **gelijk aan de RNA-waarde**: de [Turner 2004-tabel](https://rna.urmc.rochester.edu/NNDB/parameter_tables/turner_2004_rnastructure/turner_2004_coax.html) geeft eveneens −2,1, met ΔH −8,46 ± 2,75. De DNA-parameterpagina draagt zelfs de titel "Turner 1999". En de [bronnenlijst van de DNA-set](https://rna.urmc.rochester.edu/NNDB/dna/dna_references.html) telt 37 vermeldingen zonder **één enkele** over coaxiale stapeling; het dichtst in de buurt komen drie artikelen over de stabiliteit van driewegvertakkingen met ongepaarde basen, wat de vertakkingsterm betreft en niet coax.

Conclusie: dat getal is uit de RNA-set overgenomen, niet voor DNA gemeten. Overnemen zou bovendien de GPL binnenhalen, die wel herdistributie en verkoop toestaat maar copyleft oplegt en dus botst met de MIT-keuze.

## Wat er wél gemeten is

Twee onafhankelijke experimentele lijnen. **Deze zijn niet in volledige tekst gelezen**: de uitgevers weigeren geautomatiseerde toegang, dus wat hieronder staat rust op abstracts en zoekresultaten en moet vóór gebruik aan de bron worden getoetst.

- **Pyshnyi & Ivanova.** [Efficiency of coaxial stacking depends on the DNA duplex structure](https://doi.org/10.1080/07391102.2003.10506940) en [The influence of nearest neighbours on the efficiency of coaxial stacking](https://doi.org/10.1081/NCN-200026071). ΔH, ΔS en ΔG₃₇ voor alle 16 coaxiale stapelingstypen bij een onderbreking, en daaruit 32 stapelingsparameters. Taylor & Francis, achter een betaalmuur.
- **Protozanova, Yakovchuk & Frank-Kamenetskii.** [Stacked–unstacked equilibrium at the nick site of DNA](https://pubmed.ncbi.nlm.nih.gov/15342236/) en [Base-stacking and base-pairing contributions](https://doi.org/10.1093/nar/gkj454). Stapelingsvrije energie voor de tien naaste-buurstappen, met temperatuur- en zoutafhankelijkheid over 15–100 mM Na⁺.

## Waarom het toch niet ingebouwd wordt

De beslisregel van dit project luidt: gemeten én vrij herdistribueerbaar betekent inbouwen; onduidelijk, niet vrij, of alleen door extrapolatie te benaderen betekent niet inbouwen en wél documenteren. Dit valt in de tweede categorie, om vier redenen die los van elkaar staan.

**De meting weerlegt het modelformaat.** Pyshnyi rapporteert dat dezelfde naaste-buurstap drievoudig varieert met de flankerende context en met de fosforylering van het 5′-uiteinde: van −0,97 kcal/mol voor een ongefosforyleerd TA\*TA/TATA-grensvlak tot −2,78 voor GA\*pTT/AATC. Een tabel van 16 waarden kan dat per definitie niet weergeven. De metingen laten dus zien dat coax geen naaste-buurgrootheid is, wat een naaste-buurtabel tot een slecht model van haar eigen brondata maakt.

**De geometrie klopt niet.** Beide experimentele systemen zijn genickte of aansluitend gehybridiseerde duplexen van losse oligo's, met een echt 5′-uiteinde op de breuk. Een vertakking in één streng heeft dat niet. De [bronreview](../../docs/scientific-sources.md#coaxiale-stapeling-in-fase-2) stelde dit al vast: "Beide systemen verschillen geometrisch van een vertakking in één streng." Juist de fosforylering, het detail dat in de meting een factor drie uitmaakt, bestaat in een vertakking niet.

**Er is geen kruiscontrole mogelijk.** Elke andere tabel in de vrije set is tegen een tweede onafhankelijke implementatie bevestigd: 10/10 voor stapeling, 51/51 voor interne mismatches, 48/48 voor terminale, 32/32 voor dangling ends. Voor coax bestaat geen tweede vrije implementatie. Dat is dezelfde `crosschecked: NONE`-categorie die bij de luslaag al als probleem staat aangemerkt.

**De benadering die er al is, is de standaard.** Flush coax gelijkstellen aan de duplexstapelterm is niet een gebrek aan Core maar letterlijk wat de NNDB voorschrijft en wat ViennaRNA in `d3` doet. Core heeft die weg al en hij staat uit, met [gemeten reden](junction.md): buiten één publicatiereeks daalde de paar-F1 toen coaxiale contacten werden toegelaten.

## Wat het antwoord zou veranderen

Alleen nieuwe meetdata op de juiste geometrie: ΔG en ΔH voor coaxiale contacten in een **eenstrengs** vertakking, over genoeg sequentiecontexten, met vermelding van temperatuur en zout. Daar is op dit moment geen vrije bron voor. Komt die er, dan is de infrastructuur klaar: [`stacking.ts`](../../engines/aptafold-core/stacking.ts) kan coaxiale toestanden al opsommen en `contactProfile` geeft er marginale kansen voor, getoetst op 1.443 geometrieën; wat ontbreekt zijn uitsluitend de getallen.
