import json,re,collections,sys,csv,glob
sys.path.insert(0,'/tmp/w')
from lib import *
R='/home/user/kapufa-quiz/'
M=json.load(open(R+'lib/modes-data.json'));D=json.load(open(R+'lib/data.json'))
FAME={nrm(re.sub(r' \(.*','',w['n'])) for w in D['who']}
for k in('tr','tp','nat'):
    for s in M[k]:
        if s['d'] in('könnyű','közepes'):
            for r in s['rows']: FAME.add(nrm(r['n']))
CAN={}
for n in [r['n'] for k in('tr','tp','nat') for s in M[k] for r in s['rows']]+[re.sub(r' \(.*','',w['n']) for w in D['who']]: CAN[nrm(n)]=n
for n in M['names']: CAN.setdefault(nrm(n),n)
def diff(rows):
    k=sum(nrm(r['n']) in FAME for r in rows)/len(rows)
    return k,('könnyű' if k>=.9 else 'közepes' if k>=.7 else 'nehéz')
# ---- átigazolások
src=open(R+'scripts/modes/mk_tr.py').read(); ns={}
exec(src.split("SETS=[")[0],ns); cn=ns['cn']; T=[t for t in ns['T'] if t['y']<=2025]; TOP5=ns['TOP5']
def mk(L):
    L=sorted(L,key=lambda t:(-t['fee'],t['y'])); seen=set(); L=[t for t in L if not(t['pid'] in seen or seen.add(t['pid']))]
    top=L[:10]
    while len(L)>len(top) and top and L[len(top)]['fee']==top[-1]['fee']: top.append(L[len(top)])
    if len(top)<10 or len(top)>13: return None
    rows=[];rk=0;pv=None
    for i,t in enumerate(top):
        if t['fee']!=pv: rk=i+1;pv=t['fee']
        rows.append({'r':rk,'n':t['n'],'to':cn(t['buyer']),'y':t['y'],'fee':round(t['fee']/1e6,1),'from':cn(t['seller'])})
    nx=[]
    for t in L[len(top):]:
        if t['n'] not in nx: nx.append(t['n'])
        if len(nx)>=5: break
    return rows,nx
PER='2000 nyara – 2025 nyara'
S=[]
IN='Everton FC|Leicester City|Wolverhampton Wanderers|Southampton FC|Crystal Palace|AFC Bournemouth|Brighton & Hove Albion|Nottingham Forest|Fulham FC|Sunderland AFC|Leeds United|Brentford FC|VfL Wolfsburg|FC Schalke 04|Borussia Mönchengladbach|Eintracht Frankfurt|TSG 1899 Hoffenheim|VfB Stuttgart|SV Werder Bremen|Hamburger SV|SS Lazio|ACF Fiorentina|Atalanta BC|Torino FC|Bologna FC 1909|US Sassuolo|Udinese Calcio|Villarreal CF|Real Betis Balompié|Real Sociedad|Athletic Bilbao|AS Monaco|LOSC Lille|Stade Rennais FC|OGC Nice|FC Girondins Bordeaux|RC Lens'.split('|')
OUT='Arsenal FC|Manchester United|Manchester City|Inter Milan|AC Milan|AS Roma|SS Lazio|ACF Fiorentina|Bayern Munich|Paris Saint-Germain|Valencia CF|Sevilla FC|Villarreal CF|LOSC Lille|RB Leipzig|Everton FC|Leicester City|Newcastle United|West Ham United|Aston Villa|Brighton & Hove Albion|Udinese Calcio|Atalanta BC|VfL Wolfsburg|TSG 1899 Hoffenheim|SV Werder Bremen|Olympique Marseille|Stade Rennais FC|Crystal Palace|Wolverhampton Wanderers|Real Sociedad|UC Sampdoria|Genoa CFC|FC Schalke 04|Borussia Mönchengladbach|Eintracht Frankfurt|VfB Stuttgart|SL Benfica|FC Porto|Sporting CP|Ajax Amsterdam|PSV Eindhoven|Feyenoord Rotterdam|Red Bull Salzburg|Club Brugge KV|FC Basel 1893|Shakhtar Donetsk|Celtic FC|RSC Anderlecht|CA River Plate|CA Boca Juniors|KRC Genk'.split('|')
CN2={'Borussia Mönchengladbach':'Mönchengladbach','SV Werder Bremen':'Werder Bremen','FC Basel 1893':'Basel','RSC Anderlecht':'Anderlecht','CA Boca Juniors':'Boca Juniors','KRC Genk':'Genk','Genoa CFC':'Genoa'}
sl=lambda c:re.sub(r'[^a-z]','',nrm(c))[:16]
nm=lambda c:CN2.get(c,cn(c))
ex={x['id'] for k in('tr','tp','nat') for x in M[k]}
def add(id,title,sub,f):
    r=mk([t for t in T if f(t)])
    if not r: print('RÖVID',id);return
    k,d=diff(r[0])
    if d=='könnyű' and not id.startswith('tr_y20') : d='közepes'
    for x in r[0]: x['n']=CAN.get(nrm(x['n']),x['n'])
    r=(r[0],[CAN.get(nrm(n),n) for n in r[1]])
    if k<.4: print('ismeretlen',id,k);return
    S.append(dict(id=id,title=title,sub=sub,d=d,per=PER,rows=r[0],next=r[1],k=k))
