"""Single-structure controls for the native partition function."""
import json
import math
import RNA

if not __debug__ or RNA.__version__ != '2.8.0' or not RNA.params_load_DNA_Mathews2004():
    raise RuntimeError('Require assertions and ViennaRNA 2.8.0 Mathews 2004')
for salt in (0.05, 0.147, 0.15, 1, 1.021):
    md = RNA.md()
    md.temperature, md.salt, md.pf_smooth = 37, salt, 0
    for kind in ('hairpin', 'bulge'):
        for links in (30, 31, 32):
            n = links - (1 if kind == 'hairpin' else 2)
            seq = 'G' + 'A'*n + ('C' if kind == 'hairpin' else 'GAAACC')
            db = '(' + '.'*n + (')' if kind == 'hairpin' else '(...))')
            fc = RNA.fold_compound(seq, md)
            fc.hc_add_from_db(db.replace('.', 'x'),
                              RNA.CONSTRAINT_DB_DEFAULT | RNA.CONSTRAINT_DB_ENFORCE_BP)
            chosen, energy = fc.mfe()
            assert chosen == db
            fc.exp_params_rescale(energy)
            _, free = fc.pf()
            print(json.dumps(dict(salt=salt, kind=kind, links=links, mfe=round(energy, 2),
                                  pf=round(free, 6) if math.isfinite(free) else str(free))))
