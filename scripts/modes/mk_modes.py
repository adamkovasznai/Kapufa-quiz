import json
tr=json.load(open('/tmp/build/tr_sets.json'))
TRNOTE='Forrás: Transfermarkt (bónuszokkal együtt, euróban), a nagy tételek a Wikipédia átigazolási listájával összevetve. Időszak: 1992 nyarától 2026 januárjáig; a 2026 nyári piac még nincs benne, mert a források összegei eltérnek.'
for s in tr: s['note']=TRNOTE
nat=[
 dict(id='nat_arg_seriea',title='Argentinok a Serie A-ban',sub='legtöbb Serie A-gól · 1990 után is aktív játékosok, teljes Serie A-pályafutás',stat='gól',d='közepes',
  rows=[('Gabriel Batistuta','Fiorentina, Roma, Inter',184,''),('Hernán Crespo','Parma, Lazio, Inter, Milan, Genoa',153,''),('Lautaro Martínez','Inter',136,'aktív, 2026. október 19-i állapot'),('Paulo Dybala','Palermo, Juventus, Roma',131,'aktív, 2026. októberi állapot'),('Gonzalo Higuaín','Napoli, Juventus, Milan',125,''),('Mauro Icardi','Sampdoria, Inter',121,''),('Abel Balbo','Udinese, Roma, Parma, Fiorentina',117,''),('Rodrigo Palacio','Genoa, Inter, Bologna',93,''),('Diego Milito','Genoa, Inter',86,''),('Giovanni Simeone','Genoa, Fiorentina, Cagliari, Verona, Napoli, Torino',86,'aktív, 2026. októberi állapot')],
  next=['Diego Maradona','Julio Cruz','Germán Denis','Alejandro Gómez'],
  note='Forrás: El Gráfico (2026. 10. 19.) és Sky Sport Italia rangsora, játékosonként a Wikipédia klubstatisztikájával ellenőrizve. Az 1990 előtt visszavonult játékosok (Sívori, Angelillo) nincsenek benne.'),
 dict(id='nat_fra_pl',title='Franciák a Premier League-ben',sub='legtöbb Premier League-gól · 1992–2026',stat='gól',d='közepes',
  rows=[('Thierry Henry','Arsenal',175,''),('Nicolas Anelka','Arsenal, Liverpool, Man City, Bolton, Chelsea, West Brom',125,''),('Olivier Giroud','Arsenal, Chelsea',90,''),('Louis Saha','Fulham, Man United, Everton, Tottenham, Sunderland',85,''),('Eric Cantona','Leeds, Man United',70,''),('Anthony Martial','Man United',63,''),('Robert Pirès','Arsenal, Aston Villa',62,''),('Alexandre Lacazette','Arsenal',54,''),('Jean-Philippe Mateta','Crystal Palace',50,'aktív, 2026. november 5-i állapot'),('Steed Malbranque','Fulham, Tottenham, Sunderland',39,'')],
  next=['Neal Maupay','Loïc Rémy','Samir Nasri','Hugo Ekitike'],
  note='Forrás: Premier League hivatalos oldal (2018), 90min (2020) és a játékosok Wikipédia-statisztikái (2026). Kanouté (Mali) és Pépé (Elefántcsontpart) válogatottja miatt nem francia.'),
 dict(id='nat_hun_bl',title='Magyarok a Bundesligában',sub='legtöbb Bundesliga-meccs · minden idők',stat='meccs',d='könnyű',
  rows=[('Pál Dárdai','Hertha BSC',286,''),('Ádám Szalai','Mainz, Schalke, Hoffenheim, Hannover',276,''),('Péter Gulácsi','RB Leipzig',269,'aktív, 2026. május végi állapot'),('Willi Orbán','RB Leipzig',261,'aktív, 2026. május végi állapot'),('Krisztián Lisztes','Stuttgart, Werder Bremen, Gladbach',206,''),('Gábor Király','Hertha BSC',198,''),('Szabolcs Huszti','Hannover, Eintracht Frankfurt',162,''),('Tamás Hajnal','Kaiserslautern, Dortmund, Stuttgart',149,''),('Roland Sallai','SC Freiburg',138,''),('András Schäfer','Union Berlin',98,'aktív, 2026. május végi állapot')],
  next=['Dominik Szoboszlai','Imre Szabics','Zoltán Stieber'],
  note='Forrás: Transfermarkt-rangsor a Magyar Nemzetben (2026. 05. 29.), ellenőrizve a nool.hu (2026. 02.), a csakfoci.hu és a bundesliga.com adataival. Dárdai Pál 286 meccse a Bundesliga hivatalos oldalán is ennyi.'),
 dict(id='nat_hun_pl',title='Magyarok a Premier League-ben',sub='legtöbb Premier League-meccs · 1992–2026',stat='meccs',d='közepes',
  rows=[('Zoltán Gera','West Brom, Fulham',172,''),('Dominik Szoboszlai','Liverpool',110,'aktív, 2026. szeptember 20-i állapot'),('Milos Kerkez','Bournemouth, Liverpool',105,'aktív, 2026. szeptember 25-i állapot'),('Márton Fülöp','Sunderland, Man City, West Brom',44,'egy forrás szerint 45'),('Gábor Király','Crystal Palace, Aston Villa',37,''),('Ádám Bogdán','Bolton, Liverpool',26,''),('Péter Halmosi','Hull City',18,''),('Tamás Priskin','Watford',16,''),('Ákos Buzsáky','QPR',15,'egy forrás szerint 18'),('Sándor Torghelle','Crystal Palace',12,'')],
  next=['István Kozma'],
  note='Forrás: a játékosok Wikipédia-statisztikái (2026), összevetve a hatnet.hu listájával. Ahol a két forrás eltér, a sornál jelöltük.'),
]
for s in nat:
    s['rows']=[dict(r=i+1 if i==0 or v!=s['rows'][i-1][2] else None,n=n,c=c,v=v,a=a) for i,(n,c,v,a) in enumerate(s['rows'])]
    rk=0
    for i,r in enumerate(s['rows']):
        if r['r'] is None: r['r']=rk
        rk=r['r']
