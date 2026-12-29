# AptaFold Core — audit and prioritised plan

Audit of the engine as it stands at commit `9e1c436`, against the fourteen
areas listed in the Phase 1 brief. Written in English because the brief was;
the sibling documents in this repository are in Dutch.

Nothing in the computational engine was changed to produce this report. Every
number below was measured in this session with read-only probes, except where
marked as read from a parameter table.

## Summary

The recursions are sound. The parameters are not uniformly sound, and the
discrepancy with established software is almost entirely localised to two
tables.

On the one construct where a published competing prediction is available with
a numerical energy (AptFAP-A1, Case 2), the **identical** drawn structure
evaluates to −4.25 kcal/mol under our set and −8.40 under ViennaRNA/Mathews
2004, against the −7.97 reported from NUPACK. Decomposing that 4.15 kcal/mol
gap by energy term:

| term | free set | ViennaRNA | difference |
|---|---:|---:|---:|
| stack | −21.01 | −21.00 | **−0.01** |
| hairpin | 3.15 | 3.30 | −0.15 |
| **bulge** | **8.42** | **6.20** | **+2.22** |
| **internal** | **5.60** | **3.50** | **+2.10** |
| exterior | 0.06 | −0.40 | +0.46 |
| total | −4.25 | −8.40 | +4.15 |

The nearest-neighbour core agrees to within 10 cal/mol over 20 stacked pairs.
Hairpins agree to within 0.15. **Bulge and internal loop initiation account
for the entire disagreement.** That is the finding this plan is built on.

## Part 1 — verified correct

Stated explicitly so that a future change does not "fix" something that works.

**Dynamic programming.** The `MAXLOOP = 30` bound is implemented exactly:
`fold.ts:38` caps the left side at 30 unpaired bases and `fold.ts:39` caps the
two sides jointly. Minimum hairpin size is 3 unpaired bases, enforced in both
the recursion and `valid()`. The multiloop span guard `j − i ≥ 11`
(`fold.ts:45`) is consistent with the minimum length at which an `M2` cell can
exist. No unpaired base is lost in the exterior or multiloop recursion: `M0`
and `X` cells exist for every range, so the `suffix` lookup at `fold.ts:108`
can never silently drop the tail.

**MFE traceback.** Every fold cross-checks the traceback against `evaluate()`,
an independently written energy sum that walks the dot-bracket rather than the
DP tables, and throws on a mismatch above 1e-8 (`fold.ts:199`). This has caught
real errors during development.

**Partition function.** Log-sum-exp throughout (`fold.ts:21-25`), with an
explicit non-finite guard per cell. The outside sweep reuses the same
productions in reverse. Its ordering requirement holds: a parent always has a
strictly larger span than its child, except where a cell of the same span is
reached, and there the creation order at `fold.ts:179-183` puts `B` first, so
the reverse sweep relaxes it last.

**Base-pair probabilities.** Guarded against exceeding 1 per pair
(`fold.ts:209`) and against a negative unpaired residue per base
(`fold.ts:225`). Full enumeration agrees to 3.6e-15 over 2,152 structures.

**Dangling ends.** Offered as a state of the loop rather than charged
unconditionally, so a base is consumed by at most one helix and a junction
packed tight against its helices receives none. Verified by inspection of the
`options = [0,1]` expansion in both `paired()` and `segment()`: the spans never
overlap.

**Salt.** Applied exactly once per base pair, in all three sweeps and in
`evaluate()`, via the single `B`-cell hook at `fold.ts:139-143`.

**Jacobson–Stockmayer extrapolation.** The 2.44 coefficient matches the
upstream MIT reference implementation exactly (`seqfold/fold.rs`, `fn j_s`).

**Multibranch parameters.** close / branch / unpaired = 2.60 / 0.19 / 0.19
kcal/mol at 37 °C, against ViennaRNA's 3.00 / 0.20 / 0.20. Close enough that
this is not a candidate for work.

### Two earlier claims of mine that were wrong

Recorded because they are in this repository's history and should not be acted
on.

- I previously reported the terminal A·T penalty as 0.14 kcal/mol "against
  ViennaRNA's 0.50". That 0.50 is the **RNA** value. The DNA Mathews 2004 file
  carries `TerminalAU37 = 0.00` with ΔH 3.20, which works out to about 0.12 at
  25 °C against our 0.143. There is no discrepancy. No work needed.
- I identified 150 positions where a 1×1 internal loop is cheaper than
  continuing the helix, and read it as a defect. On checking, **none of the 150
  involves Watson-Crick pairs only** — every one needs a G·T as the middle
  pair, and a G·T step that costs +0.73 kcal/mol to stack genuinely should not
  form. The behaviour is self-consistent. Withdrawn.

