# Fase 3 • Stapelingstoestanden en paarkansen

De [onderzoeksmodule](../../engines/aptafold-core/stacking.ts) berekent een minimum en een partitiefunctie over dezelfde toegestane toestanden. Een aanroeper levert de paarsets en alle scores. Er zijn geen DNA- of RNA-parameterwaarden ingebouwd. De module is niet geregistreerd in de app.

## Wat de uitkomsten betekenen

Alle energieën zijn dimensieloos in eenheden van RT bij dezelfde temperatuur. Voor paarset s en stapelingstoestand ω is g(s,ω) de som van één basisbijdrage en de gekozen lokale bijdragen. De module levert per paarset en over de hele opgegeven verzameling:

- **minimum** is de laagste g van een individuele toestand. De bijbehorende paarset hoeft niet de waarschijnlijkste te zijn.
- **logZ** is ln Σ exp(−g). **free** is −logZ. Voor een paarset omvat deze som alleen haar eigen toestanden. De vrije energie is ten hoogste het minimum.
- **states** telt de toestanden exact als BigInt. **logRelative** is ln Σ exp(−(g − minimum)). Bij samenvoeging van twee groepen verschuift elke groep eerst naar het gezamenlijke minimum. De berekening gebruikt log-sum-exp, ook bij zeer grote verschillen.
- **ensemble** berekent P(s) = Z(s)/Σ Z en P(i,j) = Σ P(s) over paarsets met dat paar. De Map gebruikt eengebaseerde sleutels zoals `1,5`. Alleen aanwezige paren staan erin. De kansen zijn conditioneel op de opgegeven unieke kandidaten. Een MFE-venster mist mogelijk veel gewicht.

Een rekenvoorbeeld uit de test heeft één kandidaat met één toestand op 0 en één met twee toestanden op 0,5. De eerste bevat het minimum. De tweede heeft vrije energie 0,5 − ln 2 en krijgt samen circa 54,8% van het gewicht. Dit zijn rekentests zonder moleculaire interpretatie.

## Geometrie en exclusiviteit

`junctions(db)` verwerkt een lineaire streng in gewone dot-bracketnotatie. Een buitenlus is een pad met n uiteinden en n+1 tussenruimten inclusief de twee vrije randen. Een gesloten vertakking is een cyclus met n ≥ 3 uiteinden en n tussenruimten. Het sluitende paar staat in omgekeerde oriëntatie vooraan, daarna volgen de directe kinderen in strengvolgorde. Op het pad ligt gap k vóór uiteinde k, op de cyclus erna. Paarposities zijn eengebaseerd, array-indexen nulgebaseerd.

`stacking(loop, score)` doorloopt de uiteinden. Ieder uiteinde heeft maximaal zes keuzes. Onbezet en de ontvangende kant van een coaxiaal contact voegen nul toe. Voor de overige toegestane keuzes levert `score(loop, index, term)` een eindige bijdrage.

| term | Voorwaarde en betekenis |
|---|---|
| left of right | Gebruik de direct aangrenzende ongepaarde base aan die kant in de lusvolgorde. |
| both | Beide zijden zijn beschikbaar. Eén gezamenlijke score, zonder extra losse bijdragen. |
| coax | Het volgende uiteinde grenst direct aan dit uiteinde. Tel de contactscore eenmaal. De ontvanger moet de inkomende toestand kiezen. |

Een enkele vrije base tussen uiteinden kan maar één keer worden gebruikt. Vanaf twee vrije basen kunnen de beide buren elk een eigen base gebruiken. Een coaxiaal bezet uiteinde kan geen andere interactie krijgen. Voor een cyclus wordt de eerste keuze onthouden en de laatste overgang gecontroleerd. De vaste startpositie voorkomt dubbeltelling door rotatie. Het aantal overgangen groeit lineair met het aantal uiteinden bij een vast aantal lokale keuzes, afgezien van de bitkosten van de exacte teller.

