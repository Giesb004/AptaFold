# Vrije set tegen de gemeten smeltreeks

**Kernresultaat.** Wisselen van parameterset lost het probleem niet op. De vrije set heeft een lagere gemiddelde fout en een veel kleinere bias dan de ViennaRNA-set, maar een grotere spreiding, en op de grootheid die er fysisch toe doet — de lengteafhankelijkheid van de lus — is hij marginaal slechter. Beide sets geven ongeveer de helft van het gemeten effect. Het gebrek zit dus in de **vorm** van het model, niet in de getallen.

## Opzet

Dezelfde vijf constructen als de [oorspronkelijke proef](melting.md): een stam van zeven paren met een poly(dT)-lus, `CGGATAA` + T×n + `TTATCCG`, bij nominaal 100 mM NaCl. De vrije set gebruikt daarvoor de [verschuiving per basenpaar](../../engines/aptafold-core/free/model.ts), niet een apart temperatuurraster. Per hele graad van 20 tot 80 °C is de vrije energie van de vastgelegde haarspeld berekend; het model-Tm is de enige tekenwisseling. Meerdere wisselingen geven geen uitkomst in plaats van een willekeurige wortel.

De gemeten temperaturen zijn teruggerekend uit [melting.json](melting.json) als het midden van het opgeslagen interval minus de opgeslagen fout, zodat de proef geen artikel-HTML nodig heeft. Met het ViennaRNA-parameterbestand als argument controleert het script bovendien dat de opgeslagen intervallen voor n=4 en n=20 nog reproduceren, zodat er niet tegen een verouderd bestand wordt vergeleken.

## Uitkomst

| Luslengte | Gemeten °C | Vrije set °C | Fout | ViennaRNA °C | Fout |
|---:|---:|---:|---:|---:|---:|
| 4 | 63,4 | 54–55 | −8,9 | 66–67 | +3,1 |
| 8 | 50,5 | 49–50 | −1,0 | 52–53 | +2,0 |
| 12 | 41,1 | 45–46 | +4,4 | 50–51 | +9,4 |
| 16 | 35,1 | 43–44 | +8,4 | 47–48 | +12,4 |
| 20 | 29,6 | 40–41 | +10,9 | 45–46 | +15,9 |

| | Gemiddelde absolute fout | Bias | Spreiding | ΔG₃₇ van lus 4 naar 20 |
|---|---:|---:|---:|---:|
| Vrije set | 6,72 | +2,76 | 19,8 | 2,20 |
| ViennaRNA | 8,56 | +8,56 | 13,9 | 2,34 |
| Gemeten | — | — | — | **4,63** |

**Lees de gemiddelde fout niet als vooruitgang.** De vrije set onderschat bij de korte lus en overschat bij de lange; die fouten hebben tegengesteld teken en heffen elkaar in het gemiddelde deels op. De ViennaRNA-set overschat overal. Daardoor daalt de bias van +8,56 naar +2,76 terwijl de spreiding juist stijgt van 13,9 naar 19,8. Een model dat bij n=4 negen graden te laag zit en bij n=20 elf graden te hoog, beschrijft de reeks niet beter; het kruist hem alleen een keer.

De beslissende kolom is de laatste. Tussen de kortste en de langste lus geeft de meting 4,63 kcal/mol. De vrije set geeft 2,20 en de ViennaRNA-set 2,34. Twee onafhankelijk samengestelde parametersets uit dezelfde experimentele traditie komen dus op vrijwel hetzelfde, en allebei op ongeveer de helft van het gemeten effect. Dat maakt het onwaarschijnlijk dat de oorzaak in de parameterwaarden ligt.

## Wat dit aanwijst

Beide sets beschrijven de lusbijdrage als één entropische reeks in de lengte, met de haarspeldtabel tot 30 en daarboven een logaritmische extrapolatie. Die vorm kan de gemeten steilheid over 4 tot 20 nucleotiden niet halen, bij geen enkele keuze van tabelwaarden binnen de reeks. Dit is daarmee het eerste concrete aangrijpingspunt met een directe experimentele maatstaf: de lengteafhankelijkheid moet over dit bereik ongeveer tweemaal zo steil, zonder de korte lussen kapot te maken.

