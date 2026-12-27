import json,re,sys,random,collections
sys.path.insert(0,'/tmp/w')
from lib import nrm
R='/home/user/kapufa-quiz/'
random.seed(2026)
M=json.load(open(R+'lib/modes-data.json'));D=json.load(open(R+'lib/data.json'))
fin=open(R+'lib/finals.js').read(); raw=re.search(r'const DATA = `\n(.*?)`',fin,re.S)[1].strip().split('\n')
FL={}
for l in raw:
    k,*t=l.split('#'); FL[(k[:2],int(k[2:]))]=[dict(team=a,coach=b,xi=[p.split('=') for p in c.split(';')]) for a,b,c in(x.split('|') for x in t)]
NOART=set()
az=lambda s:s if s in NOART else ('az ' if s[:2] in('19','18','5 ') or s[:4]=='NSZK' else 'a ' if s[0].isdigit() else 'az ' if nrm(s)[:1] in 'aeiou' or s[0] in 'ÁÉÍÓÖŐÚÜŰ' else 'a ')+s
Az=lambda s:s if s in NOART else az(s)[0].upper()+az(s)[1:]
def ys(y):
    y=str(y)
    if y[-2:]=='00': return y+('-es' if y=='2000' else '-as')
    if y[-1]=='0': return y+{'1':'-es','2':'-as','3':'-as','4':'-es','5':'-es','6':'-as','7':'-es','8':'-as','9':'-es'}[y[-2]]
    return y+{'1':'-es','2':'-es','3':'-as','4':'-es','5':'-ös','6':'-os','7':'-es','8':'-as','9':'-es'}[y[-1]]
def yb(y):
    s=ys(y); return str(y)+('-ban' if s.endswith(('-as','-os')) else '-ben')
def ss(y): # idény záró évből
    e=str(y)[2:]; return f'{y-1}–{e}'+'-'+ys(y).split('-')[1] if y!=2000 else '1999–2000-es'
class Bank:
    def __init__(s,ex): s.q=collections.defaultdict(list); s.seen=set(nrm(x['q']) for x in ex); s.ex=[(set(re.findall(r'\d{4}',x['q'])),x['a']) for x in ex]
    def add(s,tpl,q,a,w,x):
        w=[v for v in dict.fromkeys(w) if v!=a and v]
        if len(w)<3 or nrm(q) in s.seen: return
        y=set(re.findall(r'\d{4}',q))
        if y and any(a==ea and y==ey for ey,ea in s.ex): return
        s.seen.add(nrm(q)); s.q[tpl].append(dict(q=q,a=a,w=random.sample(w,3) if len(w)>3 else w,x=x))
    def take(s,n):
        L={k:random.sample(v,len(v)) for k,v in s.q.items()}; o=[]
        while len(o)<n and any(L.values()):
            for k in sorted(L):
                if L[k] and len(o)<n: o.append(L[k].pop())
        return o
def near(L,i,n=6):
    o=sorted(range(len(L)),key=lambda j:abs(j-i)); return [L[j] for j in o[1:n+1]]
