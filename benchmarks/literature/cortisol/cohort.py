"""Audit the fixed CSr3 release and compare native ViennaRNA MFE locally."""
import csv
import hashlib
import io
import json
from pathlib import Path
import sys
import RNA

if not __debug__:
    raise RuntimeError("Run without -O so all validation checks are enabled")

ROOT = Path(__file__).parent
SOURCE = "fe32a49e54dc226a592c0e315f91cc01db902ec65073385437bf58eefc83c57f"
CANDIDATES = ("AT", "TA", "CG", "GC", "GT", "TG")


def parse(seq, db):
    assert len(seq) == len(db) == 39 and set(seq) <= set("ACGT")
    assert set(db) <= set("().")
    stack, pairs = [], set()
    for j, char in enumerate(db):
        if char == "(":
            stack.append(j)
        elif char == ")":
            i = stack.pop()
            assert j - i >= 4 and seq[i] + seq[j] in CANDIDATES, (i, j, seq[i]+seq[j])
            pairs.add((i, j))
    assert not stack
    return pairs


def load(path):
    raw = Path(path).read_bytes()
    assert hashlib.sha256(raw).hexdigest() == SOURCE
    reader = csv.reader(io.StringIO(raw.decode("ascii")))
    assert next(reader) == ["Sequence", "Sequence_2d"]
    rows = list(reader)
    assert len(rows) == len({s for s, _ in rows}) == 25000
    seen = {row["seq"] for row in json.loads((ROOT.parent / "results.json").read_text())["rows"]}
    assert not seen.intersection(s for s, _ in rows)
    return [(s, db, parse(s, db)) for s, db in rows]


def compare(rows, temp, salt):
    md = RNA.md()
    md.temperature, md.salt = temp, salt
    exact = distance = hits = predicted = reference = exact_empty = 0
    f1 = []
    for seq, _, ref in rows:
        db, _ = RNA.fold_compound(seq, md).mfe()
        p = parse(seq, db)
        h = len(p & ref)
        exact += p == ref
        exact_empty += not p and not ref
        distance += len(p ^ ref)
        hits += h
        predicted += len(p)
        reference += len(ref)
        if p or ref:
            f1.append(2*h/(len(p)+len(ref)))
    return dict(tempC=temp, saltM=salt, exact=exact, exactEmpty=exact_empty,
                meanDistance=distance/len(rows), hits=hits, predicted=predicted,
                reference=reference, microPrecision=hits/predicted, microSensitivity=hits/reference,
                microF1=2*hits/(predicted+reference), macroF1=sum(f1)/len(f1), macroN=len(f1))


if __name__ == "__main__":
    assert RNA.__version__ == "2.8.0" and RNA.params_load_DNA_Mathews2004()
    rows = load(sys.argv[1])
    out = dict(sha256=SOURCE, version=RNA.__version__, parameters="DNA Mathews 2004",
               count=len(rows), distinctStructures=len({d for _, d, _ in rows}),
               unpaired=sum(not ref for _, _, ref in rows), runs=[])
    print(out, flush=True)
    for temp, salt in [(25, 1), (25, .147), (37, 1), (37, .147)]:
        result = compare(rows, temp, salt)
        print(result, flush=True)
        out["runs"].append(result)
    (ROOT/"cohort.json").write_text(json.dumps(out, indent=2)+"\n")
