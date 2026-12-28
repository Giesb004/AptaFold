# Smeltproef met een vaste DNA-stam en poly(dT)-lussen

**Kernresultaat.** Core onderschat in deze reeks de afname van de stabiliteit bij verlenging van de lus. Bij 37 °C kost de overgang van vier naar twintig thymidines volgens de vaste-structuurevaluator 2,34 kcal/mol. Uit de gepubliceerde smeltparameters volgt 4,63 kcal/mol. De twee meetpunten delen de zeven basenparen van de stam. De reeks geeft aanleiding om specifiek de lengteafhankelijkheid te toetsen op andere stammen en luscomposities. Er is geen correctiefactor geschat.

## Materiaal en afbakening

[Kuznetsov, Ren, Woodson en Ansari (2008), tabel 1 en Methods](https://pmc.ncbi.nlm.nih.gov/articles/PMC2275088/), [DOI](https://doi.org/10.1093/nar/gkm1083). De auteurs verwijzen voor de NaCl-reeks naar Shen, Kuznetsov en Ansari (2001), referentie 31. De auteurs gebruikten optische smeltprofielen en een tweestatenanalyse. De DNA-constructen hebben een stam van zeven paren en een lus van N thymidines. De lokale import controleert de bron, de kolomvolgorde en de SHA-256 van de 14 aanwezige DNA-metingen. Ontbrekende metingen zijn overgeslagen. De RNA-rijen zijn uitgesloten.

De NaCl-buffer bevat ook 10 mM natriumfosfaat en 0,1 mM EDTA bij pH 7,5. We nemen de nominale 100 mM NaCl als modelinvoer. Fosfaatspeciatie en extra tegenionen worden niet gemodelleerd. Eén reeks van verwante haarspelden is een ontwikkelingstoets. De gereserveerde aptameerfamilies blijven buiten de analyse.

## Overgangstemperaturen bij 100 mM NaCl

Voor deze concentratie ondersteunt Core nu gehele temperaturen van 20 tot en met 80 °C. Op alle 305 combinaties van construct en temperatuur zijn de energie van de vastgelegde haarspeld en de minimumenergie geverifieerd tegen native ViennaRNA 2.8.0 met Mathews 2004 en dangles=2. Alle waarden zijn gelijk op 0,01 kcal/mol. Dit controleert de implementatie bij gedeelde aannamen.

- **Vaste stam.** Het nulpunt van de energie van de intacte haarspeld tegenover volledig ongepaard DNA is een tweestatenbenadering. De translatie van een enkele streng verandert niet. Het model laat hier gedeeltelijk gevouwen toestanden weg.
- **Stambezetting.** De gemiddelde paarkans van de zeven bedoelde paren daalt door 50%. De partitiefunctie bevat ook alternatieve structuren. Deze maat is geen directe simulatie van het optische signaal.
- De code zoekt precies één tekenwisseling en geeft anders geen overgang. Het midden van het omsluitende interval dient uitsluitend voor de foutberekening. De fout is model minus gemeten temperatuur. De meetonzekerheid bedraagt volgens de auteurs ±1 °C.

| Luslengte | Vaste stam °C | Fout °C | Stambezetting °C | Fout °C |
|---:|---:|---:|---:|---:|
| 4 | 66–67 | +3,1 | 70–71 | +7,1 |
| 8 | 52–53 | +2,0 | 53–54 | +3,0 |
| 12 | 50–51 | +9,4 | 51–52 | +10,4 |
| 16 | 47–48 | +12,4 | 47–48 | +12,4 |
| 20 | 45–46 | +15,9 | 45–46 | +15,9 |

De gemiddelde absolute afwijking is 8,56 °C voor de vaste stam en 9,76 °C voor de stambezetting. Met exclusieve eindtoewijzing en na toevoeging van de coaxiale proefoptie is dit telkens 9,96 °C. In de vaste haarspeld is geen vertakking. De drie eindmodellen geven daarvoor exact dezelfde energie. [Uitvoer per variant](melting.json).

Voor de vergelijking bij 37 °C gebruiken we de tweestatenaanname uit het artikel met constante enthalpie, ΔG₃₇ = ΔHᵥₕ × (1 − 310,15 / Tₘ), met Tₘ in kelvin. De gemiddelde absolute afwijking van de vaste energie is 1,61 kcal/mol. Voor het verschil tussen de langste en kortste lus geeft het combineren van de uitersten van ±1 °C en ±5 kcal/mol voor de enthalpie een bereik van 3,83 tot 5,48 kcal/mol. Dit is een gevoeligheidsbereik zonder schatting van covariantie of systematische onzekerheden. Het is geen betrouwbaarheidsinterval.

## Magnesium

Voor drie lengtes zijn er gekoppelde metingen bij 2,5 en 33,3 mM MgCl₂ volgens tabel 1. De methodesectie vermeldt afgerond 33 mM. De buffer bevat 10 mM Tris–HCl. Er is geen monovalente invoer van minstens 50 mM vastgesteld zoals vereist door [de historische mengselformule](../core/salt.md). Daarom is geen kunstmatige NaCl-concentratie ingevuld om deze metingen na te rekenen.

| Luslengte | Gemeten verschuiving Tₘ °C | Afgeleide verschuiving ΔG₃₇ kcal/mol | Gevoeligheidsbereik |
|---:|---:|---:|---:|
| 8 | +1,4 | +0,09 | −0,82 tot +1,00 |
| 12 | +5,4 | −0,71 | −1,45 tot +0,03 |
| 20 | +5,8 | −1,07 | −1,66 tot −0,48 |

Een verschuiving per paar geeft voor drie vaste stammen met evenveel paren per definitie dezelfde energieverschuiving bij dezelfde temperatuur. De code controleert dit apart binnen het modelbereik bij 147 mM monovalent zout. De afgeleide experimentele bereiken overlappen. Dit materiaal volstaat niet om de aanname van een gelijke verschuiving uit te sluiten of om een magnesiumterm te kalibreren.

## Reproductie

Gebruik de [voorbereiding voor Core](../core/README.md#reproductie) voor het parameterbestand, Python en de tijdelijke werkmap. Voer vanuit de projectmap uit.

```bash
curl -fsSL https://pmc.ncbi.nlm.nih.gov/articles/PMC2275088/ -o "$work/paper.html"
python3 -B benchmarks/experimental/melting.py "$work/paper.html" > "$work/thermal.json"
node benchmarks/experimental/melting.mjs "$par" "$work/thermal.json" > "$work/melting.json"
diff -u benchmarks/experimental/melting.json "$work/melting.json"
node benchmarks/core/combined.mjs "$par" > "$work/combined.json"
diff -u benchmarks/core/combined.json "$work/combined.json"
```

[Bronrechten](../../docs/licensing.md). Bewaar de HTML en de geëxtraheerde meetwaarden buiten Git.
