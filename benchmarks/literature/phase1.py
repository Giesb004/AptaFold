"""Reproduce the fixed-structure audit. See phase1.md for inputs."""
import csv
import json
from pathlib import Path
import re
import subprocess
import sys

import RNA

HERE = Path(__file__).resolve().parent
KINDS = ('stack', 'hairpin', 'bulge', 'internal', 'multi', 'exterior')


def require(ok, context):
    if not ok:
        raise ValueError(context)


def read(name):
    return json.loads((HERE / name).read_text())


def masked(path, prefix):
    """Diagnostic ablation only. Remove both G37 and H in memory."""
    lines = []
    active = False
    sections = set()
    for line in Path(path).read_text().splitlines():
        if line.startswith('#'):
            active = line.startswith('# ' + prefix)
            if active:
                sections.add(line)
        if active and not line.startswith('#'):
            data, sep, comment = line.partition('/*')
            line = re.sub(r'-?\d+', '0', data) + sep + comment
        lines.append(line)
    require(len(sections) == {'mismatch_': 12, 'dangle': 4}[prefix], sections)
    return '\n'.join(lines) + '\n'


def evaluate(fc, db):
    pt = RNA.ptable(db)
    terms = dict.fromkeys(KINDS, 0)
    terms['exterior'] = fc.eval_loop_pt(0, pt)
    linear = 0
    p = fc.params
    require((p.SaltStack, p.SaltMLclosing, p.SaltMLintern, p.SaltMLbase) == (0, 1, 0, 0),
            "Unexpected native salt terms")
    salt_closing = 0
    for i, symbol in enumerate(db, 1):
        if symbol != '(':
            continue
        j = pt[i]
        k, children, free = i + 1, [], 0
        while k < j:
            if pt[k]:
                children.append(k)
                k = pt[k] + 1
            else:
                free += 1
                k += 1
        if not children:
            kind = 'hairpin'
        elif len(children) > 1:
            kind = 'multi'
            require(len(set(p.MLintern)) == 1, 'Nonuniform branch costs')
            linear += p.MLclosing + (len(children) + 1) * p.MLintern[1] + free * p.MLbase
            salt_closing += p.SaltMLclosing
        elif free == 0:
            kind = 'stack'
        elif children[0] == i + 1 or pt[children[0]] == j - 1:
            kind = 'bulge'
        else:
            kind = 'internal'
        terms[kind] += fc.eval_loop_pt(i, pt)
    total = sum(terms.values())
    require(total == fc.eval_structure_pt(pt) == round(fc.eval_structure(db) * 100),
            (db, terms, total, fc.eval_structure(db)))
    return dict(**terms, total=total, linear=linear - salt_closing, saltClosing=salt_closing)


def run(year, path, mode):
    if mode == 'builtin':
        ok = getattr(RNA, 'params_load_DNA_Mathews' + year)()
    elif mode in ('file', 'noEnds'):
        ok = RNA.params_load(path)
    else:
        ok = RNA.params_load_from_string(masked(path, mode), mode)
    require(ok, (year, mode))
    md = RNA.md()
    md.temperature, md.salt, md.dangles = 25, 1, 0 if mode == "noEnds" else 2
    controls = {x['id']: x['controls'] for x in read('ranking.json')}
    output = {}
    for row in read('results.json')['rows']:
        key = row['id']
        fc = RNA.fold_compound(row['seq'], md)
        if mode in ('builtin', 'file'):
            db, energy = fc.mfe()
            ctrl = controls[key]['standard' if year == '2004' else 'Mathews1999']
            require(db == ctrl['db'] and round(energy, 2) == ctrl['mfe']
                    and round(fc.eval_structure(db) * 100) == round(energy * 100),
                    (year, mode, key, db, energy, ctrl))
        output[key] = [evaluate(fc, db) for db in (row['db'], row['standard'][0]['db'])]
    return output


def audit(old, new):
    # This also authenticates both input blobs before native loading.
    rows = json.loads(subprocess.check_output(['node', HERE / 'phase1.mjs', old, new]))
    output = {}
    for year, path in [('1999', old), ('2004', new)]:
        def worker(mode):
            return json.loads(subprocess.check_output(
                [sys.executable, HERE / 'phase1.py', '--worker', year, path, mode]))

        full = worker('file')
        require(full == worker('builtin'), year + ' file/builtin disagreement')
        for mode, allowed in [('mismatch_', ('hairpin', 'internal', 'multi', 'exterior')),
                              ('dangle', ('multi', 'exterior'))]:
            control = worker(mode)
            for key, pair in full.items():
                for a, b in zip(pair, control[key], strict=True):
                    parts = {k: a[k] - b[k] for k in allowed}
                    require(sum(parts.values()) == a['total'] - b['total'], (key, mode))
                    a[mode.rstrip('_')] = parts
        no_ends = worker('noEnds')
        for row in rows:
            for x, y in zip(full[row['id']], no_ends[row['id']], strict=True):
                for kind in KINDS:
                    expected = (x['mismatch'][kind] + x['dangle'][kind]
                                if kind in ('multi', 'exterior') else 0)
                    require(x[kind] - y[kind] == expected, (row['id'], kind))
            a, b = full[row['id']]
            for field, term in [('stack', 'stack'), ('linear', 'ml')]:
                require(a[field] - b[field] == row[term + year[-2:]], (row['id'], field))
            if year == '2004' and row['gap'] is not None:
                require(a['total'] - b['total'] == row['gap'], row['id'])
        output[year] = full
    return output


def report(data):
    writer = csv.writer(sys.stdout, lineterminator='\n')
    fields = (*KINDS, 'total', 'linear', 'saltClosing')
    writer.writerow(['year', 'id', 'R', 'B', *fields, 'mismatchH', 'mismatchI',
                     'mismatchM', 'mismatchExt', 'dangleM', 'dangleExt'])
    for year, rows in data.items():
        for key, (a, b) in rows.items():
            writer.writerow([year, key, a['total'], b['total'],
                             *(a[k] - b[k] for k in fields),
                             *(a[t][k] - b[t][k] for t in ('mismatch', 'dangle')
                               for k in a[t])])


if __name__ == '__main__':
    require(RNA.__version__ == '2.8.0', RNA.__version__)
    if sys.argv[1:2] == ['--worker']:
        print(json.dumps(run(*sys.argv[2:])))
    else:
        report(audit(*sys.argv[1:]))
