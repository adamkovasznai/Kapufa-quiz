// Kezdőcsapatok kvíz (Ádám, 2026-12-14): BL-, EB- és vb-döntők 1992-től. Mindkét csapat kezdő 11-ét és az edzőt kell beírni.
// Forrás: az angol Wikipédia döntő-cikkeinek összeállításai (pl. „1992 European Cup final”, „UEFA Euro 2024 final”,
// „2026 FIFA World Cup final”), letöltve 2026-12-14. Soronként: sorozat+év # csapat|edző|kezdők (poszt=név, a Wikipédia posztjelölése: GK, RB, CB, DM, AM, CF…).
/* eslint-disable */
import { shareBtn } from './sharecard.js';
const DATA = `
bl1992#Sampdoria|Vujadin Boškov|GK=Gianluca Pagliuca;RB=Moreno Mannini;CB=Pietro Vierchowod;CB=Marco Lanna;LB=Srečko Katanec;RM=Attilio Lombardo;CM=Fausto Pari;CM=Toninho Cerezo;LM=Ivano Bonetti;CF=Roberto Mancini;CF=Gianluca Vialli#Barcelona|Johan Cruyff|GK=Andoni Zubizarreta;SW=Ronald Koeman;CB=Albert Ferrer;CB=Nando;DM=Pep Guardiola;RWB=Eusebio Sacristán;LWB=Juan Carlos;AM=José Mari Bakero;AM=Michael Laudrup;SS=Hristo Stoichkov;CF=Julio Salinas
bl1993#Marseille|Raymond Goethals|GK=Fabien Barthez;RB=Jocelyn Angloma;LB=Éric Di Meco;SW=Basile Boli;CM=Franck Sauzée;CB=Marcel Desailly;CM=Jean-Jacques Eydelie;CF=Alen Bokšić;LF=Rudi Völler;RF=Abedi Pele;CM=Didier Deschamps#AC Milan|Fabio Capello|GK=Sebastiano Rossi;RB=Mauro Tassotti;CB=Alessandro Costacurta;CB=Franco Baresi;LB=Paolo Maldini;RM=Gianluigi Lentini;CM=Demetrio Albertini;CM=Frank Rijkaard;LM=Roberto Donadoni;CF=Marco van Basten;CF=Daniele Massaro
bl1994#AC Milan|Fabio Capello|GK=Sebastiano Rossi;RB=Mauro Tassotti;CB=Filippo Galli;CB=Paolo Maldini;LB=Christian Panucci;RM=Zvonimir Boban;CM=Demetrio Albertini;CM=Marcel Desailly;LM=Roberto Donadoni;RF=Dejan Savićević;LF=Daniele Massaro#Barcelona|Johan Cruyff|GK=Andoni Zubizarreta;RB=Albert Ferrer;DM=Pep Guardiola;CB=Ronald Koeman;CB=Miguel Ángel Nadal;CM=José Mari Bakero;LB=Sergi Barjuán;RF=Hristo Stoichkov;CM=Guillermo Amor;CF=Romário;LF=Txiki Begiristain
bl1995#Ajax|Louis van Gaal|GK=Edwin van der Sar;RB=Michael Reiziger;CB=Danny Blind;DM=Frank Rijkaard;LB=Frank de Boer;RM=Clarence Seedorf;RF=Finidi George;LM=Edgar Davids;CF=Ronald de Boer;AM=Jari Litmanen;LF=Marc Overmars#AC Milan|Fabio Capello|GK=Sebastiano Rossi;RB=Christian Panucci;CB=Alessandro Costacurta;CB=Franco Baresi;LB=Paolo Maldini;DM=Demetrio Albertini;DM=Marcel Desailly;RM=Roberto Donadoni;LM=Zvonimir Boban;SS=Marco Simone;CF=Daniele Massaro
bl1996#Ajax|Louis van Gaal|GK=Edwin van der Sar;RB=Sonny Silooy;CB=Danny Blind;DM=Frank de Boer;LB=Winston Bogarde;RM=Ronald de Boer;RW=Finidi George;LM=Edgar Davids;CF=Nwankwo Kanu;AM=Jari Litmanen;LW=Kiki Musampa#Juventus|Marcello Lippi|GK=Angelo Peruzzi;RB=Moreno Torricelli;CB=Ciro Ferrara;CB=Pietro Vierchowod;LB=Gianluca Pessotto;CM=Didier Deschamps;DM=Paulo Sousa;CM=Antonio Conte;RW=Fabrizio Ravanelli;CF=Gianluca Vialli;LW=Alessandro Del Piero
bl1997#Borussia Dortmund|Ottmar Hitzfeld|GK=Stefan Klos;SW=Matthias Sammer;CB=Jürgen Kohler;CB=Martin Kree;RWB=Stefan Reuter;LWB=Jörg Heinrich;CM=Paul Lambert;CM=Paulo Sousa;AM=Andreas Möller;CF=Karl-Heinz Riedle;CF=Stéphane Chapuisat#Juventus|Marcello Lippi|GK=Angelo Peruzzi;RB=Sergio Porrini;CB=Ciro Ferrara;CB=Paolo Montero;LB=Mark Iuliano;DM=Didier Deschamps;RM=Angelo Di Livio;LM=Vladimir Jugović;AM=Zinedine Zidane;CF=Christian Vieri;CF=Alen Bokšić
bl1998#Juventus|Marcello Lippi|GK=Angelo Peruzzi;RB=Moreno Torricelli;CB=Mark Iuliano;CB=Paolo Montero;LB=Gianluca Pessotto;RM=Angelo Di Livio;CM=Didier Deschamps;CM=Edgar Davids;LM=Alessandro Del Piero;AM=Zinedine Zidane;CF=Filippo Inzaghi#Real Madrid|Jupp Heynckes|GK=Bodo Illgner;RB=Christian Panucci;CB=Manolo Sanchís;CB=Fernando Hierro;LB=Roberto Carlos;DM=Christian Karembeu;DM=Fernando Redondo;CM=Clarence Seedorf;AM=Fernando Morientes;AM=Predrag Mijatović;CF=Raúl
bl1999#Manchester United|Alex Ferguson|GK=Peter Schmeichel;RB=Gary Neville;CB=Ronny Johnsen;CB=Jaap Stam;LB=Denis Irwin;RM=Ryan Giggs;CM=David Beckham;CM=Nicky Butt;LM=Jesper Blomqvist;CF=Dwight Yorke;CF=Andy Cole#Bayern München|Ottmar Hitzfeld|GK=Oliver Kahn;SW=Lothar Matthäus;RB=Markus Babbel;CB=Thomas Linke;CB=Samuel Kuffour;LB=Michael Tarnat;CM=Stefan Effenberg;CM=Jens Jeremies;RF=Mario Basler;CF=Carsten Jancker;LF=Alexander Zickler
bl2000#Real Madrid|Vicente del Bosque|GK=Iker Casillas;RB=Míchel Salgado;CB=Aitor Karanka;CB=Iván Helguera;LB=Roberto Carlos;RM=Steve McManaman;CM=Fernando Redondo;CM=Iván Campo;LM=Raúl;CF=Fernando Morientes;CF=Nicolas Anelka#Valencia|Héctor Cúper|GK=Santiago Cañizares;RB=Jocelyn Angloma;CB=Miroslav Đukić;CB=Mauricio Pellegrino;LB=Gerardo;DM=Javier Farinós;RM=Gaizka Mendieta;CM=Gerard López;LM=Kily González;CF=Miguel Ángel Angulo;CF=Claudio López
bl2001#Bayern München|Ottmar Hitzfeld|GK=Oliver Kahn;CB=Samuel Kuffour;CB=Patrik Andersson;CB=Thomas Linke;DM=Owen Hargreaves;RM=Willy Sagnol;CM=Mehmet Scholl;CM=Stefan Effenberg;LM=Bixente Lizarazu;SS=Hasan Salihamidžić;CF=Giovane Élber#Valencia|Héctor Cúper|GK=Santiago Cañizares;RB=Jocelyn Angloma;CB=Roberto Ayala;CB=Mauricio Pellegrino;LB=Amedeo Carboni;CM=Gaizka Mendieta;CM=Rubén Baraja;CM=Kily González;AM=Pablo Aimar;CF=Juan Ginés Sánchez;CF=John Carew
bl2002#Bayer Leverkusen|Klaus Toppmöller|GK=Hans-Jörg Butt;RB=Zoltán Sebescen;CB=Boris Živković;CB=Lúcio;LB=Diego Placente;DM=Carsten Ramelow;RM=Bernd Schneider;CM=Michael Ballack;LM=Thomas Brdarić;AM=Yıldıray Baştürk;CF=Oliver Neuville#Real Madrid|Vicente del Bosque|GK=César;RB=Míchel Salgado;CB=Fernando Hierro;CB=Iván Helguera;LB=Roberto Carlos;DM=Claude Makélélé;RM=Luís Figo;LM=Santiago Solari;AM=Zinedine Zidane;CF=Raúl;CF=Fernando Morientes
bl2003#Juventus|Marcello Lippi|GK=Gianluigi Buffon;RB=Lilian Thuram;CB=Ciro Ferrara;CB=Igor Tudor;LB=Paolo Montero;RM=Mauro Camoranesi;CM=Alessio Tacchinardi;CM=Edgar Davids;LM=Gianluca Zambrotta;CF=David Trezeguet;CF=Alessandro Del Piero#AC Milan|Carlo Ancelotti|GK=Dida;RB=Alessandro Costacurta;CB=Alessandro Nesta;CB=Paolo Maldini;LB=Kakha Kaladze;RM=Gennaro Gattuso;CM=Andrea Pirlo;LM=Clarence Seedorf;AM=Rui Costa;CF=Andriy Shevchenko;CF=Filippo Inzaghi
bl2004#Monaco|Didier Deschamps|GK=Flavio Roma;RB=Hugo Ibarra;CB=Julien Rodriguez;CB=Gaël Givet;LB=Patrice Evra;CM=Édouard Cissé;CM=Lucas Bernardi;CM=Akis Zikos;RW=Ludovic Giuly;LW=Jérôme Rothen;CF=Fernando Morientes#Porto|José Mourinho|GK=Vítor Baía;RB=Paulo Ferreira;CB=Jorge Costa;CB=Ricardo Carvalho;LB=Nuno Valente;DM=Costinha;CM=Pedro Mendes;CM=Maniche;AM=Deco;CF=Carlos Alberto;CF=Derlei
bl2005#AC Milan|Carlo Ancelotti|GK=Dida;RB=Cafu;CB=Jaap Stam;CB=Alessandro Nesta;LB=Paolo Maldini;DM=Andrea Pirlo;RM=Gennaro Gattuso;LM=Clarence Seedorf;AM=Kaká;CF=Andriy Shevchenko;CF=Hernán Crespo#Liverpool|Rafael Benítez|GK=Jerzy Dudek;RB=Steve Finnan;CB=Jamie Carragher;CB=Sami Hyypiä;LB=Djimi Traoré;DM=Xabi Alonso;RM=Luis García;CM=Steven Gerrard;LM=John Arne Riise;SS=Harry Kewell;CF=Milan Baroš
bl2006#Barcelona|Frank Rijkaard|GK=Víctor Valdés;RB=Oleguer;CB=Rafael Márquez;CB=Carles Puyol;LB=Giovanni van Bronckhorst;DM=Edmílson;CM=Deco;CM=Mark van Bommel;RW=Ludovic Giuly;LW=Ronaldinho;CF=Samuel Eto'o#Arsenal|Arsène Wenger|GK=Jens Lehmann;RB=Emmanuel Eboué;CB=Kolo Touré;CB=Sol Campbell;LB=Ashley Cole;RM=Robert Pires;CM=Gilberto Silva;CM=Cesc Fàbregas;LM=Alexander Hleb;SS=Freddie Ljungberg;CF=Thierry Henry
bl2007#AC Milan|Carlo Ancelotti|GK=Dida;RB=Massimo Oddo;CB=Alessandro Nesta;CB=Paolo Maldini;LB=Marek Jankulovski;RM=Gennaro Gattuso;CM=Andrea Pirlo;CM=Massimo Ambrosini;LM=Clarence Seedorf;SS=Kaká;CF=Filippo Inzaghi#Liverpool|Rafael Benítez|GK=Pepe Reina;RB=Steve Finnan;CB=Jamie Carragher;CB=Daniel Agger;LB=John Arne Riise;DM=Xabi Alonso;DM=Javier Mascherano;RM=Jermaine Pennant;LM=Boudewijn Zenden;AM=Steven Gerrard;CF=Dirk Kuyt
bl2008#Manchester United|Alex Ferguson|GK=Edwin van der Sar;RB=Wes Brown;CB=Rio Ferdinand;CB=Nemanja Vidić;LB=Patrice Evra;RM=Owen Hargreaves;CM=Paul Scholes;CM=Michael Carrick;LM=Cristiano Ronaldo;CF=Wayne Rooney;CF=Carlos Tevez#Chelsea|Avram Grant|GK=Petr Čech;RB=Michael Essien;CB=Ricardo Carvalho;CB=John Terry;LB=Ashley Cole;DM=Claude Makélélé;CM=Michael Ballack;CM=Frank Lampard;RW=Joe Cole;LW=Florent Malouda;CF=Didier Drogba
bl2009#Barcelona|Pep Guardiola|GK=Víctor Valdés;RB=Carles Puyol;CB=Yaya Touré;CB=Gerard Piqué;LB=Sylvinho;DM=Sergio Busquets;CM=Xavi;CM=Andrés Iniesta;RW=Lionel Messi;LW=Thierry Henry;CF=Samuel Eto'o#Manchester United|Alex Ferguson|GK=Edwin van der Sar;RB=John O'Shea;CB=Rio Ferdinand;CB=Nemanja Vidić;LB=Patrice Evra;CM=Anderson;CM=Michael Carrick;CM=Ryan Giggs;RW=Park Ji-sung;LW=Wayne Rooney;CF=Cristiano Ronaldo
bl2010#Bayern München|Louis van Gaal|GK=Hans-Jörg Butt;RB=Philipp Lahm;CB=Daniel Van Buyten;CB=Martín Demichelis;LB=Holger Badstuber;CM=Mark van Bommel;CM=Bastian Schweinsteiger;RW=Arjen Robben;LW=Hamit Altıntop;CF=Thomas Müller;CF=Ivica Olić#Inter|José Mourinho|GK=Júlio César;RB=Maicon;CB=Lúcio;CB=Walter Samuel;LB=Cristian Chivu;CM=Javier Zanetti;CM=Esteban Cambiasso;AM=Wesley Sneijder;RF=Samuel Eto'o;CF=Diego Milito;LF=Goran Pandev
bl2011#Barcelona|Pep Guardiola|GK=Víctor Valdés;RB=Dani Alves;CB=Javier Mascherano;CB=Gerard Piqué;LB=Eric Abidal;DM=Sergio Busquets;CM=Xavi;CM=Andrés Iniesta;RF=David Villa;CF=Lionel Messi;LF=Pedro#Manchester United|Alex Ferguson|GK=Edwin van der Sar;RB=Fábio;CB=Rio Ferdinand;CB=Nemanja Vidić;LB=Patrice Evra;RM=Antonio Valencia;CM=Michael Carrick;CM=Ryan Giggs;LM=Park Ji-sung;SS=Wayne Rooney;CF=Javier Hernández
bl2012#Bayern München|Jupp Heynckes|GK=Manuel Neuer;RB=Philipp Lahm;CB=Jérôme Boateng;CB=Anatoliy Tymoshchuk;LB=Diego Contento;DM=Bastian Schweinsteiger;DM=Toni Kroos;RW=Arjen Robben;AM=Thomas Müller;LW=Franck Ribéry;CF=Mario Gómez#Chelsea|Roberto Di Matteo|GK=Petr Čech;RB=José Bosingwa;CB=David Luiz;CB=Gary Cahill;LB=Ashley Cole;DM=Mikel John Obi;CM=Frank Lampard;RW=Salomon Kalou;AM=Juan Mata;LW=Ryan Bertrand;CF=Didier Drogba
bl2013#Borussia Dortmund|Jürgen Klopp|GK=Roman Weidenfeller;RB=Łukasz Piszczek;CB=Neven Subotić;CB=Mats Hummels;LB=Marcel Schmelzer;CM=Sven Bender;CM=İlkay Gündoğan;RW=Jakub Błaszczykowski;AM=Marco Reus;LW=Kevin Großkreutz;CF=Robert Lewandowski#Bayern München|Jupp Heynckes|GK=Manuel Neuer;RB=Philipp Lahm;CB=Jérôme Boateng;CB=Dante;LB=David Alaba;CM=Javi Martínez;CM=Bastian Schweinsteiger;RW=Arjen Robben;AM=Thomas Müller;LW=Franck Ribéry;CF=Mario Mandžukić
bl2014#Real Madrid|Carlo Ancelotti|GK=Iker Casillas;RB=Dani Carvajal;CB=Raphaël Varane;CB=Sergio Ramos;LB=Fábio Coentrão;RM=Luka Modrić;CM=Sami Khedira;LM=Ángel Di María;RF=Gareth Bale;CF=Karim Benzema;LF=Cristiano Ronaldo#Atlético Madrid|Diego Simeone|GK=Thibaut Courtois;RB=Juanfran;CB=Miranda;CB=Diego Godín;LB=Filipe Luís;RM=Raúl García;CM=Tiago;CM=Gabi;LM=Koke;CF=Diego Costa;CF=David Villa
bl2015#Juventus|Massimiliano Allegri|GK=Gianluigi Buffon;RB=Stephan Lichtsteiner;CB=Andrea Barzagli;CB=Leonardo Bonucci;LB=Patrice Evra;DM=Andrea Pirlo;CM=Claudio Marchisio;CM=Paul Pogba;AM=Arturo Vidal;CF=Carlos Tevez;CF=Álvaro Morata#Barcelona|Luis Enrique|GK=Marc-André ter Stegen;RB=Dani Alves;CB=Gerard Piqué;CB=Javier Mascherano;LB=Jordi Alba;CM=Ivan Rakitić;CM=Sergio Busquets;CM=Andrés Iniesta;RF=Lionel Messi;CF=Luis Suárez;LF=Neymar
bl2016#Real Madrid|Zinedine Zidane|GK=Keylor Navas;RB=Dani Carvajal;CB=Sergio Ramos;CB=Pepe;LB=Marcelo;DM=Casemiro;CM=Luka Modrić;CM=Toni Kroos;RF=Gareth Bale;CF=Karim Benzema;LF=Cristiano Ronaldo#Atlético Madrid|Diego Simeone|GK=Jan Oblak;RB=Juanfran;CB=Stefan Savić;CB=Diego Godín;LB=Filipe Luís;RM=Saúl;CM=Gabi;CM=Augusto Fernández;LM=Koke;SS=Antoine Griezmann;CF=Fernando Torres
bl2017#Juventus|Massimiliano Allegri|GK=Gianluigi Buffon;CB=Andrea Barzagli;CB=Leonardo Bonucci;CB=Giorgio Chiellini;RM=Dani Alves;CM=Miralem Pjanić;CM=Sami Khedira;LM=Alex Sandro;AM=Paulo Dybala;CF=Gonzalo Higuaín;CF=Mario Mandžukić#Real Madrid|Zinedine Zidane|GK=Keylor Navas;RB=Dani Carvajal;CB=Sergio Ramos;CB=Raphaël Varane;LB=Marcelo;DM=Casemiro;CM=Toni Kroos;CM=Luka Modrić;RF=Isco;CF=Karim Benzema;LF=Cristiano Ronaldo
bl2018#Real Madrid|Zinedine Zidane|GK=Keylor Navas;RB=Dani Carvajal;CB=Raphaël Varane;CB=Sergio Ramos;LB=Marcelo;DM=Casemiro;CM=Luka Modrić;CM=Toni Kroos;AM=Isco;CF=Karim Benzema;CF=Cristiano Ronaldo#Liverpool|Jürgen Klopp|GK=Loris Karius;RB=Trent Alexander-Arnold;CB=Dejan Lovren;CB=Virgil van Dijk;LB=Andy Robertson;CM=James Milner;CM=Jordan Henderson;CM=Georginio Wijnaldum;RF=Mohamed Salah;CF=Roberto Firmino;LF=Sadio Mané
bl2019#Tottenham Hotspur|Mauricio Pochettino|GK=Hugo Lloris;RB=Kieran Trippier;CB=Toby Alderweireld;CB=Jan Vertonghen;LB=Danny Rose;CM=Moussa Sissoko;CM=Harry Winks;RW=Dele Alli;AM=Christian Eriksen;LW=Son Heung-min;CF=Harry Kane#Liverpool|Jürgen Klopp|GK=Alisson;RB=Trent Alexander-Arnold;CB=Joël Matip;CB=Virgil van Dijk;LB=Andy Robertson;CM=Jordan Henderson;CM=Fabinho;CM=Georginio Wijnaldum;RF=Mohamed Salah;CF=Roberto Firmino;LF=Sadio Mané
bl2020#Paris Saint-Germain|Thomas Tuchel|GK=Keylor Navas;RB=Thilo Kehrer;CB=Thiago Silva;CB=Presnel Kimpembe;LB=Juan Bernat;CM=Ander Herrera;CM=Marquinhos;CM=Leandro Paredes;RF=Ángel Di María;CF=Kylian Mbappé;LF=Neymar#Bayern München|Hansi Flick|GK=Manuel Neuer;RB=Joshua Kimmich;CB=Jérôme Boateng;CB=David Alaba;LB=Alphonso Davies;CM=Thiago;CM=Leon Goretzka;RW=Serge Gnabry;AM=Thomas Müller;LW=Kingsley Coman;CF=Robert Lewandowski
bl2021#Manchester City|Pep Guardiola|GK=Ederson;RB=Kyle Walker;CB=John Stones;CB=Rúben Dias;LB=Oleksandr Zinchenko;CM=Bernardo Silva;CM=İlkay Gündoğan;CM=Phil Foden;AM=Kevin De Bruyne;CF=Riyad Mahrez;CF=Raheem Sterling#Chelsea|Thomas Tuchel|GK=Édouard Mendy;CB=César Azpilicueta;CB=Thiago Silva;CB=Antonio Rüdiger;RWB=Reece James;LWB=Ben Chilwell;CM=Jorginho;CM=N'Golo Kanté;AM=Kai Havertz;AM=Mason Mount;CF=Timo Werner
bl2022#Liverpool|Jürgen Klopp|GK=Alisson;RB=Trent Alexander-Arnold;CB=Ibrahima Konaté;CB=Virgil van Dijk;LB=Andrew Robertson;CM=Jordan Henderson;CM=Fabinho;CM=Thiago Alcântara;RF=Mohamed Salah;CF=Sadio Mané;LF=Luis Díaz#Real Madrid|Carlo Ancelotti|GK=Thibaut Courtois;RB=Dani Carvajal;CB=Éder Militão;CB=David Alaba;LB=Ferland Mendy;CM=Luka Modrić;CM=Casemiro;CM=Toni Kroos;RF=Federico Valverde;CF=Karim Benzema;LF=Vinícius Júnior
bl2023#Manchester City|Pep Guardiola|GK=Ederson;CB=Manuel Akanji;CB=Rúben Dias;CB=Nathan Aké;DM=John Stones;DM=Rodri;RW=Bernardo Silva;AM=Kevin De Bruyne;AM=İlkay Gündoğan;LW=Jack Grealish;CF=Erling Haaland#Inter|Simone Inzaghi|GK=André Onana;CB=Matteo Darmian;CB=Francesco Acerbi;CB=Alessandro Bastoni;RM=Denzel Dumfries;CM=Nicolò Barella;CM=Marcelo Brozović;CM=Hakan Çalhanoğlu;LM=Federico Dimarco;CF=Lautaro Martínez;CF=Edin Džeko
bl2024#Borussia Dortmund|Edin Terzić|GK=Gregor Kobel;RB=Julian Ryerson;CB=Mats Hummels;CB=Nico Schlotterbeck;LB=Ian Maatsen;CM=Emre Can;CM=Marcel Sabitzer;RW=Jadon Sancho;AM=Julian Brandt;LW=Karim Adeyemi;CF=Niclas Füllkrug#Real Madrid|Carlo Ancelotti|GK=Thibaut Courtois;RB=Dani Carvajal;CB=Antonio Rüdiger;CB=Nacho;LB=Ferland Mendy;DM=Eduardo Camavinga;CM=Federico Valverde;CM=Toni Kroos;AM=Jude Bellingham;CF=Rodrygo;CF=Vinícius Júnior
bl2025#Paris Saint-Germain|Luis Enrique|GK=Gianluigi Donnarumma;RB=Achraf Hakimi;CB=Marquinhos;CB=Willian Pacho;LB=Nuno Mendes;CM=João Neves;CM=Vitinha;CM=Fabián Ruiz;RF=Désiré Doué;CF=Ousmane Dembélé;LF=Khvicha Kvaratskhelia#Inter|Simone Inzaghi|GK=Yann Sommer;CB=Benjamin Pavard;CB=Francesco Acerbi;CB=Alessandro Bastoni;RM=Denzel Dumfries;CM=Nicolò Barella;CM=Hakan Çalhanoğlu;CM=Henrikh Mkhitaryan;LM=Federico Dimarco;CF=Marcus Thuram;CF=Lautaro Martínez
bl2026#Paris Saint-Germain|Luis Enrique|GK=Matvey Safonov;RB=Achraf Hakimi;CB=Marquinhos;CB=Willian Pacho;LB=Nuno Mendes;RM=João Neves;CM=Vitinha;LM=Fabián Ruiz;RF=Désiré Doué;CF=Ousmane Dembélé;LF=Khvicha Kvaratskhelia#Arsenal|Mikel Arteta|GK=David Raya;RB=Cristhian Mosquera;CB=William Saliba;CB=Gabriel Magalhães;LB=Piero Hincapié;CM=Declan Rice;CM=Myles Lewis-Skelly;RW=Bukayo Saka;AM=Martin Ødegaard;LW=Leandro Trossard;CF=Kai Havertz
eb1992#Dánia|Richard Møller Nielsen|GK=Peter Schmeichel;CB=Lars Olsen;CB=Torben Piechnik;CB=Kent Nielsen;RWB=John Sivebæk;LWB=Kim Christofte;CM=John Jensen;CM=Kim Vilfort;AM=Henrik Larsen;SS=Brian Laudrup;CF=Flemming Povlsen#Németország|Berti Vogts|GK=Bodo Illgner;SW=Guido Buchwald;CB=Jürgen Kohler;CB=Thomas Helmer;RWB=Stefan Reuter;LWB=Andreas Brehme;CM=Matthias Sammer;CM=Stefan Effenberg;AM=Thomas Häßler;CF=Karl-Heinz Riedle;CF=Jürgen Klinsmann
eb1996#Csehország|Dušan Uhrin|GK=Petr Kouba;SW=Miroslav Kadlec;CB=Michal Horňák;CB=Jan Suchopárek;CM=Pavel Nedvěd;CM=Radek Bejbl;CM=Karel Rada;RW=Karel Poborský;AM=Patrik Berger;LW=Jiří Němec;CF=Pavel Kuka#Németország|Berti Vogts|GK=Andreas Köpke;SW=Matthias Sammer;CB=Markus Babbel;CB=Thomas Helmer;RWB=Thomas Strunz;LWB=Christian Ziege;DM=Dieter Eilts;AM=Mehmet Scholl;AM=Thomas Häßler;CF=Jürgen Klinsmann;CF=Stefan Kuntz
eb2000#Franciaország|Roger Lemerre|GK=Fabien Barthez;RB=Lilian Thuram;CB=Marcel Desailly;CB=Laurent Blanc;LB=Bixente Lizarazu;CM=Patrick Vieira;CM=Didier Deschamps;RW=Youri Djorkaeff;AM=Zinedine Zidane;LW=Thierry Henry;CF=Christophe Dugarry#Olaszország|Dino Zoff|GK=Francesco Toldo;CB=Fabio Cannavaro;CB=Alessandro Nesta;CB=Mark Iuliano;RWB=Gianluca Pessotto;LWB=Paolo Maldini;CM=Demetrio Albertini;CM=Luigi Di Biagio;AM=Stefano Fiore;SS=Francesco Totti;CF=Marco Delvecchio
eb2004#Portugália|Luiz Felipe Scolari|GK=Ricardo;RB=Miguel;CB=Jorge Andrade;CB=Ricardo Carvalho;LB=Nuno Valente;CM=Maniche;CM=Costinha;RW=Cristiano Ronaldo;AM=Deco;LW=Luís Figo;CF=Pauleta#Görögország|Otto Rehhagel|GK=Antonios Nikopolidis;RB=Giourkas Seitaridis;CB=Michalis Kapsis;CB=Traianos Dellas;LB=Takis Fyssas;DM=Kostas Katsouranis;CM=Theodoros Zagorakis;CM=Angelos Basinas;RW=Angelos Charisteas;LW=Stelios Giannakopoulos;CF=Zisis Vryzas
eb2008#Németország|Joachim Löw|GK=Jens Lehmann;RB=Arne Friedrich;CB=Per Mertesacker;CB=Christoph Metzelder;LB=Philipp Lahm;CM=Torsten Frings;CM=Thomas Hitzlsperger;RW=Bastian Schweinsteiger;AM=Michael Ballack;LW=Lukas Podolski;CF=Miroslav Klose#Spanyolország|Luis Aragonés|GK=Iker Casillas;RB=Sergio Ramos;CB=Carlos Marchena;CB=Carles Puyol;LB=Joan Capdevila;DM=Marcos Senna;RM=Andrés Iniesta;CM=Xavi;CM=Cesc Fàbregas;LM=David Silva;CF=Fernando Torres
eb2012#Spanyolország|Vicente del Bosque|GK=Iker Casillas;RB=Álvaro Arbeloa;CB=Gerard Piqué;CB=Sergio Ramos;LB=Jordi Alba;DM=Sergio Busquets;CM=Xavi;CM=Xabi Alonso;CM=Cesc Fàbregas;AM=David Silva;AM=Andrés Iniesta#Olaszország|Cesare Prandelli|GK=Gianluigi Buffon;RB=Ignazio Abate;CB=Andrea Barzagli;CB=Leonardo Bonucci;LB=Giorgio Chiellini;DM=Andrea Pirlo;RW=Claudio Marchisio;AM=Riccardo Montolivo;LW=Daniele De Rossi;CF=Mario Balotelli;CF=Antonio Cassano
eb2016#Portugália|Fernando Santos|GK=Rui Patrício;RB=Cédric;CB=Pepe;CB=José Fonte;LB=Raphaël Guerreiro;DM=William Carvalho;RW=Renato Sanches;AM=Adrien Silva;LW=João Mário;CF=Nani;CF=Cristiano Ronaldo#Franciaország|Didier Deschamps|GK=Hugo Lloris;RB=Bacary Sagna;CB=Laurent Koscielny;CB=Samuel Umtiti;LB=Patrice Evra;RM=Moussa Sissoko;CM=Paul Pogba;CM=Blaise Matuidi;LM=Dimitri Payet;SS=Antoine Griezmann;CF=Olivier Giroud
eb2020#Olaszország|Roberto Mancini|GK=Gianluigi Donnarumma;RB=Giovanni Di Lorenzo;CB=Leonardo Bonucci;CB=Giorgio Chiellini;LB=Emerson Palmieri;DM=Jorginho;CM=Nicolò Barella;CM=Marco Verratti;RW=Federico Chiesa;LW=Lorenzo Insigne;CF=Ciro Immobile#Anglia|Gareth Southgate|GK=Jordan Pickford;CB=Kyle Walker;CB=John Stones;CB=Harry Maguire;RWB=Kieran Trippier;LWB=Luke Shaw;CM=Kalvin Phillips;CM=Declan Rice;RW=Raheem Sterling;LW=Mason Mount;CF=Harry Kane
eb2024#Spanyolország|Luis de la Fuente|GK=Unai Simón;RB=Dani Carvajal;CB=Robin Le Normand;CB=Aymeric Laporte;LB=Marc Cucurella;CM=Rodri;CM=Fabián Ruiz;RW=Lamine Yamal;AM=Dani Olmo;LW=Nico Williams;CF=Álvaro Morata#Anglia|Gareth Southgate|GK=Jordan Pickford;CB=Kyle Walker;CB=John Stones;CB=Marc Guéhi;RM=Bukayo Saka;CM=Kobbie Mainoo;CM=Declan Rice;LM=Luke Shaw;AM=Phil Foden;AM=Jude Bellingham;CF=Harry Kane
vb1994#Brazília|Carlos Alberto Parreira|GK=Cláudio Taffarel;RB=Jorginho;CB=Aldair;CB=Márcio Santos;LB=Branco;RM=Mazinho;CM=Mauro Silva;CM=Dunga;LM=Zinho;CF=Bebeto;CF=Romário#Olaszország|Arrigo Sacchi|GK=Gianluca Pagliuca;RB=Roberto Mussi;CB=Franco Baresi;CB=Paolo Maldini;LB=Antonio Benarrivo;RM=Nicola Berti;CM=Dino Baggio;CM=Demetrio Albertini;LM=Roberto Donadoni;CF=Roberto Baggio;CF=Daniele Massaro
vb1998#Brazília|Mário Zagallo|GK=Cláudio Taffarel;RB=Cafu;CB=Júnior Baiano;CB=Aldair;LB=Roberto Carlos;CM=Dunga;CM=César Sampaio;AM=Leonardo;AM=Rivaldo;CF=Bebeto;CF=Ronaldo#Franciaország|Aimé Jacquet|GK=Fabien Barthez;RB=Lilian Thuram;CB=Frank Leboeuf;CB=Marcel Desailly;LB=Bixente Lizarazu;DM=Didier Deschamps;CM=Christian Karembeu;CM=Emmanuel Petit;AM=Zinedine Zidane;CF=Youri Djorkaeff;CF=Stéphane Guivarc'h
vb2002#Németország|Rudi Völler|GK=Oliver Kahn;CB=Thomas Linke;CB=Carsten Ramelow;CB=Christoph Metzelder;RM=Torsten Frings;CM=Dietmar Hamann;CM=Jens Jeremies;LM=Marco Bode;AM=Bernd Schneider;CF=Miroslav Klose;CF=Oliver Neuville#Brazília|Luiz Felipe Scolari|GK=Marcos;CB=Lúcio;CB=Edmílson;CB=Roque Júnior;RWB=Cafu;LWB=Roberto Carlos;CM=Gilberto Silva;CM=Kléberson;AM=Ronaldinho;CF=Rivaldo;CF=Ronaldo
vb2006#Olaszország|Marcello Lippi|GK=Gianluigi Buffon;RB=Gianluca Zambrotta;CB=Fabio Cannavaro;CB=Marco Materazzi;LB=Fabio Grosso;RM=Mauro Camoranesi;CM=Gennaro Gattuso;CM=Andrea Pirlo;LM=Simone Perrotta;AM=Francesco Totti;CF=Luca Toni#Franciaország|Raymond Domenech|GK=Fabien Barthez;RB=Willy Sagnol;CB=Lilian Thuram;CB=William Gallas;LB=Eric Abidal;CM=Patrick Vieira;CM=Claude Makélélé;RW=Franck Ribéry;AM=Zinedine Zidane;LW=Florent Malouda;CF=Thierry Henry
vb2010#Hollandia|Bert van Marwijk|GK=Maarten Stekelenburg;RB=Gregory van der Wiel;CB=John Heitinga;CB=Joris Mathijsen;LB=Giovanni van Bronckhorst;CM=Mark van Bommel;CM=Nigel de Jong;RW=Arjen Robben;AM=Wesley Sneijder;LW=Dirk Kuyt;CF=Robin van Persie#Spanyolország|Vicente del Bosque|GK=Iker Casillas;RB=Sergio Ramos;CB=Gerard Piqué;CB=Carles Puyol;LB=Joan Capdevila;DM=Sergio Busquets;DM=Xabi Alonso;CM=Xavi;RW=Andrés Iniesta;LW=Pedro;CF=David Villa
vb2014#Németország|Joachim Löw|GK=Manuel Neuer;RB=Philipp Lahm;CB=Jérôme Boateng;CB=Mats Hummels;LB=Benedikt Höwedes;RM=Christoph Kramer;CM=Bastian Schweinsteiger;LM=Toni Kroos;RF=Thomas Müller;CF=Miroslav Klose;LF=Mesut Özil#Argentína|Alejandro Sabella|GK=Sergio Romero;RB=Pablo Zabaleta;CB=Martín Demichelis;CB=Ezequiel Garay;LB=Marcos Rojo;CM=Javier Mascherano;CM=Lucas Biglia;RW=Enzo Pérez;AM=Lionel Messi;LW=Ezequiel Lavezzi;CF=Gonzalo Higuaín
vb2018#Franciaország|Didier Deschamps|GK=Hugo Lloris;RB=Benjamin Pavard;CB=Raphaël Varane;CB=Samuel Umtiti;LB=Lucas Hernandez;CM=Paul Pogba;CM=N'Golo Kanté;RW=Kylian Mbappé;AM=Antoine Griezmann;LW=Blaise Matuidi;CF=Olivier Giroud#Horvátország|Zlatko Dalić|GK=Danijel Subašić;RB=Šime Vrsaljko;CB=Dejan Lovren;CB=Domagoj Vida;LB=Ivan Strinić;CM=Ivan Rakitić;CM=Marcelo Brozović;RW=Ante Rebić;AM=Luka Modrić;LW=Ivan Perišić;CF=Mario Mandžukić
vb2022#Argentína|Lionel Scaloni|GK=Emiliano Martínez;RB=Nahuel Molina;CB=Cristian Romero;CB=Nicolás Otamendi;LB=Nicolás Tagliafico;DM=Enzo Fernández;CM=Alexis Mac Allister;CM=Rodrigo De Paul;RF=Lionel Messi;CF=Julián Alvarez;LF=Ángel Di María#Franciaország|Didier Deschamps|GK=Hugo Lloris;RB=Jules Koundé;CB=Raphaël Varane;CB=Dayot Upamecano;LB=Théo Hernandez;CM=Aurélien Tchouaméni;CM=Adrien Rabiot;RW=Ousmane Dembélé;AM=Antoine Griezmann;LW=Kylian Mbappé;CF=Olivier Giroud
vb2026#Spanyolország|Luis de la Fuente|GK=Unai Simón;RB=Pedro Porro;CB=Pau Cubarsí;CB=Aymeric Laporte;LB=Marc Cucurella;DM=Rodri;CM=Dani Olmo;CM=Fabián Ruiz;RF=Lamine Yamal;CF=Mikel Oyarzabal;LF=Álex Baena#Argentína|Lionel Scaloni|GK=Emiliano Martínez;RB=Gonzalo Montiel;CB=Cristian Romero;CB=Lisandro Martínez;LB=Nicolás Tagliafico;RM=Rodrigo De Paul;CM=Enzo Fernández;CM=Alexis Mac Allister;LM=Nicolás González;CF=Lionel Messi;CF=Julián Alvarez
`;

