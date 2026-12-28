"""Generate native low-salt controls separately from the original grid."""
import json
import sys
import RNA
from reference import cases, motifs, reference

if not __debug__ or RNA.__version__ != '2.8.0' or not RNA.params_load_DNA_Mathews2004():
    raise RuntimeError('Require assertions and ViennaRNA 2.8.0 Mathews 2004')
rows = list(cases(sys.argv[1]))
for temp in (25, 37):
    for salt in (0.05, 0.147, 0.15):
        md = RNA.md()
        md.temperature, md.salt = temp, salt
        p = RNA.param(md)
        assert (md.saltMLLower, md.saltMLUpper) == (6, 24)
        terms = dict(stack=p.SaltStack, slope=p.SaltMLbase, intercept=p.SaltMLclosing,
                     loop=[RNA.salt_loop_int(n, salt, temp+273.15, md.backbone_length)
                           for n in range(101)])
        print(json.dumps(dict(temp=temp, salt=salt, terms=terms,
                              motifs=list(motifs(temp, salt)),
                              rows=[reference(*r, temp, salt) for r in rows])), flush=True)
