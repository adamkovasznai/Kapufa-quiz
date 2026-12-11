import json,unicodedata,re
L={'Premier League':('🏴󠁧󠁢󠁥󠁮󠁧󠁿','Anglia',['Arsenal','Aston Villa','Bournemouth','Brentford','Brighton & Hove Albion','Chelsea','Coventry City','Crystal Palace','Everton','Fulham','Hull City','Ipswich Town','Leeds United','Liverpool','Manchester City','Manchester United','Newcastle United','Nottingham Forest','Sunderland','Tottenham Hotspur']),
'La Liga':('🇪🇸','Spanyolország',['Alavés','Athletic Bilbao','Atlético Madrid','Barcelona','Celta Vigo','Deportivo La Coruña','Elche','Espanyol','Getafe','Levante','Málaga','Osasuna','Racing Santander','Rayo Vallecano','Real Betis','Real Madrid','Real Sociedad','Sevilla','Valencia','Villarreal']),
'Serie A':('🇮🇹','Olaszország',['Atalanta','Bologna','Cagliari','Como','Fiorentina','Frosinone','Genoa','Inter','Juventus','Lazio','Lecce','AC Milan','Monza','Napoli','Parma','AS Roma','Sassuolo','Torino','Udinese','Venezia']),
'Bundesliga':('🇩🇪','Németország',['FC Augsburg','Union Berlin','Werder Bremen','Borussia Dortmund','SV Elversberg','Eintracht Frankfurt','SC Freiburg','Hamburger SV','TSG Hoffenheim','1. FC Köln','RB Leipzig','Bayer Leverkusen','Mainz 05','Borussia Mönchengladbach','Bayern München','SC Paderborn','Schalke 04','VfB Stuttgart']),
'Ligue 1':('🇫🇷','Franciaország',['Angers','Auxerre','Brest','Le Havre','Le Mans','Lens','Lille','Lorient','Lyon','Marseille','Monaco','Nice','Paris FC','Paris Saint-Germain','Rennes','Strasbourg','Toulouse','Troyes'])}
PRE={'fc','ac','as','sc','sv','tsg','vfb','rb','1.'}
def key(n):
    w=[x for x in n.split() if x.lower() not in PRE]
    return unicodedata.normalize('NFD',w[0])[0].upper()
AL={'Brighton & Hove Albion':['brighton'],'Manchester City':['man city','city'],'Manchester United':['man utd','man united','united'],'Tottenham Hotspur':['tottenham','spurs'],'Nottingham Forest':['forest','nottingham'],'Newcastle United':['newcastle'],'Leeds United':['leeds'],'Coventry City':['coventry'],'Hull City':['hull'],'Ipswich Town':['ipswich'],'Crystal Palace':['palace'],'Aston Villa':['villa'],'Athletic Bilbao':['athletic','athletic club','bilbao'],'Atlético Madrid':['atletico','atleti'],'Barcelona':['barca','fc barcelona'],'Celta Vigo':['celta'],'Deportivo La Coruña':['deportivo','depor','la coruna'],'Racing Santander':['racing'],'Rayo Vallecano':['rayo'],'Real Betis':['betis'],'Real Sociedad':['sociedad'],'Inter':['internazionale','inter milan'],'AC Milan':['milan'],'AS Roma':['roma'],'FC Augsburg':['augsburg'],'Union Berlin':['union','berlin'],'Werder Bremen':['bremen','werder'],'Borussia Dortmund':['dortmund','bvb'],'SV Elversberg':['elversberg'],'Eintracht Frankfurt':['frankfurt','eintracht'],'SC Freiburg':['freiburg'],'Hamburger SV':['hamburg','hsv'],'TSG Hoffenheim':['hoffenheim'],'1. FC Köln':['koln','koeln','cologne'],'RB Leipzig':['leipzig'],'Bayer Leverkusen':['leverkusen'],'Mainz 05':['mainz'],'Borussia Mönchengladbach':['gladbach','monchengladbach'],'Bayern München':['bayern','bayern munchen','bayern munich'],'SC Paderborn':['paderborn'],'Schalke 04':['schalke'],'VfB Stuttgart':['stuttgart'],'Paris Saint-Germain':['psg','paris sg'],'Lyon':['olympique lyonnais'],'Marseille':['olympique de marseille','om']}
clubs=[]
for lg,(f,c,cl) in L.items():
    for n in cl: clubs.append(dict(n=n,k=key(n),lg=lg,c=c,f=f,al=AL.get(n,[])))
from collections import defaultdict
by=defaultdict(list)
for x in clubs: by[x['k']].append(x)
sets=[]
for k in sorted(by):
    if len(by[k])>=2: sets.append(dict(id='abc_'+k,letter=k,lg=None,n=len(by[k])))
for lg in L:
    for k in sorted(by):
        m=[x for x in by[k] if x['lg']==lg]
        if len(m)>=2: sets.append(dict(id=f'abc_{k}_{lg.replace(" ","").lower()}',letter=k,lg=lg,n=len(m)))
print(len(clubs),len(sets)); print({k:len(v) for k,v in sorted(by.items())})
print([ (s['letter'],s['lg'],s['n']) for s in sets])
json.dump(dict(clubs=clubs,sets=sets),open('/tmp/build/abc.json','w'),ensure_ascii=False)
