"""Integrated ssDNA development benchmark. See phase5.md for protocol."""
from collections import defaultdict
import csv
import json
from hashlib import sha256
from pathlib import Path
import platform
from statistics import mean, median
import subprocess
import sys
import tempfile

from phase5_worker import MODES, RANKS, ROOT, SOURCE, digest, read

FAMILIES = ('E2-5', 'FKB', 's25_Kana6', 'Apt5', 'SL1', 'S10', 'MMC', 'PDPN', 'AptFAP')
TOP = (1, 3, 5, 10)


def family(key):
    if key == 'CSL1':
        return 'SL1'
    return next(prefix for prefix in FAMILIES if key.startswith(prefix))


def load_scores(folder, group, keys):
    methods = defaultdict(dict)
    for mode in MODES:
        with (folder / f'{group}-{mode}.csv').open() as stream:
            for row in csv.DictReader(stream):
                key = row['id']
                records = methods[row['method']]
                assert key not in records
                if row['status'] == 'limit':
                    assert mode.startswith('window')
                    records[key] = None
                    continue
                count, rank, p, r, h = (int(row[k]) for k in ('count','rank','pred','ref','hits'))
                assert row['status'] == 'ok' and 0 <= rank <= count <= 200 and count
                assert 0 <= h <= min(p,r) and (rank == 1) == (p == r == h)
                records[key] = dict(count=count, rank=rank, first=row['first'],
                                    precision=h/p if p else None, sensitivity=h/r if r else None,
                                    f1=2*h/(p+r) if p+r else None, distance=p+r-2*h, ref=r)
    assert len(methods) == 13
    for name, records in methods.items():
        assert set(records) == keys
        for key, row in records.items():
            if row:
                assert row['ref'] == methods['mfe'][key]['ref']
                if name == 'standard' or name.endswith('-energy'):
                    assert row['first'] == methods['mfe'][key]['first']
    for w in (1, 2):
        energy, distance, mea = [methods[f'window{w}-{m}'] for m in RANKS]
        for key in keys:
            a, b, c = energy[key], distance[key], mea[key]
            if not a:
                assert b is c is None
            else:
                assert a['count'] == b['count'] == c['count']
                assert bool(a['rank']) == bool(b['rank']) == bool(c['rank'])
    return methods


def summary(records, keys):
    valid = [records[k] for k in keys if records[k] is not None]
    out = dict(n=len(valid), limit=len(keys)-len(valid))
    for k in TOP:
        out[f'top{k}'] = sum(0 < r['rank'] <= k for r in valid)
    out['covered'] = sum(r['rank'] > 0 for r in valid)
    out['medianCandidates'] = median(r['count'] for r in valid) if valid else None
    out['exactEmpty'] = sum(r['rank'] == 1 and not r['ref'] for r in valid)
    for metric in ('f1','precision','sensitivity','distance'):
        values = [r[metric] for r in valid if r[metric] is not None]
        out[metric] = round(mean(values), 6) if values else None
        out[metric+'N'] = len(values)
    return out


def check_literature(methods):
    for row in read('ranking.json'):
        key = row['id']
        for name, control in [('mfe','standard'), ('1999','Mathews1999'), ('d0','noDangles')]:
            assert methods[name][key]['first'] == digest(row['controls'][control]['db'])
        for w in row['windows']:
            for method in RANKS:
                hit = methods[f"window{w['windowKcal']}-{method}"][key]
                if w.get('error'):
                    assert hit is None
                else:
                    expected = w['metrics'][method]
                    assert hit['rank'] == (expected['rank'] or 0)
                    assert hit['first'] == digest(expected['first'])
    with (ROOT / 'phase2.csv').open() as f:
        for r in csv.DictReader(f):
            name = 'mfe' if r['d'] == '2' else 'd'+r['d']
            assert methods[name][r['id']]['first'] == digest(r['db'])


def check_cohort(methods, sample):
    old = read('phase2-cortisol.json')
    for d, mode in [('2','mfe'), ('1','d1'), ('3','d3')]:
        run = old['runs'][d]
        out = summary(methods[mode], methods[mode])
        assert out['top1'] == run['exact'] and abs(out['f1']-run['meanF1']) < 1e-6
    for window in read('cortisol/summary.json')['windows']:
        for method in RANKS:
            out = summary(methods[f"window{window['windowKcal']}-{method}"], sample)
            assert out['n'] == window['n'] and out['covered'] == window['exact']
            for k in TOP:
                assert out[f'top{k}'] == window['top'][method][str(k)]


def matched(label, methods, keys, standard=False):
    """Use one denominator across both windows and the app list."""
    valid = [k for k in keys if methods['window1-energy'][k] and methods['window2-energy'][k]]
    left, right = ('standard', 'alternative') if standard else ('window1', 'window2')
    for rank in RANKS:
        small = methods['window1-'+rank]
        large = methods['window2-'+rank]
        for k in valid:
            assert small[k]['count'] <= large[k]['count']
            assert not small[k]['rank'] or large[k]['rank']
            if rank == 'energy' and small[k]['rank']:
                assert small[k]['rank'] == large[k]['rank']
        comparisons = [(rank, small, large)]
        if standard:
            comparisons = [(f'window{w}-{rank}', methods['standard'], window)
                           for w, window in enumerate((small, large), 1)]
        for name, base, alt in comparisons:
            for cutoff in (*TOP, None):
                def hit(row):
                    return row['rank'] > 0 and (cutoff is None or row['rank'] <= cutoff)
                a = {k for k in valid if hit(base[k])}
                b = {k for k in valid if hit(alt[k])}
                yield {'dataset':label, 'method':name, 'target':f'top{cutoff}' if cutoff else 'coverage',
                       'n':len(valid), left:len(a), right:len(b),
                       'gained':len(b-a), 'lost':len(a-b)}


