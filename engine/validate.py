"""Compare the shipped WASM with official ViennaRNA Python bindings."""
import RNA, json,subprocess
assert RNA.__version__=='2.8.0'
for dna in [False,True]:
    (RNA.params_load_DNA_Mathews2004 if dna else RNA.params_load_RNA_Turner2004)()
    for seq in ['GGGGUUUUCCCC','GGGGAAAGGGGAAAACCCCAAACCCC','GGGCAUAAGCCGACGAAAUGUCGGCAAACGGAUCUUCGAAGAUCCGAAAUGCCC','AAAAA']:
        if dna: seq=seq.replace('U','T')
        for temp,salt in [(25,1),(37,1),(25,.15)]:
            md=RNA.md()
            md.temperature=temp
            md.salt=salt
            fc=RNA.fold_compound(seq,md)
            db,e=fc.mfe()
            fc.exp_params_rescale(e)
            _,ensemble=fc.pf()
            c,_=fc.centroid()
            probs=fc.bpp()
            r=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""import {run} from './run.js';import fs from 'node:fs';console.log(JSON.stringify(await run(fs.readFileSync('public/fold.wasm'),process.argv[1])))""",f'{seq} {int(dna)} {temp} {salt}']))
            ss=r['structures']
            print(dna,temp,salt,db,e,ss[0]['e'])
            assert db==ss[0]['db'] and abs(e-ss[0]['e'])<.001
            assert c==ss[1]['db'] and abs(ensemble-r['ensemble'])<.0001
            for i in range(len(seq)):
                for j in range(i+1,len(seq)):
                    assert abs(probs[i+1][j+1]-r['pairs'].get(f'{i}-{j}',0))<.00001
            assert {s.structure for s in fc.subopt_zuker()}=={s['db'] for s in ss[2:]}
            for s in ss:
                assert len(s['db'])==len(seq)
                assert abs(fc.eval_structure(s['db'])-s['e'])<.001
            # Wuchty callback output includes the MFE, including degenerate minima.
            band_md=RNA.md()
            band_md.temperature=temp
            band_md.salt=salt
            band_md.uniq_ML=1
            band_fc=RNA.fold_compound(seq,band_md)
            for delta in [0,100]:
                ref={s.structure:round(s.energy,2) for s in band_fc.subopt(delta)}
                window=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""import {run} from './run.js';import fs from 'node:fs';console.log(JSON.stringify(await run(fs.readFileSync('public/fold.wasm'),process.argv[1])))""",f'{seq} {int(dna)} {temp} {salt} {delta}']))
                assert window['structures'][:2]==ss[:2]
                assert window['pairs']==r['pairs'] and window['ensemble']==r['ensemble']
                got={s['db']:s['e'] for s in window['structures'][2:]}
                assert got==ref,(seq,delta,got,ref)