/* [év, győztes, eredmény, vesztes] – a döntők eredménye (forrás: a Wikipédia döntő-listái és döntő-cikkei) */
const RES = {
  bl: [['1992', 'Barcelona', '1–0 (h.u.)', 'Sampdoria'], ['1993', 'Marseille', '1–0', 'AC Milan'], ['1994', 'AC Milan', '4–0', 'Barcelona'], ['1995', 'Ajax', '1–0', 'AC Milan'],
    ['1996', 'Juventus', '1–1, tizenegyesekkel', 'Ajax'], ['1997', 'Borussia Dortmund', '3–1', 'Juventus'], ['1998', 'Real Madrid', '1–0', 'Juventus'], ['1999', 'Manchester United', '2–1', 'Bayern München'],
    ['2000', 'Real Madrid', '3–0', 'Valencia'], ['2001', 'Bayern München', '1–1, tizenegyesekkel', 'Valencia'], ['2002', 'Real Madrid', '2–1', 'Bayer Leverkusen'], ['2003', 'AC Milan', '0–0, tizenegyesekkel', 'Juventus'],
    ['2004', 'Porto', '3–0', 'Monaco'], ['2005', 'Liverpool', '3–3, tizenegyesekkel', 'AC Milan'], ['2006', 'Barcelona', '2–1', 'Arsenal'], ['2007', 'AC Milan', '2–1', 'Liverpool'],
    ['2008', 'Manchester United', '1–1, tizenegyesekkel', 'Chelsea'], ['2009', 'Barcelona', '2–0', 'Manchester United'], ['2010', 'Inter', '2–0', 'Bayern München'], ['2011', 'Barcelona', '3–1', 'Manchester United'],
    ['2012', 'Chelsea', '1–1, tizenegyesekkel', 'Bayern München'], ['2013', 'Bayern München', '2–1', 'Borussia Dortmund'], ['2014', 'Real Madrid', '4–1 (h.u.)', 'Atlético Madrid'], ['2015', 'Barcelona', '3–1', 'Juventus'],
    ['2016', 'Real Madrid', '1–1, tizenegyesekkel', 'Atlético Madrid'], ['2017', 'Real Madrid', '4–1', 'Juventus'], ['2018', 'Real Madrid', '3–1', 'Liverpool'], ['2019', 'Liverpool', '2–0', 'Tottenham Hotspur'],
    ['2020', 'Bayern München', '1–0', 'Paris Saint-Germain'], ['2021', 'Chelsea', '1–0', 'Manchester City'], ['2022', 'Real Madrid', '1–0', 'Liverpool'], ['2023', 'Manchester City', '1–0', 'Inter'],
    ['2024', 'Real Madrid', '2–0', 'Borussia Dortmund'], ['2025', 'Paris Saint-Germain', '5–0', 'Inter'], ['2026', 'Paris Saint-Germain', '1–1, tizenegyesekkel', 'Arsenal']],
  eb: [['1992', 'Dánia', '2–0', 'Németország'], ['1996', 'Németország', '2–1 (aranygól)', 'Csehország'], ['2000', 'Franciaország', '2–1 (aranygól)', 'Olaszország'],
    ['2004', 'Görögország', '1–0', 'Portugália'], ['2008', 'Spanyolország', '1–0', 'Németország'], ['2012', 'Spanyolország', '4–0', 'Olaszország'], ['2016', 'Portugália', '1–0 (h.u.)', 'Franciaország'],
    ['2020', 'Olaszország', '1–1, tizenegyesekkel', 'Anglia'], ['2024', 'Spanyolország', '2–1', 'Anglia']],
  vb: [['1994', 'Brazília', '0–0, tizenegyesekkel', 'Olaszország'], ['1998', 'Franciaország', '3–0', 'Brazília'], ['2002', 'Brazília', '2–0', 'Németország'],
    ['2006', 'Olaszország', '1–1, tizenegyesekkel', 'Franciaország'], ['2010', 'Spanyolország', '1–0 (h.u.)', 'Hollandia'], ['2014', 'Németország', '1–0 (h.u.)', 'Argentína'], ['2018', 'Franciaország', '4–2', 'Horvátország'],
    ['2022', 'Argentína', '3–3, tizenegyesekkel', 'Franciaország'], ['2026', 'Spanyolország', '1–0 (h.u.)', 'Argentína']],
};
const COMP = { bl: { name: 'BL', of: 'BL-döntő' }, eb: { name: 'EB', of: 'EB-döntő' }, vb: { name: 'VB', of: 'vb-döntő' } };
/* felállás (Ádám: rendes kezdő 11, abban a formációban, ahogy a csapat játszott): a posztjelölésből sorok, lentről fölfelé */
const LINE = { GK: 0, SW: 1, CB: 1, RB: 1, LB: 1, DM: 2, CM: 3, RM: 3, LM: 3, RWB: 3, LWB: 3, MF: 3, AM: 4, RW: 5, LW: 5, CF: 5, SS: 5, RF: 5, LF: 5, FW: 5 };
const SIDE = (c) => (c[0] === 'L' ? 0 : c[0] === 'R' ? 2 : 1);
export function lines(xi) {
  const hasAM = xi.some((p) => p.pos === 'AM');
  const ln = (p) => (hasAM && (p.pos === 'RW' || p.pos === 'LW') ? 4 : LINE[p.pos] ?? 3);
  const all = [0, 1, 2, 3, 4, 5].map((r) => xi.map((p, i) => [p, i]).filter(([p]) => ln(p) === r).sort((a, b) => SIDE(a[0].pos) - SIDE(b[0].pos) || a[1] - b[1]).map(([p]) => p));
  // a felirat a szokásos alak: egy védekező + két közép = „3” (4–3–3), a pályán külön sorban marad
  const n = all.map((r) => r.length); if (n[2] && n[3] && n[2] + n[3] <= 3) { n[3] += n[2]; n[2] = 0; }
  return { rows: all.filter((r) => r.length), form: n.slice(1).filter(Boolean).join('–') };
}
/* a pályán a vezetéknév fér el (a teljes név a title-ben) */
const SHORT = { 'Juan Carlos': 'Juan Carlos', 'Roberto Carlos': 'Roberto Carlos', 'Carlos Alberto': 'Carlos Alberto', 'Abedi Pele': 'Abedi Pelé', 'Kily González': 'Kily González', 'Luis García': 'Luis García', 'Raúl García': 'Raúl García',
  'Mikel John Obi': 'Mikel', 'Son Heung-min': 'Son', 'Gabriel Magalhães': 'Gabriel', 'Vinícius Júnior': 'Vinícius', 'Finidi George': 'Finidi', 'Emerson Palmieri': 'Emerson', 'Gilberto Silva': 'Gilberto',
  'Alex Sandro': 'Alex Sandro', 'Júnior Baiano': 'Júnior Baiano', 'Roque Júnior': 'Roque Júnior', 'Rui Costa': 'Rui Costa', 'Juan Ginés Sánchez': 'Sánchez', 'Thiago Silva': 'Thiago Silva', 'Lamine Yamal': 'Yamal', 'Mauro Silva': 'Mauro Silva', 'Bernardo Silva': 'B. Silva', 'Juninho Pernambucano': 'Juninho', 'Park Ji-sung': 'Park', 'Lee Kang-in': 'Lee', 'Kim Min-jae': 'Kim', 'Zé Roberto': 'Zé Roberto', 'Dani Alves': 'Dani Alves', 'Luis Suárez': 'Suárez', 'João Neves': 'João Neves', 'João Félix': 'João Félix', 'Diego Costa': 'Diego Costa', 'Douglas Costa': 'D. Costa', 'David Luiz': 'David Luiz', 'Mikel Arteta': 'Arteta', 'Bruno Alves': 'Bruno Alves', 'Júlio César': 'Júlio César', 'Vítor Baía': 'Vítor Baía', 'David Silva': 'D. Silva', 'Adrien Silva': 'A. Silva' };
