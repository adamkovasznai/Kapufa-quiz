# 3 klubos TOP 10 – új hármasok és a régiek javítása (2026-12-11).
# Adat: Transfermarkt (github.com/salimt/football-datasets, player_performances + player_profiles,
# 2025. októberi állapot), klubonkénti összes tétmeccs. A /tmp/t3/db.pkl-t a load.py készíti.
# Akik a fenti adatbázisból hiányoznak, azok számát a Wikipédia karrier-táblázatából vettük (MAN).
import pickle,json,re,sys
D=pickle.load(open('/tmp/t3/db.pkl','rb'));P,A,TN,LAST,ACT,ID=D['P'],D['A'],D['TN'],D['LAST'],D['ACT'],D['ID']
sys.argv=['x'];exec(open('/tmp/t3/top.py').read().split("if __name__")[0])
FIX={'Petr Cech':'Petr Čech','Chicharito':'Javier Hernández','Nemanja Vidic':'Nemanja Vidić','Mateo Kovacic':'Mateo Kovačić','Wojciech Szczesny':'Wojciech Szczęsny','Tomas Rosicky':'Tomáš Rosický','Ivan Rakitic':'Ivan Rakitić','Nemanja Matic':'Nemanja Matić','Stefan Savic':'Stefan Savić','Vedran Corluka':'Vedran Ćorluka','Gylfi Sigurdsson':'Gylfi Sigurðsson','Robert Kovac':'Robert Kovač','Sead Kolasinac':'Sead Kolašinac','Zdravko Kuzmanovic':'Zdravko Kuzmanović'}
def nm(n):
    n=n.replace('‎','').strip(); return FIX.get(n,n)
