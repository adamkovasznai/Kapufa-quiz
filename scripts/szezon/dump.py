import json,sys
from collections import Counter
sys.path.insert(0,'.')
P,S=json.load(open('data/asm.json'))
def grp(v):
    x=Counter(v['xp']);p=v['po']
    if 'Q201330' in p or x['GK']: return 'GK'
    if any(q in p for q in('Q90173132',)) or any(k in x for k in('RB','LB','RWB','LWB')): return 'FB'
    if any(q in p for q in('Q336286','Q268258','Q1489923')) or 'CB' in x or 'DF' in x: return 'CB'
    if any(q in p for q in('Q8025128','Q11681748','Q1369558','Q114358158')) or any(k in x for k in('RW','LW','RM','LM')): return 'W'
    if 'Q280658' in p or 'CF' in x: return 'ST'
    return 'M'
sel=lambda v:v['xp'] or v['l']>=38 or (len(v['k'])>=3 and v['l']>=30)
if __name__=='__main__':
    for g in sys.argv[1:]:
        L=sorted([v for v in P.values() if sel(v) and grp(v)==g],key=lambda v:-v['l'])
        print('##',g,len(L));print('; '.join(f"{v['n']} {v['b'][2:4]}" for v in L))
