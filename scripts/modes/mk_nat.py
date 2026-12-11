# Nemzetiség TOP 10 listák a salimt/football-datasets Transfermarkt-adataiból
# (player_performances.csv + player_profiles.csv, 2025. októberi állapot).
# Csak lezárt idények: 2000/01–2024/25, bajnoki gólok / meccsek.
import csv,json,re,collections,sys
PERF,PROF=sys.argv[1],sys.argv[2]
LG={'GB1':'Premier League','ES1':'La Liga','IT1':'Serie A','L1':'Bundesliga','FR1':'Ligue 1','UNG1':'NB I'}
P={}
for r in csv.DictReader(open(PROF,encoding='utf-8')):
    P[r['player_id']]=dict(n=re.sub(r'\s*\(\d+\)$','',r['player_name']),nat=(r['citizenship'] or '').split('  ')[0].strip())
def y0(s):
    a=int(s[:2]); return 1900+a if a>=90 else 2000+a
ST=collections.defaultdict(lambda: dict(g=0,m=0,clubs=[],lg=set()))
for r in csv.DictReader(open(PERF,encoding='utf-8')):
    lg=r['competition_id']
    if lg not in LG or r['player_id'] not in P: continue
    y=y0(r['season_name'])
    if not 2000<=y<=2024: continue
    k=(r['player_id'],lg); s=ST[k]
    s['g']+=int(float(r['goals'] or 0)); s['m']+=int(float(r['nb_on_pitch'] or 0))
    s['clubs'].append((y,r['team_name']))
json.dump({f'{p}|{l}':dict(g=v['g'],m=v['m'],clubs=sorted(v['clubs'])) for (p,l),v in ST.items()},open('/tmp/nat/stats.json','w'))
json.dump(P,open('/tmp/nat/prof.json','w'),ensure_ascii=False)
print(len(ST))

# ---- listák összeállítása ----
T5=['GB1','ES1','IT1','L1','FR1']
HU={'GB1':'Premier League','ES1':'La Liga','IT1':'Serie A','L1':'Bundesliga','FR1':'Ligue 1'}
NAT={'England':('Angolok','angol'),'Germany':('Németek','német'),'Spain':('Spanyolok','spanyol'),'Italy':('Olaszok','olasz'),'France':('Franciák','francia'),'Portugal':('Portugálok','portugál'),
 'Brazil':('Brazilok','brazil'),'Argentina':('Argentinok','argentin'),'Netherlands':('Hollandok','holland'),'Belgium':('Belgák','belga'),'Scotland':('Skótok','skót'),'Wales':('Walesiek','walesi'),
 'Ireland':('Írek','ír'),"Cote d'Ivoire":('Elefántcsontpartiak','elefántcsontparti'),'Nigeria':('Nigériaiak','nigériai'),'Senegal':('Szenegáliak','szenegáli'),'Norway':('Norvégok','norvég'),
 'Denmark':('Dánok','dán'),'Uruguay':('Uruguayiak','uruguayi'),'Colombia':('Kolumbiaiak','kolumbiai'),'Mexico':('Mexikóiak','mexikói'),'Serbia':('Szerbek','szerb'),'Chile':('Chileiek','chilei'),
 'Poland':('Lengyelek','lengyel'),'Croatia':('Horvátok','horvát'),'Austria':('Osztrákok','osztrák'),'Switzerland':('Svájciak','svájci'),'Japan':('Japánok','japán'),'Türkiye':('Törökök','török'),
 'United States':('Amerikaiak','amerikai'),'Morocco':('Marokkóiak','marokkói'),'Algeria':('Algériaiak','algériai'),'Mali':('Maliak','mali')}