W='Wikipédia karrier-táblázat (összes tétmeccs)'
MAN={ # (bázis, másik1, másik2) -> [(név, {klub: meccs}, megjegyzés)]
 ('Arsenal','Manchester City','Borussia Dortmund'):[('David Seaman',{'Arsenal':564,'Manchester City':26},W),('Niall Quinn',{'Arsenal':94,'Manchester City':240},W+'; a szöveg City-re 245-öt ír'),('David Rocastle',{'Arsenal':275,'Manchester City':23},W)],
 ('Manchester City','Arsenal','Aston Villa'):[('David Seaman',{'Manchester City':26,'Arsenal':564},W),('Niall Quinn',{'Manchester City':240,'Arsenal':94},W+'; a szöveg City-re 245-öt ír'),('David Rocastle',{'Manchester City':23,'Arsenal':275},W)],
 ('Aston Villa','Manchester United','Manchester City'):[('Paul McGrath',{'Aston Villa':323,'Manchester United':199},W)],
 ('Real Madrid','Manchester United','Liverpool'):[('Steve McManaman',{'Real Madrid':158,'Liverpool':364},'a korábbi, ellenőrzött Kapufa-adat')],
 ('Liverpool','Real Madrid','Bayern München'):[('Steve McManaman',{'Liverpool':364,'Real Madrid':158},'a korábbi, ellenőrzött Kapufa-adat'),('Christian Ziege',{'Liverpool':32,'Bayern München':227},W)],
 ('Manchester United','Real Madrid','Everton'):[('Mark Hughes',{'Manchester United':473,'Everton':19},W)],
 ('Everton','Manchester United','Ajax'):[('Mark Hughes',{'Everton':19,'Manchester United':473},W)],
 ('Inter','Real Madrid','Manchester City'):[('Iván Zamorano',{'Inter':148,'Real Madrid':174},W),('Wesley Sneijder',{'Inter':116,'Real Madrid':66},'nagyságrendi becslés, a helyezést nem érinti')],
 ('AC Milan','Arsenal','Juventus'):[('Roberto Baggio',{'AC Milan':67,'Juventus':200},'Wikipédia szövege (összes tétmeccs)')],
 ('Juventus','AC Milan','Paris Saint-Germain'):[('Roberto Baggio',{'Juventus':200,'AC Milan':67},'Wikipédia szövege (összes tétmeccs)')],
 ('Bayern München','Real Madrid','Bayer Leverkusen'):[('Paulo Sérgio',{'Bayern München':125,'Bayer Leverkusen':147},W)],
 ('Bayer Leverkusen','Tottenham Hotspur','Bayern München'):[('Paulo Sérgio',{'Bayer Leverkusen':147,'Bayern München':125},W)],
 ('Tottenham Hotspur','Manchester United','Everton'):[('Nick Barmby',{'Tottenham Hotspur':108,'Everton':132},W)],
 ('Marseille','Arsenal','Chelsea'):[('Didier Deschamps',{'Marseille':158,'Chelsea':47},W),('Sylvain Wiltord',{'Marseille':14,'Arsenal':175},W)],
 ('Monaco','Barcelona','Manchester United'):[('Ludovic Giuly',{'Monaco':268,'Barcelona':124},W),('Emmanuel Petit',{'Monaco':292,'Barcelona':38},W)],
 ('Fiorentina','Manchester City','Inter'):[('Sébastien Frey',{'Fiorentina':216,'Inter':47},W)],
}
SEL=[('Chelsea','Arsenal','Manchester City','könnyű'),('Chelsea','Real Madrid','Atlético Madrid','közepes'),('Chelsea','Barcelona','Atlético Madrid','közepes'),('Arsenal','Chelsea','Juventus','könnyű'),('Arsenal','Manchester City','Borussia Dortmund','nehéz'),
('Juventus','AC Milan','Paris Saint-Germain','közepes'),('Juventus','Real Madrid','Arsenal','közepes'),('Atlético Madrid','Chelsea','Benfica','nehéz'),('Atlético Madrid','Chelsea','Manchester City','közepes'),('Atlético Madrid','Manchester United','Chelsea','közepes'),
('Manchester City','Arsenal','Aston Villa','közepes'),('Aston Villa','Manchester United','Manchester City','nehéz'),('Benfica','Atlético Madrid','Valencia','nehéz'),('Real Madrid','Manchester United','Liverpool','könnyű'),('Real Madrid','Chelsea','Bayern München','könnyű'),
('Real Madrid','Chelsea','Juventus','könnyű'),('Manchester United','Real Madrid','Everton','közepes'),('Manchester United','Inter','Paris Saint-Germain','közepes'),('Manchester United','Arsenal','Inter','közepes'),('Bayern München','Real Madrid','Bayer Leverkusen','közepes'),
('Liverpool','Real Madrid','Bayern München','közepes'),('Paris Saint-Germain','Barcelona','Juventus','könnyű'),('Paris Saint-Germain','Real Madrid','Barcelona','könnyű'),('Barcelona','Manchester City','Paris Saint-Germain','könnyű'),('Inter','Real Madrid','Manchester City','közepes'),
('West Ham United','Manchester United','Chelsea','közepes'),('Everton','Manchester United','Ajax','nehéz'),('Sevilla','Barcelona','Porto','nehéz'),('AC Milan','Arsenal','Juventus','közepes'),('Bayer Leverkusen','Tottenham Hotspur','Bayern München','nehéz'),
('Valencia','Manchester United','Benfica','nehéz'),('Tottenham Hotspur','Manchester United','Everton','nehéz'),('Roma','Chelsea','Paris Saint-Germain','nehéz'),('Marseille','Arsenal','Chelsea','nehéz'),('Ajax','Manchester United','Tottenham Hotspur','közepes'),
('Villarreal','Arsenal','AC Milan','nehéz'),('Monaco','Barcelona','Manchester United','nehéz'),('Lyon','Manchester United','Roma','nehéz'),('Lazio','Chelsea','Fiorentina','nehéz'),('Fiorentina','Manchester City','Inter','nehéz')]
ACTF='aktív, 2025. októberi állapot; azóta nőhetett'
def build(b,x,y,d):
    R=[]
    for n,a,t,act,p in top10(b,[x,y]):
        R.append(dict(n=nm(n),a=a,t=t,f=ACTF if act else None))
    for n,a,f in MAN.get((b,x,y),[]):
        R=[r for r in R if r['n']!=n]; R.append(dict(n=n,a=a,t=sum(a.values()),f=f))
    for r in R:
        if len(r['a'])==3: r['f']=(r['f']+'; ' if r['f'] else '')+'mindhárom klub'
    R.sort(key=lambda r:-r['t'])
    top=R[:10]
    while len(R)>len(top) and R[len(top)]['t']==top[-1]['t']: top.append(R[len(top)])
    rk=0;prev=None;rows=[]
    for i,r in enumerate(top):
        if r['t']!=prev: rk=i+1; prev=r['t']
        rows.append(dict(r=rk,n=r['n'],a=r['a'],t=r['t'],f=r['f']))
    sid=re.sub(r'[^a-z]','',(b[:5]+x[:3]+y[:3]).lower())
    return dict(id='x_'+sid,base=b,others=[x,y],rows=rows,next=[r['n'] for r in R[len(top):] if r['n']][:4],
        asof='Forrás: Transfermarkt (2025. októberi állapot), összes tétmeccs klubonként; a Transfermarktból hiányzó játékosoknál a Wikipédia. A még aktív játékosok száma azóta nőhetett.',d=d)
