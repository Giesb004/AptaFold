"""Integrity checks, no additional model predictions."""
from copy import deepcopy
import unittest

from annotate import ROOT, read, validate
from freeze import crossing
from evaluate import load, metrics


class Audit(unittest.TestCase):
    def setUp(self):
        self.rows = read(ROOT/'registry.json')

    def test_leakage(self):
        validate(self.rows, set())
        for field in ('family', 'doi', 'sha256'):
            rows = deepcopy(self.rows)
            reserve = next(r for r in rows if r['group']=='reserve')
            reserve[field] = rows[0][field]
            with self.assertRaises(ValueError):
                validate(rows, set())
        with self.assertRaises(ValueError):
            validate(self.rows, {'7QB3'})

    def test_ligand(self):
        self.rows[0]['state'] = 'bound'
        with self.assertRaises(ValueError):
            validate(self.rows, set())

    def test_crossing(self):
        self.assertTrue(crossing([(1,6),(3,8)]))
        self.assertFalse(crossing([(1,9),(3,7),(10,15)]))
        self.assertEqual({r['id'] for r in load()}, {'7QB3','1DB6','2JWV'})

    def test_mask(self):
        result = metrics({(1,9),(2,8)}, {(1,9),(2,7)}, {2})
        self.assertEqual(result['predicted'], 1)
        self.assertEqual(result['reference'], 1)
        self.assertEqual(result['distance'], 0)
        self.assertIsNone(metrics(set(),set())['f1'])


if __name__ == '__main__':
    unittest.main()
