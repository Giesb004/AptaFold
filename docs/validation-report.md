# Validatierapport • eerste mijlpaal

**Besluit**. Behoud ViennaRNA 2.8.0. Er is geen tweede engine of onafhankelijk gecureerde experimentele testset beschikbaar in deze proef. Er is geen vergelijking met NUPACK uitgevoerd.

## Softwarecontrole

- De productie-WASM uit 7c5e1e8 en de officiële Python-bindings 2.8.0 zijn met engine/validate.py vergeleken. Alle 24 gevallen slaagden. Vier sequenties per chemie bij (25 °C, 1 M), (37 °C, 1 M) en (25 °C, 0,15 M). Exacte MFE- en centroidnotatie, dezelfde verzameling Zuker-structuren en correcte lengtes. Absolute afwijkingen kleiner dan 0,001 kcal/mol voor structuren, 0,0001 kcal/mol voor het ensemble en 0,00001 voor paarwaarschijnlijkheden. Dit controleert implementatiepariteit binnen één bibliotheek.
- Synthetische tests voor score, ongeldige invoer, chemiekeuze, haarspeld, ongepaarde strengen en gegevensscheiding geslaagd. TypeScript, Vite en PWA-build geslaagd met waarschuwingen over Lucide use-client-directieven. Chromium-test geslaagd inclusief herkomst na verslepen, undo/redo, export SVG/PNG/PDF, offline gebruik en CT-projectherstel. Geen afzonderlijke iOS- of Android-meting.

## Diagnostische ontwikkelset

[Meetbestand](../benchmarks/baseline.json) en [protocol](../benchmarks/README.md). De MFE bij 25 °C en 1 M is vergeleken met geometrische contactselecties uit PDB-coördinaten. Condities zijn niet afgestemd op de experimenten. Twee runs gaven identieke structuren, herkomst en scores bij alle acht gevallen. Geen uitvoerfouten. De gereserveerde set is niet gescoord.

| Groep | n | Sensitiviteit | Precisie | F1 | Paarafstand | Exact aandeel | ms | RSS MiB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| DNA/all | 4 | 0.750 | 0.750 | 0.750 | 2.750 | 0.750 | 49.753 | 79.708 |
| DNA/hairpin | 3 | 1.000 | 1.000 | 1.000 | 0.000 | 1.000 | 46.684 | 79.283 |
| RNA/all | 4 | 0.821 | 0.731 | 0.768 | 6.000 | 0.250 | 54.228 | 84.878 |
| RNA/hairpin | 1 | 1.000 | 1.000 | 1.000 | 0.000 | 1.000 | 34.708 | 76.590 |
| RNA/junction | 1 | 0.684 | 0.722 | 0.703 | 11.000 | 0.000 | 81.202 | 91.438 |
| DNA/aptamer | 1 | 0.000 | 0.000 | 0.000 | 11.000 | 0.000 | 58.962 | 80.984 |
| RNA/aptamer | 2 | 0.800 | 0.600 | 0.684 | 6.500 | 0.000 | 50.501 | 85.742 |

Gemiddelden per record. Per record drie verse Node-processen op Linux, AMD EPYC 9V74. Tijd is de mediaan van predict inclusief WASM-instantie, ensemble en alternatieven, exclusief processtart, lezen, netwerk en UI. Geheugen is de hoogste piek-RSS van die processen inclusief Node. Geen zuivere WASM-heapmeting. De machine beïnvloedt beide maten.

**Afwijkingen.** 1AC7, 1JVE, 1D16 en 1ZIH hebben afstand nul. Bij 1AW4 (AMP-gebonden DNA) ontbreken gedeelde paren, afstand 11. Bij 1F7Y (eiwitcomplex), 1EHT en 1RAW zijn de afstanden 11, 3 en 10. Hiervoor zijn contextverschillen, beperkte modelruimte en fouten in de contactselectie mogelijke verklaringen. Geen causaal onderscheid uit deze proef.

**Onzekerheid.** Eén DNA-aptameer, twee RNA-aptameren en een doelbewust geselecteerde kleine set maken populatie-intervallen misleidend. De vier exacte overeenkomsten zijn allemaal haarspelden. Geen conclusie over algemene nauwkeurigheid of actieve conformatie. Gebruik later gepaarde verschillen per onafhankelijke familie en vooraf vastgelegde intervallen volgens het [protocol](roadmap.md).