out=[build(*s) for s in SEL]
json.dump(out,open('/tmp/t3/new_sets.json','w'),ensure_ascii=False,indent=1)
for s in out: print(s['id'],s['base'],s['others'],s['d'],' | '.join(f"{r['r']}.{r['n']} {r['t']}" for r in s['rows']),'| next:',s['next'])

# ---- a régi 10 lista javítása: kimaradt játékosok pótlása ----
def tm(b,others,name):
    for n,a,t,act,p in top10(b,others):
        if nm(n)==name: return a,t,(ACTF if act else None)
ADD={'liverpool':[('Trent Alexander-Arnold',{'Liverpool':354,'Real Madrid':44},'még a Real játékosa, száma nő'),('Fabinho',)],
 'milan':[('Demetrio Albertini',{'AC Milan':406,'Barcelona':6},W),('Franck Kessié',)],
 'arsenal':[('Stephan Lichtsteiner',),('Héctor Bellerín',)],
 'chelsea':[('Gonzalo Higuaín',),('Marcos Alonso',)],
 'mu':[('Paul Ince',)],
 'chelsea2':[('Eidur Gudjohnsen',)]}
def fix(s):
    if s['id'] not in ADD: return False
    R=[dict(n=r['n'],a=r['a'],t=r['t'],f=r['f']) for r in s['rows']]
    for e in ADD[s['id']]:
        if len(e)==1:
            nmx=e[0]
            a,t,f=tm(s['base'],s['others'],nmx)
            if len(a)==3: f=(f+'; ' if f else '')+'mindhárom klub'
            R.append(dict(n=e[0],a=a,t=t,f=(f+'; ' if f else '')+'Transfermarkt, 2025. október'))
        else: R.append(dict(n=e[0],a=e[1],t=sum(e[1].values()),f=e[2]))
    R.sort(key=lambda r:-(r['t'] if isinstance(r['t'],int) else int(str(r['t']).split('–')[-1])))
    key=lambda r:(r['t'] if isinstance(r['t'],int) else int(str(r['t']).split('–')[-1]))
    top=R[:10]
    while len(R)>len(top) and key(R[len(top)])==key(top[-1]): top.append(R[len(top)])
    rk=0;prev=None;rows=[]
    for i,r in enumerate(top):
        if key(r)!=prev: rk=i+1; prev=key(r)
        rows.append(dict(r=rk,n=r['n'],a=r['a'],t=r['t'],f=r['f']))
    dropped=[r['n'] for r in R[len(top):]]
    s['rows']=rows; s['next']=(dropped+[n for n in s['next'] if n not in dropped and n not in {r['n'] for r in rows}])[:5]
    return True
d=json.load(open('/home/user/kapufa-quiz/lib/data.json'))
for s in d['sets']:
    if fix(s): print('JAVÍTVA',s['id'],' | '.join(f"{r['r']}.{r['n']} {r['t']}" for r in s['rows']),'| next:',s['next'])
ids={s['id'] for s in d['sets']}
for s in out: assert s['id'] not in ids
d['sets']+=out
json.dump(d,open('/home/user/kapufa-quiz/lib/data.json','w'),ensure_ascii=False)
print(len(d['sets']),'hármas')