Afbakening: vijf verwante constructen met dezelfde stam en dezelfde luscompositie vormen één ontwikkelreeks, geen onafhankelijke families. De meetonzekerheid is volgens de auteurs ±1 °C. De tweestatenbenadering laat gedeeltelijk gevouwen toestanden weg. Een correctie die hierop wordt geijkt moet daarna op andere stammen en luscomposities worden getoetst voordat er een conclusie aan hangt.

## Reproductie

```bash
node benchmarks/experimental/free-melting.mjs                      # alleen de repository
node benchmarks/experimental/free-melting.mjs "$par"               # inclusief controle op de opgeslagen ViennaRNA-waarden
```

Het parameterbestand komt uit de [voorbereiding voor Core](../core/README.md#reproductie). Zonder argument draait de proef volledig op wat de repository meelevert.

## Een geijkte luscorrectie, en waarom hij uit staat

`freeDna(seq, tables, shape)` accepteert een optionele correctie op de haarspeldterm: `offset + steepness × R × T × ln(lengte / 3)`. De standaard blijft ongewijzigd; zonder `shape` is elke uitkomst hierboven exact reproduceerbaar. **Dit zijn geijkte waarden, geen gepubliceerde parameters.** [Fit](free-fit.mjs), [toets buiten de reeks](free-holdout.mjs).

| Variant | offset | steepness | RMSE °C | MAE | Bias | Spreiding | ΔG₃₇-span |
|---|---:|---:|---:|---:|---:|---:|---:|
| Ongewijzigd | 0 | 0 | 7,60 | 6,72 | +2,76 | 19,8 | 2,20 |
| Alleen steilheid | 0 | 1,16 | 5,18 | 3,96 | −2,64 | 12,8 | 3,35 |
| Offset en steilheid | −2,25 | 3,50 | **0,59** | 0,44 | +0,16 | 1,7 | 5,67 |

De tweeparametervariant haalt alle vijf de temperaturen binnen 1,1 °C, bij een gerapporteerde meetonzekerheid van ±1 °C. Verder dan de meting toelaat is niet te komen. De fit is analytisch uitgevoerd op een basiscurve, omdat de correctie additief is op een vaste structuur met één haarspeld; de gekozen waarden zijn daarna door `freeDna` zelf gehaald en komen bij 25, 37 en 55 °C overeen.

Let op dat de ΔG₃₇-span met 5,67 nu boven de gemeten 4,63 uitschiet terwijl de temperaturen wel kloppen. De smelttemperatuur hangt van stam én lus af, dus die twee grootheden worden niet tegelijk vastgelegd. Dat alleen al laat zien dat twee parameters op vijf punten de fysica niet vastpinnen.

### Buiten de reeks

Dezelfde correctie toegepast op de 26 gepubliceerde constructen, bij 25 °C:

| | Gemiddelde paar-F1 | Exacte treffers | Haarspelden |
|---|---:|---:|---:|
| Ongewijzigd | 0,3854 | 0 | 36 |
| Geijkt | 0,4366 | 0 | **56** |

8 constructen verbeteren, 5 verslechteren, 13 blijven gelijk. De tweezijdige tekentoets over de 13 discordante gevallen geeft **p = 0,58**: niet te onderscheiden van toeval. Het aantal haarspelden stijgt wel met 56 procent, wat precies het te verwachten gevolg is van een vaste stabilisatie van 2,25 kcal/mol per haarspeld. De winst in F1 is dus geen aangetoonde verbetering en gaat samen met een duidelijk artefact.

Bovendien zijn die 26 referenties zelf computervoorspellingen. Onder de gekozen koers — toetsen aan metingen in plaats van aan een ander programma — zijn ze niet de juiste maatstaf. De enige experimentele DNA-structuren die hier liggen zijn twee ligandgebonden NMR-complexen, en het model kent geen ligand. Dat is geen toets.

### Conclusie

De correctie reproduceert de reeks waarop zij is geijkt en is daarbuiten niet te valideren. Zij blijft daarom uit en geldt als hypothese, niet als modelwijziging. Wat nodig is om haar te toetsen of te verwerpen: smeltmetingen aan haarspelden met **andere stammen en andere luscomposities** dan poly(dT), bij voorkeur met gerapporteerde onzekerheid en buffer, en experimenteel bepaalde structuren van vrije ssDNA-aptameren. Zonder die gegevens is elke verdere verfijning van de lusterm niet van overfitting te onderscheiden.
