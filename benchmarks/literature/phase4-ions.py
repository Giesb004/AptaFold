"""Standalone historical sensitivity calculation, never added to ViennaRNA.
Fornace et al. (2020) supporting information S1.2, equations S5-S8.
"""
import csv
from math import isclose, isfinite, log, sqrt
from pathlib import Path


def salt_term(temp_c, monovalent_m, magnesium_m):
    """Published DNA model contrast from 1 M monovalent, 0 M Mg, kcal/mol per pair."""
    if not all(isfinite(x) for x in (temp_c, monovalent_m, magnesium_m)):
        raise ValueError('Non-finite condition')
    if not (0.05 <= monovalent_m <= 1 and 0 <= magnesium_m <= 0.2):
        raise ValueError('Outside S7-S8')
    if temp_c not in (25, 37):
        raise ValueError('Only the two benchmark temperatures are assessed')
    return -0.114 * log(monovalent_m + 3.3 * sqrt(magnesium_m)) * (temp_c + 273.15) / 310.15


def check():
    for t in (25, 37):
        assert salt_term(t, 1, 0) == 0
        assert salt_term(t, .05, 0) > salt_term(t, .05, .2)
        assert isclose(salt_term(t, .147, .001) / (t + 273.15),
                       salt_term(37, .147, .001) / 310.15)
    assert isclose(salt_term(37, .17, .01), .114 * log(2))
    for args in [(25, .049, 0), (25, 1.01, 0), (25, .15, -.001),
                 (25, .15, 1), (25, .15, float('nan')), (0, 1, 0)]:
        try:
            salt_term(*args)
        except ValueError:
            continue
        raise AssertionError(args)


def compare():
    with Path(__file__).with_name('phase4.csv').open() as f:
        rows = list(csv.DictReader(f))
    assert len(rows) == 31 * 4
    import json
    data = json.loads(Path(__file__).with_name('results.json').read_text())
    for temp in (25, 37):
        contrasts = []
        for ref in data['rows']:
            a, b = [x for x in rows if x['id'] == ref['id'] and int(x['tempC']) == temp]
            assert (float(a['saltM']), float(b['saltM'])) == (1, .147)
            count = ref['db'].count('(') - ref['standard'][0]['db'].count('(')
            native = (int(b['gap']) - int(a['gap'])) / 100
            historical = count * salt_term(temp, .147, 0)
            contrasts.append((count, native, historical))
        equal = [n for c,n,h in contrasts if c == 0]
        print(temp, 'equal pair counts', len(equal), 'native nonzero', sum(n != 0 for n in equal),
              'range', min(equal), max(equal))
        print('per pair at 147 mM, Mg 0/1/5 mM',
              [round(salt_term(temp, .147, mg), 6) for mg in (0, .001, .005)])
        print('opposite signs', sum(n*h < 0 for c,n,h in contrasts))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    check()
    compare()
