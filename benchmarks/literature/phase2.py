"""Diagnostic MFE comparisons only. See phase2.md for assumptions and units."""
from collections import Counter
import csv
import json
from pathlib import Path
import sys

import RNA
from cortisol.cohort import load, SOURCE
from ranking import pairs, agreement

ROOT = Path(__file__).parent
if not __debug__:
    raise RuntimeError('Assertions required')


def model(d):
    md = RNA.md()
    md.temperature, md.salt, md.dangles = 25, 1, d
    return md


def fold(seq, md, fixed=None, block=()):
    fc = RNA.fold_compound(seq, md, RNA.OPTION_MFE)
    if fixed is not None:
        fc.hc_add_from_db(fixed.replace('.', 'x'),
                          RNA.CONSTRAINT_DB_DEFAULT | RNA.CONSTRAINT_DB_ENFORCE_BP)
    if block:
        # ViennaRNA 2.8.0 constraints/basic.h. The second ID lacks a Python name.
        def exclude(i, j, k, l, decomposition, data):
            return RNA.INF if decomposition in block else 0
        assert fc.sc_add_f(exclude)
    db, energy = fc.mfe()
    assert fixed is None or db == fixed
    assert len(db) == len(seq) and abs(energy) < 1000
    return db, round(energy * 100), round(fc.eval_structure(db) * 100)


def contacts(db):
    """Count flush interfaces in closed junctions and the linear exterior."""
    pt = RNA.ptable(db)
    closing = enclosed = exterior = 0
    for i, symbol in enumerate('(' + db):
        if symbol != '(':
            continue
        j = pt[i] if i else len(db) + 1
        children = []
        p = i + 1
        while p < j:
            if pt[p]:
                children.append(p)
                p = pt[p] + 1
            else:
                p += 1
        if len(children) >= 2:
            adjacent = sum(pt[a] + 1 == b for a, b in zip(children, children[1:]))
            if i:
                closing += int(children[0] == i + 1) + int(pt[children[-1]] == j - 1)
                enclosed += adjacent
            else:
                exterior += adjacent
    return closing, enclosed, exterior


def cohort(path):
    rows = load(path)
    runs = {d: Counter() for d in (2, 1, 3)}
    models = {d: model(d) for d in runs}
    changes = Counter()
    strata = {'flush': Counter(), 'other': Counter()}
    for seq, ref, _ in rows:
        group = strata['flush' if any(contacts(ref)[:2]) else 'other']
        group['count'] += 1
        predictions = {}
        for d, counts in runs.items():
            db, energy, evaluated = fold(seq, models[d])
            predictions[d] = db, energy
            group[f'exact{d}'] += int(db == ref)
            if energy != evaluated:
                constrained = fold(seq, models[d], db)
                counts['fixedMismatch'] += int(constrained[1] != energy)
            f1 = agreement(pairs(db), pairs(ref))
            counts.update(exact=int(db == ref), mismatch=int(energy != evaluated),
                          f1Sum=f1 or 0, n=int(f1 is not None))
        a, b = predictions[1], predictions[3]
        if a != b:
            blocked = fold(seq, models[3], block=(10, 11))[:2]
            changes['blockedTests'] += 1
            changes['blockedDifferent'] += int(blocked != a)
        changes.update(changed=int(a[0] != b[0]), lower=int(b[1] < a[1]),
                       higher=int(b[1] > a[1]), gained=int(a[0] != ref == b[0]),
                       lost=int(b[0] != ref == a[0]))
    for c in runs.values():
        c['meanF1'] = round(c.pop('f1Sum') / c['n'], 8)
    baseline = json.loads((ROOT / 'cortisol/cohort.json').read_text())['runs'][0]
    assert runs[2]['exact'] == baseline['exact']
    assert runs[2]['meanF1'] == round(baseline['macroF1'], 8)
    print(json.dumps(dict(source=SOURCE, count=len(rows), runs=runs, d1To3=changes, strata=strata), indent=2))


def literature():
    data = json.loads((ROOT / 'results.json').read_text())
    assert (data['version'], data['parameters'], data['tempC'], data['saltM']) == (
        '2.8.0', 'Mathews 2004', 25, 1)
    writer = csv.writer(sys.stdout, lineterminator='\n')
    writer.writerow(['id', 'doi', 'd', 'db', 'exact', 'f1', 'mfe', 'eval', 'fixedR',
                     'fixedB', 'evalR', 'evalB', 'closing', 'enclosed', 'exterior',
                     'noClosing', 'noEnclosed'])
    for row in data['rows']:
        s, r, base = row['seq'], row['db'], row['standard'][0]
        b = base['db']
        for d in (2, 1, 3):
            md = model(d)
            db, e, ev = fold(s, md)
            if d == 2:
                assert (db, e) == (b, round(base['e'] * 100))
            if d == 1:
                single = db, e
            blocked = []
            if d == 3:
                assert fold(s, md, block=(10, 11))[:2] == single
                blocked = [fold(s, md, block=(k,))[1] for k in (10, 11)]
                assert all(e <= x <= single[1] for x in blocked)
            else:
                assert e == ev
            fixed = {x: fold(s, md, x) for x in {db, r, b}}
            assert fixed[db][1] == e and fixed[db][2] == ev
            assert all(x[1] >= e for x in fixed.values())
            assert d == 3 or all(x[1] == x[2] for x in fixed.values())
            f1 = agreement(pairs(db), pairs(r))
            writer.writerow([row['id'], row['doi'], d, db, int(db == r), f1, e, ev,
                             fixed[r][1], fixed[b][1], fixed[r][2], fixed[b][2],
                             *contacts(db), *(blocked or ['', ''])])


if __name__ == '__main__':
    assert RNA.__version__ == '2.8.0' and RNA.params_load_DNA_Mathews2004()
    assert RNA.DECOMP_ML_COAXIAL == 10
    assert contacts("(...)(...)") == (0, 0, 1)
    assert contacts("((...)(...))") == (2, 1, 0)
    assert contacts("(.(...).(...).)") == (0, 0, 0)
    assert contacts("(((...)(...))(...))") == (4, 2, 0)
    if len(sys.argv) > 2:
        raise SystemExit("Usage: phase2.py [CSr3_combined.csv]")
    if len(sys.argv) == 2:
        cohort(sys.argv[1])
    else:
        literature()
