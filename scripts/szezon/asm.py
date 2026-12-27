import json,sys,re
sys.path.insert(0,'.')
from sq import *
NS=json.load(open('data/ns.json'));NAT=json.load(open('data/nat.json'));I=json.load(open('data/info.json'))
for a in ('data/nat2.json',):
    try: NAT.update(json.load(open(a)))
    except Exception: pass
P={};S={}
def add(pid,name,t,b,l,po):
    if pid not in P: P[pid]=dict(n=name,t=t,b=(b or '')[:10],l=int(l),po=[q for q in (po or '').split(',') if q],xp=[],k=[])
    return pid
def clean(t): return re.sub(r'\s*\(.*?\)$','',t)
def match(name,ids):
    w=nz(name).split();h=[p for p in ids if nz(P[p]['n'])==nz(name) or nz(clean(P[p]['t']))==nz(name)]
    h=h or [p for p in ids if set(w)<=set(nz(P[p]['n']+' '+P[p]['t']).split())]
    h=h or [p for p in ids if w[-1] in nz(P[p]['n']+' '+P[p]['t']).split()]
    return h
un=[]
for (n,y),src in sorted(T.items()):
    s=raw(title(n,y));q,tn=squad(n,y);tp={nz(a) for a in tpl(s)};L={nz(a) for a in links(s)};ids=set();out=set()
    for p,x in q.items():
        a=x.get('a');add(p,x['n'],x.get('t',x['n']),x.get('b'),x['l'],x.get('po'))
        age=y-int(x['b'][:4]) if x.get('b') else 25
        ok=x['tp'] if tn>=20 else (int(a)>0 if a is not None else int(x['l'])>=22 or not x['full']) 
        (ids if ok and age>=17 and age<45 and not (a=='0' and not x['tp']) else out).add(p)
    for t in ([a for a in tpl(s)] if tn else [])+[a for a in NS[n] if nz(a) in L]:
        x=I.get(t)
        if not x: continue
        age=y-int(x['b'][:4]) if x.get('b') else 0
        if not 17<=age<=42: continue
        add(x['p'],clean(t),t,x.get('b'),x['l'],x.get('po'))
        if t in NS[n] and nz(t) not in tp and x['p'] not in ids and (tn>=20 or not 19<=age<=36): continue
        ids.add(x['p'])
    for nm,pos in XI.get(('bl',n,y),[]):
        h=match(nm,ids) or match(nm,out) or [p for p in P if nz(P[p]['n'])==nz(nm) or nz(clean(P[p]['t']))==nz(nm)]
        if len(h)>1: h=sorted(h,key=lambda p:-P[p]['l'])[:1]
        if not h:
            c0=[t for t in I if nz(clean(t))==nz(nm)]
            c0.sort(key=lambda t:-int(I[t]['l']))
            if c0: x=I[c0[0]];h=[add(x['p'],clean(x['t']),x['t'],x.get('b'),x['l'],x.get('po'))]
        if not h: un.append((n,y,nm,pos));continue
        ids.add(h[0]);P[h[0]]['xp'].append(pos);P[h[0]].setdefault('xn',nm)
    S[f'{n}|{y}']=sorted(ids)
for c,n,y in W:
    ids=set()
    for t,pos in NAT[f'{c}|{n}|{y}']:
        x=I.get(t)
        if not x: un.append((n,y,t,pos));continue
        add(x['p'],clean(t),t,x.get('b'),x['l'],x.get('po'));ids.add(x['p'])
    for nm,pos in XI.get((c,n,y),[]):
        h=match(nm,ids)
        if not h: un.append((n,y,nm,pos));continue
        P[h[0]]['xp'].append(pos);P[h[0]].setdefault('xn',nm);ids.add(h[0])
    S[f'{n}|{y}|{c}']=sorted(ids)
from addm import ADD,MANR
for k,L in ADD.items():
    n=k.split('|')[0]
    for a in L:
        h=[p for p,rs in D[n].items() if any(nz(x['n'])==nz(a) or nz(clean(x.get('t','')))==nz(a) for x in rs)]
        if h:
            p=max(h,key=lambda p:int(D[n][p][0]['l']));x=D[n][p][0];add(p,x['n'],x.get('t',x['n']),x.get('b'),x['l'],x.get('po'))
        else:
            h=[p for p in P if nz(P[p]['n'])==nz(a) or nz(clean(P[p]['t']))==nz(a)]
            if h: p=max(h,key=lambda p:P[p]['l'])
            elif a in MANR: p=add('man/'+a,a,a,str(MANR[a][0]),45,'')
            else: print('HOZZÁADÁS SIKERTELEN',k,a);continue
        if p not in S[k]: S[k]=S[k]+[p]
use=set(sum(S.values(),[]));P={k:v for k,v in P.items() if k in use}
for k,v in S.items():
    for p in v: P[p]['k'].append(k)
json.dump([P,S],open('data/asm.json','w'),ensure_ascii=False)
if __name__=='__main__':
    print(len(P),len(S),sum(map(len,S.values())));print('NEM TALÁLT',un)
    ln=sorted((len(v),k) for k,v in S.items());print(ln[:14],ln[-8:])
    from collections import Counter;print(Counter(q for v in P.values() for q in v['po']).most_common(25));print('poszt nélkül',sum(1 for v in P.values() if not v['po'] and not v['xp']))
