"""Extract diagnostic contact proxies only from pinned local wwPDB entries."""
from collections import Counter
import csv, math, sys, pathlib, hashlib
import json
contacts = {'GC':[('O6','N4'),('N1','N3'),('N2','O2')],
            'AU':[('N6','O4'),('N1','N3')], 'GU':[('O6','N3'),('N1','O2')]}
def read(path,chain):
    seq='';models=[];m={}
    for l in path.read_text().splitlines():
        if l.startswith('SEQRES') and l[11]==chain:
            seq+=''.join(x[-1] for x in l[19:].split())
        if l.startswith('ATOM  ') and l[21]==chain and l[16] in ' A':
            m.setdefault(l[22:27],{})[l[12:16].strip()]=tuple(float(l[i:i+8]) for i in (30,38,46))
        if l.startswith('ENDMDL') and m:models.append(list(m.values()));m={}
    if m:models.append(list(m.values()))
    assert models and all(len(m)==len(seq) for m in models)
    counts=Counter()
    for m in models:
        for i,a in enumerate(seq):
            for j in range(i+4,len(seq)):
                k=(a+seq[j]).replace('T','U')
                x,y=m[i],m[j]
                if k not in contacts:k=k[::-1];x,y=y,x
                if k in contacts and 9 <= math.dist(x["C1'"],y["C1'"]) <= 12 and sum(math.dist(x[u],y[v])<=3.5 for u,v in contacts[k])>=2:
                    counts[i+1,j+1]+=1
    ref={p for p,n in counts.items() if n*2>=len(models)}
    degree=Counter(i for p in ref for i in p)
    return seq,len(models),{(i,j) for i,j in ref if degree[i]==degree[j]==1}

# id, family, structural stratum, context
development = [
 ('1AC7','atccta','hairpin','solution'),
 ('1JVE','gaa','hairpin','solution'),
 ('1D16','z-stem','hairpin','Z-DNA crystal'),
 ('1ZIH','gcaa','hairpin','solution'),
 ('1F7Y','16s-s15','junction','protein complex'),
 ('1AW4','amp-dna','aptamer','AMP complex'),
 ('1EHT','theophylline','aptamer','theophylline complex'),
 ('1RAW','amp-rna','aptamer','AMP complex')]
heldout = [('1ZHU','gca-single','short-loop','one-base loop outside normal domain'),
           ('1F9L','p5abc','hairpin','cobalt hexammine complex')]
def extract(row):
    code,family,complexity,context=row
    chain='B' if code=='1F7Y' else 'A'
    path=pathlib.Path(sys.argv[1])/(code+'.pdb')
    seq,n,ref=read(path,chain)
    assert ('U' in seq) ^ ('T' in seq)
    return dict(id=code,chain=chain,family=family,complexity=complexity,
        context=context,seq=seq,type='DNA' if 'T' in seq else 'RNA',
        reference='contact-proxy', pairs=sorted(ref), models=n,
        source='https://www.rcsb.org/structure/'+code,
        sha256=hashlib.sha256(path.read_bytes()).hexdigest())
if __name__ == '__main__':
    for name,rows in [('development',development),('heldout',heldout)]:
        print(name,json.dumps(list(map(extract,rows))))