`structure(db, baseline, score)` vermenigvuldigt de toestandsaantallen van onafhankelijke lussen en telt minima en loggewichten op. De baseline bevat alle bijdragen die constant blijven binnen de paarset, inclusief niet-gemodelleerde lustypen. Een interactieafhankelijke wijziging van een eindstraf hoort precies eenmaal in de lokale score. Een volledige ViennaRNA-energie inclusief eindtermen als baseline zou interacties dubbel kunnen tellen.

De invoer moet betrekking hebben op dezelfde streng en condities. De module controleert haakjes, lengte en duplicaten, maar heeft geen sequentie en valideert dus geen chemie of minimale luslengte. Pseudoknopen, meerdere strengen, interacties tussen lussen en het zoeken van structuren vallen buiten dit prototype.

## Validatie

[Tests en onafhankelijke enumeratie](phase3.mjs), Node 24.22.3, absolute tolerantie 10⁻¹⁰ voor de numerieke vergelijkingen. De tweede methode kiest contacten per tussenruimte, registreert bezette uiteinden en sommeert de gewichten rechtstreeks. De overdrachtsberekening kiest per uiteinde. De methoden delen de definitie van de geometrie en de testscore. Aparte controles toetsen de conversie van dot-bracket.

| Controle | Uitkomst |
|---|---|
| Alle paden met 0–5 en cycli met 3–5 uiteinden, elke tussenruimte 0, 1 of 2 | 1.443 geometrieën, 185.958 toestanden. Aantal, minimum en logZ kloppen. |
| Alle niet-kruisende paarsets van lengte 12 met minstens drie posities binnen elk paar, zonder sequentiefilter | 274 paarsets, 36 afzonderlijke paarkansen. Directe som, minimum en normalisatie kloppen. |
| 100 aansluitende helices op een pad | Exact 573147844013817084101 toestanden. |
| Grensgevallen | Eén toestand, gelijke gewichten, verschil van 10.000 RT, gedeelde base, cyclische sluiting, geneste vertakkingen en ongeldige invoer getest. |
| 31 publicatiereferenties en hun 31 d2-voorspellingen | Respectievelijk 23 en 20 met meer dan één toestand, maxima 256 en 64. Alle tellingen kloppen. |
| 25.000 CSr3-referenties uit één selectie | 24.985 met meer dan één toestand, maximum 256. Alle tellingen kloppen. De 464 referenties met direct aangrenzende helices in een gesloten vertakking uit fase 2 zijn teruggevonden. |

Op de literatuurdata zijn alleen geometrisch mogelijke toestanden geteld. Ook een losse overhang kan meerdere toestanden opleveren. Uit deze aantallen volgt geen fysische stabilisatie, betere voorspelling of experimentele juistheid. De scores in de tests controleren uitsluitend de algoritmen. De uitkomsten van fase 2 zijn niet gebruikt voor kalibratie.

Voer vanuit de repository uit. Voor de tweede opdracht is het [CSr3-bestand](cortisol/README.md#herhalen-vanuit-de-repository) nodig. De test controleert eerst de SHA-256.

```sh
node benchmarks/literature/phase3.mjs
node benchmarks/literature/phase3.mjs /tmp/CSr3_combined.csv
npm run test:core
```

## Bronnen en open werk

De [modelbeschrijving en bronbeoordeling](../../docs/scientific-sources.md#coaxiale-stapeling-in-fase-2) en [Fornace et al. supplement S1.7.3–4 en S7.3.2](https://doi.org/10.1021/acssynbio.9b00523.s001) onderbouwen de lokale exclusiviteitsregels. Het historische model bespreekt een afzonderlijke eindmismatch en een DNA-benadering door optelling. De module schrijft geen van beide numerieke keuzes voor. Voor de thermodynamische som over paarsets zie [McCaskill 1990](https://doi.org/10.1002/bip.360290621). De huidige berekening vereist expliciete kandidaten. Een volledige sequentiebrede recursie en onafhankelijke experimentele validatie blijven open. Geen externe modelcode, parameterbestanden of extra runtime-afhankelijkheden toegevoegd.
