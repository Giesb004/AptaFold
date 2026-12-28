"""Small independent edge cases for the integrated report."""
import unittest
from phase5 import family, matched, summary
from phase5_worker import RANKS, score


class Metrics(unittest.TestCase):
    def test_limit(self):
        self.assertEqual(score(['.....']*201, '.....')[0], 'limit')
        self.assertEqual(score(['.....']*200, '.....')[0], 'ok')

    def test_rank_and_pairs(self):
        self.assertEqual(score(['((...))', '(.....)'], '(.....)')[:-1],
                         ['ok', 2, 2, 2, 1, 1])
        self.assertEqual(score(['.....'], '(...)')[2], 0)

    def test_undefined_and_missing(self):
        row = dict(count=1, rank=1, ref=0, f1=None, precision=None, sensitivity=None, distance=0)
        result = summary({'a':row, 'b':None}, ['a','b'])
        self.assertEqual((result['n'], result['limit'], result['exactEmpty']), (1,1,1))
        self.assertIsNone(result['f1'])
        self.assertEqual(result['f1N'], 0)
        self.assertEqual(result['top10'], 1)
        self.assertEqual(summary({'a':None}, ['a'])['n'], 0)

    def test_matched(self):
        methods = {}
        for rank in RANKS:
            methods['window1-'+rank] = dict(a=dict(count=1, rank=0), b=dict(count=2, rank=1))
            methods['window2-'+rank] = dict(a=dict(count=6, rank=6), b=None)
        rows = list(matched('test', methods, ['a','b']))
        self.assertEqual(rows[2]['n'], 1)
        self.assertEqual(rows[2]['gained'], 0)
        self.assertEqual(rows[3]['gained'], 1)
        self.assertEqual(rows[4]['lost'], 0)

    def test_groups(self):
        self.assertEqual(family('CSL1'), family('SL1'))
        self.assertEqual(family('Apt5.1-24'), family('Apt5'))


if __name__ == '__main__':
    unittest.main()