def paired(methods, keys, papers):
    for w in (1,2):
        base = methods[f'window{w}-energy']
        for name in RANKS[1:]:
            alt = methods[f'window{w}-{name}']
            diffs = {k:int(0 < alt[k]['rank'] <= 5)-int(0 < base[k]['rank'] <= 5)
                     for k in keys if base[k]}
            out = dict(window=w, method=name, n=len(diffs),
                       gained=sum(d>0 for d in diffs.values()), lost=sum(d<0 for d in diffs.values()),
                       deltaPP=round(100*mean(diffs.values()), 4))
            if papers:
                effects = [mean(diffs[k] for k in group if k in diffs)
                           for group in papers.values() if any(k in diffs for k in group)]
                omitted = [mean(effects[:i]+effects[i+1:]) for i in range(len(effects))]
                out.update(equalPaperPP=round(100*mean(effects),4),
                           omitMinPP=round(100*min(omitted),4), omitMaxPP=round(100*max(omitted),4))
            yield out


def save(path, rows):
    with path.open('w', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=rows[0], lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def report(folder, out, full):
    papers, groups = defaultdict(list), defaultdict(list)
    for row in read('results.json')['rows']:
        papers[row['doi']].append(row['id'])
        groups[family(row['id'])].append(row['id'])
    assert len(papers) == len(groups) == 9
    keys = [r['id'] for r in read('results.json')['rows']]
    methods = load_scores(folder, 'A', set(keys))
    check_literature(methods)
    tables, comparisons, profiles = [], [], []

    def add(label, ids, data, doi='', series=''):
        for name, records in data.items():
            tables.append(dict(dataset=label, doi=doi, series=series, method=name,
                               **summary(records, ids)))

    add('A', keys, methods)
    for doi, ids in papers.items():
        series = family(ids[0])
        assert ids == groups[series]
        add('A-series', ids, methods, doi, series)
    contrasts = list(matched('A', methods, keys))
    direct = list(matched('A', methods, keys, standard=True))
    comparisons.extend(dict(dataset='A', **r) for r in paired(methods, keys, papers))
    if full:
        sample = [str(r['row']) for r in read('cortisol/sample.json')['rows']]
        ids = [str(i) for i in range(1,25001)]
        cohort = load_scores(folder, 'B', set(ids))
        check_cohort(cohort, sample)
        for label, selection in [('B100',sample), ('B',ids)]:
            add(label, selection, cohort)
            contrasts.extend(matched(label, cohort, selection))
            direct.extend(matched(label, cohort, selection, standard=True))
            comparisons.extend(dict(dataset=label, **r) for r in paired(cohort, selection, None))
    for group in ('AB' if full else 'A'):
        for mode in MODES:
            profile = json.loads((folder / f'{group}-{mode}.time').read_text())
            assert profile['mode'] == mode and profile['n'] == (31 if group=='A' else 25000)
            profiles.append(dict(dataset=group, **profile))
    out.mkdir(parents=True, exist_ok=True)
    save(out/'metrics.csv', tables)
    save(out/'paired.csv', comparisons)
    save(out/'matched.csv', contrasts)
    save(out/'standard.csv', direct)
    save(out/'performance.csv', profiles)
    files = ['results.json', 'ranking.json', 'phase2.csv']
    if full:
        files += ['cortisol/sample.json','cortisol/summary.json','phase2-cortisol.json']
    hashes = {name:sha256((ROOT/name).read_bytes()).hexdigest() for name in files}
    if full:
        hashes['CSr3_combined.csv'] = SOURCE
    manifest = dict(engine='ViennaRNA', version='2.8.0', tempC=25, monovalentM=1,
                    defaults='DNA Mathews 2004, dangles=2', candidateLimit=200,
                    python=platform.python_version(), system=platform.system(),
                    machine=platform.machine(), sha256=hashes)
    (out/'run.json').write_text(json.dumps(manifest, indent=2)+'\n')


def main(out, source=None):
    if Path(out).exists() and any(Path(out).iterdir()):
        raise FileExistsError('Use an empty output directory to keep runs separate')
    if platform.system() != 'Linux':
        raise RuntimeError('Linux required for peak RSS in KiB')
    with tempfile.TemporaryDirectory() as temp:
        folder = Path(temp)
        for group, path in [('A','-')] + ([('B',source)] if source else []):
            for mode in MODES:
                print(group, mode, flush=True)
                output = folder / f'{group}-{mode}.csv'
                with output.with_suffix('.time').open('w') as stream:
                    subprocess.run([sys.executable, '-B', ROOT/'phase5_worker.py', mode, path, output],
                                   stdout=stream, check=True)
        report(folder, Path(out), bool(source))


if __name__ == '__main__':
    if not __debug__ or len(sys.argv) not in (2,3):
        raise SystemExit('Run python3 -B phase5.py OUTPUT_DIRECTORY [CSr3_combined.csv]')
    main(*sys.argv[1:])