IN={'GB1':'a Premier League-ben','ES1':'a La Ligában','IT1':'a Serie A-ban','L1':'a Bundesligában','FR1':'a Ligue 1-ben'}
EXC={'GB1':'Anglián','ES1':'Spanyolországon','IT1':'Olaszországon','L1':'Németországon','FR1':'Franciaországon'}
SPEC=[ # (nemzet, ligák, nehézség) ; ligák: 'XX' = egy liga, '-XX' = top 5 e nélkül, 'T5' = mind
 ('England','-GB1','közepes'),('Germany','-L1','nehéz'),('Spain','-ES1','közepes'),('Italy','-IT1','nehéz'),('France','-FR1','könnyű'),('Portugal','T5','könnyű'),
 ('Brazil','GB1','könnyű'),('Argentina','GB1','közepes'),('Netherlands','GB1','könnyű'),('Spain','GB1','könnyű'),('Portugal','GB1','közepes'),('Belgium','GB1','könnyű'),('Germany','GB1','közepes'),
 ('Scotland','GB1','hardcore'),('Wales','GB1','nehéz'),('Ireland','GB1','nehéz'),("Cote d'Ivoire",'GB1','közepes'),('Nigeria','GB1','nehéz'),('Senegal','GB1','közepes'),('Norway','GB1','közepes'),('Denmark','GB1','nehéz'),
 ('Brazil','ES1','közepes'),('Argentina','ES1','könnyű'),('Netherlands','ES1','nehéz'),('Portugal','ES1','közepes'),('Uruguay','ES1','közepes'),('Colombia','ES1','nehéz'),('France','ES1','könnyű'),('Mexico','ES1','hardcore'),
 ('Brazil','IT1','közepes'),('Netherlands','IT1','nehéz'),('Uruguay','IT1','nehéz'),('Colombia','IT1','nehéz'),('France','IT1','közepes'),('Serbia','IT1','nehéz'),('Belgium','IT1','közepes'),('Chile','IT1','hardcore'),
 ('Brazil','L1','nehéz'),('Netherlands','L1','közepes'),('France','L1','közepes'),('Poland','L1','hardcore'),('Croatia','L1','nehéz'),('Austria','L1','hardcore'),('Switzerland','L1','hardcore'),('Japan','L1','nehéz'),('Türkiye','L1','hardcore'),('Denmark','L1','hardcore'),('United States','L1','hardcore'),
 ('Brazil','FR1','nehéz'),('Argentina','FR1','nehéz'),("Cote d'Ivoire",'FR1','hardcore'),('Morocco','FR1','hardcore'),('Algeria','FR1','hardcore'),('Mali','FR1','hardcore'),('Belgium','FR1','hardcore'),
]
NOTE={('Italy','-IT1'):{'Daniel Caligiuri':'német–olasz kettős állampolgár, a Transfermarkt olaszként tartja nyilván'}}
CL=[(r'^(FC|AC|AS|SS|SSC|US|UC|ACF|RC|CF|CD|SD|UD|RCD|SC|SV|VfL|VfB|TSG|1\. FC|AFC|OGC|Stade|Olympique) ',''),(r' (FC|CF|AFC|Calcio|BC|SAD|CFC|1909|1907|1913|1919|04|05|1846|1899|1900|1902|1903|1904|1905|UD|SAD|AC)$','')]
CMAP={'Bologna FC':'Bologna','Parma Calcio':'Parma','Calcio Catania':'Catania','Espanyol Barcelona':'Espanyol','CA Osasuna':'Osasuna','Brestois 29':'Brest','Le Mans Union Club 72':'Le Mans','Montpellier HSC':'Montpellier','Grenoble Foot 38':'Grenoble','Dijon FCO':'Dijon','EA Guingamp':'Guingamp','ESTAC Troyes':'Troyes','SM Caen':'Caen','Amiens SC':'Amiens','AJ Auxerre':'Auxerre','Angers SCO':'Angers','1.FSV Mainz':'Mainz','1.FC Köln':'Köln','1.FC Nuremberg':'Nürnberg','1.FC Kaiserslautern':'Kaiserslautern','1.FC Union Berlin':'Union Berlin','1.FC Heidenheim':'Heidenheim','Nîmes Olympique':'Nîmes','Albacete Balompié':'Albacete','Istres Ouest Provence':'Istres','Paderborn 07':'Paderborn','Darmstadt 98':'Darmstadt','Évian Thonon Gaillard':'Évian','TSG 1899 Hoffenheim':'Hoffenheim','1899 Hoffenheim':'Hoffenheim','Levante UD':'Levante','Celta de Vigo':'Celta Vigo','Bayern Munich':'Bayern München','Inter Milan':'Inter','Atlético de Madrid':'Atlético Madrid','Olympique Lyon':'Lyon','Olympique Marseille':'Marseille','Paris Saint-Germain':'PSG','Wolverhampton Wanderers':'Wolverhampton','Brighton & Hove Albion':'Brighton','Tottenham Hotspur':'Tottenham','Manchester United':'Man United','Manchester City':'Man City','Real Betis Balompié':'Betis','Deportivo de La Coruña':'Deportivo','Borussia Mönchengladbach':'Gladbach','Bayer 04 Leverkusen':'Leverkusen','Eintracht Frankfurt':'Frankfurt','AS Monaco':'Monaco','Stade Rennais FC':'Rennes','RC Strasbourg Alsace':'Strasbourg','LOSC Lille':'Lille','FC Girondins Bordeaux':'Bordeaux','AS Saint-Étienne':'Saint-Étienne','Hamburger SV':'Hamburg','Hertha BSC':'Hertha','West Ham United':'West Ham','Newcastle United':'Newcastle','Leicester City':'Leicester'}
def cname(c):
    if c in CMAP: return CMAP[c]
    for a,b in CL: c=re.sub(a,b,c)
    return CMAP.get(c,c).strip()
