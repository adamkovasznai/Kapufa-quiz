import pickle,collections,json,sys
D=pickle.load(open('/tmp/t3/db.pkl','rb'));P,A,TN,LAST,ACT=D['P'],D['A'],D['TN'],D['LAST'],D['ACT']
ID=D["ID"]

CL={'Real Madrid':'Real Madrid','Barcelona':'FC Barcelona','Manchester United':'Manchester United','Tottenham Hotspur':'Tottenham Hotspur','Liverpool':'Liverpool FC','AC Milan':'AC Milan','Ajax':'Ajax Amsterdam','Arsenal':'Arsenal FC','Juventus':'Juventus FC','Chelsea':'Chelsea FC','Inter':'Inter Milan','Bayern München':'Bayern Munich','Borussia Dortmund':'Borussia Dortmund','Manchester City':'Manchester City','Paris Saint-Germain':'Paris Saint-Germain','Atlético Madrid':'Atlético de Madrid','Valencia':'Valencia CF','Sevilla':'Sevilla FC','Roma':'AS Roma','Lazio':'SS Lazio','Napoli':'SSC Napoli','Fiorentina':'ACF Fiorentina','Lyon':'Olympique Lyon','Marseille':'Olympique Marseille','Monaco':'AS Monaco','Porto':'FC Porto','Benfica':'SL Benfica','Sporting CP':'Sporting CP','PSV':'PSV Eindhoven','Feyenoord':'Feyenoord Rotterdam','Bayer Leverkusen':'Bayer 04 Leverkusen','Schalke 04':'FC Schalke 04','Everton':'Everton FC','Newcastle United':'Newcastle United','Aston Villa':'Aston Villa','West Ham United':'West Ham United','Villarreal':'Villarreal CF','Galatasaray':'Galatasaray','Fenerbahçe':'Fenerbahce','Celtic':'Celtic FC','Rangers':'Rangers FC','Werder Bremen':'SV Werder Bremen','Hamburger SV':'Hamburger SV','VfL Wolfsburg':'VfL Wolfsburg','Leicester City':'Leicester City','Southampton':'Southampton FC','Udinese':'Udinese Calcio','Sampdoria':'UC Sampdoria','Parma':'Parma Calcio 1913','Deportivo La Coruña':'Deportivo de La Coruña','Real Betis':'Real Betis Balompié','Athletic Bilbao':'Athletic Bilbao','Real Sociedad':'Real Sociedad','Lille':'LOSC Lille','Bordeaux':'FC Girondins Bordeaux','Zenit':'Zenit St. Petersburg','Shakhtar Donetsk':'Shakhtar Donetsk','Dynamo Kyiv':'Dynamo Kyiv','Anderlecht':'RSC Anderlecht','Besiktas':'Besiktas JK','Beşiktaş':'Besiktas JK','Olympiacos':'Olympiacos Piraeus','RB Leipzig':'RB Leipzig','Atalanta':'Atalanta BC','Stuttgart':'VfB Stuttgart','Fulham':'Fulham FC','Middlesbrough':'Middlesbrough FC','Blackburn Rovers':'Blackburn Rovers','Bolton Wanderers':'Bolton Wanderers','Crystal Palace':'Crystal Palace','Nottingham Forest':'Nottingham Forest','Wolverhampton':'Wolverhampton Wanderers','Brighton':'Brighton & Hove Albion','Leeds United':'Leeds United','Sunderland':'Sunderland AFC','Stoke City':'Stoke City','Torino':'Torino FC','Genoa':'Genoa CFC','Bologna':'Bologna FC 1909','Málaga':'Málaga CF','Espanyol':'RCD Espanyol Barcelona','Celta Vigo':'Celta de Vigo','Real Zaragoza':'Real Zaragoza','Mallorca':'RCD Mallorca','Rennes':'Stade Rennais FC','Nice':'OGC Nice','Saint-Étienne':'AS Saint-Étienne','Lens':'RC Lens','Hertha BSC':'Hertha BSC','Mönchengladbach':"Borussia Mönchengladbach",'Eintracht Frankfurt':'Eintracht Frankfurt','Hoffenheim':'TSG 1899 Hoffenheim','Al-Nassr':'Al-Nassr FC','LA Galaxy':'Los Angeles Galaxy','Inter Miami':'Inter Miami CF'}
for k,v in CL.items():
    if v not in ID and 0: print('NOID',k,v,[n for n in ID if v.split()[0] in n][:5])
def top10(base,others,k=10):
    b=ID[CL[base]]; o=[ID[CL[x]] for x in others]
    R=[]
    for p,a in A.items():
        if b in a and any(t in a for t in o) and LAST.get(p,0)>=1996:
            ap={base:a[b]}; [ap.__setitem__(x,a[t]) for x,t in zip(others,o) if t in a]
            R.append((P[p],ap,sum(ap.values()),[x for x,t in zip([base]+others,[b]+o) if t in ACT.get(p,[])],p))
    R.sort(key=lambda x:-x[2]); return R
if __name__=='__main__':
    for spec in sys.argv[1:]:
        cs=spec.split('/'); R=top10(cs[0],cs[1:])
        print(spec,'|',' ; '.join(f"{n} {t}{'*' if act else ''}" for n,a,t,act,_ in R[:12]))
def missing(base,others):
    names=[CL[base]]+[CL[x] for x in others]
    out=[]
    for p,m in D['E'].items():
        if p in A: continue
        if names[0] in m and any(n in m for n in names[1:]):
            out.append((D['EN'][p],{n:m[n] for n in names if n in m}))
    return out
