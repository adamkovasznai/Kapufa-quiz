import json,re,sys,collections,itertools,random
sys.path.insert(0,'/tmp/w')
from lib import *
R='/home/user/kapufa-quiz/'
D=json.load(open(R+'lib/data.json'));wp=json.load(open('/tmp/w/wp2.json'))
src=open(R+'lib/engine.js').read()
g=lambda n:re.search(r"const "+n+r" = \{(.*?)\n?\};?\n",src,re.S).group(1)
CT=[re.sub(r"\\'","'",x) for x in re.findall(r"'((?:[^'\\]|\\.)+)': '",g('CTRY'))]
CLUBSET=set(CT)|{c for q in D['k3'] for L in q['clubs'].values() for c in L}
strip=lambda s:nrm(re.sub(r'\b(FC|CF|AFC|SC|AC|SSC|AS|SS|SL|SV|VfL|VfB|TSG|RC|RCD|UD|CD|CA|F\.C\.|C\.F\.|A\.F\.C\.|S\.C\.|A\.C\.|S\.S\.C\.|A\.S\.|S\.S\.|S\.L\.|S\.V\.|Calcio|U\.C\.|U\.S\.|A\.C\.F\.|ACF|LOSC|OGC|Olympique de|Olympique|Stade|1\. |1899|1909|09|04|05|96)(?=\s|$)','',s))
canon={}
MAN={'inter milan':'Inter','milan':'AC Milan','bayern munich':'Bayern München','psv eindhoven':'PSV','red star belgrade':'Crvena zvezda','dynamo kyiv':'Dinamo Kijev','cologne':'Köln','sporting':'Sporting CP','lyonnais':'Lyon','de marseille':'Marseille','dinamo zagreb':'Dinamo Zagreb','paris saint germain':'Paris Saint-Germain','schalke':'Schalke 04','bayer leverkusen':'Bayer Leverkusen','hertha bsc':'Hertha BSC','hamburger':'Hamburger SV','wolfsburg':'VfL Wolfsburg','athletic bilbao':'Athletic Bilbao','rennais':'Rennes','atletico madrid':'Atlético Madrid','betis':'Real Betis','real betis':'Real Betis','borussia dortmund':'Borussia Dortmund','cska moscow':'CSZKA Moszkva','spartak moscow':'Szpartak Moszkva','zenit saint petersburg':'Zenit','lokomotiv moscow':'Lokomotiv Moszkva','olympiacos':'Olympiakosz','panathinaikos':'Panathinaikosz','shakhtar donetsk':'Shakhtar Donetsk'}
for c in sorted(CLUBSET): canon.setdefault(strip(c),c)
canon.update(MAN)
def cl(s):
    for x in (s['l'],s['t'].split(' (')[0]):
        if strip(x) in canon: return canon[strip(x)]
    return s['l']
RES=re.compile(r"( (II|B|C|2|U\d\d|Atlético B|Castilla|Reserves?|Primavera|Next Gen|Atlètic)$)|^Jong |Castilla|J\.League|-2 |^Bilbao Athletic|^Sevilla Atl",re.I)
info={}
for i,w in enumerate(D['who']):
    n=re.sub(r' \(.*','',w['n']); d=wp.get(w['n']) or wp.get(n)
    if not d: continue
    c=collections.OrderedDict()
    for s in spells(d['tx']):
        if RES.search(s['l']) or RES.search(s['t']): continue
        k=cl(s); c[k]=c.get(k,0)+(s['caps'] or 0)
    if c: info[w['n']]=(c,w,i,d['title'])
