import json,re
T=json.load(open('/tmp/build/transfers.json'))
CN={'FC Barcelona':'Barcelona','Juventus FC':'Juventus','Bayern Munich':'Bayern München','Inter Milan':'Inter','Chelsea FC':'Chelsea','Liverpool FC':'Liverpool','Arsenal FC':'Arsenal','Everton FC':'Everton','Atlético de Madrid':'Atlético Madrid','AS Monaco':'Monaco','SL Benfica':'Benfica','SSC Napoli':'Napoli','Ajax Amsterdam':'Ajax','AC Parma':'Parma','SS Lazio':'Lazio','AS Roma':'Roma','Bayer 04 Leverkusen':'Bayer Leverkusen','FC Porto':'Porto','LOSC Lille':'Lille','Olympique Lyon':'Lyon','Atalanta BC':'Atalanta','Torino FC':'Torino','ACF Fiorentina':'Fiorentina','UC Sampdoria':'Sampdoria','Udinese Calcio':'Udinese','Southampton FC':'Southampton','Fulham FC':'Fulham','Brentford FC':'Brentford','AFC Bournemouth':'Bournemouth','FC Schalke 04':'Schalke 04','Valencia CF':'Valencia','Real Betis Balompié':'Real Betis','São Paulo Futebol Clube':'São Paulo','Santos FC':'Santos','Guangzhou Evergrande Taobao':'Guangzhou Evergrande','Dynamo Kyiv':'Dinamo Kijev','Sporting CP':'Sporting CP','Leeds United':'Leeds United','Inter Milan':'Inter','Sevilla FC':'Sevilla','Olympique Marseille':'Marseille','Al-Hilal SFC':'Al-Hilal','Al-Nassr FC':'Al-Nassr','Al-Ittihad Club':'Al-Ittihad','Fenerbahce':'Fenerbahçe','Galatasaray':'Galatasaray','Besiktas JK':'Beşiktaş','PSV Eindhoven':'PSV','Feyenoord Rotterdam':'Feyenoord','Hamburger SV':'Hamburg','VfL Wolfsburg':'Wolfsburg','Villarreal CF':'Villarreal','Athletic Bilbao':'Athletic Bilbao','Paris Saint-Germain FC':'Paris Saint-Germain','Zenit St. Petersburg':'Zenit','Shakhtar Donetsk':'Sahtar Donyeck','Brighton & Hove Albion':'Brighton','Nottingham Forest':'Nottingham Forest','Wolverhampton Wanderers':'Wolverhampton','Crystal Palace':'Crystal Palace','Leicester City':'Leicester City','Cagliari Calcio':'Cagliari','US Sassuolo':'Sassuolo','Bologna FC 1909':'Bologna','Club Brugge KV':'Club Brugge','AC Fiorentina':'Fiorentina','GNK Dinamo Zagreb':'Dinamo Zágráb','Stade Rennais FC':'Rennes','OGC Nice':'Nice','RC Lens':'Lens','Celtic FC':'Celtic','Sunderland AFC':'Sunderland','TSG 1899 Hoffenheim':'Hoffenheim','Girona FC':'Girona','Hellas Verona':'Verona','Al-Qadsiah FC':'Al-Qadsiah','Al-Ahli SFC':'Al-Ahli','Shanghai SIPG':'Shanghai SIPG','Rangers FC':'Rangers','AZ Alkmaar':'AZ Alkmaar','SC Braga':'Braga','FC Girondins Bordeaux':'Bordeaux','Angers SCO':'Angers','CA River Plate':'River Plate','US Palermo':'Palermo','CD Leganés':'Leganés','Spartak Moscow':'Szpartak Moszkva','Union Saint-Gilloise':'Union Saint-Gilloise','CR Flamengo':'Flamengo','AS Bari':'Bari','FC Metz':'Metz','SC Heerenveen':'Heerenveen','Red Bull Salzburg':'Salzburg','VfB Stuttgart':'Stuttgart','Eintracht Frankfurt':'Eintracht Frankfurt','Real Sociedad':'Real Sociedad','Hertha BSC':'Hertha BSC','Norwich City':'Norwich City','Birmingham City':'Birmingham City','Trabzonspor':'Trabzonspor'}
cn=lambda c: CN.get(c,c)
TOP5={'Premier League','Laliga','Serie A','Bundesliga','Ligue 1'}
SETS=[
 ('all','A top 5 bajnokság legdrágább igazolásai','Premier League, La Liga, Serie A, Bundesliga, Ligue 1 · érkezők','könnyű',lambda t:t['inlg'] is not None),
 ('pl','Premier League','legdrágább érkezők','könnyű',lambda t:t['inlg']=='Premier League'),
 ('laliga','La Liga','legdrágább érkezők','könnyű',lambda t:t['inlg']=='Laliga'),
 ('real','Real Madrid','legdrágább érkezők','könnyű',lambda t:t['buyer']=='Real Madrid'),
 ('barca','Barcelona','legdrágább érkezők','könnyű',lambda t:t['buyer']=='FC Barcelona'),
 ('mu','Manchester United','legdrágább érkezők','közepes',lambda t:t['buyer']=='Manchester United'),
 ('chelsea','Chelsea','legdrágább érkezők','közepes',lambda t:t['buyer']=='Chelsea FC'),
 ('liverpool','Liverpool','legdrágább érkezők','közepes',lambda t:t['buyer']=='Liverpool FC'),
 ('city','Manchester City','legdrágább érkezők','közepes',lambda t:t['buyer']=='Manchester City'),
 ('arsenal','Arsenal','legdrágább érkezők','közepes',lambda t:t['buyer']=='Arsenal FC'),
 ('psg','Paris Saint-Germain','legdrágább érkezők','közepes',lambda t:t['buyer']=='Paris Saint-Germain'),
 ('seriea','Serie A','legdrágább érkezők','közepes',lambda t:t['inlg']=='Serie A'),
 ('juve','Juventus','legdrágább érkezők','közepes',lambda t:t['buyer']=='Juventus FC'),
 ('bvb_out','Borussia Dortmund','legdrágább eladások','közepes',lambda t:t['seller']=='Borussia Dortmund'),
 ('bayern','Bayern München','legdrágább érkezők','nehéz',lambda t:t['buyer']=='Bayern Munich'),
 ('bundesliga','Bundesliga','legdrágább érkezők','nehéz',lambda t:t['inlg']=='Bundesliga'),
 ('ligue1','Ligue 1','legdrágább érkezők','nehéz',lambda t:t['inlg']=='Ligue 1'),
 ('monaco_out','Monaco','legdrágább eladások','nehéz',lambda t:t['seller']=='AS Monaco'),
 ('atleti_out','Atlético Madrid','legdrágább eladások','nehéz',lambda t:t['seller']=='Atlético de Madrid'),
 ('spurs_out','Tottenham Hotspur','legdrágább eladások','nehéz',lambda t:t['seller']=='Tottenham Hotspur'),
 ('d2000','A 2000-es évek','legdrágább igazolások a top 5 bajnokságba, 2000–2009','nehéz',lambda t:t['inlg'] is not None and 2000<=t['y']<=2009),
 ('d1990','Az 1990-es évek','legdrágább igazolások a top 5 bajnokságba, 1992–1999','hardcore',lambda t:t['inlg'] is not None and t['y']<=1999),
 # 2026-12-11 bővítés: további klubok, eladók, bajnokságok, évtizedek, nemzetiségek
 ('inter','Inter','legdrágább érkezők','közepes',lambda t:t['buyer']=='Inter Milan'),
 ('milan','AC Milan','legdrágább érkezők','közepes',lambda t:t['buyer']=='AC Milan'),
 ('napoli','Napoli','legdrágább érkezők','nehéz',lambda t:t['buyer']=='SSC Napoli'),
 ('roma','Roma','legdrágább érkezők','nehéz',lambda t:t['buyer']=='AS Roma'),
 ('atleti','Atlético Madrid','legdrágább érkezők','közepes',lambda t:t['buyer']=='Atlético de Madrid'),
 ('spurs','Tottenham Hotspur','legdrágább érkezők','közepes',lambda t:t['buyer']=='Tottenham Hotspur'),
 ('newcastle','Newcastle United','legdrágább érkezők','nehéz',lambda t:t['buyer']=='Newcastle United'),
 ('villa','Aston Villa','legdrágább érkezők','nehéz',lambda t:t['buyer']=='Aston Villa'),
 ('westham','West Ham United','legdrágább érkezők','hardcore',lambda t:t['buyer']=='West Ham United'),
 ('bvb','Borussia Dortmund','legdrágább érkezők','nehéz',lambda t:t['buyer']=='Borussia Dortmund'),
 ('b04','Bayer Leverkusen','legdrágább érkezők','hardcore',lambda t:t['buyer']=='Bayer 04 Leverkusen'),
 ('rbl','RB Leipzig','legdrágább érkezők','hardcore',lambda t:t['buyer']=='RB Leipzig'),
 ('sevilla','Sevilla','legdrágább érkezők','hardcore',lambda t:t['buyer']=='Sevilla FC'),
 ('valencia','Valencia','legdrágább érkezők','hardcore',lambda t:t['buyer']=='Valencia CF'),
 ('om','Marseille','legdrágább érkezők','hardcore',lambda t:t['buyer']=='Olympique Marseille'),
 ('lyon','Lyon','legdrágább érkezők','hardcore',lambda t:t['buyer']=='Olympique Lyon'),
 ('real_out','Real Madrid','legdrágább eladások','közepes',lambda t:t['seller']=='Real Madrid'),
 ('barca_out','Barcelona','legdrágább eladások','közepes',lambda t:t['seller']=='FC Barcelona'),
 ('liverpool_out','Liverpool','legdrágább eladások','közepes',lambda t:t['seller']=='Liverpool FC'),
 ('chelsea_out','Chelsea','legdrágább eladások','nehéz',lambda t:t['seller']=='Chelsea FC'),
 ('juve_out','Juventus','legdrágább eladások','nehéz',lambda t:t['seller']=='Juventus FC'),
 ('ajax_out','Ajax','legdrágább eladások','nehéz',lambda t:t['seller']=='Ajax Amsterdam'),
 ('b04_out','Bayer Leverkusen','legdrágább eladások','nehéz',lambda t:t['seller']=='Bayer 04 Leverkusen'),
 ('napoli_out','Napoli','legdrágább eladások','hardcore',lambda t:t['seller']=='SSC Napoli'),
 ('saints_out','Southampton','legdrágább eladások','hardcore',lambda t:t['seller']=='Southampton FC'),
 ('lyon_out','Lyon','legdrágább eladások','hardcore',lambda t:t['seller']=='Olympique Lyon'),
 ('eredivisie','Eredivisie','legdrágább érkezők','hardcore',lambda t:t['inlg']=='Eredivisie'),
 ('superlig','Süper Lig','legdrágább érkezők','hardcore',lambda t:t['inlg']=='Super Lig'),
 ('saudi','Szaúdi bajnokság','legdrágább érkezők','nehéz',lambda t:t['inlg']=='Saudi Pro League'),
 ('d2010','A 2010-es évek','legdrágább igazolások a top 5 bajnokságba, 2010–2019','közepes',lambda t:t['inlg'] in TOP5 and 2010<=t['y']<=2019),
 ('d2020','A 2020-as évek','legdrágább igazolások a top 5 bajnokságba, 2020-tól','könnyű',lambda t:t['inlg'] in TOP5 and t['y']>=2020),
 ('nat_bra','Brazilok','legdrágább brazil igazolások a top 5 bajnokságba','könnyű',lambda t:t['inlg'] in TOP5 and t['nat']=='Brazil'),
 ('nat_fra','Franciák','legdrágább francia igazolások a top 5 bajnokságba','könnyű',lambda t:t['inlg'] in TOP5 and t['nat']=='France'),
 ('nat_eng','Angolok','legdrágább angol igazolások a top 5 bajnokságba','közepes',lambda t:t['inlg'] in TOP5 and t['nat']=='England'),
 ('nat_arg','Argentinok','legdrágább argentin igazolások a top 5 bajnokságba','közepes',lambda t:t['inlg'] in TOP5 and t['nat']=='Argentina'),
 ('nat_por','Portugálok','legdrágább portugál igazolások a top 5 bajnokságba','közepes',lambda t:t['inlg'] in TOP5 and t['nat']=='Portugal'),
 ('nat_esp','Spanyolok','legdrágább spanyol igazolások a top 5 bajnokságba','nehéz',lambda t:t['inlg'] in TOP5 and t['nat']=='Spain'),
 ('nat_ger','Németek','legdrágább német igazolások a top 5 bajnokságba','nehéz',lambda t:t['inlg'] in TOP5 and t['nat']=='Germany'),
 ('nat_ned','Hollandok','legdrágább holland igazolások a top 5 bajnokságba','hardcore',lambda t:t['inlg'] in TOP5 and t['nat']=='Netherlands'),
]
out=[]
for sid,title,sub,d,f in SETS:
    L=sorted([t for t in T if f(t)],key=lambda t:(-t['fee'],t['y']))
    seen=set();L=[t for t in L if not (t['pid'] in seen or seen.add(t['pid']))]  # játékosonként csak a legdrágább átigazolása
    top=L[:10]
    while len(L)>len(top) and L[len(top)]['fee']==top[-1]['fee']: top.append(L[len(top)])
    rows=[];rk=0;prev=None
    for i,t in enumerate(top):
        if t['fee']!=prev: rk=i+1; prev=t['fee']
        rows.append(dict(r=rk,n=t['n'],from_=cn(t['seller']),to=cn(t['buyer']),y=t['y'],fee=round(t['fee']/1e6,1)))
    names={r['n'] for r in rows}
    nxt=[]
    for t in L[len(top):]:
        if t['n'] not in names and t['n'] not in nxt: nxt.append(t['n'])
        if len(nxt)>=5: break
    for r in rows: r['from']=r.pop('from_')
    out.append(dict(id='tr_'+sid,title=title,sub=sub,d=d,rows=rows,next=nxt))
json.dump(out,open('/tmp/build/tr_sets.json','w'),ensure_ascii=False,indent=1)
print(len(out),'sets')
