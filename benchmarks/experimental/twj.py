"""TWJ11 and TWJ1 branch geometry from two pinned wwPDB files."""
import hashlib
import json
import math
from pathlib import Path
import statistics
import sys

def midpoint(m, a, b):
    return tuple((x+y)/2 for x, y in zip(m[a], m[b]))


def geometry(path, digest, count):
    raw = Path(path).read_bytes()
    if hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError('Unexpected PDB file')
    models = []
    sequence = []
    for line in raw.decode('ascii').splitlines():
        if line.startswith('SEQRES'):
            sequence.extend(x[1] for x in line[19:].split())
        if line.startswith('MODEL '):
            models.append({})
        if line.startswith('ATOM  ') and line[12:16].strip() == "C1'" and line[21] == 'A':
            i = int(line[22:26])
            if i in models[-1] or line[19] != sequence[i-1]:
                raise ValueError('Ambiguous atom or sequence mismatch')
            models[-1][i] = tuple(float(line[j:j+8]) for j in (30, 38, 46))

    if len(models) != count or any(len(m) != 36 for m in models):
        raise ValueError('Incomplete PDB ensemble')


    def distance(pair):
        ends = {'A': (8, 17), 'B': (18, 27), 'C': (7, 30)}
        values = [math.dist(*(midpoint(m, *ends[k]) for k in pair)) for m in models]
        return [round(f(values), 3) for f in (min, statistics.median, max)]


    return dict(sequence=''.join(sequence), models=len(models),
                midpointAngstrom={k: distance(k) for k in ['AC', 'AB', 'BC']})


print(json.dumps({
    "1SNJ": geometry(sys.argv[1], '8d420a5f5225e0cf87ae61d89e755ff0502a662ec13e756009369294a25803ad', 12),
    "1EZN": geometry(sys.argv[2], '29f218991fa8b78a8c28fd29c0337d16d12c4b75a0be0a7ad2e175571d79ee44', 26)
}))