const short = (n) => { if (SHORT[n]) return SHORT[n]; const w = n.split(' '); if (w.length < 2) return n; let i = w.length - 1; while (i > 1 && /^(de|van|der|da|di|del|dos|ter|la|le|mac)$/i.test(w[i - 1])) i--; return w.slice(i).join(' '); };
/* magyar írásmódok, becenevek: ezeket is elfogadjuk */
const ALIAS = {
  'Cristiano Ronaldo': ['cr7'], Ronaldo: ['r9'], 'Zinedine Zidane': ['zizou'], 'Javier Hernández': ['chicharito'], 'Andriy Shevchenko': ['sevcsenko', 'sevchenko'],
  'Hristo Stoichkov': ['sztoicskov', 'stoicskov', 'stoichkov'], 'Anatoliy Tymoshchuk': ['timoscsuk', 'tymoshchuk'], 'Matvey Safonov': ['szafonov'], 'Khvicha Kvaratskhelia': ['kvara', 'kvaraccshelia'],
  'Mikel John Obi': ['john obi mikel', 'obi mikel', 'mikel'], 'Vinícius Júnior': ['vinicius', 'vini', 'vini jr', 'vinicius jr'], 'Son Heung-min': ['son', 'heung min son'], 'Park Ji-sung': ['park', 'ji sung park'],
  'Abedi Pele': ['pele', 'abedi ayew pele'], 'Gabriel Magalhães': ['gabriel'], 'Thiago Alcântara': ['thiago', 'thiago alcantara'], 'Marc-André ter Stegen': ['ter stegen'], 'Nwankwo Kanu': ['kanu'],
  'Alisson': ['alisson becker'], 'Ederson': ['ederson moraes'], 'Dida': ['nelson dida'], 'Neymar': ['neymar jr'], 'Raúl': ['raul gonzalez'], 'Pedro': ['pedro rodriguez'], 'Xavi': ['xavi hernandez'],
  'Saúl': ['saul niguez'], 'Koke': ['jorge resurreccion'], 'Isco': ['isco alarcon'], 'Nacho': ['nacho fernandez'], 'Rodri': ['rodrigo hernandez'], 'Juanfran': ['juan francisco torres'],
  'Kaká': ['ricardo kaka'], 'Cafu': ['marcos cafu'], 'Lúcio': ['lucio'], 'Deco': ['anderson deco'], 'Maniche': ['nuno ribeiro'], 'Costinha': ['francisco costinha'],
  'Jorginho': ['jorginho frello'], 'Fabinho': ['fabio tavares'], 'Casemiro': ['carlos casemiro'], 'Marquinhos': ['marcos aoas'], 'Vitinha': ['vitor ferreira'],
  'Thomas Häßler': ['hassler', 'haessler'], 'Sami Hyypiä': ['hyypia'], 'Martin Ødegaard': ['odegaard'], 'Edin Džeko': ['dzeko'], 'Mario Mandžukić': ['mandzukic'],
  'Kevin Großkreutz': ['grosskreutz'], 'Jakub Błaszczykowski': ['blaszczykowski', 'kuba'], 'Łukasz Piszczek': ['piszczek'],
};
const SKIP = new Set(['de', 'van', 'der', 'da', 'di', 'la', 'del', 'dos', 'jr']);

