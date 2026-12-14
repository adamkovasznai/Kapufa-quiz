// Kezdőcsapatok kvíz (Ádám, 2026-12-14): BL-, EB- és vb-döntők 1992-től. Mindkét csapat kezdő 11-ét és az edzőt kell beírni.
// Forrás: az angol Wikipédia döntő-cikkeinek összeállításai (pl. „1992 European Cup final”, „UEFA Euro 2024 final”,
// „2026 FIFA World Cup final”), letöltve 2026-12-14. Soronként: sorozat+év # csapat|edző|kezdők (poszt: G kapus, D védő, M középpályás, F támadó).
/* eslint-disable */
import { shareBtn } from './sharecard.js';
const DATA = `
bl1992#Sampdoria|Vujadin Boškov|GGianluca Pagliuca;DMoreno Mannini;DPietro Vierchowod;DMarco Lanna;DSrečko Katanec;MAttilio Lombardo;MFausto Pari;MToninho Cerezo;MIvano Bonetti;FRoberto Mancini;FGianluca Vialli#Barcelona|Johan Cruyff|GAndoni Zubizarreta;DRonald Koeman;DAlbert Ferrer;DNando;MPep Guardiola;DEusebio Sacristán;DJuan Carlos;MJosé Mari Bakero;MMichael Laudrup;FHristo Stoichkov;FJulio Salinas
bl1993#Marseille|Raymond Goethals|GFabien Barthez;DJocelyn Angloma;DÉric Di Meco;DBasile Boli;MFranck Sauzée;DMarcel Desailly;MJean-Jacques Eydelie;FAlen Bokšić;FRudi Völler;FAbedi Pele;MDidier Deschamps#AC Milan|Fabio Capello|GSebastiano Rossi;DMauro Tassotti;DAlessandro Costacurta;DFranco Baresi;DPaolo Maldini;MGianluigi Lentini;MDemetrio Albertini;MFrank Rijkaard;MRoberto Donadoni;FMarco van Basten;FDaniele Massaro
bl1994#AC Milan|Fabio Capello|GSebastiano Rossi;DMauro Tassotti;DFilippo Galli;DPaolo Maldini;DChristian Panucci;MZvonimir Boban;MDemetrio Albertini;MMarcel Desailly;MRoberto Donadoni;FDejan Savićević;FDaniele Massaro#Barcelona|Johan Cruyff|GAndoni Zubizarreta;DAlbert Ferrer;MPep Guardiola;DRonald Koeman;DMiguel Ángel Nadal;MJosé Mari Bakero;DSergi Barjuán;FHristo Stoichkov;MGuillermo Amor;FRomário;FTxiki Begiristain
bl1995#Ajax|Louis van Gaal|GEdwin van der Sar;DMichael Reiziger;DDanny Blind;MFrank Rijkaard;DFrank de Boer;MClarence Seedorf;FFinidi George;MEdgar Davids;FRonald de Boer;MJari Litmanen;FMarc Overmars#AC Milan|Fabio Capello|GSebastiano Rossi;DChristian Panucci;DAlessandro Costacurta;DFranco Baresi;DPaolo Maldini;MDemetrio Albertini;MMarcel Desailly;MRoberto Donadoni;MZvonimir Boban;FMarco Simone;FDaniele Massaro
bl1996#Ajax|Louis van Gaal|GEdwin van der Sar;DSonny Silooy;DDanny Blind;MFrank de Boer;DWinston Bogarde;MRonald de Boer;FFinidi George;MEdgar Davids;FNwankwo Kanu;MJari Litmanen;FKiki Musampa#Juventus|Marcello Lippi|GAngelo Peruzzi;DMoreno Torricelli;DCiro Ferrara;DPietro Vierchowod;DGianluca Pessotto;MDidier Deschamps;MPaulo Sousa;MAntonio Conte;FFabrizio Ravanelli;FGianluca Vialli;FAlessandro Del Piero
bl1997#Borussia Dortmund|Ottmar Hitzfeld|GStefan Klos;DMatthias Sammer;DJürgen Kohler;DMartin Kree;DStefan Reuter;DJörg Heinrich;MPaul Lambert;MPaulo Sousa;MAndreas Möller;FKarl-Heinz Riedle;FStéphane Chapuisat#Juventus|Marcello Lippi|GAngelo Peruzzi;DSergio Porrini;DCiro Ferrara;DPaolo Montero;DMark Iuliano;MDidier Deschamps;MAngelo Di Livio;MVladimir Jugović;MZinedine Zidane;FChristian Vieri;FAlen Bokšić
bl1998#Juventus|Marcello Lippi|GAngelo Peruzzi;DMoreno Torricelli;DMark Iuliano;DPaolo Montero;DGianluca Pessotto;MAngelo Di Livio;MDidier Deschamps;MEdgar Davids;MAlessandro Del Piero;MZinedine Zidane;FFilippo Inzaghi#Real Madrid|Jupp Heynckes|GBodo Illgner;DChristian Panucci;DManolo Sanchís;DFernando Hierro;DRoberto Carlos;MChristian Karembeu;MFernando Redondo;MClarence Seedorf;MFernando Morientes;MPredrag Mijatović;FRaúl
bl1999#Manchester United|Alex Ferguson|GPeter Schmeichel;DGary Neville;DRonny Johnsen;DJaap Stam;DDenis Irwin;MRyan Giggs;MDavid Beckham;MNicky Butt;MJesper Blomqvist;FDwight Yorke;FAndy Cole#Bayern München|Ottmar Hitzfeld|GOliver Kahn;DLothar Matthäus;DMarkus Babbel;DThomas Linke;DSamuel Kuffour;DMichael Tarnat;MStefan Effenberg;MJens Jeremies;FMario Basler;FCarsten Jancker;FAlexander Zickler
bl2000#Real Madrid|Vicente del Bosque|GIker Casillas;DMíchel Salgado;DAitor Karanka;DIván Helguera;DRoberto Carlos;MSteve McManaman;MFernando Redondo;MIván Campo;MRaúl;FFernando Morientes;FNicolas Anelka#Valencia|Héctor Cúper|GSantiago Cañizares;DJocelyn Angloma;DMiroslav Đukić;DMauricio Pellegrino;DGerardo;MJavier Farinós;MGaizka Mendieta;MGerard López;MKily González;FMiguel Ángel Angulo;FClaudio López
bl2001#Bayern München|Ottmar Hitzfeld|GOliver Kahn;DSamuel Kuffour;DPatrik Andersson;DThomas Linke;MOwen Hargreaves;MWilly Sagnol;MMehmet Scholl;MStefan Effenberg;MBixente Lizarazu;FHasan Salihamidžić;FGiovane Élber#Valencia|Héctor Cúper|GSantiago Cañizares;DJocelyn Angloma;DRoberto Ayala;DMauricio Pellegrino;DAmedeo Carboni;MGaizka Mendieta;MRubén Baraja;MKily González;MPablo Aimar;FJuan Ginés Sánchez;FJohn Carew
bl2002#Bayer Leverkusen|Klaus Toppmöller|GHans-Jörg Butt;DZoltán Sebescen;DBoris Živković;DLúcio;DDiego Placente;MCarsten Ramelow;MBernd Schneider;MMichael Ballack;MThomas Brdarić;MYıldıray Baştürk;FOliver Neuville#Real Madrid|Vicente del Bosque|GCésar;DMíchel Salgado;DFernando Hierro;DIván Helguera;DRoberto Carlos;MClaude Makélélé;MLuís Figo;MSantiago Solari;MZinedine Zidane;FRaúl;FFernando Morientes
bl2003#Juventus|Marcello Lippi|GGianluigi Buffon;DLilian Thuram;DCiro Ferrara;DIgor Tudor;DPaolo Montero;MMauro Camoranesi;MAlessio Tacchinardi;MEdgar Davids;MGianluca Zambrotta;FDavid Trezeguet;FAlessandro Del Piero#AC Milan|Carlo Ancelotti|GDida;DAlessandro Costacurta;DAlessandro Nesta;DPaolo Maldini;DKakha Kaladze;MGennaro Gattuso;MAndrea Pirlo;MClarence Seedorf;MRui Costa;FAndriy Shevchenko;FFilippo Inzaghi
bl2004#Monaco|Didier Deschamps|GFlavio Roma;DHugo Ibarra;DJulien Rodriguez;DGaël Givet;DPatrice Evra;MÉdouard Cissé;MLucas Bernardi;MAkis Zikos;FLudovic Giuly;FJérôme Rothen;FFernando Morientes#Porto|José Mourinho|GVítor Baía;DPaulo Ferreira;DJorge Costa;DRicardo Carvalho;DNuno Valente;MCostinha;MPedro Mendes;MManiche;MDeco;FCarlos Alberto;FDerlei
bl2005#AC Milan|Carlo Ancelotti|GDida;DCafu;DJaap Stam;DAlessandro Nesta;DPaolo Maldini;MAndrea Pirlo;MGennaro Gattuso;MClarence Seedorf;MKaká;FAndriy Shevchenko;FHernán Crespo#Liverpool|Rafael Benítez|GJerzy Dudek;DSteve Finnan;DJamie Carragher;DSami Hyypiä;DDjimi Traoré;MXabi Alonso;MLuis García;MSteven Gerrard;MJohn Arne Riise;FHarry Kewell;FMilan Baroš
bl2006#Barcelona|Frank Rijkaard|GVíctor Valdés;DOleguer;DRafael Márquez;DCarles Puyol;DGiovanni van Bronckhorst;MEdmílson;MDeco;MMark van Bommel;FLudovic Giuly;FRonaldinho;FSamuel Eto'o#Arsenal|Arsène Wenger|GJens Lehmann;DEmmanuel Eboué;DKolo Touré;DSol Campbell;DAshley Cole;MRobert Pires;MGilberto Silva;MCesc Fàbregas;MAlexander Hleb;FFreddie Ljungberg;FThierry Henry
bl2007#AC Milan|Carlo Ancelotti|GDida;DMassimo Oddo;DAlessandro Nesta;DPaolo Maldini;DMarek Jankulovski;MGennaro Gattuso;MAndrea Pirlo;MMassimo Ambrosini;MClarence Seedorf;FKaká;FFilippo Inzaghi#Liverpool|Rafael Benítez|GPepe Reina;DSteve Finnan;DJamie Carragher;DDaniel Agger;DJohn Arne Riise;MXabi Alonso;MJavier Mascherano;MJermaine Pennant;MBoudewijn Zenden;MSteven Gerrard;FDirk Kuyt
bl2008#Manchester United|Alex Ferguson|GEdwin van der Sar;DWes Brown;DRio Ferdinand;DNemanja Vidić;DPatrice Evra;MOwen Hargreaves;MPaul Scholes;MMichael Carrick;MCristiano Ronaldo;FWayne Rooney;FCarlos Tevez#Chelsea|Avram Grant|GPetr Čech;DMichael Essien;DRicardo Carvalho;DJohn Terry;DAshley Cole;MClaude Makélélé;MMichael Ballack;MFrank Lampard;FJoe Cole;FFlorent Malouda;FDidier Drogba
bl2009#Barcelona|Pep Guardiola|GVíctor Valdés;DCarles Puyol;DYaya Touré;DGerard Piqué;DSylvinho;MSergio Busquets;MXavi;MAndrés Iniesta;FLionel Messi;FThierry Henry;FSamuel Eto'o#Manchester United|Alex Ferguson|GEdwin van der Sar;DJohn O'Shea;DRio Ferdinand;DNemanja Vidić;DPatrice Evra;MAnderson;MMichael Carrick;MRyan Giggs;FPark Ji-sung;FWayne Rooney;FCristiano Ronaldo
bl2010#Bayern München|Louis van Gaal|GHans-Jörg Butt;DPhilipp Lahm;DDaniel Van Buyten;DMartín Demichelis;DHolger Badstuber;MMark van Bommel;MBastian Schweinsteiger;FArjen Robben;FHamit Altıntop;FThomas Müller;FIvica Olić#Inter|José Mourinho|GJúlio César;DMaicon;DLúcio;DWalter Samuel;DCristian Chivu;MJavier Zanetti;MEsteban Cambiasso;MWesley Sneijder;FSamuel Eto'o;FDiego Milito;FGoran Pandev
bl2011#Barcelona|Pep Guardiola|GVíctor Valdés;DDani Alves;DJavier Mascherano;DGerard Piqué;DEric Abidal;MSergio Busquets;MXavi;MAndrés Iniesta;FDavid Villa;FLionel Messi;FPedro#Manchester United|Alex Ferguson|GEdwin van der Sar;DFábio;DRio Ferdinand;DNemanja Vidić;DPatrice Evra;MAntonio Valencia;MMichael Carrick;MRyan Giggs;MPark Ji-sung;FWayne Rooney;FJavier Hernández
bl2012#Bayern München|Jupp Heynckes|GManuel Neuer;DPhilipp Lahm;DJérôme Boateng;DAnatoliy Tymoshchuk;DDiego Contento;MBastian Schweinsteiger;MToni Kroos;FArjen Robben;MThomas Müller;FFranck Ribéry;FMario Gómez#Chelsea|Roberto Di Matteo|GPetr Čech;DJosé Bosingwa;DDavid Luiz;DGary Cahill;DAshley Cole;MMikel John Obi;MFrank Lampard;FSalomon Kalou;MJuan Mata;FRyan Bertrand;FDidier Drogba
bl2013#Borussia Dortmund|Jürgen Klopp|GRoman Weidenfeller;DŁukasz Piszczek;DNeven Subotić;DMats Hummels;DMarcel Schmelzer;MSven Bender;Mİlkay Gündoğan;FJakub Błaszczykowski;MMarco Reus;FKevin Großkreutz;FRobert Lewandowski#Bayern München|Jupp Heynckes|GManuel Neuer;DPhilipp Lahm;DJérôme Boateng;DDante;DDavid Alaba;MJavi Martínez;MBastian Schweinsteiger;FArjen Robben;MThomas Müller;FFranck Ribéry;FMario Mandžukić
bl2014#Real Madrid|Carlo Ancelotti|GIker Casillas;DDani Carvajal;DRaphaël Varane;DSergio Ramos;DFábio Coentrão;MLuka Modrić;MSami Khedira;MÁngel Di María;FGareth Bale;FKarim Benzema;FCristiano Ronaldo#Atlético Madrid|Diego Simeone|GThibaut Courtois;DJuanfran;DMiranda;DDiego Godín;DFilipe Luís;MRaúl García;MTiago;MGabi;MKoke;FDiego Costa;FDavid Villa
bl2015#Juventus|Massimiliano Allegri|GGianluigi Buffon;DStephan Lichtsteiner;DAndrea Barzagli;DLeonardo Bonucci;DPatrice Evra;MAndrea Pirlo;MClaudio Marchisio;MPaul Pogba;MArturo Vidal;FCarlos Tevez;FÁlvaro Morata#Barcelona|Luis Enrique|GMarc-André ter Stegen;DDani Alves;DGerard Piqué;DJavier Mascherano;DJordi Alba;MIvan Rakitić;MSergio Busquets;MAndrés Iniesta;FLionel Messi;FLuis Suárez;FNeymar
bl2016#Real Madrid|Zinedine Zidane|GKeylor Navas;DDani Carvajal;DSergio Ramos;DPepe;DMarcelo;MCasemiro;MLuka Modrić;MToni Kroos;FGareth Bale;FKarim Benzema;FCristiano Ronaldo#Atlético Madrid|Diego Simeone|GJan Oblak;DJuanfran;DStefan Savić;DDiego Godín;DFilipe Luís;MSaúl;MGabi;MAugusto Fernández;MKoke;FAntoine Griezmann;FFernando Torres
bl2017#Juventus|Massimiliano Allegri|GGianluigi Buffon;DAndrea Barzagli;DLeonardo Bonucci;DGiorgio Chiellini;MDani Alves;MMiralem Pjanić;MSami Khedira;MAlex Sandro;MPaulo Dybala;FGonzalo Higuaín;FMario Mandžukić#Real Madrid|Zinedine Zidane|GKeylor Navas;DDani Carvajal;DSergio Ramos;DRaphaël Varane;DMarcelo;MCasemiro;MToni Kroos;MLuka Modrić;FIsco;FKarim Benzema;FCristiano Ronaldo
bl2018#Real Madrid|Zinedine Zidane|GKeylor Navas;DDani Carvajal;DRaphaël Varane;DSergio Ramos;DMarcelo;MCasemiro;MLuka Modrić;MToni Kroos;MIsco;FKarim Benzema;FCristiano Ronaldo#Liverpool|Jürgen Klopp|GLoris Karius;DTrent Alexander-Arnold;DDejan Lovren;DVirgil van Dijk;DAndy Robertson;MJames Milner;MJordan Henderson;MGeorginio Wijnaldum;FMohamed Salah;FRoberto Firmino;FSadio Mané
bl2019#Tottenham Hotspur|Mauricio Pochettino|GHugo Lloris;DKieran Trippier;DToby Alderweireld;DJan Vertonghen;DDanny Rose;MMoussa Sissoko;MHarry Winks;FDele Alli;MChristian Eriksen;FSon Heung-min;FHarry Kane#Liverpool|Jürgen Klopp|GAlisson;DTrent Alexander-Arnold;DJoël Matip;DVirgil van Dijk;DAndy Robertson;MJordan Henderson;MFabinho;MGeorginio Wijnaldum;FMohamed Salah;FRoberto Firmino;FSadio Mané
bl2020#Paris Saint-Germain|Thomas Tuchel|GKeylor Navas;DThilo Kehrer;DThiago Silva;DPresnel Kimpembe;DJuan Bernat;MAnder Herrera;MMarquinhos;MLeandro Paredes;FÁngel Di María;FKylian Mbappé;FNeymar#Bayern München|Hansi Flick|GManuel Neuer;DJoshua Kimmich;DJérôme Boateng;DDavid Alaba;DAlphonso Davies;MThiago;MLeon Goretzka;FSerge Gnabry;MThomas Müller;FKingsley Coman;FRobert Lewandowski
bl2021#Manchester City|Pep Guardiola|GEderson;DKyle Walker;DJohn Stones;DRúben Dias;DOleksandr Zinchenko;MBernardo Silva;Mİlkay Gündoğan;MPhil Foden;MKevin De Bruyne;FRiyad Mahrez;FRaheem Sterling#Chelsea|Thomas Tuchel|GÉdouard Mendy;DCésar Azpilicueta;DThiago Silva;DAntonio Rüdiger;DReece James;DBen Chilwell;MJorginho;MN'Golo Kanté;MKai Havertz;MMason Mount;FTimo Werner
bl2022#Liverpool|Jürgen Klopp|GAlisson;DTrent Alexander-Arnold;DIbrahima Konaté;DVirgil van Dijk;DAndrew Robertson;MJordan Henderson;MFabinho;MThiago Alcântara;FMohamed Salah;FSadio Mané;FLuis Díaz#Real Madrid|Carlo Ancelotti|GThibaut Courtois;DDani Carvajal;DÉder Militão;DDavid Alaba;DFerland Mendy;MLuka Modrić;MCasemiro;MToni Kroos;FFederico Valverde;FKarim Benzema;FVinícius Júnior
bl2023#Manchester City|Pep Guardiola|GEderson;DManuel Akanji;DRúben Dias;DNathan Aké;MJohn Stones;MRodri;FBernardo Silva;MKevin De Bruyne;Mİlkay Gündoğan;FJack Grealish;FErling Haaland#Inter|Simone Inzaghi|GAndré Onana;DMatteo Darmian;DFrancesco Acerbi;DAlessandro Bastoni;MDenzel Dumfries;MNicolò Barella;MMarcelo Brozović;MHakan Çalhanoğlu;MFederico Dimarco;FLautaro Martínez;FEdin Džeko
bl2024#Borussia Dortmund|Edin Terzić|GGregor Kobel;DJulian Ryerson;DMats Hummels;DNico Schlotterbeck;DIan Maatsen;MEmre Can;MMarcel Sabitzer;FJadon Sancho;MJulian Brandt;FKarim Adeyemi;FNiclas Füllkrug#Real Madrid|Carlo Ancelotti|GThibaut Courtois;DDani Carvajal;DAntonio Rüdiger;DNacho;DFerland Mendy;MEduardo Camavinga;MFederico Valverde;MToni Kroos;MJude Bellingham;FRodrygo;FVinícius Júnior
bl2025#Paris Saint-Germain|Luis Enrique|GGianluigi Donnarumma;DAchraf Hakimi;DMarquinhos;DWillian Pacho;DNuno Mendes;MJoão Neves;MVitinha;MFabián Ruiz;FDésiré Doué;FOusmane Dembélé;FKhvicha Kvaratskhelia#Inter|Simone Inzaghi|GYann Sommer;DBenjamin Pavard;DFrancesco Acerbi;DAlessandro Bastoni;MDenzel Dumfries;MNicolò Barella;MHakan Çalhanoğlu;MHenrikh Mkhitaryan;MFederico Dimarco;FMarcus Thuram;FLautaro Martínez
bl2026#Paris Saint-Germain|Luis Enrique|GMatvey Safonov;DAchraf Hakimi;DMarquinhos;DWillian Pacho;DNuno Mendes;MJoão Neves;MVitinha;MFabián Ruiz;FDésiré Doué;FOusmane Dembélé;FKhvicha Kvaratskhelia#Arsenal|Mikel Arteta|GDavid Raya;DCristhian Mosquera;DWilliam Saliba;DGabriel Magalhães;DPiero Hincapié;MDeclan Rice;MMyles Lewis-Skelly;FBukayo Saka;MMartin Ødegaard;FLeandro Trossard;FKai Havertz
eb1992#Dánia|Richard Møller Nielsen|GPeter Schmeichel;DLars Olsen;DTorben Piechnik;DKent Nielsen;DJohn Sivebæk;DKim Christofte;MJohn Jensen;MKim Vilfort;MHenrik Larsen;FBrian Laudrup;FFlemming Povlsen#Németország|Berti Vogts|GBodo Illgner;DGuido Buchwald;DJürgen Kohler;DThomas Helmer;DStefan Reuter;DAndreas Brehme;MMatthias Sammer;MStefan Effenberg;MThomas Häßler;FKarl-Heinz Riedle;FJürgen Klinsmann
eb1996#Csehország|Dušan Uhrin|GPetr Kouba;DMiroslav Kadlec;DMichal Horňák;DJan Suchopárek;MPavel Nedvěd;MRadek Bejbl;MKarel Rada;FKarel Poborský;MPatrik Berger;FJiří Němec;FPavel Kuka#Németország|Berti Vogts|GAndreas Köpke;DMatthias Sammer;DMarkus Babbel;DThomas Helmer;DThomas Strunz;DChristian Ziege;MDieter Eilts;MMehmet Scholl;MThomas Häßler;FJürgen Klinsmann;FStefan Kuntz
eb2000#Franciaország|Roger Lemerre|GFabien Barthez;DLilian Thuram;DMarcel Desailly;DLaurent Blanc;DBixente Lizarazu;MPatrick Vieira;MDidier Deschamps;FYouri Djorkaeff;MZinedine Zidane;FThierry Henry;FChristophe Dugarry#Olaszország|Dino Zoff|GFrancesco Toldo;DFabio Cannavaro;DAlessandro Nesta;DMark Iuliano;DGianluca Pessotto;DPaolo Maldini;MDemetrio Albertini;MLuigi Di Biagio;MStefano Fiore;FFrancesco Totti;FMarco Delvecchio
eb2004#Portugália|Luiz Felipe Scolari|GRicardo;DMiguel;DJorge Andrade;DRicardo Carvalho;DNuno Valente;MManiche;MCostinha;FCristiano Ronaldo;MDeco;FLuís Figo;FPauleta#Görögország|Otto Rehhagel|GAntonios Nikopolidis;DGiourkas Seitaridis;DMichalis Kapsis;DTraianos Dellas;DTakis Fyssas;MKostas Katsouranis;MTheodoros Zagorakis;MAngelos Basinas;FAngelos Charisteas;FStelios Giannakopoulos;FZisis Vryzas
eb2008#Németország|Joachim Löw|GJens Lehmann;DArne Friedrich;DPer Mertesacker;DChristoph Metzelder;DPhilipp Lahm;MTorsten Frings;MThomas Hitzlsperger;FBastian Schweinsteiger;MMichael Ballack;FLukas Podolski;FMiroslav Klose#Spanyolország|Luis Aragonés|GIker Casillas;DSergio Ramos;DCarlos Marchena;DCarles Puyol;DJoan Capdevila;MMarcos Senna;MAndrés Iniesta;MXavi;MCesc Fàbregas;MDavid Silva;FFernando Torres
eb2012#Spanyolország|Vicente del Bosque|GIker Casillas;DÁlvaro Arbeloa;DGerard Piqué;DSergio Ramos;DJordi Alba;MSergio Busquets;MXavi;MXabi Alonso;MCesc Fàbregas;MDavid Silva;MAndrés Iniesta#Olaszország|Cesare Prandelli|GGianluigi Buffon;DIgnazio Abate;DAndrea Barzagli;DLeonardo Bonucci;DGiorgio Chiellini;MAndrea Pirlo;FClaudio Marchisio;MRiccardo Montolivo;FDaniele De Rossi;FMario Balotelli;FAntonio Cassano
eb2016#Portugália|Fernando Santos|GRui Patrício;DCédric;DPepe;DJosé Fonte;DRaphaël Guerreiro;MWilliam Carvalho;FRenato Sanches;MAdrien Silva;FJoão Mário;FNani;FCristiano Ronaldo#Franciaország|Didier Deschamps|GHugo Lloris;DBacary Sagna;DLaurent Koscielny;DSamuel Umtiti;DPatrice Evra;MMoussa Sissoko;MPaul Pogba;MBlaise Matuidi;MDimitri Payet;FAntoine Griezmann;FOlivier Giroud
eb2020#Olaszország|Roberto Mancini|GGianluigi Donnarumma;DGiovanni Di Lorenzo;DLeonardo Bonucci;DGiorgio Chiellini;DEmerson Palmieri;MJorginho;MNicolò Barella;MMarco Verratti;FFederico Chiesa;FLorenzo Insigne;FCiro Immobile#Anglia|Gareth Southgate|GJordan Pickford;DKyle Walker;DJohn Stones;DHarry Maguire;DKieran Trippier;DLuke Shaw;MKalvin Phillips;MDeclan Rice;FRaheem Sterling;FMason Mount;FHarry Kane
eb2024#Spanyolország|Luis de la Fuente|GUnai Simón;DDani Carvajal;DRobin Le Normand;DAymeric Laporte;DMarc Cucurella;MRodri;MFabián Ruiz;FLamine Yamal;MDani Olmo;FNico Williams;FÁlvaro Morata#Anglia|Gareth Southgate|GJordan Pickford;DKyle Walker;DJohn Stones;DMarc Guéhi;MBukayo Saka;MKobbie Mainoo;MDeclan Rice;MLuke Shaw;MPhil Foden;MJude Bellingham;FHarry Kane
vb1994#Brazília|Carlos Alberto Parreira|GCláudio Taffarel;DJorginho;DAldair;DMárcio Santos;DBranco;MMazinho;MMauro Silva;MDunga;MZinho;FBebeto;FRomário#Olaszország|Arrigo Sacchi|GGianluca Pagliuca;DRoberto Mussi;DFranco Baresi;DPaolo Maldini;DAntonio Benarrivo;MNicola Berti;MDino Baggio;MDemetrio Albertini;MRoberto Donadoni;FRoberto Baggio;FDaniele Massaro
vb1998#Brazília|Mário Zagallo|GCláudio Taffarel;DCafu;DJúnior Baiano;DAldair;DRoberto Carlos;MDunga;MCésar Sampaio;MLeonardo;MRivaldo;FBebeto;FRonaldo#Franciaország|Aimé Jacquet|GFabien Barthez;DLilian Thuram;DFrank Leboeuf;DMarcel Desailly;DBixente Lizarazu;MDidier Deschamps;MChristian Karembeu;MEmmanuel Petit;MZinedine Zidane;FYouri Djorkaeff;FStéphane Guivarc'h
vb2002#Németország|Rudi Völler|GOliver Kahn;DThomas Linke;DCarsten Ramelow;DChristoph Metzelder;MTorsten Frings;MDietmar Hamann;MJens Jeremies;MMarco Bode;MBernd Schneider;FMiroslav Klose;FOliver Neuville#Brazília|Luiz Felipe Scolari|GMarcos;DLúcio;DEdmílson;DRoque Júnior;DCafu;DRoberto Carlos;MGilberto Silva;MKléberson;MRonaldinho;FRivaldo;FRonaldo
vb2006#Olaszország|Marcello Lippi|GGianluigi Buffon;DGianluca Zambrotta;DFabio Cannavaro;DMarco Materazzi;DFabio Grosso;MMauro Camoranesi;MGennaro Gattuso;MAndrea Pirlo;MSimone Perrotta;MFrancesco Totti;FLuca Toni#Franciaország|Raymond Domenech|GFabien Barthez;DWilly Sagnol;DLilian Thuram;DWilliam Gallas;DEric Abidal;MPatrick Vieira;MClaude Makélélé;FFranck Ribéry;MZinedine Zidane;FFlorent Malouda;FThierry Henry
vb2010#Hollandia|Bert van Marwijk|GMaarten Stekelenburg;DGregory van der Wiel;DJohn Heitinga;DJoris Mathijsen;DGiovanni van Bronckhorst;MMark van Bommel;MNigel de Jong;FArjen Robben;MWesley Sneijder;FDirk Kuyt;FRobin van Persie#Spanyolország|Vicente del Bosque|GIker Casillas;DSergio Ramos;DGerard Piqué;DCarles Puyol;DJoan Capdevila;MSergio Busquets;MXabi Alonso;MXavi;FAndrés Iniesta;FPedro;FDavid Villa
vb2014#Németország|Joachim Löw|GManuel Neuer;DPhilipp Lahm;DJérôme Boateng;DMats Hummels;DBenedikt Höwedes;MChristoph Kramer;MBastian Schweinsteiger;MToni Kroos;FThomas Müller;FMiroslav Klose;FMesut Özil#Argentína|Alejandro Sabella|GSergio Romero;DPablo Zabaleta;DMartín Demichelis;DEzequiel Garay;DMarcos Rojo;MJavier Mascherano;MLucas Biglia;FEnzo Pérez;MLionel Messi;FEzequiel Lavezzi;FGonzalo Higuaín
vb2018#Franciaország|Didier Deschamps|GHugo Lloris;DBenjamin Pavard;DRaphaël Varane;DSamuel Umtiti;DLucas Hernandez;MPaul Pogba;MN'Golo Kanté;FKylian Mbappé;MAntoine Griezmann;FBlaise Matuidi;FOlivier Giroud#Horvátország|Zlatko Dalić|GDanijel Subašić;DŠime Vrsaljko;DDejan Lovren;DDomagoj Vida;DIvan Strinić;MIvan Rakitić;MMarcelo Brozović;FAnte Rebić;MLuka Modrić;FIvan Perišić;FMario Mandžukić
vb2022#Argentína|Lionel Scaloni|GEmiliano Martínez;DNahuel Molina;DCristian Romero;DNicolás Otamendi;DNicolás Tagliafico;MEnzo Fernández;MAlexis Mac Allister;MRodrigo De Paul;FLionel Messi;FJulián Alvarez;FÁngel Di María#Franciaország|Didier Deschamps|GHugo Lloris;DJules Koundé;DRaphaël Varane;DDayot Upamecano;DThéo Hernandez;MAurélien Tchouaméni;MAdrien Rabiot;FOusmane Dembélé;MAntoine Griezmann;FKylian Mbappé;FOlivier Giroud
vb2026#Spanyolország|Luis de la Fuente|GUnai Simón;DPedro Porro;DPau Cubarsí;DAymeric Laporte;DMarc Cucurella;MRodri;MDani Olmo;MFabián Ruiz;FLamine Yamal;FMikel Oyarzabal;FÁlex Baena#Argentína|Lionel Scaloni|GEmiliano Martínez;DGonzalo Montiel;DCristian Romero;DLisandro Martínez;DNicolás Tagliafico;MRodrigo De Paul;MEnzo Fernández;MAlexis Mac Allister;MNicolás González;FLionel Messi;FJulián Alvarez`;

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
const POS = { G: 'Kapus', D: 'Védők', M: 'Középpálya', F: 'Támadók' };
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
    return { c: k.slice(0, 2), y: k.slice(2), teams: t.map((x) => { const [team, coach, xi] = x.split('|'); return { team, coach, xi: xi.split(';').map((p) => ({ pos: p[0], n: p.slice(1) })) }; }) };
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
  function keysOf(n) {
    const w = norm(n).split(' ').filter(Boolean), k = [[w.join(' '), 1]];
    for (let i = 1; i < w.length; i++) if (!SKIP.has(w[i]) || i < w.length - 1) k.push([w.slice(i).join(' '), 1]);
    if (w.length > 1 && w[0].length >= 4) k.push([w[0], 0]);
    for (const a of ALIAS[n] || []) k.push([norm(a), 1]);
    return k.filter(([x]) => x && !SKIP.has(x));
  }
  /* a beírt név melyik válasz(ok)ra illik a megadott nevek közül */
  function find(text, names) {
    const q = norm(String(text).replace(/\(.*?\)/g, ' ')); if (!q) return [];
    const qw = q.split(' ');
    const by = (fn) => [...new Set(names.filter((n) => keysOf(n).some(fn)))];
    let h = by(([k, s]) => s && k === q);
    if (!h.length) h = by(([k]) => k === q);
    // a javaslatlista teljes nevei („Raúl González”): ha a válasz egyszavas név, elég az első szó
    if (!h.length && qw.length > 1) h = names.filter((n) => !n.includes(' ') && norm(n) === qw[0]);
    if (!h.length && q.length >= 4) {
      let bd = 99;
      for (const n of names) for (const [k] of keysOf(n)) { if (Math.abs(k.length - q.length) > 3) continue; const d = lev(q, k); if (d > tol(k)) continue; if (d < bd) { bd = d; h = [n]; } else if (d === bd && !h.includes(n)) h.push(n); }
    }
    if (h.length > 1) { const ex = h.filter((n) => norm(n) === q); if (ex.length === 1) return ex; }
    return h;
  }

  const all = (f) => f.teams.flatMap((t) => [t.coach, ...t.xi.map((p) => p.n)]);
  function start(c) {
    const pool = FINALS.filter((f) => c === 'mix' || f.c === c), seen = LS.get('xiSeen', []);
    const fresh = pool.filter((f) => !seen.includes(f.c + f.y)), from = fresh.length ? fresh : pool;
    const f = from[Math.floor(Math.random() * from.length)];
    LS.set('xiSeen', [f.c + f.y, ...seen.filter((x) => x !== f.c + f.y)].slice(0, 40));
    S.fn = { c, f, got: [], wrong: [], over: false }; S.msg = ''; S.input = '';
  }
  function save() {
    const o = S.fn, id = 'xi_' + o.c, b = best(), p = o.got.length;
    if (b[id] == null || p > b[id]) { b[id] = p; LS.set('solo', b); saveMe({ solo: b }); }
  }
  function finish(text, mk) { const o = S.fn; if (!o.over && X.xp) X.xp({ kind: 'fin', key: 'fin:' + o.c + ':' + Date.now(), rep: ['fin:' + o.c], score: o.got.length, max: 24 }); o.over = true; S.msg = text; S.mk = mk; S.input = ''; S.fx = o.got.length === 24 ? 'party' : o.got.length ? 'hit' : 'miss'; save(); render(); }
  const say = (t, mk, keep) => { S.msg = t; S.mk = mk; S.input = keep || ''; render(); return true; };
  function guess(view, text) {
    if (view !== 'fin') return false;
    const o = S.fn; if (!o || o.over) return true;
    const names = all(o.f), left = names.filter((n) => !o.got.includes(n));
    const h = find(text, left);
    if (h.length > 1) return say('Ez több névre is illik. Írd be a teljes nevet.', 'mu', text);
    if (h.length === 1) {
      o.got.push(h[0]); S.newHit = h[0]; S.fx = 'hit';
      if (o.got.length === names.length) { finish('Mind a 24 megvan! Hibátlan.', 'ok'); return true; }
      const coach = o.f.teams.some((t) => t.coach === h[0]);
      return say(`Talált: ${h[0]}${coach ? ' (edző)' : ''}.`, 'ok');
    }
    if (find(text, o.got).length) return say(`${find(text, o.got)[0]} már megvan.`, 'mu');
    const m = match(text), nm = m && m.name ? m.name : null;
    if (!nm && norm(text).length < 3) return say('Írj be egy nevet.', 'mu', text);
    const shown = nm || String(text).trim();
    if (o.wrong.some((w) => norm(w) === norm(shown))) return say(`${shown}: ezt már tippelted.`, 'mu');
    o.wrong.push(shown); S.fx = 'miss';
    if (o.wrong.length >= MISS) { finish(`Nem volt kezdő: ${shown}. Elfogyott az 5 kapufa.`, 'er'); return true; }
    return say(`Haver, ez kapufa lett! ${shown} nem volt kezdő. Még ${MISS - o.wrong.length} fér bele.`, 'er');
  }
  function click(b) {
    const a = b.dataset.fnact; if (!a) return false;
    if (a === 'start') { start(b.dataset.v); X.go('fin'); return true; }
    const o = S.fn; if (!o) return true;
    if (a === 'pass' && !o.over) { finish(`Feladtad: ${o.got.length}/24.`, 'mu'); return true; }
    if (a === 'next') { start(o.c); render(); window.scrollTo(0, 0); return true; }
    return true;
  }

  /* ---- nézetek ---- */
  const CARDS = [['bl', 'BL'], ['eb', 'EB'], ['vb', 'VB'], ['mix', 'Vegyes']];
  function cards() {
    const b = best();
    return CARDS.map(([c, n]) => `<button class="card mode" data-fnact="start" data-v="${c}"><span class="tag">${esc(n)}</span><p style="margin-top:2px">${b['xi_' + c] != null ? `legjobb: ${b['xi_' + c]}/24` : 'Kezdés'}</p></button>`).join('');
  }
  function teamCard(t, o) {
    const shown = (n) => o.over || o.got.includes(n);
    const cls = (n) => o.got.includes(n) ? ' hit' : o.over ? ' gave' : '';
    const chip = (n) => `<span class="xp${cls(n)}${S.newHit === n ? ' new' : ''}">${shown(n) ? esc(n) : '<span class="hid">• • •</span>'}</span>`;
    const rows = ['G', 'D', 'M', 'F'].map((g) => { const ps = t.xi.filter((p) => p.pos === g); return ps.length ? `<div class="xr"><span class="note">${POS[g]}</span><div>${ps.map((p) => chip(p.n)).join('')}</div></div>` : ''; }).join('');
    return `<div class="card xi"><h3>${esc(t.team)}</h3>${rows}<div class="xr"><span class="note">Edző</span><div>${chip(t.coach)}</div></div></div>`;
  }
  function vFin() {
    const o = S.fn; if (!o) return `${top('Kezdőcsapatok', 'train')}<p class="msg mu">Válassz sorozatot az Edzésben.</p>`;
    const f = o.f, r = res(f), C = COMP[f.c];
    // a győztes csapat kerül előre
    const teams = r && f.teams[1].team === r[1] ? [f.teams[1], f.teams[0]] : f.teams;
    const head = `<div class="card" style="text-align:center"><p class="note" style="margin:0">${esc(C.of)}</p><h2 style="margin:4px 0 6px">${esc(label(f.c, f.y))}</h2>
      <p style="margin:0"><b>${esc(teams[0].team)}</b> <span class="note">–</span> <b>${esc(teams[1].team)}</b></p>${r ? `<p class="note" style="margin:4px 0 0">${esc(r[2])}</p>` : ''}</div>`;
    const meta = `<div class="meta"><span>${o.got.length}/24</span><span>${o.over ? '' : `kapufa: ${o.wrong.length}/${MISS}`}</span></div>`;
    const body = o.over
      ? `<p class="msg ${S.mk}" role="status">${esc(S.msg)}</p><div class="row"><button class="btn" data-fnact="next">Következő döntő</button><button class="btn o" data-go="train">Vissza</button></div><div class="row" style="margin-top:10px">${shareBtn({ mode: 'Kezdőcsapatok · ' + C.name, sub: `${label(f.c, f.y)} · ${teams[0].team} – ${teams[1].team}`, score: o.got.length, max: 24, rows: teams.map((t) => [t.team, `${[t.coach, ...t.xi.map((p) => p.n)].filter((n) => o.got.includes(n)).length}/12`]) })}</div>`
      : `${inputBlock('Ki volt a kezdőben? Az edző is számít.', 'Tipp')}${o.wrong.length ? `<p class="note" style="margin:8px 0 0">Nem: ${o.wrong.map(esc).join(', ')}</p>` : ''}<div class="row help"><button class="btn o" data-fnact="pass">Feladom</button></div>`;
    const out = `${top('Kezdőcsapatok · ' + C.name, 'train')}${head}${meta}${body}${teams.map((t) => teamCard(t, o)).join('')}`;
    S.newHit = null;
    return out;
  }
  const ids = () => CARDS.map(([c, n]) => ['xi_' + c, 'Kezdőcsapatok · ' + n, 24]);
  return { cards, guess, click, suggest: () => [], ids, views: { fin: vFin } };
}