SC=['1–0','2–0','2–1','3–1','3–0','3–2','4–1','4–2','4–0','5–2']
out={}
# ---------------- BL
RES=[(y,a,b,c) for y,a,b,c in [(int(m[0]),m[1],m[2],m[3]) for m in re.findall(r"\['(\d{4})', '([^']+)', '([^']+)', '([^']+)'\]",fin[fin.index('bl: ['):fin.index('eb: [')])]]
OLD='''1956|Real Madrid|4–3|Reims|Párizs
1957|Real Madrid|2–0|Fiorentina|Madrid
1958|Real Madrid|3–2 (h.u.)|AC Milan|Brüsszel
1959|Real Madrid|2–0|Reims|Stuttgart
1960|Real Madrid|7–3|Eintracht Frankfurt|Glasgow
1961|Benfica|3–2|Barcelona|Bern
1962|Benfica|5–3|Real Madrid|Amszterdam
1963|AC Milan|2–1|Benfica|London
1964|Inter|3–1|Real Madrid|Bécs
1965|Inter|1–0|Benfica|Milánó
1966|Real Madrid|2–1|Partizan|Brüsszel
1967|Celtic|2–1|Inter|Lisszabon
1968|Manchester United|4–1 (h.u.)|Benfica|London
1969|AC Milan|4–1|Ajax|Madrid
1970|Feyenoord|2–1 (h.u.)|Celtic|Milánó
1971|Ajax|2–0|Panathinaikosz|London
1972|Ajax|2–0|Inter|Rotterdam
1973|Ajax|1–0|Juventus|Belgrád
1975|Bayern München|2–0|Leeds United|Párizs
1976|Bayern München|1–0|Saint-Étienne|Glasgow
1977|Liverpool|3–1|Borussia Mönchengladbach|Róma
1978|Liverpool|1–0|Club Brugge|London
1979|Nottingham Forest|1–0|Malmö FF|München
1980|Nottingham Forest|1–0|Hamburger SV|Madrid
1981|Liverpool|1–0|Real Madrid|Párizs
1982|Aston Villa|1–0|Bayern München|Rotterdam
1983|Hamburger SV|1–0|Juventus|Athén
1984|Liverpool|1–1, tizenegyesekkel|Roma|Róma
1985|Juventus|1–0|Liverpool|Brüsszel
1986|Steaua București|0–0, tizenegyesekkel|Barcelona|Sevilla
1987|Porto|2–1|Bayern München|Bécs
1988|PSV|0–0, tizenegyesekkel|Benfica|Stuttgart
1989|AC Milan|4–0|Steaua București|Barcelona
1990|AC Milan|1–0|Benfica|Bécs
1991|Crvena zvezda|0–0, tizenegyesekkel|Marseille|Bari'''.split('\n')
CITY={1992:'London',1993:'München',1994:'Athén',1995:'Bécs',1996:'Róma',1997:'München',1998:'Amszterdam',1999:'Barcelona',2000:'Saint-Denis (Párizs)',2001:'Milánó',2002:'Glasgow',2003:'Manchester',2004:'Gelsenkirchen',2005:'Isztambul',2006:'Saint-Denis (Párizs)',2007:'Athén',2008:'Moszkva',2009:'Róma',2010:'Madrid',2011:'London',2012:'München',2013:'London',2014:'Lisszabon',2015:'Berlin',2016:'Milánó',2017:'Cardiff',2018:'Kijev',2019:'Madrid',2020:'Lisszabon',2021:'Porto',2022:'Saint-Denis (Párizs)',2023:'Isztambul',2024:'London',2025:'München',2026:'Budapest'}
F=[(int(a),b,c,d,e) for a,b,c,d,e in (l.split('|') for l in OLD)]+[(y,a,b,c,CITY[y]) for y,a,b,c in RES]
TS={1956:('Miloš Milutinović',8),1957:('Dennis Viollet',9),1958:('Alfredo Di Stéfano',10),1959:('Just Fontaine',10),1960:('Puskás Ferenc',12),1961:('José Águas',11),1962:('Heinz Strehl',8),1963:('José Altafini',14),1965:('José Torres',11),1967:('Paul Van Himst',6),1968:('Eusébio',6),1969:('Denis Law',9),1973:('Gerd Müller',11),1974:('Gerd Müller',8),1976:('Jupp Heynckes',6),1978:('Allan Simonsen',5),1979:('Claudio Sulser',11),1980:('Søren Lerby',10),1982:('Dieter Hoeneß',7),1983:('Paolo Rossi',6),1986:('Torbjörn Nilsson',7),1989:('Marco van Basten',10),1993:('Romário',7),1995:('George Weah',7),1996:('Jari Litmanen',9),1997:('Milinko Pantić',5),1998:('Alessandro Del Piero',10),2001:('Raúl',7),2002:('Ruud van Nistelrooy',10),2003:('Ruud van Nistelrooy',12),2004:('Fernando Morientes',9),2005:('Ruud van Nistelrooy',8),2006:('Andriy Shevchenko',9),2007:('Kaká',10),2008:('Cristiano Ronaldo',8),2009:('Lionel Messi',9),2010:('Lionel Messi',8),2011:('Lionel Messi',12),2012:('Lionel Messi',14),2013:('Cristiano Ronaldo',12),2014:('Cristiano Ronaldo',17),2016:('Cristiano Ronaldo',16),2017:('Cristiano Ronaldo',12),2018:('Cristiano Ronaldo',15),2019:('Lionel Messi',12),2020:('Robert Lewandowski',15),2021:('Erling Haaland',10),2022:('Karim Benzema',15),2023:('Erling Haaland',12),2026:('Kylian Mbappé',15)}
MOTM={2001:'Oliver Kahn',2002:'Zinédine Zidane',2003:'Paolo Maldini',2004:'Deco',2005:'Steven Gerrard',2006:"Samuel Eto'o",2007:'Filippo Inzaghi',2008:'Edwin van der Sar',2009:'Xavi',2010:'Diego Milito',2011:'Lionel Messi',2012:'Didier Drogba',2013:'Arjen Robben',2014:'Ángel Di María',2015:'Andrés Iniesta',2016:'Sergio Ramos',2017:'Cristiano Ronaldo',2018:'Gareth Bale',2019:'Virgil van Dijk',2020:'Kingsley Coman',2021:"N'Golo Kanté",2022:'Thibaut Courtois',2023:'Rodri',2024:'Dani Carvajal',2025:'Désiré Doué',2026:'Vitinha'}
def lineup(B,c,y,name,lv_hard):
    tt=FL.get((c,y)); 
    if not tt: return
    for i,t in enumerate(tt):
        o=tt[1-i]; gk=[n for p,n in t['xi'] if p=='GK'][0]
        gks=[n for (cc,yy),v in FL.items() if cc==c and abs(yy-y)<=(9 if c=='bl' else 17) for u in v for p,n in u['xi'] if p=='GK' and u['team']!=t['team'] and n!=gk]
        B.add('kapus',f'Ki védett {az(t["team"])} kapujában {az(name)}ben?',gk,gks,f'{Az(name)}: {tt[0]["team"]} – {tt[1]["team"]}.')
        co=[u['coach'] for (cc,yy),v in FL.items() if cc==c and abs(yy-y)<=(8 if c=='bl' else 17) for u in v if u['coach']!=t['coach']]
        B.add('edző',f'Ki ült {az(t["team"])} kispadján {az(name)}ben?',t['coach'],co,f'{Az(t["team"])} edzője {t["coach"]} volt.')
        own=[n for p,n in t['xi'] if p!='GK']; opp=[n for p,n in o['xi'] if p!='GK']
        # négy név közül egy volt az ellenfélé
        a=random.choice(opp); B.add('kakukk',f'Ki NEM {az(t["team"])} kezdőcsapatában játszott {az(name)}ben?',a,random.sample(own,3),f'{a} az ellenfél, {az(o["team"])} játékosa volt.')
