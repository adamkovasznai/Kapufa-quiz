# Ki vagyok? bővítés: a w_*.py játékosait a lib/data.json `who` végére fűzi (v:2 jelöléssel).
# Futtatás a repó gyökeréből: python3 scripts/who/merge.py
import json, os
H = os.path.dirname(__file__)
LV = {'konnyu': 'könnyű', 'kozepes': 'közepes', 'nehez': 'nehéz', 'hardcore': 'hardcore'}
d = json.load(open('lib/data.json'))
d['who'] = [p for p in d['who'] if not p.get('v')]  # újrafuttatható
have = {p['n'] for p in d['who']}
for f, lv in LV.items():
    g = {}; exec(open(os.path.join(H, f'w_{f}.py'), encoding='utf-8').read(), g)
    for n, fl, na, po, e, c in g['W']:
        assert n not in have, n; assert len(c) == 5, n
        have.add(n)
        d['who'].append({'n': n, 'l': lv, 'c': c, 'f': fl, 'na': na, 'po': po, 'e': e, 'v': 2})
json.dump(d, open('lib/data.json', 'w'), ensure_ascii=False)
from collections import Counter
print(len(d['who']), Counter(p['l'] for p in d['who'] if not p.get('x')))
