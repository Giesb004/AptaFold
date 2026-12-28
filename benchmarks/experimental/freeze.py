"""Build the diagnostic reference file before prediction. No model selection."""
import json
from pathlib import Path
import sys
from annotate import audit, check, read, digest, ROOT
sys.path.insert(0, str(ROOT.parent))
from extract import read as proxy


def crossing(pairs):
    return any(i < k < j < l for i,j in pairs for k,l in pairs)


def freeze(folder, cohort):
    contacts = audit(folder, cohort)
    registry = read(ROOT/'registry.json')
    result = []
    for row in registry:
        if row['group'] != 'pilot':
            continue
        key = row['id']
        record = contacts[key]
        seq, n, legacy = proxy(folder/(key+'.pdb'),row['chain'])
        check(record['seq'] == seq and n == row['models'], key)
        pairs = [(i,j) for i,j,k in record['cisWW'] if k == n]
        check(all(0 < k <= n for _,_,k in record['cisWW']), key)
        check(len(set(i for pair in pairs for i in pair)) == 2*len(pairs), key)
        if key == '2JWV':
            # Reiter et al. Fig. 2 and text, including U13-G18.
            expected = [(i,30-i) for i in range(1,6)] + [(i,31-i) for i in range(10,14)]
            check(pairs == expected and set(pairs)-legacy == {(13,18)} and not legacy-set(pairs), key)
        else:
            check(set(pairs) == legacy, key)
        if key == '7QB3':
            check({(17,23),(18,22)} <= set(pairs), key)
        status = 'crossing' if crossing(pairs) else 'diagnostic'
        check(all(j-i>=4 for i,j in pairs) and pairs, key)
        result.append(dict(id=key, type=row['type'], family=row['family'], state=row['state'],
                           status=status, reference='contact-proxy', pairs=pairs,
                           legacy=sorted(legacy), **record))
    return dict(registry=digest(ROOT/'registry.json'), rows=result)


if __name__ == '__main__':
    import biotite
    check(biotite.__version__=='1.5.0', 'Use Biotite 1.5.0')
    print(json.dumps(freeze(Path(sys.argv[1]), Path(sys.argv[2])), indent=2))
