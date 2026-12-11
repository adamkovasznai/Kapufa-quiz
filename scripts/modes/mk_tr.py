import json,re
T=json.load(open('/tmp/build/transfers.json'))
CN={'FC Barcelona':'Barcelona','Juventus FC':'Juventus','Bayern Munich':'Bayern München','Inter Milan':'Inter','Chelsea FC':'Chelsea','Liverpool FC':'Liverpool','Arsenal FC':'Arsenal','Everton FC':'Everton','Atlético de Madrid':'Atlético Madrid','AS Monaco':'Monaco','SL Benfica':'Benfica','SSC Napoli':'Napoli','Ajax Amsterdam':'Ajax','AC Parma':'Parma','SS Lazio':'Lazio','AS Roma':'Roma','Bayer 04 Leverkusen':'Bayer Leverkusen','FC Porto':'Porto','LOSC Lille':'Lille','Olympique Lyon':'Lyon','Atalanta BC':'Atalanta','Torino FC':'Torino','ACF Fiorentina':'Fiorentina','UC Sampdoria':'Sampdoria','Udinese Calcio':'Udinese','Southampton FC':'Southampton','Fulham FC':'Fulham','Brentford FC':'Brentford','AFC Bournemouth':'Bournemouth','FC Schalke 04':'Schalke 04','Valencia CF':'Valencia','Real Betis Balompié':'Real Betis','São Paulo Futebol Clube':'São Paulo','Santos FC':'Santos','Guangzhou Evergrande Taobao':'Guangzhou Evergrande','Dynamo Kyiv':'Dinamo Kijev','Sporting CP':'Sporting CP','Leeds United':'Leeds United'}
cn=lambda c: CN.get(c,c)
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
]
out=[]
for sid,title,sub,d,f in SETS:
    L=sorted([t for t in T if f(t)],key=lambda t:(-t['fee'],t['y']))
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
