import json,re,sys,collections,csv,glob
sys.path.insert(0,'/tmp/w')
src=open('/tmp/w/lists.py').read().split('# ---- átigazolások')[0]; exec(src)
ms=open(R+'scripts/modes/mk_nat.py').read()
ST0=json.load(open('/tmp/nat/stats.json'));P=json.load(open('/tmp/nat/prof.json'))
ST={tuple(k.split('|')):v for k,v in ST0.items()}
a=ms[ms.index("# ---- listák"):ms.index("SPEC=[")]; b=ms[ms.index("NOTE={"):ms.index("L=build()")]
exec(a);exec(b)
NAT.update({'Sweden':('Svédek','svéd'),'Ghana':('Ghánaiak','ghánai'),'Cameroon':('Kameruniak','kameruni'),'Romania':('Románok','román'),'Greece':('Görögök','görög'),'Korea, South':('Dél-koreaiak','dél-koreai'),'Czech Republic':('Csehek','cseh'),'Bosnia-Herzegovina':('Bosnyákok','bosnyák'),'Albania':('Albánok','albán'),'Paraguay':('Paraguayiak','paraguayi'),'Tunisia':('Tunéziaiak','tunéziai'),'Ecuador':('Ecuadoriak','ecuadori'),'Egypt':('Egyiptomiak','egyiptomi'),'Australia':('Ausztrálok','ausztrál'),'Hungary':('Magyarok','magyar'),'Peru':('Peruiak','perui'),'Ukraine':('Ukránok','ukrán'),'Northern Ireland':('Északírek','északír'),'Slovakia':('Szlovákok','szlovák'),'Slovenia':('Szlovénok','szlovén'),'DR Congo':('Kongóiak','kongói'),'Bulgaria':('Bolgárok','bolgár'),'Finland':('Finnek','finn'),'Iceland':('Izlandiak','izlandi'),'Jamaica':('Jamaicaiak','jamaicai'),'Venezuela':('Venezuelaiak','venezuelai')})
have={s['id'] for s in M['nat']}
SPEC=[(n,'T5','x') for n in NAT]+[(n,l,'x') for l in T5 for n in NAT if n not in {'GB1':['England'],'ES1':['Spain'],'IT1':['Italy'],'L1':['Germany'],'FR1':['France']}[l]]
# a teljes listához: sok játékos kell, ezért a build() a régi logika
_E=json.load(open('/tmp/w/eonames.json'))
for _p in P:
    if not P[_p]['n']: P[_p]['n']=_E.get(_p,'')
out=build()
# hiányzó játékosok (nincsenek a Transfermarkt-teljesítményadatban): becslés a Wikipédia adatlapjából
E=json.load(open('/tmp/w/eomiss.json'));G=json.load(open('/tmp/w/eow.json'));wp=json.load(open('/tmp/w/wp2.json'))
LG={'Premier League':'GB1','Laliga':'ES1','Serie A':'IT1','Bundesliga':'L1','Ligue 1':'FR1'}
CLG=collections.defaultdict(lambda:collections.defaultdict(set))
for f in glob.glob('/tmp/tm/*/*.csv'):
    for r in csv.DictReader(open(f,encoding='utf-8')):
        if int(r['season'])>=1999: CLG[r['player_id']][LG[r['league']]].add(r['club'])
STOP={'fc','ac','sc','cf','as','us','ss','sv','1','club','de','cd','rc','calcio','real','borussia','olympique','united','city','athletic','sporting'}
tk=lambda s:{w for w in nrm(s).split() if w not in STOP and len(w)>2}|({nrm(s)} if len(tk0(s))==0 else set())
tk0=lambda s:{w for w in nrm(s).split() if w not in STOP and len(w)>2}
def goals(tx):
    t2=re.sub(r'<ref[^>]*/>|<ref.*?</ref>','',tx,flags=re.S)
    return {int(i):int(g) for i,g in re.findall(r'\|\s*goals(\d+)\s*=\s*\(?(\d+)',t2)}
EST=collections.defaultdict(dict);nopage=[]
for p,e in E.items():
    d=wp.get(e['n']) or G.get(e['n'])
    if not d: nopage.append(e['n']);continue
    sp=spells(d['tx']);t2=re.sub(r'<ref[^>]*/>|<ref.*?</ref>','',d['tx'],flags=re.S)
    gl=[ (int(m[0]),int(m[1])) for m in re.findall(r'\|\s*goals(\d+)\s*=\s*\(?(\d+)',t2)]
    gd=dict(gl); idx=[int(i) for i,c in re.findall(r'\|\s*clubs(\d+)\s*=\s*([^\n|]*)',t2) if c.strip()]
    for l,cs in CLG[p].items():
        ct=set().union(*[tk(c) for c in cs]); tot=0
        for i,s in zip(sorted(idx),sp):
            if (s['b'] or 2030)>=2000 and (tk(s['t'])|tk(s['l']))&ct: tot+=gd.get(i,0)
        if tot: EST[(e['nat'],l)][e['n']]=tot
print('oldal nélkül',len(nopage),nopage[:30])