for c in IN: add('tr_'+sl(nm(c))+'_in',nm(c),'legdrágább érkezők',lambda t:t['buyer']==c and t['inlg'] in TOP5)
for c in OUT: add('tr_'+sl(nm(c))+'_sold',nm(c),'legdrágább eladások a top 5 bajnokságba',lambda t:t['seller']==c and t['inlg'] in TOP5)
NATS={'Belgium':'Belgák|belga','Italy':'Olaszok|olasz','Uruguay':'Uruguayiak|uruguayi','Colombia':'Kolumbiaiak|kolumbiai','Croatia':'Horvátok|horvát','Serbia':'Szerbek|szerb','Denmark':'Dánok|dán','Sweden':'Svédek|svéd','Norway':'Norvégok|norvég',"Cote d'Ivoire":'Elefántcsontpartiak|elefántcsontparti','Senegal':'Szenegáliak|szenegáli','Morocco':'Marokkóiak|marokkói','Nigeria':'Nigériaiak|nigériai','Ghana':'Ghánaiak|ghánai','Poland':'Lengyelek|lengyel','Ukraine':'Ukránok|ukrán','Switzerland':'Svájciak|svájci','United States':'Amerikaiak|amerikai','Türkiye':'Törökök|török','Austria':'Osztrákok|osztrák','Cameroon':'Kameruniak|kameruni','Chile':'Chileiek|chilei','Ireland':'Írek|ír','Scotland':'Skótok|skót','Wales':'Walesiek|walesi','Hungary':'Magyarok|magyar','Czech Republic':'Csehek|cseh','Greece':'Görögök|görög'}
for n,v in NATS.items():
    a,b=v.split('|'); add('tr_nat2_'+sl(n),a,f'legdrágább {b} igazolások a top 5 bajnokságba',lambda t:t['nat']==n and t['inlg'] in TOP5)
for y in range(2005,2026):
    add(f'tr_y{y}',f'{y} legdrágább igazolásai','top 5 bajnokság, téli és nyári ablak együtt',lambda t:t['y']==y and t['inlg'] in TOP5)
    if S and S[-1]['id']==f'tr_y{y}': S[-1]['per']=str(y)
print('tr új',len(S),collections.Counter(s['d'] for s in S))
assert len({s['id'] for s in S})==len(S) and not {s['id'] for s in S}&ex
json.dump(S,open('/tmp/w/n_tr.json','w'),ensure_ascii=False)
