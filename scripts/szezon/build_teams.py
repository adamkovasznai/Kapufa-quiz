import json,sys
sys.path.insert(0,'.')
from teams import C,CH
add={'e':'Arsenal','s':'Barcelona','i':'Inter','g':'Bayern München','f':'Paris Saint-Germain'}
T={}
for l,v in CH.items():
    for i,n in enumerate(v.split(',')+[add[l]]):
        if n: T.setdefault((n,2001+i),set()).add('b')
src=open('../../lib/finals.js',encoding='utf-8').read().split('const DATA = `')[1].split('`')[0].strip().split('\n')
XI={}
for l in src:
    k,*ts=l.split('#');y=int(k[2:])
    if y<2000: continue
    for t in ts:
        n,co,xi=t.split('|')
        XI[(k[:2],n,y)]=[tuple(p.split('=')[::-1]) for p in xi.split(';')]
        if k[:2]=='bl': T.setdefault((n,y),set()).add('d')
W=[('eb','Franciaország',2000),('eb','Görögország',2004),('eb','Spanyolország',2008),('eb','Spanyolország',2012),('eb','Portugália',2016),('eb','Olaszország',2020),('eb','Spanyolország',2024),('vb','Brazília',2002),('vb','Olaszország',2006),('vb','Spanyolország',2010),('vb','Németország',2014),('vb','Franciaország',2018),('vb','Argentína',2022),('vb','Spanyolország',2026)]
def title(n,y): return (f'1999–2000' if y==2000 else f'{y-1}–{y%100:02d}')+f' {C[n][1]} season'
if __name__=='__main__':
    from w import raw
    k,m=int(sys.argv[1]),int(sys.argv[2])
    L=[title(*t) for t in sorted(T)]+[f'{"UEFA Euro "+str(y) if c=="eb" else str(y)+" FIFA World Cup"} squads' for c,_,y in W]
    if k==0: print(len(T),len(L))
    for t in L[k::m]:
        s=raw(t)
        if len(s)<4000: print('RÖVID',t,len(s))