function parse(raw) {
  return raw.trim().split('\n').map((l) => {
    const [k, ...t] = l.split('#');
    return { c: k.slice(0, 2), y: k.slice(2), teams: t.map((x) => { const [team, coach, xi] = x.split('|'); return { team, coach, xi: xi.split(';').map((p) => { const [pos, n] = p.split('='); return { pos, n }; }) }; }) };
  });
}
const FINALS = parse(DATA);
/* a kezdők és edzők nevei a névjavaslathoz (engine.js) */
export const XI_NAMES = [...new Set(FINALS.flatMap((f) => f.teams.flatMap((t) => [t.coach, ...t.xi.map((p) => p.n)])))];

const MISS = 5;
// a 2020-as EB-t 2021-ben rendezték: így ismeri mindenki, a felirat ezt jelzi
const label = (c, y) => c === 'bl' ? `${+y - 1}/${String(y).slice(2)}` : c === 'eb' && y === '2020' ? '2020 (2021-ben)' : y;

export function makeFinals(X) {
  const { esc, top, inputBlock, render, S, LS, saveMe, getMe, norm, lev, tol, match } = X;
  const best = () => Object.assign({}, LS.get('solo', {}), (getMe() && getMe().solo) || {});
  const res = (f) => RES[f.c].find((r) => r[0] === f.y);

  /* egy név elfogadott alakjai: [kulcs, erős-e]. Erős: teljes név, vezetéknév(-végek), becenév; gyenge: az első szó (pl. „Thiago”). */
  function keysOf(n, extra) {
    const w = norm(n).split(' ').filter(Boolean), k = [[w.join(' '), 1]];
    for (let i = 1; i < w.length; i++) if (!SKIP.has(w[i]) || i < w.length - 1) k.push([w.slice(i).join(' '), 1]);
    if (w.length > 1 && w[0].length >= 4) k.push([w[0], 0]);
    for (const a of [...(ALIAS[n] || []), ...(extra ? extra(n) : [])]) k.push([norm(a), 1]);
    return k.filter(([x]) => x && !SKIP.has(x));
  }
  /* a beírt név melyik válasz(ok)ra illik a megadott nevek közül; extra(név) = további írásmódok, exact = csak pontos egyezés (a Szezon is ezt használja) */
  function find(text, names, extra, exact) {
    const q = norm(String(text).replace(/\(.*?\)/g, ' ')); if (!q) return [];
    const qw = q.split(' ');
    const by = (fn) => [...new Set(names.filter((n) => keysOf(n, extra).some(fn)))];
    let h = by(([k, s]) => s && k === q);
    if (exact) return h;
    if (!h.length) h = by(([k]) => k === q);
    // a javaslatlista teljes nevei („Raúl González”): ha a válasz egyszavas név, elég az első szó
    if (!h.length && qw.length > 1) h = names.filter((n) => !n.includes(' ') && norm(n) === qw[0]);
    if (!h.length && q.length >= 4) {
      let bd = 99;
      for (const n of names) for (const [k] of keysOf(n, extra)) { if (Math.abs(k.length - q.length) > 3) continue; const d = lev(q, k); if (d > tol(k)) continue; if (d < bd) { bd = d; h = [n]; } else if (d === bd && !h.includes(n)) h.push(n); }
    }
    if (h.length > 1) { const ex = h.filter((n) => norm(n) === q); if (ex.length === 1) return ex; }
    return h;
  }

  const names = (t) => [t.coach, ...t.xi.map((p) => p.n)];
  // a győztes csapat kerül előre
  const order = (f) => { const r = res(f); return r && f.teams[1].team === r[1] ? [f.teams[1], f.teams[0]] : f.teams; };
  /* egyszerre egy csapat (Ádám, 2026-12-14): előbb az egyik 11-et töltöd ki, aztán a másikat. Csapatonként 5 kapufa. */
  function start(c) {
    const pool = FINALS.filter((f) => c === 'mix' || f.c === c), seen = LS.get('xiSeen', []);
    // előbb a még nem látott döntők, utána a legrégebben látott harmadból
    const fresh = pool.filter((f) => !seen.includes(f.c + f.y)), old = pool.slice().sort((a, b) => seen.indexOf(b.c + b.y) - seen.indexOf(a.c + a.y)), from = fresh.length ? fresh : old.slice(0, Math.ceil(old.length / 3));
    const f = from[Math.floor(Math.random() * from.length)];
    LS.set('xiSeen', [f.c + f.y, ...seen.filter((x) => x !== f.c + f.y)].slice(0, 200));
    S.fn = { c, f, teams: order(f), ti: 0, got: [], wr: [[], []], done: [false, false], over: false }; S.msg = ''; S.input = '';
  }
  function save() {
    const o = S.fn, id = 'xi_' + o.c, b = best(), p = o.got.length;
    if (b[id] == null || p > b[id]) { if (b[id] != null) S.newRec = { was: b[id], now: p, max: 24 }; b[id] = p; LS.set('solo', b); saveMe({ solo: b }); }
  }
  const cnt = (o, i) => names(o.teams[i]).filter((n) => o.got.includes(n)).length;
  /* az aktuális csapat vége: az első után jön a második, a második után a kör vége */
  function endTeam(text, mk) {
    const o = S.fn; o.done[o.ti] = true; S.msg = text; S.mk = mk; S.input = '';
    if (o.done[0] && o.done[1]) {
      if (X.xp) X.xp({ kind: 'fin', key: 'fin:' + o.c + ':' + Date.now(), rep: ['fin:' + o.c], score: o.got.length, max: 24 });
      o.over = true; S.fx = o.got.length === 24 ? 'party' : o.got.length ? 'hit' : 'miss'; save();
    } else S.fx = cnt(o, o.ti) === 12 ? 'party' : cnt(o, o.ti) ? 'hit' : 'miss';
    render();
  }
  const say = (t, mk, keep) => { S.msg = t; S.mk = mk; S.input = keep || ''; render(); return true; };
  function guess(view, text) {
    if (view !== 'fin') return false;
    const o = S.fn; if (!o || o.over || o.done[o.ti]) return true;
    const t = o.teams[o.ti], other = o.teams[1 - o.ti], wr = o.wr[o.ti];
    const left = names(t).filter((n) => !o.got.includes(n));
    const h = find(text, left);
    if (h.length > 1) return say('Ez több névre is illik. Írd be a teljes nevet.', 'mu', text);
    if (h.length === 1) {
      o.got.push(h[0]); S.newHit = h[0]; S.fx = 'hit';
      if (left.length === 1) { endTeam(`${t.team}: mind a 12 megvan!`, 'ok'); return true; }
      return say(`Talált: ${h[0]}${t.coach === h[0] ? ' (edző)' : ''}.`, 'ok');
    }
    const had = find(text, names(t).filter((n) => o.got.includes(n)));
    if (had.length) return say(`${had[0]} már megvan.`, 'mu');
    const oth = find(text, names(other));
    if (oth.length === 1) return say(`${oth[0]} a másik csapatban volt, ${o.ti ? 'azt már lezártad' : 'arra utána jön a sor'}.`, 'mu');
    const m = match(text), nm = m && m.name ? m.name : null;
    if (!nm && norm(text).length < 3) return say('Írj be egy nevet.', 'mu', text);
    const shown = nm || String(text).trim();
    if (wr.some((w) => norm(w) === norm(shown))) return say(`${shown}: ezt már tippelted.`, 'mu');
    wr.push(shown); S.fx = 'miss';
    if (wr.length >= MISS) { endTeam(`Nem volt kezdő: ${shown}. Vége a meccsnek. ${t.team}: ${cnt(o, o.ti)}/12.`, 'er'); return true; }
    return say(`Haver, ez kapufa lett! ${shown} nem volt kezdő. Még ${MISS - wr.length} fér bele.`, 'er');
  }
  function click(b) {
    const a = b.dataset.fnact; if (!a) return false;
    if (a === 'start' && S.fn && S.fn.c === b.dataset.v && !S.fn.over) { X.go('fin'); return true; }
    if (a === 'start') { start(b.dataset.v); X.go('fin'); return true; }
    const o = S.fn; if (!o) return true;
    if (a === 'pass' && !o.done[o.ti]) { endTeam(`Feladtad: ${o.teams[o.ti].team} ${cnt(o, o.ti)}/12.`, 'mu'); return true; }
    if (a === 'team2' && o.done[0] && !o.done[1]) { o.ti = 1; S.msg = ''; S.input = ''; render(); window.scrollTo(0, 0); const gi = document.getElementById('gi'); if (gi) gi.focus(); return true; }
    if (a === 'next') { start(o.c); render(); window.scrollTo(0, 0); return true; }
    return true;
  }

  /* ---- nézetek ---- */
  const CARDS = [['bl', 'BL'], ['eb', 'EB'], ['vb', 'VB'], ['mix', 'Vegyes']];
  function cards() {
    const b = best();
    return CARDS.map(([c, n]) => `<button class="card mode" data-fnact="start" data-v="${c}"><span class="tag">${esc(n)}</span><p style="margin-top:2px">${b['xi_' + c] != null ? `legjobb: ${b['xi_' + c]}/24` : 'Kezdés'}</p></button>`).join('');
  }
  function teamCard(t, o, i) {
    const open = o.done[i];
    const cls = (n) => o.got.includes(n) ? ' hit' : open ? ' gave' : '';
    const chip = (n, coach) => `<span class="xp${cls(n)}${S.newHit === n ? ' new' : ''}"${o.got.includes(n) || open ? ` title="${esc(n)}"` : ''}>${o.got.includes(n) || open ? esc(coach ? n : short(n)) : '<span class="hid">• • •</span>'}</span>`;
    const L = lines(t.xi);
    return `<div class="xi"><div class="pitch" aria-label="${esc(t.team)} kezdőcsapata, ${L.form}"><span class="frm">${L.form}</span>${L.rows.slice().reverse().map((r) => `<div class="pr">${r.map((p) => chip(p.n)).join('')}</div>`).join('')}</div>
      <div class="coach"><span class="note">Edző</span>${chip(t.coach, true)}</div></div>`;
  }
  function vFin() {
    const o = S.fn; if (!o) return `${top('Kezdőcsapatok', 'train')}<p class="msg mu">Válassz sorozatot a Játékokban.</p>`;
    const f = o.f, r = res(f), C = COMP[f.c], T = o.teams;
    // a kör végén mindkét csapat látszik, közben csak az, amelyiket éppen töltöd
    const show = o.over ? [0, 1] : [o.ti];
    const tab = (i) => `<span class="xt${!o.over && i === o.ti ? ' on' : ''}${o.done[i] ? ' dn' : ''}">${esc(T[i].team)}${o.done[i] ? ` · ${cnt(o, i)}/12` : ''}</span>`;
    const head = `<div class="card" style="text-align:center"><p class="note" style="margin:0">${esc(C.of)} · ${esc(label(f.c, f.y))}${r ? ` · ${esc(r[2])}` : ''}</p>
      <div class="xts">${tab(0)}<span class="note">–</span>${tab(1)}</div></div>`;
    let body;
    if (o.over) {
      body = `<p class="msg ${S.mk}" role="status">${esc(S.msg)}</p><div class="meta"><span>Összesen: ${o.got.length}/24</span></div><div class="row"><button class="btn" data-fnact="next">Következő döntő</button><button class="btn o" data-go="train">Vissza</button></div><div class="row" style="margin-top:10px">${shareBtn({ mode: 'Kezdőcsapatok · ' + C.name, sub: `${label(f.c, f.y)} · ${T[0].team} – ${T[1].team}`, score: o.got.length, max: 24, rows: T.map((t, i) => [t.team, `${cnt(o, i)}/12`]) })}</div>`;
    } else if (o.done[o.ti]) {
      body = `<p class="msg ${S.mk}" role="status">${esc(S.msg)}</p><div class="row"><button class="btn" data-fnact="team2">Jöhet: ${esc(T[1].team)}</button></div>`;
    } else {
      const wr = o.wr[o.ti];
      body = `<div class="meta"><span><b>${esc(T[o.ti].team)}</b> · ${cnt(o, o.ti)}/12</span><span>kapufa: ${wr.length}/${MISS}</span></div>${inputBlock(`Ki volt a ${T[o.ti].team} kezdőjében? Az edző is számít.`, 'Tipp')}${wr.length ? `<p class="note" style="margin:8px 0 0">Nem: ${wr.map(esc).join(', ')}</p>` : ''}<div class="row help"><button class="btn o" data-fnact="pass">Feladom</button></div>`;
    }
    const out = `${top('Kezdőcsapatok · ' + C.name, 'train')}${head}${body}${show.map((i) => `${o.over ? `<h3 style="margin:16px 0 0">${esc(T[i].team)}</h3>` : ''}${teamCard(T[i], o, i)}`).join('')}`;
    S.newHit = null;
    return out;
  }
  const ids = () => CARDS.map(([c, n]) => ['xi_' + c, 'Kezdőcsapatok · ' + n, 24]);
  /* félbehagyott kör a főoldal „Folytatod?” sorához */
  const resume = (o) => { if (!o || !o.f || !COMP[o.f.c]) return null; return { v: 'fin', end: !!o.over, t: `${COMP[o.f.c].of} · ${label(o.f.c, o.f.y)}`, s: 'Döntők kezdőcsapatai', p: o.got.length + '/24', f: o.got.length / 24, c: 'or', i: 'medal' }; };
  return { find, short, cards, guess, click, suggest: () => [], ids, resume, views: { fin: vFin } };
}
