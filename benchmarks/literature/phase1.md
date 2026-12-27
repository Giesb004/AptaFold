# Fase 1 • DNA-energieën bij vaste structuren

**Besluit.** Behoud Mathews 2004. De [AptaFold-adapter](../../engine/main.c) laadt voor DNA expliciet deze set, stelt temperatuur en monovalent zout in en behoudt de overige ViennaRNA-standaarden. De controle gebruikt ViennaRNA 2.8.0, 25 °C en 1 M. De [opgeslagen MFE-berekeningen](ranking.json) veranderen bij 22 van 31 constructen bij wisseling naar Mathews 1999. De vier exacte overeenkomsten blijven behouden en alleen AptFAP-A4 komt erbij. Het [1999-bestand](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/misc/dna_mathews1999.par) waarschuwt expliciet voor ontbrekende en beperkt geteste parameters.

## Vergelijking zonder verandering van geometrie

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

E2-5-2GC heeft in R één vertakking met drie helices en zeven ongepaarde bases, in B geen. Onder 2004 levert L dus 3,23 + 3 × 0,19 + 7 × 0,19 = 5,13 kcal/mol. Met S erbij is dat 5,25. De overige termen samen compenseren daarvan 5,10. De gepubliceerde paarset staat als centroid op −19,37 tegen −19,52 voor B. Alleen op grond van L valt de winnaar dus niet te bepalen. Voor E2-5-1 ontbreekt de totale referentie-energie in de standaardlijst. De 0,15 van E2-5-2GC mag daar niet voor worden ingevuld.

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

De JSON gebruikt honderdsten kcal/mol en lusparen [aantal helices, aantal vrije bases]. De rekenfunctie en regressiecontroles zijn in JavaScript uitgevoerd. Een tweede berekening via een partnertabel bevestigde alle 62 verschillen voor S. De Node-bestandsinvoer en een nieuwe native uitvoering zijn nog niet getest. Controleer vervolgens beide volledige energieën per structuur met afzonderlijke ViennaRNA-processen en vergelijk per lus met de native evaluator voordat dit in de app komt.

## Bronnen en grenzen

- ViennaRNA v2.8.0 [2004](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/misc/dna_mathews2004.par), [inlezen](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/params/io.c), [temperatuur en zout](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/params/params.c), [paaroriëntatie](https://github.com/ViennaRNA/ViennaRNA/blob/v2.8.0/src/ViennaRNA/eval/eval_internal.c). Zie [licenties](../../docs/licensing.md). Geen parameterbestanden meegeleverd.
- [SantaLucia 1998](https://doi.org/10.1073/pnas.95.4.1460) behandelt duplexstapeling. [SantaLucia & Hicks 2004](https://doi.org/10.1146/annurev.biophys.32.110601.141800) behandelen ook andere DNA-motieven. De publicaties identificeren op zichzelf geen volledige versie van de [NUPACK-parameters](https://docs.nupack.org/4.1/model/).
- Dit is een gevoeligheidsanalyse binnen ViennaRNA. NUPACK-energieën, experimentele juistheid en de oorzaak van verschillen met NUPACK zijn hiermee niet vastgesteld. De 31 referenties uit [negen papers](README.md) bevatten verwante constructen en onzekerheid over de historische instellingen.
