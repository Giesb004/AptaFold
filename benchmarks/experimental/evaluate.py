"""Diagnostic comparison only. Requires the frozen pilot from e7346fb."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys

import RNA
ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent/'literature'))
from ranking import predict, pairs, candidates


def load():
    for name, expected in [
        ('protocol.md', 'cfaf152496338884d96b258348a7cfa4843c3f88cd14f95a973ff69a15683611'),
        ('pilot.json', '104b235bb2b7cd18ff70a7938c08270777ac2ad13af62fd4583ba9b1c0364196')]:
        if hashlib.sha256((ROOT/name).read_bytes()).hexdigest() != expected:
            raise ValueError('Frozen input changed: '+name)
    pilot = json.loads((ROOT/'pilot.json').read_text())
    raw = (ROOT/'registry.json').read_bytes()
    if hashlib.sha256(raw).hexdigest() != pilot['registry']:
        raise ValueError('Registry changed')
    allowed = {r['id'] for r in json.loads(raw) if r['group']=='pilot'}
    assert allowed == {r['id'] for r in pilot['rows']}
    return [r for r in pilot['rows'] if r['status']=='diagnostic']


def metrics(pred, ref, mask=frozenset()):
    p, r = ({pair for pair in s if mask.isdisjoint(pair)} for s in (pred, ref))
    hits = len(p & r)
    return dict(predicted=len(p), reference=len(r), shared=hits, exact=p==r,
                sensitivity=hits/len(r) if r else None, precision=hits/len(p) if p else None,
                f1=2*hits/(len(p)+len(r)) if p or r else None, distance=len(p ^ r))


def score(row):
    seq = row['seq']
    ref = set(map(tuple, row['pairs']))
    fc = predict(seq)
    db, mfe = fc.mfe()
    assert abs(fc.eval_structure(db)-mfe) < .001
    result = dict(id=row['id'], type=row['type'], state=row['state'], db=db,
                  mfeKcal=round(mfe,2), metrics=metrics(pairs(db),ref))
    if row['id']=='1DB6':
        result['mask4and18'] = metrics(pairs(db),ref,{4,18})
    orders = candidates(predict(seq), 1)
    result['count'] = len(orders['energy'])
    if result['count'] > 200:
        result['limit'] = True
    else:
        result['ranks'] = {name:next((i for i,s in enumerate(order,1) if pairs(s)==ref),None)
                           for name,order in orders.items()}
    return result


if __name__ == '__main__':
    if not __debug__ or RNA.__version__ != '2.8.0':
        raise RuntimeError('Assertions and ViennaRNA 2.8.0 required')
    rows = load()
    if len(sys.argv)==2:
        chemistry = sys.argv[1]
        loader = {'DNA': RNA.params_load_DNA_Mathews2004, 'RNA': RNA.params_load_RNA_Turner2004}
        assert loader[chemistry]()
        print(json.dumps([score(r) for r in rows if r['type']==chemistry]))
    else:
        results = []
        for chemistry in ('DNA','RNA'):
            results.extend(json.loads(subprocess.check_output([sys.executable,'-B',__file__,chemistry])))
        print(json.dumps(results,indent=2))
