# 2026-os átigazolások (2026. januári és 2026. nyári ablak) hozzáadása a /tmp/build/transfers.json-hoz (Ádám, 2026-12-11: „2026 decemberi legyen”).
# A Transfermarkt oldala és friss adatkészlete innen nem érhető el, ezért a forrás a Wikipédia:
#  - Premier League: „List of English football transfers summer 2026 / winter 2025–26” (fontban, 1 £ = 1,168 € – a Wikipédia
#    „most expensive transfers” listájának átváltása szerint), a 2026/27-es PL-tagság szerint (West Ham, Burnley, Wolves kiesett).
#  - La Liga, Serie A, Bundesliga, Ligue 1: a nagy klubok 2026–27-es (és 2025–26-os) idényoldalainak átigazolási táblázatai (euróban,
#    bónuszokkal együtt). A kisebb klubok 2026-os vételei hiányozhatnak.
# Utána: mk_tr.py, mk_pos.py (top 5 szűréssel), majd a lib/modes-data.json tr/tp sorainak cseréje (lásd README).
import json,os
H=os.path.dirname(os.path.abspath(__file__))
T=json.load(open('/tmp/build/transfers.json'))
by={}
for t in sorted(T,key=lambda t:t['y']): by[t['n']]=t
exec(open(H+'/mk_tr.py').read().split("SETS=[")[0].split("T=json.load")[1].split('\n',1)[1])  # CN
INV={v:k for k,v in CN.items()}
INV.update({'Barcelona':'FC Barcelona','Inter':'Inter Milan','Bayern München':'Bayern Munich','Atlético Madrid':'Atlético de Madrid','Bayer Leverkusen':'Bayer 04 Leverkusen','Monaco':'AS Monaco','Marseille':'Olympique Marseille','Lyon':'Olympique Lyon','Juventus':'Juventus FC','Chelsea':'Chelsea FC','Liverpool':'Liverpool FC','Arsenal':'Arsenal FC','Everton':'Everton FC','Napoli':'SSC Napoli','Roma':'AS Roma','Southampton':'Southampton FC','Sevilla':'Sevilla FC','Valencia':'Valencia CF','Fulham':'Fulham FC','Brentford':'Brentford FC','Bournemouth':'AFC Bournemouth','Sunderland':'Sunderland AFC','Lazio':'SS Lazio','Atalanta':'Atalanta BC','Porto':'FC Porto','Benfica':'SL Benfica','Lille':'LOSC Lille','Rennes':'Stade Rennais FC','Bologna':'Bologna FC 1909','Torino':'Torino FC','Genoa':'Genoa CFC','Ajax':'Ajax Amsterdam','PSV':'PSV Eindhoven','Club Brugge':'Club Brugge KV','Wolverhampton Wanderers':'Wolverhampton Wanderers'})
tm=lambda c: c if c in CN else INV.get(c,c)
# poszt (TM-kód) és nemzetiség az új játékosoknál (akiknek nincs korábbi átigazolása az adatban)
NEW={'Ewen Jaouen':('GK','France'),'Zadok Yohanna':('RW','Nigeria'),'Pascal Struijk':('CB','Netherlands'),'Jérémy Jacquet':('CB','France'),
'Marco Palestra':('RB','Italy'),'Hayden Hackney':('CM','England'),'Tyrique George':('LW','England'),'Geovany Quenda':('RW','Portugal'),
'Sean Steur':('CM','Netherlands'),'Luka Vušković':('CB','Croatia'),'Johan Manzambi':('CM','Switzerland'),'Aladji Bamba':('DM','France'),
'António Silva':('CB','Portugal'),'Lukáš Horníček':('GK','Czech Republic'),'Shea Charles':('DM','Northern Ireland'),'Ousmane Diomande':('CB','Cote d\'Ivoire'),
'Anan Khalaili':('RW','Israel'),'Ayyoub Bouaddi':('CM','France'),'Femi Azeez':('RW','England'),'Lucca Brughmans':('GK','Belgium'),
'Matias Fernandez-Pardo':('RW','Belgium'),'Ibrahim Mbaye':('LW','Senegal'),'Carl Rushworth':('GK','England'),'Caleb Yirenkyi':('CM','Ghana'),
'Konstantinos Tzolakis':('GK','Greece'),'Christos Mouzakitis':('CM','Greece'),'Abdul Fatawu':('RW','Ghana'),'Rayan':('RW','Brazil'),
'Oscar Bobb':('RW','Norway'),'Nilson Angulo':('LW','Ecuador'),'Ansu Fati':('LW','Spain'),'Kerim Alajbegović':('RW','Bosnia-Herzegovina'),
'Jeff Ekhator':('CF','Italy'),'Álex Grimaldo':('LB','Spain'),'Lee Kang-in':('AM','Korea, South'),'Curtis Jones':('CM','England'),
'Alisson Santos':('LW','Brazil'),'Rodrigo Mora':('AM','Portugal'),'Joane Gadou':('CB','France'),'Konstantinos Karetsas':('AM','Greece'),
'Giannis Konstantelias':('AM','Greece'),'Maghnes Akliouche':('RW','France'),'Mika Godts':('LW','Belgium'),'Rocco Reitz':('CM','Germany')}
R=json.load(open(H+'/data/tr2026.json'))
add=0
for r in R:
    if not r['inlg']: continue
    old=by.get(r['n'])
    pos,nat=(old['pos'],old['nat']) if old else NEW[r['n']]
    T.append(dict(pid=old['pid'] if old else 'w26:'+r['n'],n=r['n'],buyer=tm(r['buyer']),seller=tm(r['seller']),y=2026,fee=r['fee']*1e6,
        inlg=r['inlg'],outlg=None,nat=nat,pos=pos,win=r['win'],s='2025' if r['win']=='winter' else '2026',src='wiki',note=r.get('note','')))
    add+=1
json.dump(T,open('/tmp/build/transfers.json','w'),ensure_ascii=False)
print('added',add)