# válogatottak (döntős kezdők, 11v11 jegyzőkönyvek alapján; poszt a felállás szerint)
P=lambda *a:[dict(p=x[0],n=x[1]) for x in a]
NT={
 'esp10':dict(t='Spanyolország 2010',f='🇪🇸',ev='2010-es vb, döntő: Hollandia ellen 1–0 (hosszabbítás)',coach='Vicente del Bosque',cap='Iker Casillas',form='4-2-3-1',
  xi=P(('KAP','Iker Casillas'),('JHV','Sergio Ramos'),('KHV','Gerard Piqué'),('KHV','Carles Puyol'),('BHV','Joan Capdevila'),('VK','Sergio Busquets'),('VK','Xabi Alonso'),('JSZ','Pedro'),('KP','Xavi'),('BSZ','Andrés Iniesta'),('CSAT','David Villa')),
  bench=['Jesús Navas','Cesc Fàbregas','Fernando Torres']),
 'fra18':dict(t='Franciaország 2018',f='🇫🇷',ev='2018-as vb, döntő: Horvátország ellen 4–2',coach='Didier Deschamps',cap='Hugo Lloris',form='4-2-3-1',
  xi=P(('KAP','Hugo Lloris'),('JHV','Benjamin Pavard'),('KHV','Raphaël Varane'),('KHV','Samuel Umtiti'),('BHV','Lucas Hernández'),('VK','N\'Golo Kanté'),('VK','Paul Pogba'),('JSZ','Kylian Mbappé'),('KP','Antoine Griezmann'),('BSZ','Blaise Matuidi'),('CSAT','Olivier Giroud')),
  bench=['Steven N\'Zonzi','Corentin Tolisso','Nabil Fekir']),
 'bra02':dict(t='Brazília 2002',f='🇧🇷',ev='2002-es vb, döntő: Németország ellen 2–0',coach='Luiz Felipe Scolari',cap='Cafu',form='3-4-2-1',
  xi=P(('KAP','Marcos'),('KHV','Lúcio'),('KHV','Edmílson'),('KHV','Roque Júnior'),('JSZÉ','Cafu'),('KP','Gilberto Silva'),('KP','Kléberson'),('BSZÉ','Roberto Carlos'),('TK','Ronaldinho'),('TK','Rivaldo'),('CSAT','Ronaldo')),
  bench=['Juninho Paulista','Denílson']),
 'arg22':dict(t='Argentína 2022',f='🇦🇷',ev='2022-es vb, döntő: Franciaország ellen 3–3, tizenegyesekkel 4–2',coach='Lionel Scaloni',cap='Lionel Messi',form='4-3-3',
  xi=P(('KAP','Emiliano Martínez'),('JHV','Nahuel Molina'),('KHV','Cristian Romero'),('KHV','Nicolás Otamendi'),('BHV','Nicolás Tagliafico'),('KP','Rodrigo De Paul'),('KP','Enzo Fernández'),('KP','Alexis Mac Allister'),('JSZ','Lionel Messi'),('CSAT','Julián Álvarez'),('BSZ','Ángel Di María')),
  bench=['Marcos Acuña','Gonzalo Montiel','Leandro Paredes','Lautaro Martínez','Germán Pezzella','Paulo Dybala']),
 'ita06':dict(t='Olaszország 2006',f='🇮🇹',ev='2006-os vb, döntő: Franciaország ellen 1–1, tizenegyesekkel 5–3',coach='Marcello Lippi',cap='Fabio Cannavaro',form='4-4-1-1',
  xi=P(('KAP','Gianluigi Buffon'),('JHV','Gianluca Zambrotta'),('KHV','Fabio Cannavaro'),('KHV','Marco Materazzi'),('BHV','Fabio Grosso'),('JK','Mauro Camoranesi'),('VK','Andrea Pirlo'),('VK','Gennaro Gattuso'),('BK','Simone Perrotta'),('TK','Francesco Totti'),('CSAT','Luca Toni')),
  bench=['Daniele De Rossi','Vincenzo Iaquinta','Alessandro Del Piero']),
 'ger14':dict(t='Németország 2014',f='🇩🇪',ev='2014-es vb, döntő: Argentína ellen 1–0 (hosszabbítás)',coach='Joachim Löw',cap='Philipp Lahm',form='4-3-3',
  xi=P(('KAP','Manuel Neuer'),('JHV','Philipp Lahm'),('KHV','Jérôme Boateng'),('KHV','Mats Hummels'),('BHV','Benedikt Höwedes'),('KP','Bastian Schweinsteiger'),('KP','Christoph Kramer'),('KP','Toni Kroos'),('JSZ','Thomas Müller'),('CSAT','Miroslav Klose'),('BSZ','Mesut Özil')),
  bench=['André Schürrle','Mario Götze','Per Mertesacker']),
 'esp26':dict(t='Spanyolország 2026',f='🇪🇸',ev='2026-os vb, döntő: Argentína ellen 1–0 (hosszabbítás)',coach='Luis de la Fuente',cap='Rodri',form='4-3-3',
  xi=P(('KAP','Unai Simón'),('JHV','Pedro Porro'),('KHV','Pau Cubarsí'),('KHV','Aymeric Laporte'),('BHV','Marc Cucurella'),('VK','Rodri'),('KP','Fabián Ruiz'),('KP','Dani Olmo'),('JSZ','Lamine Yamal'),('CSAT','Mikel Oyarzabal'),('BSZ','Álex Baena')),
  bench=['Ferran Torres','Pedri','Mikel Merino','Nico Williams','Eric García','Martín Zubimendi']),
 'fra98':dict(t='Franciaország 1998',f='🇫🇷',ev='1998-as vb, döntő: Brazília ellen 3–0',coach='Aimé Jacquet',cap='Didier Deschamps',form='4-3-2-1',
  xi=P(('KAP','Fabien Barthez'),('JHV','Lilian Thuram'),('KHV','Marcel Desailly'),('KHV','Frank Leboeuf'),('BHV','Bixente Lizarazu'),('KP','Christian Karembeu'),('KP','Didier Deschamps'),('KP','Emmanuel Petit'),('TK','Zinédine Zidane'),('TK','Youri Djorkaeff'),('CSAT','Stéphane Guivarc\'h')),
  bench=['Alain Boghossian','Christophe Dugarry','Patrick Vieira']),
}
NTD=[('esp10','fra18',52,'1–1, tizenegyesekkel Spanyolország'),('bra02','arg22',50,'2–2, hosszabbítás után'),('ger14','ita06',55,'1–0 Németország'),('esp26','esp10',45,'1–1, a 2010-es csapat nyer tizenegyesekkel'),('fra98','fra18',50,'1–1, hosszabbítás után'),('ger14','bra02',53,'2–1 Németország')]
nt=[dict(id='nt_'+a+'_'+b,a=a,b=b,pa=pa,tip=tip) for a,b,pa,tip in NTD]
NTNOTE='Kezdőcsapatok, cserék, kapitányok és szövetségi kapitányok: a döntők jegyzőkönyvei (11v11.com), a posztok a döntőbeli felállás szerint. Az esély és az eredménytipp a Kapufa véleménye.'
# klub álomcsapatok 1990–2026, 4-3-3 (vélemény)
POS=['KAP','JHV','KHV','KHV','BHV','KP','KP','KP','JSZ','CSAT','BSZ']
def club(name,coach,xi,bench): return dict(t=name,coach=coach,form='4-3-3',xi=[dict(p=p,n=n) for p,n in zip(POS,xi)],bench=bench)
CL={
 'real':club('Real Madrid','Carlo Ancelotti',['Iker Casillas','Dani Carvajal','Sergio Ramos','Fernando Hierro','Marcelo','Luka Modrić','Toni Kroos','Zinédine Zidane','Cristiano Ronaldo','Karim Benzema','Vinícius Júnior'],['Thibaut Courtois','Roberto Carlos','Raphaël Varane','Raúl','Ronaldo','Luís Figo','Jude Bellingham']),
 'barca':club('Barcelona','Pep Guardiola',['Víctor Valdés','Dani Alves','Carles Puyol','Gerard Piqué','Jordi Alba','Sergio Busquets','Xavi','Andrés Iniesta','Lionel Messi','Luis Suárez','Neymar'],['Marc-André ter Stegen','Ronald Koeman','Pep Guardiola','Rivaldo','Ronaldinho','Samuel Eto\'o','Lamine Yamal']),
 'mu':club('Manchester United','Alex Ferguson',['Peter Schmeichel','Gary Neville','Rio Ferdinand','Nemanja Vidić','Patrice Evra','Roy Keane','Paul Scholes','Michael Carrick','Cristiano Ronaldo','Wayne Rooney','Ryan Giggs'],['Edwin van der Sar','Jaap Stam','David Beckham','Eric Cantona','Ruud van Nistelrooy','Bruno Fernandes','Andy Cole']),
 'liverpool':club('Liverpool','Jürgen Klopp',['Alisson','Trent Alexander-Arnold','Virgil van Dijk','Jamie Carragher','Andrew Robertson','Steven Gerrard','Xabi Alonso','Jordan Henderson','Mohamed Salah','Luis Suárez','Sadio Mané'],['Pepe Reina','Sami Hyypiä','Javier Mascherano','Robbie Fowler','Michael Owen','Fernando Torres','Roberto Firmino']),
 'milan':club('AC Milan','Fabio Capello',['Dida','Cafu','Franco Baresi','Alessandro Nesta','Paolo Maldini','Andrea Pirlo','Gennaro Gattuso','Clarence Seedorf','Kaká','Marco van Basten','Andriy Shevchenko'],['Sebastiano Rossi','Alessandro Costacurta','Thiago Silva','Rui Costa','George Weah','Filippo Inzaghi','Zlatan Ibrahimović']),
 'inter':club('Inter','José Mourinho',['Júlio César','Maicon','Lúcio','Walter Samuel','Javier Zanetti','Esteban Cambiasso','Nicolò Barella','Wesley Sneijder','Samuel Eto\'o','Ronaldo','Lautaro Martínez'],['Samir Handanović','Marco Materazzi','Alessandro Bastoni','Dejan Stanković','Christian Vieri','Diego Milito','Zlatan Ibrahimović']),
 'bayern':club('Bayern München','Jupp Heynckes',['Manuel Neuer','Philipp Lahm','Jérôme Boateng','Lúcio','David Alaba','Joshua Kimmich','Bastian Schweinsteiger','Thomas Müller','Arjen Robben','Robert Lewandowski','Franck Ribéry'],['Oliver Kahn','Bixente Lizarazu','Stefan Effenberg','Toni Kroos','Jamal Musiala','Giovane Élber','Harry Kane']),
 'bvb':club('Borussia Dortmund','Jürgen Klopp',['Roman Weidenfeller','Łukasz Piszczek','Matthias Sammer','Mats Hummels','Dedê','İlkay Gündoğan','Andreas Möller','Jude Bellingham','Jadon Sancho','Pierre-Emerick Aubameyang','Marco Reus'],['Stefan Klos','Jürgen Kohler','Tomáš Rosický','Shinji Kagawa','Robert Lewandowski','Erling Haaland','Karl-Heinz Riedle']),
 'arsenal':club('Arsenal','Arsène Wenger',['David Seaman','Lee Dixon','Tony Adams','Sol Campbell','Ashley Cole','Patrick Vieira','Cesc Fàbregas','Martin Ødegaard','Bukayo Saka','Thierry Henry','Robert Pirès'],['Jens Lehmann','William Saliba','Emmanuel Petit','Declan Rice','Freddie Ljungberg','Dennis Bergkamp','Ian Wright']),
 'chelsea':club('Chelsea','José Mourinho',['Petr Čech','César Azpilicueta','John Terry','Ricardo Carvalho','Marcel Desailly','Claude Makélélé','Frank Lampard','N\'Golo Kanté','Arjen Robben','Didier Drogba','Eden Hazard'],['Thibaut Courtois','Branislav Ivanović','Michael Essien','Gianfranco Zola','Juan Mata','Diego Costa','Cole Palmer']),
}
CD=[('real','barca',50,'3–3'),('mu','liverpool',50,'2–2'),('milan','inter',54,'2–1 Milan'),('bayern','bvb',60,'3–1 Bayern'),('arsenal','chelsea',51,'2–2')]
cd=[dict(id='cl_'+a+'_'+b,a=a,b=b,pa=pa,tip=tip) for a,b,pa,tip in CD]
CLNOTE='1990–2026 közötti álomcsapatok 4-3-3-ban, csak olyan játékosokkal és edzőkkel, akik ebben az időszakban a klubnál voltak. Az összeállítás, az esély és a tipp a Kapufa véleménye; ezért van a szavazás.'
nat+=json.load(open('/tmp/build/nat_sets.json'))  # mk_nat.py: 2000/01–2024/25 Transfermarkt-listák
names=sorted({r['n'] for s in tr for r in s['rows']}|{n for s in tr for n in s['next']}|{r['n'] for s in nat for r in s['rows']}|{n for s in nat for n in s['next']})
out=dict(tr=tr,nat=nat,names=names)  # a párbajokat Ádám kérésére kivettük
json.dump(out,open('/home/user/kapufa-quiz/lib/modes-data.json','w'),ensure_ascii=False)
print(len(names),'names')
