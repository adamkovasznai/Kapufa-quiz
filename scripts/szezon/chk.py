import json,re,sys
sys.path.insert(0,'.')
from sq import nz
d=json.load(open('../../lib/szezon-data.json'))
T='''Milan 2003: Shevchenko, Rivaldo, Rui Costa, Simic, Redondo, Tomasson, Laursen
Milan 2005: Stam, Crespo, Kaka, Dhorasoo, Pancaro
Milan 2011: Ibrahimovic, Robinho, Pato, Thiago Silva, van Bommel, Boateng, Zambrotta, Abbiati, Flamini
Milan 2022: Leao, Tonali, Kessie, Bennacer, Tomori, Kjaer, Giroud, Maignan, Theo Hernandez, Rebic, Brahim Diaz
Real Madrid 2003: Ronaldo, Figo, Cambiasso, Makelele
Real Madrid 2007: van Nistelrooy, Robinho, Cannavaro, Emerson, Beckham, Reyes, Cassano, Higuain, Gago, Marcelo, Diarra, Guti, Ramos
Real Madrid 2008: Robben, Sneijder, Pepe, Heinze, Raul, Ramos, Casillas, Drenthe, Marcelo
Real Madrid 2012: Ozil, Di Maria, Kaka, Khedira, Benzema, Higuain, Xabi Alonso, Coentrao, Arbeloa, Varane, Sahin, Carvalho, Granero, Callejon
Real Madrid 2014: Bale, Isco, Illarramendi, Morata, Carvajal, Casemiro, Jese, Diego Lopez, Nacho
Real Madrid 2018: Kroos, Modric, Asensio, Vazquez, Kovacic, Theo Hernandez, Navas, Ceballos
Real Madrid 2024: Bellingham, Guler, Lunin, Kepa, Joselu, Tchouameni, Alaba, Courtois, Fran Garcia, Brahim Diaz
Barcelona 2005: Ronaldinho, Deco, Eto'o, Larsson, Giuly, Marquez, Belletti, van Bronckhorst, Puyol, Oleguer, Xavi, Iniesta, Messi, Edmilson, Davids X, Motta, Valdes, Sylvinho
Barcelona 2009: Messi, Henry, Eto'o, Yaya Toure, Keita, Hleb, Gudjohnsen, Bojan, Marquez, Abidal, Caceres, Busquets, Pedro, Pique, Dani Alves
Barcelona 2010: Ibrahimovic, Henry, Maxwell, Chygrynskiy, Pedro, Yaya Toure
Barcelona 2013: Song, Alba, Fabregas, Alexis Sanchez, Villa, Tello, Bartra, Thiago, Mascherano
Barcelona 2015: Suarez, Neymar, Rakitic, Bravo, ter Stegen, Mathieu, Vermaelen, Douglas
Barcelona 2018: Paulinho, Coutinho, Dembele, Umtiti, Andre Gomes, Semedo, Deulofeu, Mina
Barcelona 2025: Yamal, Pedri, Szczesny, Cubarsi, Inigo Martinez, Balde, Olmo, Fermin Lopez, Raphinha, Lewandowski, Ferran Torres
Manchester United 2001: Beckham, Yorke, Cole, Sheringham, Barthez, Stam, Keane, Solskjaer, Wes Brown, Butt, Silvestre, Irwin
Manchester United 2003: van Nistelrooy, Veron, Ferdinand, Forlan, Barthez, Beckham, Blanc, Fletcher, O'Shea
Manchester United 2007: Larsson, Smith, Heinze, Carrick, Ronaldo, Solskjaer, Vidic, Evra
Manchester United 2011: Berbatov, Hernandez, Nani, Valencia, Smalling, Anderson, Rafael, Fabio, Park
Manchester United 2013: van Persie, Kagawa, De Gea, Cleverley, Welbeck, Ferdinand, Scholes, Zaha X
Arsenal 2002: Adams, Seaman, Henry, Bergkamp, Pires, Ljungberg, Parlour, Lauren, Campbell, Wiltord, Kanu, van Bronckhorst, Dixon, Keown, Upson
Arsenal 2004: Reyes, Lehmann, Gilberto, Edu, Kolo Toure
Arsenal 2006: Hleb, Eboue, Flamini, Adebayor, Walcott, Fabregas, van Persie, Senderos, Clichy, Pires
Chelsea 2005: Robben, Duff, Gudjohnsen, Cole, Gallas, Kezman, Makelele, Cudicini, Carvalho, Paulo Ferreira, Bridge, Drogba, Huth, Tiago, Geremi, Parker
Chelsea 2008: Ballack, Shevchenko, Anelka, Malouda, Obi Mikel, Wright-Phillips, Essien, Belletti, Alex
Chelsea 2010: Deco, Anelka, Malouda, Zhirkov, Joe Cole, Kalou, Sturridge
Chelsea 2015: Hazard, Costa, Fabregas, Oscar, Willian, Remy, Drogba, Courtois, Filipe Luis, Azpilicueta, Cahill, Zouma, Schurrle, Cuadrado, Mikel, Matic, Ivanovic
Chelsea 2017: Kante, Moses, Marcos Alonso, Pedro, David Luiz, Batshuayi, Terry, Begovic
Chelsea 2021: Mount, Werner, Havertz, Pulisic, Ziyech, Giroud, Kovacic, Thiago Silva, Rudiger, Mendy, Hudson-Odoi, Abraham, Zouma, Chilwell, Christensen
Liverpool 2005: Alonso, Garcia, Baros, Cisse, Riise, Traore, Finnan, Hyypia, Kewell, Smicer, Hamann, Dudek, Biscan, Nunez, Morientes, Gerrard
Liverpool 2007: Crouch, Kuyt, Mascherano, Reina, Agger, Bellamy, Pennant, Fowler, Sissoko, Arbeloa, Gonzalez
Liverpool 2018: Coutinho, Lallana, Karius, Mignolet, Can, Oxlade-Chamberlain, Lovren, Salah, Mane
Liverpool 2019: Fabinho, Shaqiri, Origi, Sturridge, Keita, Alisson, Matip, Gomez, Milner
Liverpool 2025: Gakpo, Nunez, Jota, Szoboszlai, Gravenberch, Mac Allister, Bradley, Kelleher, Chiesa, van Dijk, Konate, Jones, Endo, Diaz
Manchester City 2012: Balotelli, Tevez, Aguero, Dzeko, Nasri, Silva, Johnson, Barry, de Jong, Kompany, Lescott, Hart, Richards, Zabaleta, Kolarov, Clichy, Milner
Manchester City 2018: Sane, Sterling, Jesus, Walker, Mendy, Delph, Otamendi, Ederson, Gundogan, Danilo, Laporte
Manchester City 2023: Haaland, Alvarez, Grealish, Mahrez, Ake, Akanji, Rodri, Palmer, Phillips, Lewis, Cancelo
Juventus 2003: Nedved, Trezeguet, Del Piero, Davids, Camoranesi, Thuram, Ferrara, Montero, Buffon, Zambrotta, Birindelli, Tudor, Tacchinardi, Conte, Di Vaio, Zalayeta
Juventus 2013: Pirlo, Vucinic, Quagliarella, Giovinco, Pogba, Vidal, Matri, Anelka, Bendtner
Juventus 2017: Higuain, Dybala, Dani Alves, Alex Sandro, Mandzukic, Cuadrado, Pjanic, Khedira, Pjaca, Neto, Rincon
Juventus 2019: Ronaldo, Bernardeschi, Cancelo, Szczesny, Can, Matuidi, Kean, Bentancur, Benatia
Inter 2006: Adriano, Figo, Recoba, Veron, Martins, Cruz, Cordoba, Samuel, Pizarro, Stankovic, Materazzi, Mihajlovic, Toldo, Favalli, Solari
Inter 2010: Milito, Eto'o, Sneijder, Pandev, Lucio, Maicon, Motta, Balotelli, Muntari, Quaresma, Vieira, Stankovic, Chivu, Mariga, Toldo
Inter 2021: Lukaku, Lautaro, Hakimi, Eriksen, Vidal, Perisic, Sensi, Young, Sanchez, Kolarov, Darmian
Bayern München 2001: Effenberg, Elber, Jancker, Scholl, Kahn, Lizarazu, Sagnol, Zickler, Salihamidzic, Paulo Sergio, Santa Cruz, Jeremies, Hargreaves, Andersson
Bayern München 2010: Robben, Ribery, Olic, Klose, Gomez, van Bommel, Butt, Toni, Demichelis, Badstuber, Muller, Pranjic, Tymoshchuk
Bayern München 2013: Mandzukic, Dante, Martinez, Shaqiri, Pizarro, Gustavo, Kroos, Boateng, Alaba
Bayern München 2020: Coutinho, Perisic, Davies, Pavard, Thiago, Goretzka, Coman, Gnabry, Tolisso, Martinez, Cuisance, Boateng
Dortmund 2002: Rosicky, Koller, Amoroso, Ewerthon, Kohler, Lehmann, Ricken, Reuter, Dede, Metzelder, Kehl, Worns, Heinrich
Dortmund 2012: Lewandowski, Kagawa, Hummels, Subotic, Gotze, Kuba X, Piszczek, Schmelzer, Weidenfeller, Bender, Gundogan, Perisic, Barrios, Grosskreutz, Kehl
Dortmund 2024: Sancho, Fullkrug, Hummels, Reus, Adeyemi, Brandt, Can, Kobel, Sabitzer, Malen, Schlotterbeck, Ryerson, Maatsen, Moukoko, Haller, Reyna
PSG 2013: Beckham, Ibrahimovic, Verratti, Lavezzi, Pastore, Menez, Thiago Silva, Sirigu, Motta, Lucas Moura, Gameiro, Matuidi, Alex, Maxwell, Jallet
PSG 2020: Neymar, Mbappe, Icardi, Cavani, Di Maria, Navas, Thiago Silva, Marquinhos, Bernat, Kehrer, Paredes, Gueye, Sarabia, Verratti, Herrera, Kimpembe
PSG 2022: Messi, Neymar, Mbappe, Ramos, Wijnaldum, Donnarumma, Hakimi, Navas, Icardi
Monaco 2004: Morientes, Giuly, Rothen, Evra, Prso, Adebayor, Givet, Bernardi, Zikos, Roma, Squillaci, Rodriguez, Ibarra, Plasil
Monaco 2017: Mbappe, Falcao, Bernardo Silva, Lemar, Fabinho, Bakayoko, Mendy, Sidibe, Glik, Subasic, Germain, Moutinho
Porto 2004: Deco, Maniche, Costinha, Carvalho, Paulo Ferreira, Baia, Derlei, Nuno Valente, McCarthy, Alenichev, Jorge Costa, Bosingwa, Pedro Mendes, Carlos Alberto
Atlético Madrid 2014: Costa, Villa, Turan, Koke, Gabi, Godin, Miranda, Courtois, Juanfran, Filipe Luis, Garcia, Tiago, Diego
Atlético Madrid 2021: Suarez, Felix, Llorente, Carrasco, Trippier, Oblak, Koke, Correa, Savic, Gimenez, Lemar, Saul, Hermoso, Dembele
Valencia 2001: Mendieta, Ayala, Canizares, Carew, Aimar, Baraja, Kily Gonzalez, Vicente, Pellegrino, Zahovic, Angloma, Carboni
Valencia 2004: Mista, Vicente, Rufete, Albelda, Baraja, Marchena, Curro Torres, Sissoko
Roma 2001: Batistuta, Totti, Montella, Cafu, Candela, Samuel, Emerson, Tommasi, Nakata, Delvecchio, Zago, Aldair, Zebina, Antonioli, Assuncao
Leverkusen 2002: Ballack, Lucio, Neuville, Ze Roberto, Schneider, Berbatov, Basturk, Butt, Ramelow, Nowotny, Kirsten, Placente
Leverkusen 2024: Wirtz, Xhaka, Boniface, Frimpong, Grimaldo, Tah, Tapsoba, Hincapie, Schick, Palacios, Hofmann, Andrich, Hradecky, Adli, Iglesias, Stanisic, Tella
Tottenham 2019: Kane, Son, Alli, Eriksen, Lloris, Trippier, Vertonghen, Alderweireld, Sissoko, Winks, Moura, Llorente, Rose, Wanyama, Dier, Lamela
Napoli 2023: Osimhen, Kvaratskhelia, Kim, Lobotka, Zielinski, Di Lorenzo, Rrahmani, Meret, Lozano, Politano, Simeone, Raspadori, Anguissa, Elmas, Ndombele
Napoli 2025: McTominay, Lukaku, Buongiorno, Neres, Gilmour, Spinazzola, Kvaratskhelia, Olivera, Lobotka
Lyon 2005: Juninho, Essien, Malouda, Govou, Cris, Coupet, Abidal, Wiltord, Diarra, Nilmar, Frau, Ben Arfa, Benzema, Reveillere, Cacapa
Lyon 2008: Benzema, Juninho, Ben Arfa, Kallstrom, Toulalan, Grosso, Govou, Bodmer, Keita, Squillaci, Fred, Boumsong
Werder Bremen 2004: Ailton, Micoud, Klasnic, Ernst, Baumann, Ismael, Krstajic, Borowski, Reinke, Valdez, Stalteri, Charisteas, Lisztes
Wolfsburg 2009: Dzeko, Grafite, Misimovic, Benaglio, Barzagli, Zaccardo, Gentner, Schafer, Josue
Stuttgart 2007: Gomez, Khedira, Hildebrand, Hitzlsperger, Cacau, Tasci, Meira, Pardo, Osorio, Magnin, Streller, Boka, Delpierre, Hilbert
Olaszország 2006: Totti, Del Piero, Pirlo, Toni, Gilardino, Iaquinta, De Rossi, Nesta, Inzaghi, Camoranesi
Németország 2014: Muller, Ozil, Schurrle, Gotze, Podolski, Mertesacker, Draxler, Khedira, Neuer, Mustafi
Brazília 2002: Ronaldo, Rivaldo, Ronaldinho, Cafu, Roberto Carlos, Lucio, Kaka, Marcos, Kleberson, Denilson, Juninho Paulista, Dida, Gilberto
Portugália 2016: Ronaldo, Eder, Nani, Quaresma, Pepe, Rui Patricio, Joao Mario, Renato Sanches, Moutinho, Guerreiro
Franciaország 2000: Zidane, Henry, Trezeguet, Djorkaeff, Dugarry, Pires, Wiltord, Vieira, Petit, Barthez, Lizarazu, Anelka, Micoud, Karembeu
Franciaország 2018: Mbappe, Griezmann, Pogba, Kante, Giroud, Varane, Umtiti, Pavard, Hernandez, Matuidi, Fekir, Dembele, Thauvin, Lemar'''
idx={(t[0],t[1]):t for t in d['t']};n=0;bad=[]
for l in T.split('\n'):
    k,v=l.split(': ');a,y=k.rsplit(' ',1);t=idx[(a,int(y))];s=[' '+nz(' '.join([d['p'][i][0]]+(d['p'][i][2] if len(d['p'][i])>2 else [])))+' ' for i in t[5][::2]]
    for x in v.split(', '):
        if x.endswith(' X'): continue
        n+=1
        if not any(' '+nz(x)+' ' in q for q in s): bad.append(f'{k}:{x}')
print(n,len(bad),bad)
