"""Reproduce the NMR pilot without any folding library or model prediction."""
from collections import Counter
import hashlib
import json
from pathlib import Path
import sys

import biotite
import biotite.structure as struc
from biotite.structure.io.pdb import PDBFile

ROOT = Path(__file__).parent
BASE = ROOT.parent


def check(ok, message):
    if not ok:
        raise ValueError(message)


def read(path):
    return json.loads(path.read_text())


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def validate(rows, old):
    groups = {}
    seen = set()
    for r in rows:
        code = r['id']
        check(code not in seen and code not in old, code)
        seen.add(code)
        check(r['state'] in ('free', 'bound', 'unknown'), code)
        check((r['state'] == 'bound') == bool(r['ligands']), code)
        for key in ('family', 'doi', 'sha256'):
            value = (key, r[key])
            check(groups.setdefault(value, r['group']) == r['group'], 'Split leakage '+code)


def annotate(path, row, names):
    # All selected pilot chains have consecutive author numbers starting at one.
    pdb = PDBFile.read(path)
    counts, other = Counter(), Counter()
    for model in range(1, row['models']+1):
        a = pdb.get_structure(model=model, altloc='all')
        a = a[(a.chain_id == row['chain']) & ~a.hetero]
        res, observed = struc.get_residues(a)
        check(list(observed) == names and list(res) == list(range(1, len(names)+1)),
              f"SEQRES/ATOM mismatch {row['id']}")
        check(not any(a.ins_code) and 'H' in a.element, 'Insertion or missing hydrogens')
        check(len(set(zip(a.res_id, a.atom_name))) == len(a), 'Duplicate atoms')
        bp = struc.base_pairs(a, unique=False)
        if not len(bp):
            continue
        edges = struc.base_pairs_edge(a, bp)
        bond = struc.base_pairs_glycosidic_bond(a, bp)
        for (i,j), edge, orientation in zip(a.res_id[bp], edges, bond, strict=True):
            i, j = sorted((int(i),int(j)))
            bases = (names[i-1][-1]+names[j-1][-1]).replace('T','U')
            if (bases in ('GC','CG','AU','UA','GU','UG') and
                    all(edge == struc.Edge.WATSON_CRICK) and orientation == struc.GlycosidicBond.CIS):
                counts[i,j] += 1
            else:
                other[i,j] += 1
    def support(counter):
        return [[i,j,n] for (i,j),n in sorted(counter.items())]
    return dict(cisWW=support(counts), other=support(other))


def audit(folder, cohort):
    rows = read(ROOT/'registry.json')
    old = read(BASE/'development.json') + read(BASE/'heldout.json')
    validate(rows, {r['id'] for r in old} | {'1LA8','1AM0'})
    previous = read(BASE/'literature/results.json')['rows']
    check(not {r['family'] for r in rows} & {r['family'] for r in old}, 'Old family')
    check(not {r['doi'] for r in rows} & {r['doi'].lower() for r in previous}, 'Old paper')
    check(digest(cohort) == read(BASE/'literature/cortisol/cohort.json')['sha256'], 'CSr3 hash')
    blocked = {r['seq'].replace('U','T') for r in old+previous}
    blocked.update(line.split(',')[0] for line in cohort.read_text().splitlines()[1:])
    seen, sequences, annotations = {}, {}, {}
    for r in rows:
        code = r['id']
        path = folder/(code+'.pdb')
        check(digest(path) == r['sha256'], 'Source changed '+code)
        lines = path.read_text().splitlines()
        check(any(l.startswith('EXPDTA') and l[10:].strip()==r['method'] for l in lines), code)
        check(sum(l.startswith('ENDMDL') for l in lines)==r['models'], code)
        check(any(l.startswith('JRNL        DOI') and l.split()[2].lower()==r['doi'] for l in lines), code)
        for label,key in [('TEMPERATURE','temperatureK'),('PH ','pH')]:
            check(any(l.startswith('REMARK 210  '+label) and l.split(':',1)[1].strip()==r[key]
                      for l in lines), code)
        if r['group'] == 'incomplete':
            check(any(l.startswith('REMARK 465     N68') for l in lines), code)
            continue
        names = [name for l in lines if l.startswith('SEQRES') for name in l[19:].split()]
        check({l[11] for l in lines if l.startswith('SEQRES')} == {r['chain']}, code)
        check(set(names) <= set('DA DC DG DT'.split() if r['type']=='DNA' else 'ACGU'), code)
        check({l.split()[1] for l in lines if l.startswith('HET ')} == set(r['ligands']), code)
        seq = ''.join(n[-1] for n in names)
        norm = seq.replace('U','T')
        check(norm not in blocked and seen.setdefault(norm, r['family']) == r['family'], code)
        sequences[code] = seq
        if r['group']=='pilot':
            annotations[code] = dict(seq=seq, **annotate(path, r, names))
    check(sequences['22QK'] == sequences['21IL'], 'Different constructs')
    return annotations


if __name__ == '__main__':
    check(biotite.__version__=='1.5.0', 'Use Biotite 1.5.0')
    print(json.dumps(audit(Path(sys.argv[1]),Path(sys.argv[2])), indent=2))
