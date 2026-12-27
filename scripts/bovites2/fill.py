exec(open('/tmp/w/nat_a.py').read())
from tab import *
C,full=json.load(open('/tmp/w/full.json'))
LV={'Premier League':'GB1','Laliga':'ES1','Serie A':'IT1','Bundesliga':'L1','Ligue 1':'FR1'}
TOP=collections.defaultdict(set)
for f_ in glob.glob('/tmp/tm/*/*.csv'):
    for r in csv.DictReader(open(f_,encoding='utf-8')): TOP[(LV[r['league']],int(r['season']))].add(r['club'])
FILL={};RES26={};un={};src={}
for n,t in C.items():
    tx=full[t]; e=[(p,x) for p,x in E.items() if x['n']==n]
    pid=e[0][0]; lgs=CLG[pid]
    sg=season_goals(tx); res={}
    if sg:
        for (y,l,c),v in sg.items():
            if l!='?' and 2000<=y<=2026:
                RES26[(n,l)]=RES26.get((n,l),0)+v
                if y<=2024: res.setdefault(l,0);res[l]+=v
    sp=spells(tx); t2=re.sub(r'<ref[^>]*/>|<ref.*?</ref>','',tx,flags=re.S)
    gd={int(a):int(b) for a,b in re.findall(r'\|\s*goals(\d+)\s*=\s*\(?(\d+)',t2)}; idx=sorted(int(i) for i,c in re.findall(r'\|\s*clubs(\d+)\s*=\s*([^\n|]*)',t2) if c.strip())
    for l,cs in lgs.items():
        ct=set().union(*[tk(c) for c in cs]); tot=0;good=True;any_=False
        for i,s in zip(idx,sp):
            if not (tk(s['t'])|tk(s['l']))&ct or (s['b'] or 2025)<2001 and s['a']<2000: continue
            g=gd.get(i,0)
            if not g: continue
            any_=True; b=s['b'] or 2026
            if s['a']<2000: good=False
            for y in range(s['a'],max(b,s['a']+1)):
                if y>2024: good=False;break
                if not any(tk(c)&(tk(s['t'])|tk(s['l'])) for c in TOP[(l,y)]): good=False
            tot+=g
        if l in res:
            FILL[(n,l)]=res[l]; src[(n,l)]=('T',tot if good and any_ else None)
        elif good and any_: FILL[(n,l)]=tot; src[(n,l)]=('I',None)
        elif any_ and not sg: un[(n,l)]=tot
        elif any_ and sg: un[(n,l)]=('tábla liga nélkül',tot)
dif=[(k,FILL[k],src[k][1]) for k in FILL if src[k][0]=='T' and src[k][1] is not None and abs(FILL[k]-src[k][1])>1]
BAD={('Stelios Giannakopoulos','GB1'):20,('Mehmet Ekici','L1'):22,('Fayçal Fajr','FR1'):16}
for k,v in BAD.items(): FILL.pop(k,None);RES26.pop(k,None);un[k]=v
print('kitöltve',len(FILL),'ebből tábla',sum(v[0]=='T' for v in src.values()),'eltér az adatlaptól',len(dif),dif)
print('nem dönthető el',len(un),un)

ub=lambda v: v[1] if isinstance(v,tuple) else v
NP=collections.defaultdict(list)
for p,e in E.items():
    if e['n'] in nopage and e['pos'] in('CF','SS','LW','RW','AM'):
        for l in CLG[p]: NP[(e['nat'],l)].append((e['n'],e['cl']))
KN={}
for n in NAT: KN[re.sub(r'[^a-z]','',n.lower())[:6]]=n
def meta(s):
    m=re.match(r'nat_(.{4,6})_(no)?(\w+)$',s['id']); n=KN.get(m[1]) if m else None
    if not n: return None
    l=m[3].upper(); return n,([x for x in T5 if x!=l] if m[2] else (T5 if l=='T5' else [l]))
def clubs(n,ls,ym):
    p=[p for p,x in E.items() if x['n']==n][0]
    return ', '.join(dict.fromkeys(cname(c) for l in ls for c in sorted(CLG[p].get(l,[]))))
def merge(s,old):
    n,ls=meta(s); names={}
    for (nat,l),d in EST.items():
        if nat==n and l in ls:
            for k in d: names.setdefault(k,[]).append(l)
    V={};U={}
    for k,ll in names.items():
        v=0;u=0;bad=False
        for l in ll:
            if (k,l) in FILL or (k,l) in RES26:
                v+= (RES26.get((k,l),FILL.get((k,l),0)) if old else FILL.get((k,l),0))
            elif (k,l) in un: bad=True;v+=ub(un[(k,l)])
            else: v+=EST[(n,l)][k]; bad=True
        (U if bad else V)[k]=v
    rows=[dict(r) for r in s['rows']]; nx=list(s['next']); have={nrm(r['n']) for r in rows}
    v10=sorted((r['v'] for r in rows),reverse=True)[9] if len(rows)>=10 else 0
    added=[]
    for k,v in V.items():
        if nrm(k) in have or v<v10 or v<1: continue
        rows.append(dict(r=0,n=CAN.get(nrm(k),k),c=clubs(k,ls,0),v=v,a='Wikipédia')); added.append((k,v))
    rows.sort(key=lambda r:-r['v']); top=rows[:10]
    while len(rows)>len(top) and rows[len(top)]['v']==top[-1]['v']: top.append(rows[len(top)])
    rk=0;pv=None
    for i,r in enumerate(top):
        if r['v']!=pv: rk=i+1;pv=r['v']
        r['r']=rk
    th=top[-1]['v']; unsure=[(k,v) for k,v in U.items() if v>=th and nrm(k) not in {nrm(r['n']) for r in top}]
    s=dict(s,rows=top,next=([r['n'] for r in rows[len(top):]]+nx)[:5])
    return s,added,unsure
have={s['id'] for s in M['nat']}
print('=== MEGLÉVŐ'); OLD=[];DROP=[]
for s in M['nat']:
    if not meta(s): OLD.append(s);continue
    t,a,u=merge(s,True)
    if u or len(t['rows'])>14: DROP.append(s['id']);print('KI',s['id'],t['rows'][-1]['v'],u);continue
    OLD.append(t)
    if a: print('JAV',s['id'],a)
print('=== ÚJ'); keep=[]
for s in out:
    if s['id'] in have or len(s['rows'])<10: continue
    t,a,u=merge(s,False)
    if t['rows'][-1]['v']<4 or len(t['rows'])>12: continue
    k,d=diff(t['rows'])
    if u: 
        if k>=.4: print('nem',s['id'],t['rows'][-1]['v'],u)
        continue
    if k<.4: continue
    l=s['id'].split('_')[-1].upper(); d='közepes' if d=='könnyű' and l not in('GB1','T5') else d
    for r in t['rows']: r['n']=CAN.get(nrm(r['n']),r['n'])
    t['next']=[CAN.get(nrm(x),x) for x in t['next']]; t['d']=d; keep.append(t)
    print(t['id'],d,'|',', '.join(f"{r['n']} {r['v']}{'*' if r['a'] else ''}" for r in t['rows']))
print(len(OLD),len(DROP),len(keep))
json.dump([OLD,DROP,keep],open('/tmp/w/n_nat.json','w'),ensure_ascii=False)
print('=== NP')
for (n,l),v in sorted(NP.items()):
    if any(meta(s) and meta(s)[0]==n and l in meta(s)[1] for s in OLD+keep): print(n,l,'; '.join(a+' ('+'/'.join(c)[:60]+')' for a,c in v))
