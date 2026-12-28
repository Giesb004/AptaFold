# Interne lussen: wat er vrij te meten valt

**Besluit.** Van de drie gevraagde tabellen is er één al aanwezig en zijn er twee niet vrij verkrijgbaar. Er is niets ingebouwd. De beslisregel was: gemeten én herdistributie toegestaan betekent inbouwen; bron onduidelijk, niet vrij, of alleen te benaderen door extrapolatie betekent niet inbouwen en wel vastleggen waarom.

Aanleiding is de [vergelijking met ViennaRNA](free-vs-vienna.md): met G·T ingevoerd werd de interne lus bij 15 van de 26 constructen de term die de keuze omsloeg. Voor aptameren weegt dat extra, omdat de bindingszak daar vaak zit.

## int11, 1×1-lussen

**Al aanwezig.** In het formalisme van SantaLucia is een 1×1-lus geen opzoektabel maar twee mismatchstapelingen: de mismatch gestapeld op elk van de twee sluitende paren. Dat is precies wat het vrije model doet, met de `internalMismatch`-tabel die 51 ingangen telt en 51 van 51 gelijk is aan Biopython. De meetgegevens komen van [Allawi & SantaLucia 1997](https://doi.org/10.1021/bi962590c) en verwanten, en van Peyret en anderen voor de gelijke mismatches.

Er is hier dus geen gat. Een aparte int11-tabel zoals ViennaRNA en NUPACK die hebben is een andere modelvorm voor dezelfde metingen, geen extra data.

## int21 en int22, 2×1- en 2×2-lussen

**Niet ingebouwd: geen vrij herdistribueerbare bron gevonden.**

Nagekeken bronnen en wat ze bevatten:

| Bron | Licentie | 2×1 | 2×2 |
|---|---|---|---|
| seqfold `src/core/data.rs` | MIT | geen tabel | geen tabel |
| Biopython `MeltingTemp.py` | BSD-3-Clause | geen tabel | geen tabel |
| ViennaRNA `dna_mathews2004.par` | eigen voorwaarden | aanwezig | aanwezig |
| NUPACK dna04 | eigen voorwaarden | aanwezig | aanwezig |

Beide vrije implementaties hebben uitsluitend enkelvoudige mismatchstapelingen: `DNA_INTERNAL_MM` respectievelijk `DNA_IMM1`. Geen van beide kent een opzoektabel voor tandem-mismatches. De twee implementaties die ze wél hebben, vallen onder voorwaarden die herdistributie in de weg staan, en dat is nu juist de reden dat deze parameterset bestaat.

Blijft over: de oorspronkelijke publicaties. Die zijn uit deze sessie niet te raadplegen, want de netwerktoegang staat de uitgevers niet toe. Belangrijker is dat een tabel uit een artikel niet vanzelf herdistribueerbaar is. Gemeten getallen zijn feiten, maar de samenstelling en opmaak van een tabel zijn dat niet noodzakelijk, en de randvoorwaarde voor deze repository is dat elke meegeleverde parameter een herleidbare bron heeft die herdistributie toestaat. Zonder dat vast te stellen gaat er niets in.

**Peyret 2000 apart.** Dezelfde auteursgroep als de vervallen octrooiaanvraag, maar een ander document, en de status ervan is hier niet vast te stellen. Het is ook de verkeerde bron voor deze vraag: het werk van Peyret betreft enkelvoudige mismatches, en die zitten al in de set. Voor 2×1 en 2×2 levert het niets nieuws.

## Wat het model nu doet

Een 2×1- of 2×2-lus krijgt de generieke behandeling: luslengteterm voor het totaal aantal ongepaarde basen, de asymmetrieopslag maal het lengteverschil, en een terminale mismatch op elk van de twee sluitende paren. Dat is grover dan een opzoektabel en het is zichtbaar in de vergelijking, maar het is wel de vorm die SantaLucia zelf hanteert.

Dit blijft daarmee het grootste bekende verschil met ViennaRNA en NUPACK, en het is een datakwestie, geen implementatiekwestie.
