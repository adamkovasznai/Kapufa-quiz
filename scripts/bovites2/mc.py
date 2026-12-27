import json,random,collections,sys
sys.path.insert(0,'/tmp/w')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): from quiz import Bank,az,Az,yb,NEW,M,D,NOART
from lib import nrm
NOART.clear(); random.seed(77)
K=json.load(open('k3info.json')); info={n:[v[0],'nehéz' if v[1]=='hardcore' else v[1]]+v[2:] for n,v in K.items()}
W={w['n']:w for w in D['who']}
ex=[q for l in M['mc'].values() for q in l]+[q for t in M['mct'].values() for l in t['lv'].values() for q in l]
B={l:Bank(ex) for l in('könnyű','közepes','nehéz')}
OK=M['tr']+M['tp']+json.load(open('n_tr.json'))
rows={}
for L in OK:
    for r in L['rows']: rows[(r['n'],r['y'])]=r
def cl(n): return {nrm(c) for c,_ in info[n][0]} if n in info else None
fr=collections.Counter(r['from'] for r in rows.values()); to=collections.Counter(r['to'] for r in rows.values())
BIG=[c for c,k in (fr+to).most_common(45)]
al={}
for w in W.values(): w['l']='nehéz' if w['l']=='hardcore' else w['l']
def lev(n): return info[n][1] if n in info else None
for (n,y),r in sorted(rows.items()):
    l=lev(n)
    if not l: continue
    mine=cl(n)|{nrm(r['from']),nrm(r['to'])}
    base=[c for c in BIG if not any(nrm(c) in m or m in nrm(c) for m in mine)]
    if nrm(r['from']) in {nrm(c) for c in BIG}: B[l].add('honnan',f"Honnan igazolt {n} {az(r['to'])} csapatához {yb(y)}?",r['from'],base,f"{az(r['from'])[0].upper()+az(r['from'])[1:]} volt az előző klubja, az ár {str(r['fee']).replace('.',',').removesuffix(',0')} millió euró volt.")
    B[l].add('hova',f"Melyik klub vette meg {n} játékjogát {yb(y)} {az(r['from'])} csapatától?",r['to'],[c for c in base if c in to],f"{az(r['to'])[0].upper()+az(r['to'])[1:]} {str(r['fee']).replace('.',',').removesuffix(',0')} millió eurót fizetett.")
for n,v in info.items():
    cs=[c for c,a in v[0] if a and a>=5]; mine=cl(n)
    raw=nrm(json.dumps(W.get(n,{}).get('c',''),ensure_ascii=False))
    base=[c for c in BIG[:26] if not any(nrm(c) in m or m in nrm(c) for m in mine) and nrm(c) not in raw]
    if len(cs)>=3 and len(base)>5: B[v[1]].add('nem',f'Melyik klub felnőttcsapatában NEM játszott {n}?',random.choice(base),random.sample(cs,3),f"{n} klubjai többek között: {', '.join(cs[:6])}.")
pc=collections.defaultdict(set)
for n,v in info.items():
    for c,a in v[0]:
        if a and a>=10: pc[c].add(n)
pairs=[(a,b) for i,a in enumerate(BIG[:24]) for b in BIG[:24][i+1:] if a in pc and b in pc]
for a,b in pairs:
    both=[n for n in pc[a]&pc[b]]
    for l in B:
        c=[n for n in both if lev(n)==l]
        if not c: continue
        n=random.choice(c); e=set(W[n]['e']) if n in W and W[n].get('e') else set()
        o=[m for m in (pc[a]^pc[b]) if lev(m)==l and not(nrm(a) in cl(m) and nrm(b) in cl(m)) and m in W and set(W[m].get('e',[]))&e]
        if len(o)<3: continue
        B[l].add('mindkettő',f'Ki játszott {az(a)} és {az(b)} csapatában is?',n,random.sample(o,3),f"{n} klubjai többek között: {', '.join(c for c,_ in info[n][0][:6])}.")
nas=collections.Counter(w['na'] for w in D['who'] if w.get('na'))
top=[k for k,_ in nas.most_common(28)]
for n,w in W.items():
    if w.get('v')==4 and w.get('na') and w['na']!='magyar' and w['l']!='könnyű' and nas[w['na']]<45 and w['na'] in nas: B[w['l'] if w['l'] in B else 'nehéz'].add('nemzet',f'Milyen nemzetiségű {n}?',w['na'],[k for k in top if k!=w['na']],f"{n} {w['na']} {w.get('po') or 'játékos'}.")
for L in OK:
    if L['id'].endswith('_in') and len(L['rows'])==10:
        c=L['rows'][0]['to']; r=L['rows']
        if all(x['to']==c for x in r) and r[0]['fee']-r[1]['fee']>1.5: B[L['d'] if L['d']!='könnyű' else 'könnyű'].add('rekord',f'Kiért fizette a legtöbbet {az(c)} 2000 és 2025 nyara között?',r[0]['n'],[x['n'] for x in r[1:6]],f"{r[0]['n']} ({r[0]['y']}): {str(r[0]['fee']).replace('.',',')} millió euró.")
old,drop,nw=json.load(open('n_nat.json')); ch={x['id'] for x in old}
cur=[x for x in M['nat'] if x['id'] not in ch and x['id'] not in drop]+old+nw
for L in cur:
    if L['id'] in('nat_brazil_fr1','nat_mali_fr1','nat_colomb_gb1'): continue
    r=L['rows']
    if r[0]['v']-r[1]['v']>=3 and 'bajnoki gól' in L['sub']: B[L['d'] if L['d'] in B else 'nehéz'].add('gól',f"{L['title']}: ki szerezte a legtöbb bajnoki gólt 2000 és 2025 között?",r[0]['n'],[x['n'] for x in r[1:5]],f"{r[0]['n']} {r[0]['v']} gólt szerzett.")
out={l:B[l].take(90) for l in B}
json.dump(out,open('n_mc.json','w'),ensure_ascii=False)
for l in out:
    print(l,len(out[l]),{k:len(v) for k,v in B[l].q.items()})
    for q in random.sample(out[l],16): print('  ',q['q'],'→',q['a'],q['w'],'|',q['x'])
