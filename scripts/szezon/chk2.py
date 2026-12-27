# fejből felsorolt csapat–játékos párok a 2. bővítéshez: ki hiányzik a keretből
import json
from sq import nz
d=json.load(open('../../lib/szezon-data.json'))
T='''Lazio 2000: Nesta, Nedved, Veron, Salas, Mihajlovic, Simeone, Almeyda, Mancini, Boksic, Stankovic, Conceicao, Favalli, Pancaro, Negro, Couto, Marchegiani, Inzaghi, Ravanelli, Sensini
Deportivo 2000: Makaay, Djalminha, Fran, Mauro Silva, Donato, Naybet, Flavio Conceicao, Songo'o, Manuel Pablo, Victor, Pauleta, Romero
Deportivo 2004: Valeron, Tristan, Pandiani, Luque, Molina, Naybet, Andrade, Sergio, Mauro Silva, Victor, Fran, Manuel Pablo, Capdevila, Romero, Munitis, Duscher
Leeds 2001: Viduka, Kewell, Bowyer, Smith, Ferdinand, Harte, Mills, Dacourt, Batty, Martyn, Radebe, Woodgate, Keane, Matteo, Bakke, Kelly
Galatasaray 2000: Hagi, Sukur, Popescu, Taffarel, Bulent, Capone, Okan, Emre, Sas, Umit, Ergun, Arif, Suat
Villarreal 2006: Riquelme, Forlan, Senna, Sorin, Tacchinardi, Arruabarrena, Quique Alvarez, Pena, Viera, Barbosa, Jose Mari, Josico, Guille Franco, Cazorla, Javi Venta, Gonzalo
Ajax 2019: de Ligt, de Jong, Ziyech, Tadic, Neres, Onana, van de Beek, Blind, Tagliafico, Mazraoui, Schone, Huntelaar, Dolberg
Ajax 2017: Onana, Sanchez, de Ligt, Veltman, Klaassen, Ziyech, Dolberg, Younes, Traore, Schone, Riedewald, Kluivert, Neres, Viergever
PSV 2005: Cocu, van Bommel, Park, Farfan, Vennegoor, Gomes, Alex, Bouma, Ooijer, Lee, Vogel, Beasley, Afellay
Sevilla 2006: Kanoute, Luis Fabiano, Saviola, Navas, Alves, Adriano, Palop, Navarro, Escude, Maresca, Renato, Marti, Puerta
Sevilla 2007: Kanoute, Luis Fabiano, Navas, Alves, Palop, Poulsen, Adriano, Puerta, Kerzhakov, Maresca, Renato
Sevilla 2014: Rakitic, Gameiro, Bacca, Beto, Fazio, Pareja, Mbia, Reyes, Vitolo, Coke, Moreno, Carrico, Marin, Iborra
Sevilla 2020: Banega, Ocampos, de Jong, Suso, Navas, Kounde, Diego Carlos, Reguilon, Bounou, Fernando, Jordan, En-Nesyri, Munir, Vaclik
Zenit 2008: Arshavin, Pogrebnyak, Tymoshchuk, Zyryanov, Denisov, Anyukov, Malafeev, Krizanac, Danny, Tekke, Fayzulin, Shirokov, Sirl
CSKA Moszkva 2005: Akinfeev, Ignashevich, Vagner Love, Carvalho, Zhirkov, Krasic, Olic, Odiah, Rahimic, Aldonin, Semberas, Gusev
Sahtar Donyeck 2009: Srna, Fernandinho, Willian, Jadson, Ilsinho, Luiz Adriano, Pyatov, Rat, Kucher, Chygrynskiy, Lewandowski, Brandao, Gladkyy
Eintracht Frankfurt 2022: Kostic, Trapp, Kamada, Borre, Tuta, Hinteregger, Ndicka, Rode, Sow, Knauff, Lindstrom, Hasebe, Jakic, Toure
Atalanta 2024: Lookman, Scamacca, De Ketelaere, Koopmeiners, Ederson, de Roon, Musso, Carnesecchi, Djimsiti, Hien, Scalvini, Zappacosta, Ruggeri, Pasalic, Kolasinac, Toloi, Miranchuk
Villarreal 2021: Gerard, Parejo, Pau Torres, Albiol, Capoue, Trigueros, Foyth, Rulli, Pedraza, Pino, Bacca, Alcacer, Moreno, Chukwueze, Coquelin, Asenjo
Celtic 2003: Larsson, Sutton, Hartson, Petrov, Lennon, Lambert, Thompson, Mjallby, Balde, Valgaeren, Douglas, Agathe, Maloney
Porto 2011: Falcao, Hulk, James, Moutinho, Guarin, Fernando, Helton, Rolando, Otamendi, Alvaro Pereira, Sapunaru, Varela, Belluschi, Fucile, Maicon
Porto 2003: Deco, Baia, Carvalho, Costa, Ferreira, Valente, Costinha, Maniche, Derlei, Capucho, Alenichev, Postiga
Benfica 2014: Cardozo, Gaitan, Salvio, Markovic, Lima, Rodrigo, Luisao, Garay, Oblak, Artur, Perez, Fejsa, Maxi Pereira, Siqueira, Matic
Juventus 2006: Ibrahimovic, Nedved, Vieira, Emerson, Trezeguet, Del Piero, Cannavaro, Thuram, Zambrotta, Buffon, Camoranesi, Mutu, Chiellini, Kovac, Abbiati
Schalke 2011: Neuer, Raul, Huntelaar, Farfan, Uchida, Howedes, Metzelder, Jurado, Matip, Papadopoulos, Edu, Draxler, Kluge, Sarpei
Horvátország 2018: Modric, Rakitic, Perisic, Mandzukic, Subasic, Vrsaljko, Lovren, Vida, Strinic, Brozovic, Rebic, Kramaric, Kovacic
Hollandia 2010: Robben, Sneijder, van Persie, Kuyt, van Bommel, de Jong, Stekelenburg, van der Wiel, Heitinga, Mathijsen, van Bronckhorst, Huntelaar, van der Vaart, Elia, Afellay
Uruguay 2010: Forlan, Suarez, Cavani, Muslera, Lugano, Godin, Maxi Pereira, Fucile, Perez, Arevalo, Abreu, Alvaro Pereira
Törökország 2002: Sukur, Rustu, Bastürk, Mansiz, Sas, Ozalan, Korkmaz, Davala, Tugay, Emre, Akyel, Nihat, Belozoglu
Marokkó 2022: Hakimi, Ziyech, Bounou, Amrabat, Ounahi, Saiss, Aguerd, Mazraoui, Boufal, En-Nesyri, Attiyat, El Yamiq
Csehország 2004: Nedved, Baros, Koller, Poborsky, Rosicky, Cech, Galasek, Jankulovski, Ujfalusi, Grygera, Bolf, Smicer, Heinz
Hollandia 2000: Bergkamp, Kluivert, Overmars, Zenden, Davids, Cocu, Seedorf, Stam, de Boer, van der Sar, van Bronckhorst, Reiziger, Makaay
Németország 2002: Ballack, Klose, Kahn, Schneider, Neuville, Hamann, Frings, Ramelow, Metzelder, Linke, Bierhoff, Jeremies, Bode
Real Madrid 2006: Zidane, Ronaldo, Beckham, Robinho, Raul, Casillas, Ramos, Carlos, Guti, Baptista, Gravesen, Helguera, Salgado, Cicinho, Woodgate, Cassano
Liverpool 2001: Owen, Gerrard, Fowler, Heskey, Hyypia, Henchoz, Babbel, Carragher, Westerveld, McAllister, Hamann, Murphy, Smicer, Litmanen, Berger, Barmby, Ziege
Manchester United 2000: Beckham, Scholes, Keane, Giggs, Cole, Yorke, Sheringham, Solskjaer, Stam, Neville, Irwin, Bosnich, Taibi, Butt, Silvestre
Werder Bremen 2009: Diego, Ozil, Pizarro, Almeida, Wiese, Mertesacker, Naldo, Fritz, Boenisch, Baumann, Frings, Tziolis, Rosenberg
Fulham 2010: Zamora, Gera, Dempsey, Davies, Duff, Murphy, Etuhu, Schwarzer, Hangeland, Hughes, Konchesky, Baird, Johnson
Middlesbrough 2006: Viduka, Hasselbaink, Yakubu, Downing, Mendieta, Boateng, Southgate, Riggott, Queudrue, Schwarzer, Parnaby, Rochemback, Maccarone, Morrison
Rangers 2022: Tavernier, Morelos, Kent, Aribo, Goldson, Bassey, Barisic, McGregor, Lundstram, Kamara, Jack, Ramsey, Davis, Roofe
Tottenham 2025: Son, Maddison, Kulusevski, Romero, van de Ven, Vicario, Johnson, Solanke, Porro, Udogie, Bissouma, Bentancur, Sarr, Richarlison
Aston Villa 2026: Watkins, Rogers, McGinn, Tielemans, Kamara, Martinez, Konsa, Torres, Cash, Digne, Maatsen, Buendia, Malen
Lens 2023: Openda, Fofana, Samba, Danso, Gradit, Medina, Frankowski, Machado, Sotoca, Thomasson, Abdul Samed, Said
Lens 2002: Diouf, Diop, Warmuz, Coly, Song, Sikora, Coulibaly, Sibierski, Bak, Pedron, Moreira
Barcelona 2000: Rivaldo, Figo, Kluivert, Guardiola, Xavi, Puyol, Cocu, de Boer, Hesp, Sergi, Abelardo, Zenden, Luis Enrique, Litmanen, Dani, Bogarde
Real Sociedad 2003: Nihat, Kovacevic, Xabi Alonso, Karpin, De Pedro, Westerveld, Aranburu, Aranzabal, Kvarme, Schurrer, Jauregui
Alavés 2001: Javi Moreno, Cruyff, Contra, Geli, Karmona, Eggen, Tellez, Herrera, Tomic, Desio, Astudillo, Ivan Alonso, Magno, Azkoitia
Athletic Bilbao 2012: Llorente, Muniain, Susaeta, Martinez, Herrera, de Marcos, Iraola, Amorebieta, Iturraspe, Iraizoz, Aurtenetxe, San Jose, Gurpegi, Toquero, Ibai Gomez
Dortmund 2019: Reus, Sancho, Alcacer, Witsel, Delaney, Akanji, Zagadou, Hakimi, Piszczek, Burki, Gotze, Guerreiro, Bruun Larsen, Diallo
Anglia 2021: Kane, Sterling, Saka, Foden, Mount, Grealish, Rice, Phillips, Maguire, Stones, Walker, Trippier, Shaw, Pickford, Rashford, Henderson
Roma 2018: Alisson, Dzeko, De Rossi, Nainggolan, Strootman, Manolas, Fazio, Florenzi, Kolarov, El Shaarawy, Under, Perotti, Pellegrini, Schick, Jesus
Leverkusen 2011: Vidal, Kiessling, Ballack, Rolfes, Bender, Adler, Sam, Barnetta, Castro, Hyypia, Reinartz, Schwaab, Kadlec, Renato Augusto, Derdiyok
Monaco 2000: Trezeguet, Giuly, Gallardo, Barthez, Marquez, Sagnol, Riise, Simone, Lamouchi, Costinha, Leonard, Christanval'''
idx={(t[0],t[1]):t for t in d['t']};n=0;bad=[]
for l in T.split('\n'):
    k,v=l.split(': ');a,y=k.rsplit(' ',1);t=idx[(a,int(y))];s=[' '+nz(' '.join([d['p'][i][0]]+(d['p'][i][2] if len(d['p'][i])>2 else [])))+' ' for i in t[5][::2]]
    for x in v.split(', '):
        n+=1
        if not any(' '+nz(x)+' ' in q for q in s): bad.append(f'{k}:{x}')
print(n,len(bad),bad)