def evek(B,win,mi,lf,ige):
    al=sorted(y for v in win.values() for y in v)
    for c,v in win.items():
        for y in v:
            o=[z for z in al if z not in v]; o.sort(key=lambda z:abs(z-y))
            B[lf(y)].add('év',f'{ige} {mi} {az(c)} az alábbiak közül?',str(y),[str(z) for z in o[:6]],f'{Az(c)} győzelmei: {", ".join(map(str,v))}.')
def lvl(y,a,b): return 'könnyű' if y>=a else 'közepes' if y>=b else 'nehéz'
def theme(t):
    ex=[q for l in M['mct'][t]['lv'].values() for q in l]+[q for l in M['mc'].values() for q in l]
    return {l:Bank(ex) for l in('könnyű','közepes','nehéz')}
B=theme('bl'); teams=[f[1] for f in F]; los=[f[3] for f in F]; cities=[f[4] for f in F]
for i,(y,w,s,l,c) in enumerate(F):
    lv=lvl(y,2009,1993); b=B[lv]; dn=ys(y)+(' BL-döntő' if y>=1993 else ' BEK-döntő'); x=f'{Az(dn)}: {w} – {l} {s}, helyszín: {c}.'
    pool=[t for t in near(teams,i,12)+near(los,i,12) if t not in(w,l)]
    b.add('győztes',f'Ki nyerte {az(dn)}t {az(l)} ellen?',w,pool,x)
    b.add('vesztes',f'Kit győzött le {az(w)} {az(dn)}ben?',l,pool,x)
    b.add('város',f'Melyik városban rendezték {az(dn)}t ({w} – {l})?',c,near(cities,i,10),x)
    if ',' not in s: 
        s0=s.split(' ')[0]; hu=' (h.u.)' in s
        B[{'könnyű':'közepes'}.get(lv,'nehéz')].add('eredmény',f'Mennyi lett {az(dn)} végeredménye ({w} – {l})?',s0,[z for z in SC if z!=s0][:7],x)
    if y in TS:
        n,g=TS[y]; pl=[v[0] for k,v in TS.items() if abs(k-y)<=9 and v[0]!=n]
        b.add('gólkirály',f'Ki lett a sorozat gólkirálya {az(ss(y))} {"BL" if y>=1993 else "BEK"}-idényben?',n,pl,f'{n} {g} gólt szerzett.')
    if y in MOTM:
        n=MOTM[y]; tt=FL[('bl',y)]; pl=[p for t in tt for _,p in t['xi'] if nrm(p)!=nrm(n)]
        B['közepes' if lv=='könnyű' else 'nehéz'].add('legjobb',f'Kit választottak a mérkőzés legjobbjának {az(dn)}ben ({w} – {l})?',n,random.sample(pl,6),x)
    lineup(B['nehéz' if y<2009 else 'közepes'],'bl',y,dn,0)
