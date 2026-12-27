"""Exploratory ranking on a fixed candidate set. Requires ViennaRNA 2.8.0."""
import json
from statistics import mean
from pathlib import Path
import RNA


def pairs(db):
    pt = RNA.ptable(db)
    return {(i, j) for i, j in enumerate(pt) if 0 < i < j}


def agreement(a, b):
    # Same F1 convention as metrics.mjs.
    return 2 * len(a & b) / (len(a) + len(b)) if a or b else None


def predict(seq, temperature=25, salt=1, dangles=2):
    md = RNA.md()
    md.temperature, md.salt, md.dangles = temperature, salt, dangles
    return RNA.fold_compound(seq, md)


def candidates(fc, window):
    """Use full native probabilities. No reference data enter the scoring."""
    db, mfe = fc.mfe()
    fc.exp_params_rescale(mfe)
    fc.pf()
    prob = fc.bpp()
    n = len(db)
    unpaired = [1.] * (n + 1)
    for i in range(1, n):
        for j in range(i + 1, n + 1):
            unpaired[i] -= prob[i][j]
            unpaired[j] -= prob[i][j]
    assert min(unpaired) >= -1e-6
    structures = {s.structure: round(s.energy, 2) for s in fc.subopt(window * 100)}
    assert db in structures
    scores = {}
    for key, energy in structures.items():
        p = pairs(key)
        expected = sum(prob[i][j] for i, j in p)
        # Omit the same expected pair count from every expected distance.
        loss = len(p) - 2 * expected
        mea = 2 * expected + sum(unpaired[1:]) - sum(
            unpaired[i] + unpaired[j] for i, j in p)
        assert -1e-6 <= mea <= n + 1e-6
        assert abs(1 - mea / n - fc.ensemble_defect(key)) < 1e-6
        scores[key] = (energy, loss, -mea)
    assert abs(min(scores.values())[0] - mfe) < 0.001
    # Compare the distance formula with the official centroid when included.
    centroid, distance = fc.centroid()
    if centroid in scores:
        expected_pairs = sum(1 - u for u in unpaired) / 2
        assert abs(scores[centroid][1] + expected_pairs - distance) < 1e-4
        assert scores[centroid][1] <= min(s[1] for s in scores.values()) + 1e-5
    assert min(s[2] for s in scores.values()) >= -n-1e-6
    return {name: sorted(scores, key=lambda s: (
        round(scores[s][k], 10), scores[s][0], s != db, s))
        for k, name in enumerate(["energy", "expectedDistance", "MEA1"])}


def evaluate(row):
    seq, target = row["seq"], row["db"]
    ref = pairs(target)
    controls = {}
    for label, kwargs in [("standard", {}), ("37C", dict(temperature=37)),
                          ("150mM", dict(salt=.15)), ("noDangles", dict(dangles=0))]:
        db, mfe = predict(seq, **kwargs).mfe()
        if label == "standard":
            assert db == row["standard"][0]["db"]
        controls[label] = dict(db=db, f1=agreement(pairs(db), ref),
                               exact=db == target, mfe=round(mfe, 2))
    # Parameter loaders change process-global defaults. Restore before scoring.
    try:
        assert RNA.params_load_DNA_Mathews1999()
        db, mfe = predict(seq).mfe()
        controls["Mathews1999"] = dict(db=db, f1=agreement(pairs(db), ref),
                                       exact=db == target, mfe=round(mfe, 2))
    finally:
        RNA.params_load_DNA_Mathews2004()
    bands = []
    for w in row["windows"]:
        if w.get("error"):
            bands.append(w)
            continue
        rankings = candidates(predict(seq), w["windowKcal"])
        assert len(rankings["energy"]) == w["count"]
        assert (target in rankings["energy"]) == w["match"]
        metrics = {}
        for name, ordered in rankings.items():
            first = ordered[0]
            metrics[name] = dict(first=first, f1=agreement(pairs(first), ref),
                                 rank=ordered.index(target)+1 if target in ordered else None)
        bands.append(dict(windowKcal=w["windowKcal"], count=w["count"], metrics=metrics))
    return dict(id=row["id"], doi=row["doi"], controls=controls, windows=bands)


def report(rows):
    for k in [0, 1]:
        for name in ["energy", "expectedDistance", "MEA1"]:
            data = [r["windows"][k]["metrics"][name] for r in rows
                    if "metrics" in r["windows"][k]]
            print(k+1, name, len(data), [sum((d["rank"] or 999) <= n for d in data)
                                        for n in (1, 3, 5, 10)])
            by_paper = {}
            for r in rows:
                w = r["windows"][k]
                if "metrics" in w:
                    rank = w["metrics"][name]["rank"]
                    by_paper.setdefault(r["doi"], []).append(rank is not None and rank <= 5)
            print("Top five, equal paper weights", round(mean(map(mean, by_paper.values())), 4))
    for name in rows[0]["controls"]:
        data = [r["controls"][name] for r in rows]
        print(name, sum(x["exact"] for x in data),
              sum(x["db"] != r["controls"]["standard"]["db"] for x, r in zip(data, rows)))
    for r in rows:
        print(r["id"], [[s["rank"] for s in b.get("metrics", {}).values()] for b in r["windows"]])


if __name__ == "__main__":
    root = Path(__file__).parent
    data = json.loads((root / "results.json").read_text())
    assert RNA.__version__ == data["version"] == "2.8.0"
    assert (data["tempC"], data["saltM"]) == (25, 1)
    RNA.params_load_DNA_Mathews2004()
    rows = [evaluate(row) for row in data["rows"]]
    report(rows)
    (root / "ranking.json").write_text(json.dumps(rows, indent=2) + "\n")
