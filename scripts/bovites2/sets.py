import json,re,sys,collections,csv,glob,itertools
sys.path.insert(0,'/tmp/w')
exec(open('/tmp/w/lists.py').read().split('# ---- átigazolások')[0])
P,A,TN=json.load(open('/tmp/w/tm.json'));names=json.load(open('/tmp/w/eonames.json'))
src=open(R+'scripts/top10/top.py').read(); i=src.index('CL={'); CL=eval(src[i+3:src.index('\nfor k,v in CL')])
cnt=collections.Counter()
for p in A:
    for t in A[p]: cnt[t]+=A[p][t]
ID={}
for k,v in CL.items():
    c=[t for t,n in TN.items() if n==v]
    if c: ID[k]=max(c,key=lambda t:cnt[t])
print(len(ID),[k for k in CL if k not in ID])
json.dump(ID,open('/tmp/w/ids.json','w'))
LAST=collections.defaultdict(int);ACT=collections.defaultdict(set)
y0=lambda s:(1900 if int(s[:2])>=50 else 2000)+int(s[:2])
for r in csv.DictReader(open('/tmp/build/perf.csv',encoding='utf-8')):
    if int(float(r['nb_on_pitch'] or 0))>0:
        y=y0(r['season_name']);LAST[r['player_id']]=max(LAST[r['player_id']],y)
        if y>=2025: ACT[r['player_id']].add(r['team_id'])
BY={k:{p for p,a in A.items() if t in a and LAST[p]>=1996} for k,t in ID.items()}
def top(b,o):
    R=[]
    for p in BY[b]&set().union(*[BY[x] for x in o]):
            a=A[p]; ap={b:a[ID[b]]};ap.update({x:a[ID[x]] for x in o if ID[x] in a}); R.append((P.get(p,[''])[0] or names.get(p,''),ap,sum(ap.values()),bool(set(a)&ACT[p]&{ID[x] for x in [b]+o})))
    return sorted(R,key=lambda x:-x[2])
# ellenőrzés: meglévő hármasok újraszámolva
bad=0
for s in D['sets'][10:]:
    a=[(CAN.get(nrm(r['n']),r['n']),r['t']) for r in s['rows'] if 'Wiki' not in (r['f'] or '')]; b={CAN.get(nrm(x[0]),x[0]):x[2] for x in top(s['base'],s['others'])}
    for n,t in a:
        if b.get(n)!=t: bad+=1
print('eltérő sor a meglévő hármasokban:',bad)
# Wikipédia-becslés a hiányzókra: klub -> címkék
wp=json.load(open('/tmp/w/wp2.json'));G=json.load(open('/tmp/w/eow.json'))
have=set()
byn=collections.defaultdict(set)
for p in A: byn[nrm(P.get(p,[''])[0] or names.get(p,''))].add(p)
miss=dict([(n,wp.get(n) or wp.get(re.sub(r' \(.*','',n))) for n,_,_ in json.load(open('/tmp/w/miss.json'))]); 
for n,d in G.items(): miss.setdefault(n,d)
LAB={'Inter':'Inter Milan','Bayern München':'Bayern Munich','Porto':'FC Porto|Porto','Sporting CP':'Sporting CP','AC Milan':'AC Milan|Milan','PSV':'PSV Eindhoven|PSV','Roma':'Roma|A.S. Roma|AS Roma','Schalke 04':'Schalke 04','Dinamo Zagreb':'Dinamo Zagreb'}
def lab(k): 
    x=LAB.get(k,k).split('|'); return {nrm(re.sub(r'(^| )(FC|CF|AFC|F\.C\.|C\.F\.|A\.F\.C\.|S\.S\.C\.|S\.S\.)( |$)',' ',y)) for y in x}
MC=collections.defaultdict(dict)
for n,d in miss.items():
    if not d: continue
    for s in spells(d['tx']):
        if (s['b'] or 2030)<1996-10: continue
        q={nrm(re.sub(r'(^| )(FC|CF|AFC|F\.C\.|C\.F\.|A\.F\.C\.|S\.S\.C\.|S\.S\.|A\.C\.|A\.S\.|S\.L\.)( |$)',' ',y)) for y in(s['l'],s['t'])}
        for k in ID:
            if q&lab(k): MC[n][k]=MC[n].get(k,0)+(s['caps'] or 0)
