import re,json,sys
sys.path.insert(0,'.')
from dump import grp
from sq import nz
P,S=json.load(open('data/asm.json'))
IDX={}
for p,v in P.items():
    IDX[p]=set(nz(v['n']+' '+v['t']+' '+v.get('xn','')).split())
fixm=False;R={};pos=None;no=[];amb=[]
for l in list(open('ratings.txt'))+['#FIX']+list(open('fix.txt')):
    l=l.strip()
    if l=='#FIX': fixm=True;continue
    if l.startswith('['): pos=l[1:-1].split();continue
    for seg in l.split(';'):
        seg=seg.strip()
        if not seg: continue
        m=re.match(r'(\d+) (.*)',seg);r=int(m[1])
        for n in m[2].split(','):
            n=n.strip()
            if n.endswith(' X') or not n: continue
            w=set(nz(n).split());h=[p for p in P if w<=IDX[p]]
            ex=[p for p in h if nz(P[p]['n'])==nz(n)]
            g={'GK':('GK',)}.get(pos[0]) 
            h2=[p for p in h if (grp(P[p])=='GK')==(pos[0]=='GK')]
            h=ex or h2 or h
            if not h: no.append(n);continue
            h.sort(key=lambda p:-P[p]['l'])
            if len(h)>1 and not ex and P[h[1]]['l']>P[h[0]]['l']*.6: amb.append((n,pos[0],[P[x]['n'] for x in h[:3]]))
            p=h[0]
            if p in R and not fixm: R[p]['pos']+= [q for q in pos if q not in R[p]['pos']];R[p]['r']=max(R[p]['r'],r)
            else: R[p]=dict(r=r,pos=list(pos),fx=fixm)
# hosszú tail: a 88 alatti csoportok finomítása ismertség szerint
for p,x in R.items():
    if x['r']<=88 and not x['fx']:
        l=P[p]['l'];x['r']-=0 if l>=62 else 1 if l>=52 else 2 if l>=44 else 3 if l>=36 else 4 if l>=28 else 5
# 2. bővítés: csak azok, akiknek még nincs erejük; a szám a legjobb éveiket jelenti, ismertség szerinti levonás nincs
R0=set(R)
for l in open('ratings2.txt'):
    l=l.strip()
    if l.startswith('['): pos=l[1:-1].split();continue
    for seg in l.split(';'):
        m=re.match(r'\s*(\d+) (.*)',seg)
        for n in m[2].split(','):
            w=set(nz(n).split());h=[p for p in P if w<=IDX[p] and p not in R0 and (grp(P[p])=='GK')==(pos[0]=='GK')]
            ex=[p for p in h if nz(P[p]['n'])==nz(n) or nz(P[p]['t'])==nz(n)];h=ex or h
            if not h: no.append('R2 '+n.strip());continue
            p=max(h,key=lambda p:P[p]['l'])
            R[p]=dict(r=int(m[1]),pos=sorted(set(R.get(p,{}).get('pos',[])+pos),key=lambda q:q!=pos[0]))
for l in open('ovr.txt'):
    n,v=l.strip().rsplit('=',1);v=v.split();h=[p for p in P if nz(P[p]['n'])==nz(n) or nz(P[p].get('xn',''))==nz(n)]
    if not h: no.append('OVR '+n);continue
    h=max(h,key=lambda p:P[p]['l']);R[h]=dict(r=int(v[0]),pos=v[1].split(',') if len(v)>1 else (R[h]['pos'] if h in R else ['CM']))
json.dump(R,open('data/rate.json','w'))
if __name__=='__main__':
    print(len(R));print('NINCS',[n for n in no if n[:2] in('OV','R2') or n in open('fix.txt').read()]);
    for r in range(98,86,-1): print(r,'; '.join(P[p]['n']+' '+'/'.join(x['pos']) for p,x in R.items() if x['r']==r))
    from dump import sel
    for g in ('GK','CB','FB','W','ST','M'):
        print(g,'; '.join(v['n'] for p,v in sorted(P.items(),key=lambda z:-z[1]['l']) if p not in R and grp(v)==g and (sel(v))))
