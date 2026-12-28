"""Extract the DNA part of Table 1, Kuznetsov et al. (2008), locally."""
import hashlib
import html
import json
from pathlib import Path
import re
import sys
import RNA


def cells(row):
    return [html.unescape(re.sub('<[^>]+>', '', x)).strip()
            for x in re.findall(r'<t[dh]\b[^>]*>(.*?)</t[dh]>', row, re.S)]


def measurements(source):
    text = Path(source).read_text()
    if '10.1093/nar/gkm1083' not in text:
        raise ValueError('Expected PMC2275088')
    table, = [t for t in re.findall(r'<table\b.*?</table>', text, re.S) if 'Loop Size' in t]
    rows = [cells(row) for row in re.findall(r'<tr\b.*?</tr>', table, re.S)]
    if not all(name in label for name, label in zip(
            ['DNA, 2.5 mM MgCl2', 'DNA, 33.3 mM MgCl2', 'DNA, 100 mM NaCl'], rows[0][2:], strict=True)):
        raise ValueError('Unexpected buffer order')
    result = []
    for row in rows[3:]:
        if len(row) != 9:
            raise ValueError('Unexpected table format')
        for index, buffer in [(3, 'mg2.5'), (5, 'mg33.3'), (7, 'na100')]:
            if row[index] != '−':
                result.append([int(row[0]), buffer, float(row[index]),
                               float(row[index+1].replace('−', '-'))])
    digest = hashlib.sha256(json.dumps(result, separators=(',', ':')).encode()).hexdigest()
    if digest != '86d578183dd9c1e0415a42ae92150d292ddc2910df5e66f1f26947ca05bc095b':
        raise ValueError('Check Table 1 values: ' + digest)
    return result


if __name__ == '__main__':
    data = measurements(sys.argv[1])
    if RNA.__version__ != '2.8.0' or not RNA.params_load_DNA_Mathews2004():
        raise RuntimeError('Expected ViennaRNA 2.8.0 DNA Mathews 2004')
    controls = {}
    for temp in range(20, 81):
        md = RNA.md()
        md.temperature, md.salt, md.dangles = temp, 0.1, 2
        controls[temp] = {}
        for n, buffer, _, _ in data:
            if buffer != 'na100':
                continue
            fc = RNA.fold_compound('CGGATAA'+'T'*n+'TTATCCG', md)
            db = '('*7 + '.'*n + ')'*7
            controls[temp][n] = [round(fc.eval_structure(db), 2), round(fc.mfe()[1], 2)]
    print(json.dumps(dict(data=data, controls=controls)))