used={frozenset([s['base']]+s['others'])|{'#'+s['base']} for s in D['sets']}
pairs={(s['base'],o) for s in D['sets'] for o in s['others']}
BIG=[k for k in CL if k in ID]
res=[]
for b in BIG:
    for o in itertools.combinations([x for x in BIG if x!=b],2):
        o=list(o)
        if frozenset([b]+o)|{'#'+b} in used: continue
        L=top(b,o)
        if len(L)<13: continue
        tp=L[:10]; k=10
        while k<len(L) and L[k][2]==tp[-1][2]: tp.append(L[k]);k+=1
        if len(tp)>12 or tp[-1][2]<25 or any(not x[0] for x in tp): continue
        c=[sum(o_ in x[1] for x in tp) for o_ in o]
        if min(c)<3: continue
        th=tp[-1][2]
        mm=[n for n,m in MC.items() if b in m and any(x in m for x in o) and sum(m[x] for x in [b]+o if x in m)*1.45+5>=th]
        if mm: continue
        f=sum(nrm(x[0]) in FAME for x in tp)/len(tp)
        if f<.7: continue
        res.append((f,b,o,tp,L[k:k+4]))
print('jelölt',len(res))
res.sort(key=lambda r:-r[0]); pick=[];cb=collections.Counter();cp=collections.Counter()
for f,b,o,tp,nx in res:
    ns={x[0] for x in tp}
    if cb[b]>=4 or any(cp[(b,x)]>=2 for x in o): continue
    if any(len(ns&{x[0] for x in q[3]})>=6 and q[1]==b for q in pick): continue
    if any(s['base']==b and len({r['n'] for r in s['rows']}&{CAN.get(nrm(n),n) for n in ns})>=7 for s in D['sets']): continue
    pick.append((f,b,o,tp,nx));cb[b]+=1
    for x in o: cp[(b,x)]+=1
    if len(pick)>=60: break
print(len(pick))
N=[]
for f,b,o,tp,nx in pick:
    rk=0;pv=None;rows=[]
    for i,(n,a,t,act) in enumerate(tp):
        if t!=pv: rk=i+1;pv=t
        fl='; '.join(([ 'aktív, 2025. októberi állapot; azóta nőhetett'] if act else [])+(['mindhárom klub'] if len(a)==3 else [])) or None
        rows.append(dict(r=rk,n=CAN.get(nrm(n),n),a=a,t=t,f=fl))
    N.append(dict(id='y_'+re.sub(r'[^a-z]','',nrm(b)[:6]+nrm(o[0]).replace(' ','')[:7]+nrm(o[1]).replace(' ','')[:7]),base=b,others=o,rows=rows,next=[CAN.get(nrm(x[0]),x[0]) for x in nx if x[0]],asof='Forrás: Transfermarkt (2025. októberi állapot), összes tétmeccs klubonként. A még aktív játékosok száma azóta nőhetett.',d='könnyű' if f>=.95 and b in {'Real Madrid','Barcelona','Manchester United','Manchester City','Chelsea','Arsenal','Liverpool','Juventus','Bayern München','Paris Saint-Germain','AC Milan','Inter'} else 'közepes' if f>=.85 else 'nehéz'))
assert len({x['id'] for x in N})==len(N)
for x in N: print(x['d'],x['base'],x['others'],'|',', '.join(f"{r['n']} {r['t']}" for r in x['rows']))
json.dump(N,open('/tmp/w/n_sets.json','w'),ensure_ascii=False)
# a meglévőkből kimaradtak
for s in D['sets']:
    inl={nrm(r['n']) for r in s['rows']}
    th=min(int(str(r['t']).split('–')[0]) for r in s['rows'])
    mm=[(n,{k:m[k] for k in [s['base']]+s['others'] if k in m}) for n,m in MC.items() if s['base'] in m and any(x in m for x in s['others']) and sum(m.get(x,0) for x in [s['base']]+s['others'])*1.3>=th and nrm(n) not in inl]
    if mm: print('KIMARADT?',s['id'],th,mm)