def build():
    out=[]
    for nat,ls,d in SPEC:
        lgs=[x for x in T5 if x!=ls[1:]] if ls.startswith('-') else (T5 if ls=='T5' else [ls])
        A=collections.defaultdict(lambda:dict(g=0,clubs=[]))
        for (p,l),v in ST.items():
            if l in lgs and P[p]['nat']==nat and v['g']>0:
                A[p]['g']+=v['g']; A[p]['clubs']+=v['clubs']
        L=sorted(A.items(),key=lambda x:-x[1]['g'])
        top=L[:10]
        while len(L)>len(top) and L[len(top)][1]['g']==top[-1][1]['g']: top.append(L[len(top)])
        if any(not P[p]['n'] for p,_ in top): print('SKIP névtelen',nat,ls); continue
        rows=[];rk=0;prev=None
        for i,(p,v) in enumerate(top):
            if v['g']!=prev: rk=i+1; prev=v['g']
            cl=[];[cl.append(cname(c)) for _,c in sorted(v['clubs']) if cname(c) not in cl]
            rows.append(dict(r=rk,n=P[p]['n'],c=', '.join(cl),v=v['g'],a=NOTE.get((nat,ls),{}).get(P[p]['n'],'')))
        nxt=[P[p]['n'] for p,_ in L[len(top):len(top)+4] if P[p]['n']]
        pl,adj=NAT[nat]
        if ls.startswith('-'): title=f'{pl} külföldön'; sub=f'legtöbb bajnoki gól a top 5 bajnokságban, {EXC[ls[1:]]} kívül · 2000/01–2024/25'
        elif ls=='T5': title=f'{pl} a top 5 bajnokságban'; sub='legtöbb bajnoki gól (PL, La Liga, Serie A, Bundesliga, Ligue 1) · 2000/01–2024/25'
        else: title=f'{pl} {IN[ls]}'; sub=f'legtöbb {HU[ls]}-gól · 2000/01–2024/25'
        sid='nat_'+re.sub(r'[^a-z]','',nat.lower())[:6]+'_'+('no'+ls[1:].lower() if ls.startswith('-') else ls.lower())
        out.append(dict(id=sid,title=title,sub=sub,stat='gól',d=d,rows=rows,next=nxt,
            note='Forrás: Transfermarkt (salimt/football-datasets, 2025. októberi állapot). Csak bajnoki gólok a 2000/01 és 2024/25 közötti idényekből; a korábbi és a 2025/26-os gólok nem számítanak. Nemzetiség: a Transfermarkt elsődleges állampolgársága.'))
    return out
L=build()
json.dump(L,open('/tmp/build/nat_sets.json','w'),ensure_ascii=False,indent=1)
print(len(L),'nemzetiség-lista')
