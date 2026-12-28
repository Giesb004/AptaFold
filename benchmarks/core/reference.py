"""Generate temporary native controls, no parameter tables in the output."""
from hashlib import sha256
import json
from pathlib import Path
import random
import sys
import RNA

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'literature'))
from cortisol.cohort import load
from ranking import predict, pairs


def cases(source):
    for r in json.loads((ROOT/'literature/results.json').read_text())['rows']:
        yield 'A', r['id'], r['seq'], r['db']
    rows = load(source)
    chosen = sorted(range(len(rows)), key=lambda i: sha256(rows[i][0].encode()).digest())[:100]
    for i in chosen:
        seq, db, _ = rows[i]
        yield 'B100', str(i+1), seq, db


def reference(group, key, seq, ref, temp, salt):
    fc = predict(seq, temp, salt)
    db, mfe = fc.mfe()
    fc.exp_params_rescale(mfe)
    _, ensemble = fc.pf()
    bpp = fc.bpp()
    md = RNA.md()
    assert md.pf_smooth == 1
    md.temperature, md.salt, md.dangles, md.pf_smooth = temp, salt, 2, 0
    control = RNA.fold_compound(seq, md)
    control.exp_params_rescale(mfe)
    _, unsmoothed = control.pf()
    raw = control.bpp()
    return dict(unsmoothed=unsmoothed,
                rawBpp=[raw[i][j] for i in range(1,len(seq)+1) for j in range(i+1,len(seq)+1)],
                group=group, key=key, seq=seq, ref=ref, db=db, mfe=round(mfe,2),
                fixed=round(fc.eval_structure(ref),2), ensemble=ensemble,
                bpp=[bpp[i][j] for i in range(1,len(seq)+1) for j in range(i+1,len(seq)+1)])


def motifs(temp, salt):
    rng = random.Random(562)
    # Construct legal test geometries without reference to predicted energies.
    patterns = ['('*1+'.'*k+')' for k in (3,4,5,6,30,31,50,98)]
    patterns += ['('+'.'*a+'(...)'+'.'*b+')' for a in range(6) for b in range(6)]
    patterns += ['('+'.'*a+'(...)'+'.'*(30-a)+')' for a in (0,1,7,30)]
    patterns += ['((...)(...))', '(.(...)..(...)(...).)', '.(...)(...).', '(...).(...)']
    for db in patterns:
        for _ in range(8):
            seq = list(rng.choices('ACGT', k=len(db)))
            for i,j in sorted(pairs(db)):
                seq[i-1], seq[j-1] = rng.choice(['CG','GC','AT','TA','GT','TG'])
            seq = ''.join(seq)
            fc = predict(seq,temp,salt)
            yield [seq,db,round(fc.eval_structure(db),2)]


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    assert RNA.__version__ == '2.8.0' and RNA.params_load_DNA_Mathews2004()
    rows = list(cases(sys.argv[1]))
    for temp in (25,37):
        for salt in (1,1.021):
            md = RNA.md()
            md.temperature, md.salt = temp,salt
            p = RNA.param(md)
            assert md.dangles == 2 and RNA.GASCONST == 1.98717
            assert p.SaltStack == p.SaltMLbase == p.SaltMLintern == 0
            assert p.SaltMLclosing == int(salt == 1)
            assert not any(p.SaltLoop)
            assert all(RNA.salt_loop_int(k,salt,temp+273.15,md.backbone_length)==0
                       for k in range(1,101))
            print(json.dumps(dict(temp=temp,salt=salt, motifs=list(motifs(temp,salt)),
                                  rows=[reference(*r,temp,salt) for r in rows])))
