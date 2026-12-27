# Fase 1 • DNA-energieën bij vaste structuren

**Besluit.** Behoud Mathews 2004. De [AptaFold-adapter](../../engine/main.c) laadt voor DNA expliciet deze set, stelt temperatuur en monovalent zout in en behoudt de overige ViennaRNA-standaarden. De controle gebruikt ViennaRNA 2.8.0, 25 °C en 1 M. De [opgeslagen MFE-berekeningen](ranking.json) veranderen bij 22 van 31 constructen bij wisseling naar Mathews 1999. De vier exacte overeenkomsten blijven behouden en alleen AptFAP-A4 komt erbij. Het [1999-bestand](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/misc/dna_mathews1999.par) waarschuwt expliciet voor ontbrekende en beperkt geteste parameters.

## Native validatie

De [volledige tabel](phase1.csv) vervangt de ontbrekende metingen in de voorlopige analyse hieronder. Invoer uit commit 7cb93c9, Python 3.12.14 met de native ViennaRNA 2.8.0-binding, Node 24.22.3, 25 °C, 1 M monovalent zout en dangles=2. De 31 constructen uit negen publicaties zijn een ontwikkelset. De cortisolselectie valt buiten deze controle.

**Resultaat.** Voor beide jaren kwamen alle 31 opnieuw geoptimaliseerde structuren én hun energieën tot op 0,01 kcal/mol overeen met ranking.json. De officiële bestanden en de ingebouwde laders gaven ook dezelfde vaste lusbijdragen. Van de 22 gewijzigde MFE-structuren levert er één een extra exacte treffer. Dit zegt niets over de experimentele juistheid of eventuele andere optimale structuren met dezelfde energie.

R is de gepubliceerde voorspelling en B steeds de opgeslagen MFE van 2004. De CSV geeft hun absolute energieën in honderdsten kcal/mol onder het aangegeven model. Alle volgende kolommen zijn verschillen R − B in dezelfde eenheid. Alleen de zes kolommen van stack tot en met exterior tellen op tot total. Alle kolommen daarna zijn al daarin verwerkt. Bij 1999 heeft R tien keer een lagere energie dan B. B is dan geen geoptimaliseerde controle voor 1999.

| Bijdrage R − B | Bereik 1999 (kcal/mol) | Bereik 2004 (kcal/mol) | Verschillend tussen sets uit 31 |
|---|---:|---:|---:|
| Directe stapeling | −1,08 … 10,70 | −1,46 … 10,50 | 20 |
| Haarspeld | −5,26 … 5,54 | −2,94 … 5,32 | 21 |
| Bulge | −8,44 … 6,33 | −6,28 … 4,85 | 22 |
| Interne lus | −5,70 … 10,45 | −4,18 … 8,34 | 21 |
| Multibranch-lus | −8,99 … 8,73 | −2,35 … 4,09 | 9 |
| Buitenlus | −3,50 … 1,07 | −1,55 … 0,96 | 12 |
| **Totaal** | **−7,58 … 3,89** | **0,00 … 4,75** | **27** |
| Waarvan expliciete mismatchtabellen samen | −4,81 … 4,42 | −3,03 … 5,28 | 27 |
| Waarvan expliciete dangling ends samen | 0 … 0,58 | 0 … 0,39 | 1 |

**Controle per lus.** [phase1.py](phase1.py) start een nieuw proces per parameterbron en controlevariant. Voor alle 124 evaluaties (31 × 2 structuren × 2 modellen, inclusief gelijke structuren) wordt de buitenlus op positie 0 plus één native eval_loop_pt per openingshaak vergeleken met eval_structure_pt en eval_structure. De directe kinderen bepalen het lustype. Een eenzijdige onderbreking blijft volledig bij de bulge, ook als daar stapeling in zit. Alle 12 eerder beschikbare verschillen uit de standaardlijst kloppen. De overige 19 zijn nu rechtstreeks gemeten.

De 62 stapelingsverschillen en 62 lineaire multibranch-verschillen vóór zout stemmen overeen met JavaScript. ViennaRNA heeft [1,021 M als standaard](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/model.h). Bij 1 M zit in MLclosing al +0,01 per gesloten multibranch-lus voor beide jaren. De controle trekt uitsluitend deze [native zoutterm](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/params/params.c) af voor de vergelijking van linear met L. saltClosing toont het verschil, bij acht constructen ongelijk aan nul. De volledige energie blijft intact.

