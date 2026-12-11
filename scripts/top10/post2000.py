# 3 klubos TOP 10: csak a 2000/01-es idénytől lejátszott meccsek számítanak (Ádám, 2026-12-11).
# Előtte: a /tmp/perf.csv-ből (Transfermarkt player_performances) A2 = játékos x klub meccsek 2000/01-től, MINY = első idény a klubnál -> /tmp/t3/a2000.pkl.
# A 2000 után kezdődő, még aktív játékosoknál a régi (frissebb) lista-szám marad, ha nagyobb. A Transfermarktból hiányzóknál MAN2 (Wikipédia idénytáblázat).
import pickle,json
D=pickle.load(open('/tmp/t3/db.pkl','rb'));P,A,TN,LAST,ACT,ID=D['P'],D['A'],D['TN'],D['LAST'],D['ACT'],D['ID']
Z=pickle.load(open('/tmp/t3/a2000.pkl','rb'));A2=Z['A2']
exec(open('/tmp/t3/top.py').read().split("if __name__")[0])
src=open('scripts/top10/mk_sets.py').read(); exec(src[src.index('FIX='):src.index('W=')])
def nm(n): n=n.replace('‎','').strip(); return FIX.get(n,n)
def top2k(base,others):
    b=ID[CL[base]]; o=[ID[CL[x]] for x in others]; R=[]
    for p,a in A2.items():
        if b in a and any(t in a for t in o):
            ap={base:a[b]}; [ap.__setitem__(x,a[t]) for x,t in zip(others,o) if t in a]
            R.append((nm(P.get(p,p)),ap,sum(ap.values()),bool(set(ACT.get(p,[]))&set([b]+o)),p))
    R.sort(key=lambda x:-x[2]); return R
MINY=Z['MINY']
def key(r): return r['t'] if isinstance(r['t'],int) else int(str(r['t']).split('–')[-1])
def cand(s, MAN2):
    b,o=s['base'],s['others']; old={r['n']:r for r in s['rows']}
    R={}; nontm=[]
    for n,a,t,act,p in top2k(b,o):
        a=dict(a); f=[]
        for c in list(a):
            st=MINY.get(p,{}).get(ID[CL[c]],0)
            if st>=2000 and n in old and c in old[n]['a'] and isinstance(old[n]['a'][c],int) and old[n]['a'][c]>a[c]: a[c]=old[n]['a'][c]
            if st<2000: f.append(c)
        note=[]
        if f: note.append('csak a 2000/01-től lejátszott meccsek ('+', '.join(f)+')')
        if act: note.append('aktív, azóta nőhetett')
        if len(a)==3: note.append('mindhárom klub')
        R[n]=dict(n=n,a=a,t=sum(a.values()),f='; '.join(note) or None)
    for r in s['rows']:
        if r['n'] not in R and r['n'] not in MAN2: nontm.append((r['n'],r['a']))
    for n,(a,f) in MAN2.items(): R[n]=dict(n=n,a=a,t=sum(a.values()),f=f)
    L=sorted(R.values(),key=lambda r:-key(r))
    return L,nontm
WK='Wikipédia idénytáblázat, 2000/01-től'
MAN2={'milan':{'Klaas-Jan Huntelaar':({'AC Milan':30,'Ajax':257},WK)},
 'spurs':{'Christian Ziege':({'Tottenham Hotspur':55,'Liverpool':32},WK)},
 'x_monacbarman':{'Ludovic Giuly':({'Monaco':165,'Barcelona':124},WK+' (a 2000 előtti monacói idények levonva)')},
 'x_fioremanint':{'Sébastien Frey':({'Fiorentina':216,'Inter':38},WK+' (az 1998/99-es inters idény levonva)')},
 'x_marsearsche':{'Sylvain Wiltord':({'Marseille':14,'Arsenal':175},'Wikipédia karrier-táblázat (minden meccs 2000 utáni)')},
 'x_interreaman':{'Wesley Sneijder':({'Inter':116,'Real Madrid':66},'Wikipédia karrier-táblázat (minden meccs 2000 utáni)')},
 'x_laziochefio':{'Stefano Fiore':({'Lazio':95,'Fiorentina':38},'Wikipédia klubösszesítő, bizonytalan: lehet, hogy csak bajnoki meccs')}}
def build(s):
    L,_=cand(s,MAN2.get(s['id'],{}))
    L=[r for r in L if len(r['a'])>=2 and all(v>0 for v in r['a'].values())]
    top=L[:10]
    while len(L)>len(top) and key(L[len(top)])==key(top[-1]): top.append(L[len(top)])
    rk=0;prev=None;rows=[]
    for i,r in enumerate(top):
        if key(r)!=prev: rk=i+1; prev=key(r)
        rows.append(dict(r=rk,n=r['n'],a=r['a'],t=r['t'],f=r['f']))
    return rows,[r['n'] for r in L[len(top):len(top)+4]],L
