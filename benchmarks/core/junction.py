"""Check the alternative Core minima with the native constrained MFE search."""
import json
from pathlib import Path
import sys
import RNA

root = Path(__file__).resolve().parent
sys.path.insert(0, str(root.parent / "literature"))
from phase2 import contacts, fold, model

if not __debug__ or RNA.__version__ != "2.8.0" or not RNA.params_load_DNA_Mathews2004():
    raise RuntimeError("Require assertions and ViennaRNA 2.8.0 DNA Mathews 2004")

records = json.loads((root.parent / "literature/results.json").read_text())["rows"]
sequences = {row["id"]: row["seq"] for row in records}
report = json.loads((root / "junction.json").read_text())
for row in report["nativeDifferences"]:
    assert row["mode"] == "junction-proxy"
    seq, db = sequences[row["key"]], row["db"]
    _, native, _ = fold(seq, model(3))
    assert native == round(row["native"] * 100)
    _, fixed, _ = fold(seq, model(3), db)
    _, no_coax, _ = fold(seq, model(1), db)
    print(row["key"], contacts(db), native, fixed, no_coax, round(row["mfe"] * 100))