## Part 2 — deficiencies, with measured impact

### D1. Bulge loop initiation is systematically too expensive — HIGH

Read from the two tables at 37 °C, kcal/mol:

| unpaired | 1 | 2 | 3 | 5 | 10 | 20 | 30 |
|---|---:|---:|---:|---:|---:|---:|---:|
| free set | 4.00 | 2.92 | 3.10 | 3.29 | 4.31 | 5.30 | 5.89 |
| Mathews 2004 | 2.90 | 2.30 | 2.50 | 3.00 | 3.70 | 4.50 | 4.90 |
| difference | +1.10 | +0.62 | +0.60 | +0.29 | +0.61 | +0.80 | +0.99 |

Over-penalised at every length. On top of that, `model.ts:162` adds
`constants.closingA` = 0.5 kcal/mol whenever any of the four closing bases is
an A — a hardcoded, uncited, temperature-frozen constant with no counterpart in
the comparison set.

Measured impact: +2.22 kcal/mol on the Case 2 structure. Bulges occur in 10 of
the 319 loops across the 26 drawn reference structures, so this is a large
error on a modest number of sites.

### D2. Internal loop initiation is too expensive, and the 2×1 / 2×2 classes have no dedicated treatment — HIGH

| unpaired | 4 | 5 | 6 | 8 | 10 | 30 |
|---|---:|---:|---:|---:|---:|---:|
| free set | 3.60 | 4.00 | 4.40 | 4.81 | 4.90 | 6.61 |
| Mathews 2004 | 3.10 | 3.50 | 3.90 | 4.20 | 4.50 | 5.60 |
| difference | +0.50 | +0.50 | +0.50 | +0.61 | +0.40 | +1.01 |

Separately: Mathews 2004 marks the generic table `INF` for 2 and 3 unpaired
bases and routes 1×1, 2×1 and 2×2 loops through dedicated measured lookup
tables instead — 7,561 lines of the parameter file. We approximate 2×1 and 2×2
with the generic length term plus two terminal mismatches.

Our 1×1 treatment needs no apology: SantaLucia's formalism computes a single
internal mismatch as two nearest-neighbour stacks, which is exactly what
`model.ts:165-167` does. Of the 42 internal loops in the 26 drawn structures,
**25 are 1×1**, 2 are 2×1 and 3 are 2×2.

Measured impact: +2.10 kcal/mol on the Case 2 structure.

### D3. The deficiency shows up as mis-ranking, not as failure to search — HIGH, consequence of D1 and D2

For AptFAP-A1 our engine returns a different optimum from ViennaRNA, but its
list of alternatives within 5 kcal/mol contains **ViennaRNA's optimum exactly**,
character for character, at −6.24 against our own optimum of −6.72. The correct
answer is already being enumerated and is being ranked 0.48 kcal/mol too high.

This matters for the plan: correcting D1 and D2 should move predictions without
any change to the search, and the effect will be visible as a reordering of a
list we already produce.

### D4. Hairpin loop length dependence is about half the measured value — MEDIUM, and shared

Table span from loop 4 to loop 20: free set 2.12 kcal/mol, Mathews 2004 2.10,
published two-state melting parameters **4.63**. Both parameter sets are
equally flat, so this is a property of the published DNA loop tables rather
than a defect of ours, and matching NUPACK would not fix it.

It must not be addressed by fitting. A fitted hairpin shape was already tried
in this repository and rejected on evidence: it degraded 14 of 26 constructs
against 5 improved.

### D5. No test can detect an error in the energy model — MEDIUM, methodological

Every internal check validates `fold()` against `evaluate()`, and both call the
same `m.hairpin / m.inner / m.end / m.extra`. Full enumeration therefore proves
the recursion correct and says nothing about the energies. The 1×1 indexing bug
fixed earlier in this repository passed every enumeration test and was caught
only by a published figure a human supplied.

There is no independent energy oracle. That is the single biggest gap in the
test suite.

### D6. Magnesium is implemented but unreachable — MEDIUM, interface

`engines/aptafold-core/index.ts` declares `capabilities.magnesium: true`,
validates `magnesiumM` over 0–0.2 M and passes it to the mixed-ion term. The
interface never sets it: `main.tsx` has no magnesium input. A capability that
is implemented, validated and benchmarked is currently dead.

### D7. Dead and frozen parameters — LOW

