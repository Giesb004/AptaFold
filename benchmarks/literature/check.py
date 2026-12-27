"""Re-score the published topology locally, without running NUPACK."""
import json
from pathlib import Path
import RNA

data = json.loads(Path(__file__).with_name("results.json").read_text())
assert RNA.__version__ == data["version"]
RNA.params_load_DNA_Mathews2004()
md = RNA.md()
md.temperature = data["tempC"]
md.salt = data["saltM"]
for r in data["rows"]:
    fc = RNA.fold_compound(r["seq"], md)
    db, mfe = fc.mfe()
    assert db == r["standard"][0]["db"]
    assert abs(mfe - r["standard"][0]["e"]) < 0.001
    energy = fc.eval_structure(r["db"])
    assert mfe - 0.001 <= energy < 10000
    print(r["id"], f"{mfe:.2f}", f"{energy:.2f}", f"{energy-mfe:.2f}")
    for w in r["windows"]:
        band = {s.structure: round(s.energy, 2)
                for s in fc.subopt(round(100 * w["windowKcal"]))}
        if w.get("error"):
            assert len(band)>200 and w["match"] is None
            continue
        assert len(band) == w["count"]
        assert (r["db"] in band) == w["match"]
    if r["id"] == "E2-5-1":
        # Inspect the position in the 1 kcal/mol window.
        band = {s.structure: round(s.energy, 2) for s in fc.subopt(100)}
        assert band[r["db"]] == round(energy, 2)
        print("within 1 kcal/mol", len(band), "lower", sum(
            e < band[r["db"]] for e in band.values()))
