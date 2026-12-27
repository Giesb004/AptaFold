"""Cross-check all sampled WASM predictions and summarize rank sensitivity."""
import hashlib
import json
from statistics import median
import sys
import RNA
from cohort import load, ROOT, SOURCE

sys.path.insert(0, str(ROOT.parent))
from ranking import predict, candidates, pairs


def digest(s):
    return hashlib.sha256(s.encode("ascii")).hexdigest()


def verify(path):
    data = json.loads((ROOT / "sample.json").read_text())
    rows = data["rows"]
    assert data["sourceSHA256"] == SOURCE
    assert data["config"]["version"] == RNA.__version__ == "2.8.0"
    assert (data["config"]["tempC"], data["config"]["saltM"]) == (25, 1)
    assert RNA.params_load_DNA_Mathews2004()
    source = load(path)
    chosen = sorted(range(1, len(source)+1), key=lambda i: digest(source[i-1][0]))[:100]
    assert [r["row"] for r in rows] == chosen
    ranks = {k: {} for k in (1, 2)}
    for r in rows:
        seq, db, ref = source[r["row"]-1]
        fc = predict(seq)
        mfe, energy = fc.mfe()
        p = pairs(mfe)
        reference = {(i+1, j+1) for i, j in ref}
        hits = len(p & reference)
        assert r["f1"] == (2*hits/(len(p)+len(ref)) if p or ref else None)
        assert r["precision"] == (hits/len(p) if p else None)
        assert r["sensitivity"] == (hits/len(ref) if ref else None)
        assert [w["windowKcal"] for w in r["windows"]] == [1, 2]
        assert digest(mfe) == r["mfeHash"]
        assert (mfe == db) == r["exact"]
        assert RNA.bp_distance(mfe, db) == r["distance"]
        fc.exp_params_rescale(energy)
        fc.pf()
        seen = {mfe, fc.centroid()[0]}
        for s in sorted(fc.subopt_zuker(), key=lambda s: round(fc.eval_structure(s.structure), 2)):
            seen.add(s.structure)
            if len(seen - {mfe, fc.centroid()[0]}) == 8:
                break
        assert (db in seen) == r["standard"]
        for w in r["windows"]:
            k = w["windowKcal"]
            ordered = candidates(predict(seq), k)
            band = ordered["energy"]
            if w.get("error"):
                assert len(band) > 200
                continue
            assert len(band) == w["count"]
            assert digest("\n".join(sorted(band))) == w["setHash"]
            assert (db in band) == w["match"]
            for name, items in ordered.items():
                ranks[k].setdefault(name, []).append(items.index(db)+1 if db in items else None)
    out = dict(n=len(rows), exact=sum(r["exact"] for r in rows),
               standard=sum(r["standard"] for r in rows), windows=[])
    for k in (1, 2):
        ws = [r["windows"][k-1] for r in rows if r["windows"][k-1]["count"] is not None]
        baseline = [x is not None and x <= 5 for x in ranks[k]["energy"]]
        paired = {}
        for name, values in ranks[k].items():
            top = [x is not None and x <= 5 for x in values]
            assert len(top) == len(baseline) == len(ws)
            paired[name] = dict(gained=sum(b and not a for a,b in zip(baseline, top)),
                                lost=sum(a and not b for a,b in zip(baseline, top)))
        out["windows"].append(dict(windowKcal=k, n=len(ws), exact=sum(w["match"] for w in ws),
            top5VsEnergy=paired, medianCount=median(w["count"] for w in ws),
            top={name: {n: sum(x is not None and x <= n for x in values) for n in (1, 3, 5, 10)}
                 for name, values in ranks[k].items()}))
    return out


if __name__ == "__main__":
    report = verify(sys.argv[1])
    print(report)
    (ROOT / "summary.json").write_text(json.dumps(report, indent=2)+"\n")