print(len(info))
# ellenőrzés a meglévő k3-hoz
raw=collections.Counter(k for c,_,_,_ in info.values() for k in c if k not in CLUBSET); print('ismeretlen címkék',raw.most_common(70))
print('CTRY',len(CT),CT)
json.dump({n:[list(c.items()),w['l'],w.get('v'),i] for n,(c,w,i,t) in info.items()},open('/tmp/w/k3info.json','w'),ensure_ascii=False)
print('=== GEN')
random.seed(27)
MANL={'afc bournemouth':'Bournemouth','bournemouth':'Bournemouth'}
EXTRA=['Crystal Palace','Wolverhampton Wanderers','Eintracht Frankfurt','VfL Wolfsburg','RB Leipzig','Borussia Mönchengladbach','Real Sociedad','Athletic Bilbao','Southampton','Fulham','VfB Stuttgart','Hamburger SV','Lille','Rennes','Nice','Torino','Sampdoria','Genoa','Bologna','Sunderland','Blackburn Rovers','Rangers','Olympiakosz','Red Bull Salzburg','Deportivo La Coruña','Ferencváros','Brighton & Hove Albion','Leeds United']
I={}
for n,(c,w,i,t) in info.items():
    o=collections.OrderedDict()
    for k,v in c.items():
        k=MANL.get(nrm(k),k); o[k]=o.get(k,0)+v
    I[n]=(o,w,i)
old={(q['club'],frozenset(q['players'])) for q in D['k3']}; oldp=collections.Counter(p for q in D['k3'] for p in q['players'])
LVI={'könnyű':0,'közepes':1,'nehéz':2,'hardcore':3}
def fame(w,i):
    v=w.get('v')
    if v==4: return LVI[w['l']]
    return 0 if w['l']=='könnyű' or v==3 else 1 if w['l']=='közepes' else 2
A1=['Real Madrid','Barcelona','Manchester United','Manchester City','Chelsea','Arsenal','Liverpool','Juventus','Bayern München','Paris Saint-Germain','AC Milan','Inter','Tottenham Hotspur','Atlético Madrid','Borussia Dortmund']
A2=A1+['Napoli','Roma','Lazio','Everton','Newcastle United','West Ham United','Aston Villa','Leicester City','Ajax','Porto','Benfica','Sporting CP','Valencia','Sevilla','Monaco','Lyon','Marseille','Bayer Leverkusen','Schalke 04','Villarreal','Fiorentina','Galatasaray','Fenerbahçe']
A3=A2[15:]+EXTRA+['Udinese','Atalanta','Real Betis','Werder Bremen','Beşiktaş','PSV','Feyenoord','Celtic','Shakhtar Donetsk']
new=[];used=collections.Counter(oldp)
seen=set(frozenset(q['players']) for q in D['k3'])
for lv,clubs,fm,cap,N,mc in (('konnyu',A1,{0},60,85,7),('kozepes',A2,{0,1},40,85,4),('nehez',A3,{0,1,2},20,95,3)):
    P={c:[n for n,(o,w,i) in I.items() if o.get(c,0)>=cap and fame(w,i) in fm and len(o)>=2] for c in clubs}
    got=0;per=collections.Counter()
    for rnd in range(mc):
        order=clubs[:];random.shuffle(order)
        for c in order:
            if got>=N: break
            for _ in range(400):
                pl=P[c]
                if len(pl)<3: break
                w=[1/(1+3*used[n])**2 for n in pl]; t=set(random.choices(pl,w,k=3))
                if len(t)<3 or frozenset(t) in seen: continue
                if max(used[n] for n in t)>=3: continue
                if lv=='konnyu' and sum(I[n][2]<270 or I[n][1].get('v')==4 and I[n][2]<268+140 for n in t)<3: continue
                if lv=='nehez' and all(fame(I[n][1],0)==0 for n in t): continue
                t=list(t); S=[set(map(nrm,I[n][0])) for n in t]
                if any((S[a]&S[b])!={nrm(c)} for a,b in((0,1),(0,2),(1,2))): continue
                seen.add(frozenset(t)); [used.update([n]) for n in t]
                new.append(dict(lv=lv,club=c,players=t,clubs={n:list(I[n][0]) for n in t})); got+=1;per[c]+=1;break
    print(lv,got,len(per))
for q in new: print(q['lv'],q['club'],'|',' / '.join(q['players']))
json.dump(new,open('/tmp/w/n_k3.json','w'),ensure_ascii=False)