win=collections.defaultdict(list)
for f in F: win[f[1]].append(f[0])
evek(B,win,'BEK/BL-döntőt',lambda y:lvl(y,2009,1993),'Melyik évben nyert')
out['bl']=B
# ---------------- VB
HU=dict(x.split(':') for x in 'Uruguay:Uruguay|Argentina:Argentína|USA:Egyesült Államok|Yug:Jugoszlávia|Italy:Olaszország|Czs:Csehszlovákia|Ger:Németország|Aut:Ausztria|Hun:Magyarország|Bra:Brazília|Swe:Svédország|Esp:Spanyolország|FRG:NSZK|Fra:Franciaország|Eng:Anglia|Por:Portugália|URS:Szovjetunió|Ned:Hollandia|Pol:Lengyelország|Bel:Belgium|Bul:Bulgária|Cro:Horvátország|Tur:Törökország|Kor:Dél-Korea|Mar:Marokkó|Chi:Chile|Sui:Svájc|Mex:Mexikó|RSA:Dél-Afrika|Rus:Oroszország|Qat:Katar|Den:Dánia|Cze:Csehország|Gre:Görögország'.split('|'))
NOART|={v for v in HU.values() if v not in('NSZK','Szovjetunió','Egyesült Államok')}
V='''1930|Uruguay|Uruguay|Argentina|USA|Yug|4–2|Montevideo|Guillermo Stábile:8||
1934|Italy|Italy|Czs|Ger|Aut|2–1 (h.u.)|Róma|Oldřich Nejedlý:5||
1938|Fra|Italy|Hun|Bra|Swe|4–2|Colombes (Párizs)|Leônidas:7||
1950|Bra|Uruguay|Bra|Swe|Esp|||Ademir:9||
1954|Sui|FRG|Hun|Aut|Uruguay|3–2|Bern|Kocsis Sándor:11||
1958|Swe|Bra|Swe|Fra|FRG|5–2|Solna (Stockholm)|Just Fontaine:13|Didi|Pelé
1962|Chi|Bra|Czs|Chi|Yug|3–1|Santiago||Garrincha|Albert Flórián
1966|Eng|Eng|FRG|Por|URS|4–2 (h.u.)|London|Eusébio:9||
1970|Mex|Bra|Italy|FRG|Uruguay|4–1|Mexikóváros|Gerd Müller:10||Teófilo Cubillas
1974|FRG|FRG|Ned|Pol|Bra|2–1|München|Grzegorz Lato:7||Władysław Żmuda
1978|Argentina|Argentina|Ned|Bra|Italy|3–1 (h.u.)|Buenos Aires|Mario Kempes:6||Antonio Cabrini
1982|Esp|Italy|FRG|Pol|Fra|3–1|Madrid|Paolo Rossi:6|Paolo Rossi|Manuel Amoros
1986|Mex|Argentina|FRG|Fra|Bel|3–2|Mexikóváros|Gary Lineker:6|Diego Maradona|Enzo Scifo
1990|Italy|FRG|Argentina|Italy|Eng|1–0|Róma|Salvatore Schillaci:6|Salvatore Schillaci|Robert Prosinečki
1994|USA|Bra|Italy|Swe|Bul|0–0, tizenegyesekkel|Pasadena||Romário|Marc Overmars
1998|Fra|Fra|Bra|Cro|Ned|3–0|Saint-Denis (Párizs)|Davor Šuker:6|Ronaldo|Michael Owen
2002||Bra|Ger|Tur|Kor|2–0|Jokohama|Ronaldo:8|Oliver Kahn|Landon Donovan
2006|Ger|Italy|Fra|Ger|Por|1–1, tizenegyesekkel|Berlin|Miroslav Klose:5|Zinédine Zidane|Lukas Podolski
2010|RSA|Esp|Ned|Ger|Uruguay|1–0 (h.u.)|Johannesburg||Diego Forlán|Thomas Müller
2014|Bra|Ger|Argentina|Ned|Bra|1–0 (h.u.)|Rio de Janeiro|James Rodríguez:6|Lionel Messi|Paul Pogba
2018|Rus|Fra|Cro|Bel|Eng|4–2|Moszkva|Harry Kane:6|Luka Modrić|Kylian Mbappé
2022|Qat|Argentina|Fra|Cro|Mar|3–3, tizenegyesekkel|Luszail|Kylian Mbappé:8|Lionel Messi|Enzo Fernández
2026||Esp|Argentina|Eng|Fra|1–0 (h.u.)|East Rutherford (New York)||Rodri|Pau Cubarsí'''
E='''1960|Fra|URS|Yug|Czs|2–1 (h.u.)|Párizs|||
1964|Esp|Esp|URS|Hun|2–1|Madrid|||
1968|Italy|Italy|Yug|Eng||Róma|Dragan Džajić:2||
1972|Bel|FRG|URS|Bel|3–0|Brüsszel|Gerd Müller:4||
1976|Yug|Czs|FRG|Ned|2–2, tizenegyesekkel|Belgrád|Dieter Müller:4||
1980|Italy|FRG|Bel|Czs|2–1|Róma|Klaus Allofs:3||
1984|Fra|Fra|Esp||2–0|Párizs|Michel Platini:9||
1988|FRG|Ned|URS||2–0|München|Marco van Basten:5||
1992|Swe|Den|Ger||2–0|Göteborg|||
1996|Eng|Ger|Cze||2–1 (aranygól)|London|Alan Shearer:5|Matthias Sammer|
2000||Fra|Italy||2–1 (aranygól)|Rotterdam||Zinédine Zidane|
2004|Por|Gre|Por||1–0|Lisszabon|Milan Baroš:5|Theodoros Zagorakis|
2008||Esp|Ger||1–0|Bécs|David Villa:4|Xavi|
2012||Esp|Italy||4–0|Kijev||Andrés Iniesta|
2016|Fra|Por|Fra||1–0 (h.u.)|Saint-Denis (Párizs)|Antoine Griezmann:6|Antoine Griezmann|Renato Sanches
2020||Italy|Eng||1–1, tizenegyesekkel|London||Gianluigi Donnarumma|Pedri
2024|Ger|Esp|Eng||2–1|Berlin||Rodri|Lamine Yamal'''
def cups(t,rows,wc):
    B=theme(t); nm='vb' if wc else 'Eb'; L=[]
    for r in rows.split('\n'):
        p=r.split('|'); 
        if not wc: p=p[:5]+['']+p[5:]
        y,h,w,s2,t3,f4,sc,c,ts,bp,yp=p; L.append((int(y),HU.get(h,''),HU[w],HU[s2],HU.get(t3,''),HU.get(f4,''),sc,c,ts,bp,yp))
    col=lambda k:[r[k] for r in L if r[k]]
    allc=list(dict.fromkeys(col(2)+col(3)+col(4)+col(5)))
    for y,h,w,l,t3,f4,sc,c,ts,bp,yp in L:
        lv=lvl(y,2006,1990) if wc else lvl(y,2008,1988); b=B[lv]; T=f'{ys(y)} {nm}'; Tn=f'{ys(y)} {"világbajnokság" if wc else "Európa-bajnokság"}'; hd={'könnyű':'közepes'}.get(lv,'nehéz')
        x=f'{Az(ys(y))} {nm}: 1. {w}, 2. {l}'+(f', 3. {t3}' if t3 else '')+(f', 4. {f4}' if f4 else '')+'.'
        era=[r for r in L if abs(r[0]-y)<=16]; pool=[z for r in era for z in r[2:6] if z and z not in(w,l,t3,f4)]+[z for z in allc if z not in(w,l,t3,f4) and (y<1992)==(z in('NSZK','Szovjetunió','Csehszlovákia','Jugoszlávia') or (y<1992 and z not in('Németország','Horvátország','Csehország')))]
        pool=[z for z in dict.fromkeys(pool) if (z not in('NSZK','Szovjetunió','Csehszlovákia','Jugoszlávia') if y>=1992 else z not in('Németország','Horvátország','Csehország','Oroszország'))]
        dn=f'{ys(y)} {"vb" if wc else "Eb"}-döntő'
        if sc or not wc:
            b.add('győztes',f'Melyik válogatott nyerte {az(dn)}t {az(l)} ellen?',w,pool,x); b.add('vesztes',f'Melyik válogatottat győzte le {az(w)} {az(dn)}ben?',l,pool,x)
            b.add('város',f'Melyik városban játszották {az(dn)}t?' ,c,[z for z in col(7) if z!=c],f'{Az(dn)}: {w} – {l}, helyszín: {c}.')
        else: b.add('győztes',f'Melyik válogatott nyerte {az(Tn)}ot?',w,pool+[l],x)
        if h: b.add('rendező',f'Melyik ország rendezte {az(Tn)}ot?',h,[z for z in dict.fromkeys(col(1)+[w,l]) if z!=h and (z not in('NSZK','Jugoszlávia','Szovjetunió','Csehszlovákia') if y>=1992 else z not in('Németország','Horvátország','Oroszország'))],f'A rendező {h} volt, a győztes {w}.')
        if t3: B[hd if lv!='könnyű' else 'közepes'].add('bronz',f'Melyik válogatott lett harmadik {az(Tn)}on?',t3,pool+[f4],x)
        if sc and ',' not in sc: B[hd].add('eredmény',f'Mennyi lett {az(dn)} végeredménye ({w} – {l})?',sc.split(' ')[0],[z for z in SC if z!=sc.split(' ')[0]][:7],x)
        if ts:
            n,g=ts.split(':'); b.add('gólkirály',f'Ki lett {az(Tn)} gólkirálya?',n,[r[8].split(':')[0] for r in L if r[8] and abs(r[0]-y)<=24]+[r[9] for r in era if r[9]],f'{n} {g} gólt szerzett.')
        if bp: b.add('legjobb',f'Kit választottak {az(Tn)} legjobb játékosának?',bp,[r[9] for r in L if r[9] and abs(r[0]-y)<=20]+[r[10] for r in era if r[10]]+([ts.split(':')[0]] if ts else []),f'A torna legjobbja {bp} lett.')
        if yp: B[hd].add('fiatal',f'Ki lett {az(Tn)} legjobb fiatal játékosa?',yp,[r[10] for r in L if r[10] and abs(r[0]-y)<=40],f'A díjat {yp} kapta.')
        lineup(B['könnyű' if y>=(2018 if wc else 2016) else 'közepes' if y>=2000 else 'nehéz'],t,y,dn,0)
    win=collections.defaultdict(list)
    for r in L: win[r[2]].append(r[0])
    evek(B,win,'világbajnokságot' if wc else 'Európa-bajnokságot',lambda y:lvl(y,2006,1978) if wc else lvl(y,2008,1984),'Melyik évben nyert')
    return B
out['vb']=cups('vb',V,True); out['eb']=cups('eb',E,False)
NEW={}
for t,B in out.items():
    NEW[t]={l:B[l].take(45) for l in B}
    for l in B: print(t,l,len(NEW[t][l]),{k:len(v) for k,v in B[l].q.items()})
json.dump(NEW,open('/tmp/w/n_mct.json','w'),ensure_ascii=False)
if __name__=='__main__':
    for t in NEW:
        for l in NEW[t]:
            for q in random.sample(NEW[t][l],min(7,len(NEW[t][l]))): print(t,l,'|',q['q'],'→',q['a'],q['w'],'|',q['x'])
