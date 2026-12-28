"""One isolated native mode per process. Input data stay local."""
import csv
from hashlib import sha256
import json
from pathlib import Path
import resource
import sys
from time import perf_counter_ns

import RNA
from cortisol.cohort import load, SOURCE
from ranking import predict, pairs, candidates

ROOT = Path(__file__).parent
MODES = ('mfe', 'standard', 'window1', 'window2', '1999', 'd0', 'd1', 'd3')
RANKS = ('energy', 'expectedDistance', 'MEA1')


def read(file):
    return json.loads((ROOT / file).read_text())


def digest(text):
    return sha256(text.encode('ascii')).hexdigest()


def dataset(path):
    if path == '-':
        for row in read('results.json')['rows']:
            yield row['id'], row['seq'], row['db'], row
    else:
        source = load(path)
        sample = read('cortisol/sample.json')
        assert sample['sourceSHA256'] == SOURCE
        selected = {r['row']: r for r in sample['rows']}
        assert list(selected) == sorted(range(1, len(source)+1),
                                        key=lambda i: digest(source[i-1][0]))[:100]
        for i, (seq, db, _) in enumerate(source, 1):
            yield str(i), seq, db, selected.get(i)


def infer(seq, mode):
    fc = predict(seq, dangles=int(mode[1]) if mode.startswith('d') else 2)
    if mode.startswith('window'):
        return candidates(fc, int(mode[-1]))
    db, mfe = fc.mfe()
    if mode != 'standard':
        return {mode: [db]}
    fc.exp_params_rescale(mfe)
    fc.pf()
    centroid = fc.centroid()[0]
    # The app reserves two cards even when centroid and MFE coincide.
    cards = [db, centroid]
    for s in sorted(fc.subopt_zuker(), key=lambda s: round(fc.eval_structure(s.structure), 2)):
        if s.structure not in cards:
            cards.append(s.structure)
            if len(cards) == 10:
                break
    return {'standard': list(dict.fromkeys(cards)), 'centroid': [centroid]}


def score(ordered, ref):
    if len(ordered) > 200:
        return ['limit'] + [''] * 6
    p, r = pairs(ordered[0]), pairs(ref)
    rank = ordered.index(ref)+1 if ref in ordered else 0
    return ['ok', len(ordered), rank, len(p), len(r), len(p & r), digest(ordered[0])]


def verify(mode, lists, row, ref):
    if not row:
        return
    if mode == 'mfe':
        db = lists[mode][0]
        if 'id' in row:
            assert db == row['standard'][0]['db']
        else:
            assert digest(db) == row['mfeHash']
    if mode == 'standard':
        if 'id' in row:
            assert set(lists[mode]) == {s['db'] for s in row['standard']}
        else:
            assert (ref in lists[mode]) == row['standard']
    if mode.startswith('window'):
        w = row['windows'][int(mode[-1])-1]
        ordered = lists['energy']
        if w.get('error'):
            assert len(ordered) > 200
        else:
            assert len(ordered) == w['count'] and (ref in ordered) == w['match']
            if 'setHash' in w:
                assert digest('\n'.join(sorted(ordered))) == w['setHash']


def run(mode, path, output):
    if not __debug__ or RNA.__version__ != '2.8.0' or mode not in MODES:
        raise RuntimeError('Require assertions, ViennaRNA 2.8.0 and a known mode')
    loader = RNA.params_load_DNA_Mathews1999 if mode == '1999' else RNA.params_load_DNA_Mathews2004
    assert loader()
    timings = []
    with open(output, 'w', newline='') as f:
        writer = csv.writer(f, lineterminator='\n')
        writer.writerow(['id','method','status','count','rank','pred','ref','hits','first'])
        for key, seq, ref, control in dataset(path):
            start = perf_counter_ns()
            lists = infer(seq, mode)
            timings.append(perf_counter_ns()-start)
            verify(mode, lists, control, ref)
            for name, ordered in lists.items():
                label = mode+'-'+name if mode.startswith('window') else name
                writer.writerow([key, label, *score(ordered, ref)])
    timings.sort()
    print(json.dumps(dict(mode=mode, n=len(timings), medianMs=timings[len(timings)//2]/1e6,
                          p95Ms=timings[(95*len(timings)-1)//100]/1e6,
                          peakKiB=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)))


if __name__ == '__main__':
    run(*sys.argv[1:])
