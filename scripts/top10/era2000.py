# 3 klubos TOP 10: csak 2000/01-től pályára lépő játékosok (Ádám, 2026-12-11).
# Szabály: a játékos a lista valamelyik számolt klubjában a 2000/01-es idényben vagy később is pályára lépett;
# a meccsszám továbbra is a teljes klubszám. A klubonkénti utolsó idény a Transfermarkt player_performances-ből
# (/tmp/t3/lastteam.pkl), a Transfermarktból hiányzóknál kézzel (MANL, Wikipédia/ismert pályafutás).
import pickle,json,re,sys
D=pickle.load(open('/tmp/t3/db.pkl','rb'));P,A,TN,LAST,ACT,ID=D['P'],D['A'],D['TN'],D['LAST'],D['ACT'],D['ID']
LT=pickle.load(open('/tmp/t3/lastteam.pkl','rb'))
exec(open('/tmp/t3/top.py').read().split("if __name__")[0])
src=open('scripts/top10/mk_sets.py').read()
exec(src[src.index('FIX='):src.index('W=')])
def nm(n): n=n.replace('‎','').strip(); return FIX.get(n,n)
def key(r): return r['t'] if isinstance(r['t'],int) else int(str(r['t']).split('–')[-1])
d=json.load(open('lib/data.json'))
unk=set(); rep=[]
for s in d['sets']:
    b,o=s['base'],s['others']
    tm={}
    for n,a,t,act,p in top10(b,o):
        cl=[CL[x] for x in a]; last=max(LT.get(p,{}).get(ID[c],0) for c in cl)
        tm[nm(n)]=(a,t,act,last)
    rows=[dict(n=r['n'],a=r['a'],t=r['t'],f=r['f']) for r in s['rows']]
    have={r['n'] for r in rows}
    for n,(a,t,act,last) in tm.items():
        if n not in have:
            f='aktív, 2025. októberi állapot; azóta nőhetett' if act else None
            if len(a)==3: f=(f+'; ' if f else '')+'mindhárom klub'
            rows.append(dict(n=n,a=a,t=t,f=f))
    for r in rows: r['last']=tm[r['n']][3] if r['n'] in tm else None
    rows.sort(key=lambda r:-key(r))
    for r in rows[:14]:
        if r['last'] is None: unk.add((s['id'],r['n'],tuple(r['a'])))
    s['_c']=rows
json.dump(d,open('/tmp/t3/era_stage.json','w'),ensure_ascii=False)
for u in sorted(unk): print(u)

# ---- 2. lépés ----
import json
MANL={'Marc Overmars':2003,'Steve McManaman':2002,'Michael Thomas':1997,'Nigel Spackman':1995,'Demetrio Albertini':2004,'Klaas-Jan Huntelaar':2020,'Michael Reiziger':2003,'Patrick Kluivert':2003,'Neil Ruddock':1997,'Nick Barmby':2001,'Paul Stewart':1995,'Ronny Rosenthal':1996,'Roberto Baggio':1996,'David Seaman':2003,'Niall Quinn':1995,'Paul McGrath':1995,'Paulo Sérgio':2001,'Mark Hughes':2000,'Sébastien Frey':2010,'Iván Zamorano':1999,'Emmanuel Petit':2000,'Ludovic Giuly':2006}
def key(r): return r['t'] if isinstance(r['t'],int) else int(str(r['t']).split('–')[-1])
d=json.load(open('/tmp/t3/era_stage.json'))
log=[]
for s in d['sets']:
    C=s.pop('_c'); old=[r['n'] for r in s['rows']]
    for r in C:
        if r['last'] is None: r['last']=MANL.get(r['n'])
    border=[(r['n'],r['last']) for r in C[:16] if r['last'] is not None and 1996<=r['last']<2000]
    E=[r for r in C if r['last'] is None or r['last']>=2000]
    unknown=[r['n'] for r in E[:12] if r['last'] is None]
    top=E[:10]
    while len(E)>len(top) and key(E[len(top)])==key(top[-1]): top.append(E[len(top)])
    rk=0;prev=None;rows=[]
    for i,r in enumerate(top):
        if key(r)!=prev: rk=i+1; prev=key(r)
        rows.append(dict(r=rk,n=r['n'],a=r['a'],t=r['t'],f=r['f']))
    new=[r['n'] for r in rows]
    s['rows']=rows; s['next']=[r['n'] for r in E[len(top):len(top)+4]]
    out=[n for n in old if n not in new]; inn=[n for n in new if n not in old]
    log.append((s['id'],s['base'],out,inn,border,unknown))
json.dump(d,open('/tmp/t3/era_out.json','w'),ensure_ascii=False)
for l in log:
    if l[2] or l[4] or l[5]: print(l)
print(sum(len(l[2]) for l in log),'removed in',sum(1 for l in log if l[2]),'sets')
