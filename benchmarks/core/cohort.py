"""Supply local fixed-order MFE controls to cohort.mjs, never commit this stream."""
import json
from pathlib import Path
import sys
import RNA

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'literature'))
from cortisol.cohort import load
from ranking import predict

if not __debug__ or RNA.__version__ != '2.8.0' or not RNA.params_load_DNA_Mathews2004():
    raise RuntimeError('Require assertions and ViennaRNA 2.8.0 DNA Mathews 2004')
for seq, ref, _ in load(sys.argv[1]):
    db, energy = predict(seq).mfe()
    print(json.dumps([seq,ref,db,round(energy,2)]))