`init` (1.97 kcal/mol at 37 °C) and `sym` (0.42) are shipped and never read;
`sym` correctly so, as it applies to self-complementary bimolecular duplexes.
`multibranch.tight` is dropped by design, documented at `model.ts:231`.
`internalLoop["1"]` and `["2"]` are unreachable. `constants.closingA` and
`constants.asymmetry` carry no enthalpy and so do not move with temperature.

### D8. Asymmetry penalty is uncapped — LOW, no measured impact

0.3 kcal/mol per unit of imbalance, no cap; Mathews 2004 charges 0.4 with a cap
of 3.0. Maximum imbalance observed across the 26 drawn structures is 5, giving
1.5 kcal/mol, which is under the cap either way. No site in the reference set
exercises the difference.

### D9. Documented bounds that limit what can be scored — LOW

The wobble confinement bars G·T at any helix end, which is deliberate and
measured-data-bounded, but it makes **2 of the 5 drawn structures** from the
Case 2 paper unrepresentable: they evaluate to infinity and cannot be scored at
all. `maxLength` is 100, the top of the stated 25–100 nt use range. Coaxial
stacking is absent, for reasons established separately in
[benchmarks/core/coaxial.md](../benchmarks/core/coaxial.md). Multi-strand
complexes do not exist.

### D10. A non-finite energy discards a stored project — LOW, robustness

`main.tsx:294` throws away the whole saved project when an energy is not
finite. Searched for over 10,000 sequences, 6,000 of them G/T-rich, with 3,258
differing centroids: zero occurrences. No reproducible trigger, severe
consequence.

## Part 3 — Phase 1B regression cases

Both reproduce exactly as reported.

**Case 1, 1DB6 / Robertson et al. 2000.** `CGACCAACGTGTCGCCTGGTCG`, 37 °C, 1 M.
Returns `((((((..........))))))`, MFE −3.98, ensemble −4.51, 6 pairs — matching
the reported values digit for digit. Worth keeping as a positive control. The
NMR structure is ligand-bound, so it validates the topology only, not the
free-state energy; it is recorded that way.

**Case 2, AptFAP-A1 / molecules28041682 fig 2A.** Already present in the
reference set, one of five constructs from that paper. Our MFE −6.72, ensemble
−11.57, 20 pairs — again matching exactly. Against the drawn structure the
overlap is 1 pair in 20; against our best alternative at −6.24 it is 11 in 20.
The conditions behind the published −7.97 are not stated in the paper, so it
cannot serve as a scored reference, only for attribution.

Both are added to the regression suite by sequence and conditions, with the
expected values stored as a tolerance band, not as a hardcoded structure.

## Part 4 — prioritised plan

Ordered by measured impact on the quantities above. Each step is gated on
evidence, not on resemblance to another program.

**P1. Establish per-number provenance for the bulge and internal loop series.**
This is the prerequisite for D1 and D2 and is the one blocking item: those six
tables are marked `crosschecked: NONE` and carry no per-number source. The
candidate primary source is SantaLucia & Hicks 2004, *The thermodynamics of DNA
structural motifs*, Annu. Rev. Biophys. Biomol. Struct. 33:415-440, which
tabulates DNA loop initiation directly. Deliverable: a source and a licence per
entry, with anything unattributable marked as such. No code change.

**P2. Replace the bulge and internal loop initiation series with the sourced
values from P1.** Expected to recover most of the 4.32 kcal/mol identified
above. Measured before and after on: the Case 1 and Case 2 regression cases,
the 14 melting measurements, the two NMR junctions, and the term decomposition
of all 26 drawn structures. Success criterion is the melting series and the
term decomposition, not agreement with ViennaRNA.

**P3. Build an independent energy oracle.** Hand-computed energies for a dozen
structures taken from published worked examples, checked against `evaluate()`
without going through `fold()`. Closes D5 and is what would have caught the 1×1
bug. Cheap, and it should land before P2 so that P2 is verifiable.

**P4. Decide the 2×1 and 2×2 treatment.** Inventory which measured DNA data is
freely redistributable for those classes, as was done for coaxial stacking.
Build only if measured and redistributable; otherwise document and leave the
generic term. Affects 5 of 42 internal loops in the reference set, so this
ranks below P2 despite being the more visible gap.

**P5. Expose magnesium in the interface.** Closes D6. Small, and it makes an
already-validated capability reachable.

**P6. Everything else.** The asymmetry cap, the dead parameters, the
`maxLength` ceiling, and the stored-project robustness fix. None has a measured
effect on accuracy.

Explicitly **not** on the plan: fitting any parameter to the 26 constructs or
to the CSr3 cohort; adopting values from a restricted source; or treating
agreement with ViennaRNA or NUPACK as a success criterion. The 26 drawn
structures are themselves predictions and are used here for attribution only.