**Eindtermen.** Voor elke vaste geometrie meten we het verschil met een diagnostische kopie in geheugen waarin uitsluitend de G37- en enthalpietabellen van één groep op nul staan. Geen optimalisatie met die kopieën. mismatchH, I, M en Ext betreffen de expliciete haarspeld-, interne (inclusief 1×n en 2×3), multi- en buitenlustabellen. Specifieke kleine interne lussen met eigen integrale tabellen blijven bij internal. dangleM en dangleExt meten alleen dangle5 en dangle3. Bij twee buren gebruikt [de evaluator](https://github.com/ViennaRNA/ViennaRNA/tree/v2.8.0/src/ViennaRNA/eval) voor dangles=2 de mismatchtabel. De som van beide effecten per multi- en buitenlusklasse klopt met een afzonderlijke controle tegen dangles=0. Een nulverschil kan door compensatie ontstaan. Bij 1999 waarschuwt de bron bovendien voor vervangende dangling-endwaarden in mismatchtabellen. Dit zijn dus verschillen tussen softwaretermen, geen onafhankelijke fysische metingen.

**Voorbeeld.** E2-5-1 onder 2004 geeft −16,21 voor R en −17,07 voor B. De bijdrage van stapeling (+0,36), haarspelden (+2,02), bulges (−5,61) en de volledige vertakking (+4,09) geeft samen +0,86 kcal/mol. Voor E2-5-2GC is dat +0,15. Dat 27 totale verschillen veranderen terwijl slechts negen multibranch-bijdragen veranderen, sluit een verklaring uitsluitend vanuit die lussen uit voor deze vaste paren. Een rol voor coaxiale stapeling in de rangorde blijft een hypothese.

Zie de [parameterbeoordeling](../../docs/scientific-sources.md#dna-parameters-voor-fase-1) en [rechtencontrole](../../docs/licensing.md#parameterbronnen-fase-1).

## Voorlopige vergelijking zonder verandering van geometrie

Neem voor elk construct R = gepubliceerde computervoorspelling en B = Mathews 2004-MFE uit [results.json](results.json). Bereken steeds de bijdrage van R min die van B in kcal/mol. Ook de kolommen van 1999 gebruiken precies ditzelfde structuurpaar. Een positieve waarde bevoordeelt B. De kolom MFE vergelijkt afzonderlijk de opnieuw geoptimaliseerde paarsets uit beide opgeslagen runs.

- S telt uitsluitend direct opeenvolgende basenparen (i,j) en (i+1,j−1). De tabel gebruikt voor het binnenpaar de omgekeerde oriëntatie. Geen bulges, coaxiale stapeling of dangling ends in deze term.
- L telt voor elke gesloten multibranch-lus de vaste bijdrage plus een bedrag per aangrenzende helix (inclusief de sluitende helix) en per direct ongepaarde base. De buitenlus valt erbuiten.
- Totaal is het verschil van twee daadwerkelijk gerapporteerde energieën onder 2004. Dit is alleen beschikbaar als R in de standaardlijst staat. Rest = totaal − S04 − L04. Daarin vallen alle overige termen, inclusief eventuele zoutbijdragen en afronding. Een streep betekent ontbrekende meting.
- S en L zijn geïsoleerde tabelbijdragen vóór zoutcorrecties. We rekenen per parameter met H − (H − G37) × 298,15 / 310,15 en kappen af richting nul in honderdsten kcal/mol. De aanduidingen 99 en 04 verwijzen uitsluitend naar de twee ViennaRNA-bestanden.

Bij 20 constructen verschilt S tussen de sets, bij negen verschilt L. Deze aantallen overlappen. Bij vier identieke structuurparen zijn alle verschillen noodzakelijk nul.

| Construct | MFE | S99 | S04 | L99 | L04 | Totaal 04 | Rest 04 |
|---|---|---:|---:|---:|---:|---:|---:|
| E2-5-1 | ≠ | 0.46 | 0.36 | 10.59 | 5.13 | — | — |
| E2-5 | = | 0.46 | 0.36 | 10.59 | 5.13 | — | — |
| E2-5-GC | = | 0.22 | 0.12 | 10.59 | 5.13 | — | — |
| E2-5-2GC | = | 0.22 | 0.12 | 10.59 | 5.13 | 0.15 | -5.10 |
| FKB-1 | ≠ | 0.59 | 0.51 | 0.00 | 0.00 | — | — |
| s25_Kana6-1 | ≠ | 0.57 | 0.66 | 0.00 | 0.00 | — | — |
| s25_Kana6-5 | ≠ | 0.43 | 0.43 | 0.00 | 1.14 | 1.22 | -0.35 |
| Apt5 | = | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| SL1 | ≠ | 6.12 | 6.00 | 0.00 | 0.00 | — | — |
| CSL1 | ≠ | 3.67 | 3.56 | 0.00 | 0.00 | — | — |
| S10 | ≠ | 10.70 | 10.50 | -10.59 | -3.99 | — | — |
| MMC1 | ≠ | 1.23 | 1.23 | 0.00 | 0.00 | 2.31 | 1.08 |
| MMC2 | ≠ | 1.05 | 0.86 | 0.00 | 0.00 | — | — |
| MMC3 | ≠ | 1.05 | 0.86 | 0.00 | 0.00 | — | — |
| MMC4 | ≠ | 2.42 | 2.42 | 0.00 | 0.00 | 0.87 | -1.55 |
| PDPN-A1 | ≠ | 5.72 | 5.33 | -10.59 | -4.18 | — | — |
| PDPN-A5 | ≠ | -1.08 | -1.46 | 0.00 | 0.00 | 1.30 | 2.76 |
| PDPN-A6 | ≠ | 5.64 | 4.97 | -10.59 | -4.37 | 1.77 | 1.17 |
| PDPN-A77 | ≠ | 9.17 | 9.37 | 0.00 | 0.00 | — | — |
| PDPN-A289 | ≠ | 9.78 | 8.91 | -10.59 | -4.37 | — | — |
| PDPN-A1498 | ≠ | 3.01 | 3.01 | 0.00 | 0.00 | — | — |
| AptFAP-A1 | ≠ | 2.42 | 2.42 | 0.00 | 0.00 | — | — |
| AptFAP-A2 | ≠ | 1.76 | 1.85 | 0.00 | 0.00 | — | — |
| AptFAP-A3 | ≠ | 3.33 | 3.42 | 0.00 | 0.00 | — | — |
| AptFAP-A4 | ≠ | 6.79 | 6.50 | 0.00 | 0.00 | — | — |
| AptFAP-A5 | ≠ | 0.28 | 0.38 | 0.00 | 0.00 | — | — |
| Apt5.1-24 | = | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| Apt5.5-28 | = | 1.47 | 1.47 | 0.00 | 0.00 | 0.18 | -1.29 |
| Apt5.9-32 | = | 1.47 | 1.47 | 0.00 | 0.00 | 0.18 | -1.29 |
| Apt5.13-36 | = | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| Apt5.17-40 | = | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |

## Wat verklaart het voorbeeld?

E2-5-2GC heeft in R één vertakking met drie helices en zeven ongepaarde bases, in B geen. Onder 2004 levert L dus 3,23 + 3 × 0,19 + 7 × 0,19 = 5,13 kcal/mol. Met S erbij is dat 5,25. De overige termen samen compenseren daarvan 5,10. De gepubliceerde paarset staat als centroid op −19,37 tegen −19,52 voor B. Alleen op grond van L valt de winnaar dus niet te bepalen. Voor E2-5-1 ontbreekt de totale referentie-energie in de standaardlijst. De native controle hierboven vult die aan.

## Herhalen

Gebruik Node 24, vanuit de repository, met twee ongewijzigde bestanden uit ViennaRNA v2.8.0. Het script controleert de Git-blob-ID's en laadt geen sequenties naar externe diensten.

```sh
set -e
tmp=$(mktemp -d)
for y in 1999 2004; do
  curl -fsSL "https://raw.githubusercontent.com/ViennaRNA/ViennaRNA/v2.8.0/misc/dna_mathews$y.par" -o "$tmp/$y.par"
done
node benchmarks/literature/phase1.mjs "$tmp/1999.par" "$tmp/2004.par" > "$tmp/terms.json"
```

De JavaScript-JSON gebruikt honderdsten kcal/mol en lusparen [aantal helices, aantal vrije bases]. Gebruik dezelfde shell voor de native controle. Alleen het ophalen van bestanden en installatie vereisen netwerktoegang.

```sh
python3 -m pip install --target "$tmp/lib" ViennaRNA==2.8.0
export PYTHONPATH="$tmp/lib"
dir=benchmarks/literature
python3 "$dir/phase1.py" "$tmp/1999.par" "$tmp/2004.par" > "$tmp/phase1.csv"
cmp "$tmp/phase1.csv" "$dir/phase1.csv"
python3 "$dir/check.py"
node "$dir/compare.mjs" > "$tmp/results.json"
cmp "$tmp/results.json" "$dir/results.json"
cp "$dir/ranking.py" "$tmp/"
python3 "$tmp/ranking.py"
cmp "$tmp/ranking.json" "$dir/ranking.json"
```

Beide JSON-bestanden en de CSV zijn byte voor byte gereproduceerd. De controles tegen WASM en de ingebouwde laders toetsen dezelfde ViennaRNA-versie. Ze leveren geen onafhankelijke thermodynamische validatie.

## Bronnen en grenzen

- ViennaRNA v2.8.0 [2004](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/misc/dna_mathews2004.par), [inlezen](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/params/io.c), [temperatuur en zout](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/params/params.c), [paaroriëntatie](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/eval/eval_internal.c). Zie [licenties](../../docs/licensing.md). Geen parameterbestanden meegeleverd.
- [SantaLucia 1998](https://doi.org/10.1073/pnas.95.4.1460) behandelt duplexstapeling. [SantaLucia & Hicks 2004](https://doi.org/10.1146/annurev.biophys.32.110601.141800) behandelen ook andere DNA-motieven. De publicaties identificeren op zichzelf geen volledige versie van de [NUPACK-parameters](https://docs.nupack.org/4.1/model/).
- Dit is een gevoeligheidsanalyse binnen ViennaRNA. NUPACK-energieën, experimentele juistheid en de oorzaak van verschillen met NUPACK zijn hiermee niet vastgesteld. De 31 referenties uit [negen papers](README.md) bevatten verwante constructen en onzekerheid over de historische instellingen.
