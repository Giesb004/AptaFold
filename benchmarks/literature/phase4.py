"""Paired temperature and salt comparisons. No Mg correction in ViennaRNA."""
import csv
import json
from pathlib import Path
import sys
import RNA
from cortisol.cohort import load, SOURCE
from ranking import predict, pairs, agreement

ROOT = Path(__file__).parent
GRID = [(25, 1), (25, .147), (37, 1), (37, .147)]
EDGES = [(0, 1), (2, 3), (0, 2), (1, 3)]


def read(name):
    return json.loads((ROOT / name).read_text())


def calculate(seq, ref, detail=False):
    runs = []
    for temp, salt in GRID:
        fc = predict(seq, temp, salt, 2)
        db, mfe = fc.mfe()
        assert round(mfe * 100) == round(fc.eval_structure(db) * 100)
        row = dict(tempC=temp, saltM=salt, db=db, exact=int(db == ref),
                   f1=agreement(pairs(db), pairs(ref)), mfe=round(mfe * 100))
        if detail:
            for name, fixed in [('R', ref), ('B', runs[0]['db'] if runs else db)]:
                pt = RNA.ptable(fixed)
                value = fc.eval_structure_pt(pt)
                assert value == sum(fc.eval_loop_pt(i, pt) for i in range(len(fixed)+1)
                                    if i == 0 or pt[i] > i)
                assert value >= row['mfe']
                row[name] = value
            row['gap'] = row['R'] - row['B']
            fc.exp_params_rescale(mfe)
            _, ensemble = fc.pf()
            row['ensemble'] = round(ensemble, 6)
            row['centroid'] = fc.centroid()[0]
        runs.append(row)
    return runs


def cohort(path):
    rows = load(path)
    old = read('cortisol/cohort.json')
    assert old['sha256'] == SOURCE
    runs = [dict(tempC=t, saltM=s, exact=0, n=0, f1=0.) for t, s in GRID]
    changes = [dict(start=i, end=j, changed=0, gained=0, lost=0) for i,j in EDGES]
    for seq, ref, _ in rows:
        result = calculate(seq, ref)
        for out, r in zip(runs, result, strict=True):
            out['exact'] += r['exact']
            if r['f1'] is not None:
                out['n'] += 1
                out['f1'] += r['f1']
        for c in changes:
            a, b = result[c['start']], result[c['end']]
            c['changed'] += a['db'] != b['db']
            c['gained'] += b['exact'] > a['exact']
            c['lost'] += b['exact'] < a['exact']
    for out, base in zip(runs, old['runs'], strict=True):
        out['f1'] = round(out['f1'] / out['n'], 10)
        assert all(out[k] == base[k] for k in ('tempC', 'saltM', 'exact'))
        assert out['n'] == base['macroN'] and out['f1'] == round(base['macroF1'], 10)
    for c in changes:
        assert c['gained'] - c['lost'] == runs[c['end']]['exact'] - runs[c['start']]['exact']
    print(json.dumps(dict(source=SOURCE, count=len(rows), runs=runs, changes=changes), indent=2))


def literature():
    writer = csv.writer(sys.stdout, lineterminator='\n')
    writer.writerow(['id','doi','tempC','saltM','db','exact','f1','mfe','R','B','gap','ensemble','centroid'])
    controls = {r['id']:r['controls'] for r in read('ranking.json')}
    for row in read('results.json')['rows']:
        runs = calculate(row['seq'], row['db'], True)
        for i, key in [(0,'standard'), (2,'37C')]:
            control = controls[row['id']][key]
            assert runs[i]['db'] == control['db'] and runs[i]['mfe'] == round(control['mfe']*100)
        for run in runs:
            writer.writerow([row['id'], row['doi'], *run.values()])


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    assert RNA.__version__ == '2.8.0' and RNA.params_load_DNA_Mathews2004()
    if len(sys.argv) == 1:
        literature()
    elif len(sys.argv) == 2:
        cohort(sys.argv[1])
    else:
        raise SystemExit('Usage: phase4.py [CSr3_combined.csv]')
