# Fase 2 • Coaxiale stapeling in DNA-vertakkingen

**Behoud Mathews 2004 met dangles=2.** De coaxiale optie van ViennaRNA verklaart binnen de MFE-zoekfunctie een omslag bij vier verwante E2-5-constructen. Buiten deze reeks daalt de gemiddelde paarovereenkomst. Ook de losse energie-evaluator en de MFE-zoekfunctie geven bij deze optie geregeld verschillende energieën voor dezelfde paarset. Geen nieuwe engine of parametercorrectie vrijgeven.

## Welke vergelijking isoleert stapeling?

Alle berekeningen gebruiken één lineaire DNA-streng, ViennaRNA 2.8.0, Mathews 2004, 25 °C en 1 M monovalent zout. Alleen het MFE-pad is onderzocht. De referenties zijn gepubliceerde computervoorspellingen. De oorspronkelijke instellingen en stapelingstoestanden zijn onbekend.

- **d2** is de AptaFold-standaard. Beide buren van een helix kunnen bijdragen, zonder exclusieve toewijzing van een ongepaarde base. Zie [fase 1](phase1.md) voor de mismatchtabellen.
- **d1** beperkt een ongepaarde base tot maximaal één dangling end. De stap van d2 naar d1 verandert dus al de behandeling van helixuiteinden.
- **d3** voegt aan dit MFE-model coaxiale stapeling van direct aangrenzende helices in gesloten multibranch-lussen toe. Het betreft de sluitende helix met een buur of twee ingesloten helices. Bij een driewegvertakking ontbreekt de laatste mogelijkheid in de zoekfunctie. De [documentatie](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/bin/RNAfold.ggo#L649-L660) en [recursies](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/mfe/mfe_multibranch.c#L1505-L1605) beschrijven deze beperking. De berekening gebruikt de bestaande stacktabel en wijzigt ook de terminale straf voor gestapelde uiteinden. Het effect omvat die hele modelkeuze.

**Controle.** In d3 blokkeren we afzonderlijk en gezamenlijk de [decomposities 10 en 11](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/constraints/basic.h#L165-L179) door de betreffende zoekstappen via sc_add_f de bibliotheekwaarde INF te geven. Dit is een uitsluiting voor analyse. Er wordt geen energieparameter geschat. Gezamenlijke blokkering reproduceert bij 31/31 de d1-structuur én energie. Bij tien constructen daalt de MFE van d1 naar d3, bij negen verandert de paarset. Bij PDPN-A6 verandert alleen de energie. Het verschil d2 → d3 omvat tien structuurwissels.

## Negen publicaties

[Alle 93 berekeningen](phase2.csv). F1 is het gemiddelde per construct van tweemaal de doorsnede van de paarsets gedeeld door de som van hun groottes. Twee lege sets zouden buiten het gemiddelde vallen. Alle 31 zijn hier beoordeelbaar.

| Reeks per publicatie | n | F1 d2 | F1 d1 | F1 d3 |
|---|---:|---:|---:|---:|
| E2-5 | 4 | 0,7714 | 0,7714 | 1,0000 |
| FKB | 1 | 0,1429 | 0,1333 | 0,1333 |
| s25_Kana6 | 2 | 0,6812 | 0,6970 | 0,6812 |
| Apt5 met varianten | 6 | 0,6667 | 0,6667 | 0,6667 |
| SL1 en CSL1 | 2 | 0,2917 | 0,2917 | 0,2917 |
| S10 | 1 | 0,4571 | 0,4118 | 0,5143 |
| MMC | 4 | 0,8096 | 0,8096 | 0,8096 |
| PDPN | 6 | 0,1595 | 0,1976 | 0,1595 |
| AptFAP | 5 | 0,8329 | 0,8329 | 0,6707 |
| Alle constructen | 31 | 0,5804 | 0,5870 | 0,5852 |
| Elk artikel even zwaar | 9 DOI's | 0,5348 | 0,5347 | 0,5474 |
| Zonder E2-5, per construct | 27 | 0,5521 | 0,5597 | 0,5238 |
| Exact | 31 | 4 | 4 | 8 |

Alle vier eerdere treffers behoren tot Apt5. De vier extra treffers komen uit één [publicatie](https://doi.org/10.1021/jacsau.5c01357). De sterkste terugval is AptFAP-A2 (F1 van 0,919 naar 0,108). Een DOI is slechts een benadering voor familie. Het weglaten van E2-5 is een verkennende gevoeligheidsanalyse. De reeks was al bekend en vormt geen onafhankelijke toets.

**Geometrie.** Slechts vijf gepubliceerde paarsets hebben een direct aangrenzend helixpaar in een gesloten vertakking. De vier E2-5-varianten hebben elk één contact met de sluitende helix. s25_Kana6-5 heeft daarnaast een contact tussen ingesloten helices. Mogelijke contacten zijn geen waargenomen stapeling. Een alternatieve structuur kan ook profiteren als de referentie geen contact heeft.

**E2-5-1.** Met vastgezette paren en alle overige posities verplicht ongepaard is het verschil R − B tussen de publicatie en de d2-winnaar achtereenvolgens +0,86, +0,76 en −0,23 kcal/mol voor d2, d1 en d3. Blokkering van alleen de stap met de sluitende helix brengt de d3-minimumenergie van −17,30 terug naar −17,07. Blokkering van alleen de andere stap laat −17,30 intact. Dezelfde richting geldt voor de drie varianten. Dit verklaart een omslag in de zoekfunctie. De daadwerkelijke conformatie in oplossing blijft onbekend.

## Controle van de energiescore

Bij alle 93 teruggevouwen MFE-structuren reproduceert de volledig vastgezette MFE-zoekfunctie de vrije zoekscore. De losse [eval_structure](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/eval/eval_structures.c#L2607-L2720) wijkt af bij 0/31 voor d2, 0/31 voor d1 en **9/31 voor d3**. Zo levert E2-5-1 bij d3 −17,94 in plaats van −17,30 kcal/mol. De afwijking gaat beide kanten op. Bij S10 geeft de losse evaluator de d2-structuur zelfs een gunstigere d3-score (−15,90) dan de d3-winnaar (−14,81).

De evaluator doorloopt de vertakking apart en combineert stapeling en dangling ends anders dan de zoekrecursie. De exacte oorzaak per geval is niet bewezen. De beperking voor twee ingesloten helices verklaart op zichzelf de E2-5-afwijking niet. Gebruik voor de vergelijking van vaste structuren uitsluitend de vastgezette zoekscore. Meng de uitkomsten niet in een ranglijst.

## Afzonderlijke cortisolselectie CSr3

[Tellingen voor 25.000 sequenties](phase2-cortisol.json) uit [één selectieronde](cortisol/), geen 25.000 onafhankelijke families. De laatste twee kolommen splitsen achteraf op de gepubliceerde geometrie. Dat is geen criterium dat bij voorspelling beschikbaar is.

| Model | Exact totaal | Gemiddelde F1 | Verschil MFE en evaluator | Exact bij aangrenzende helices in gesloten vertakking (464) | Overige exact (24.536) |
|---|---:|---:|---:|---:|---:|
| d2 | 4.301 | 0,5481 | 0 | 39 | 4.262 |
| d1 | 4.253 | 0,5391 | 1 | 11 | 4.242 |
| d3 | 4.264 | 0,5404 | 431 | 62 | 4.202 |

Van d1 naar d3 veranderen 472 structuren. Er komen 53 exacte treffers bij en 42 vallen weg. Bij 518 rijen daalt de zoekenergie. Van de 520 rijen met een gewijzigde energie of structuur wisselen er dus twee bij gelijke gerapporteerde energie. Beide coaxiale opties blokkeren herstelt in alle 520 gevallen de d1-uitkomst. Voor alle afwijkingen met de losse evaluator reproduceert vastzetten van de gevonden structuur de oorspronkelijke zoekenergie.

Ten opzichte van d2 wint d3 bij de 464 referenties met direct aangrenzende helices 23 treffers, maar verliest er elders 60. De uitkomst ondersteunt nader onderzoek naar de geometrie van vertakkingen. Zij rechtvaardigt geen algemene overstap en bewijst geen biologische nauwkeurigheid.

## Herhalen

Python 3.12.14 met de native binding ViennaRNA 2.8.0. Voer vanuit de repository uit met dezelfde Python-omgeving als in [fase 1](phase1.md). Haal het CSr3-bestand op volgens de [broninstructie](cortisol/README.md#herhalen-vanuit-de-repository). De berekeningen zijn lokaal. De hashcontrole en invoervalidatie komen uit cohort.py. Beide runs laden één DNA-parameterset per proces.

```sh
set -e
cd benchmarks/literature
tmp=$(mktemp -d)
python3 -B phase2.py > "$tmp/literature.csv"
cmp "$tmp/literature.csv" phase2.csv
python3 -B phase2.py /tmp/CSr3_combined.csv > "$tmp/cohort.json"
cmp "$tmp/cohort.json" phase2-cortisol.json
```

[Script](phase2.py). CSV-energieën in 0,01 kcal/mol. db is de vrije MFE-uitkomst, mfe de zoekscore en eval de losse evaluatie daarvan. fixedR en fixedB zijn vastgezette zoekscores voor respectievelijk de referentie en de d2-winnaar, evalR en evalB de losse scores. closing, enclosed en exterior tellen mogelijke directe contacten in db met de sluitende helix, tussen ingesloten helices en in de buitenlus. noClosing en noEnclosed zijn opnieuw geoptimaliseerde minimumenergieën met telkens één uitgesloten optie. Die effecten zijn niet optelbaar.

Zie [experimentele context en het onderscheid met een stapelingsensemble](../../docs/scientific-sources.md#coaxiale-stapeling-in-fase-2). Geen nieuwe parameters, software of bron-CSV overgenomen.
