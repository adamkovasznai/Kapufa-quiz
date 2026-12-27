# 2026-12-27-i bővítés: ismétlődő kérdések ellen

Ezekkel készültek az új TOP 10 listák, klubhármasok, Közös klub kérdések, kvízkérdések és a UEFA-kupa/EL/KEK döntők.
Eldobható, egyszer lefuttatott szkriptek (`/tmp/w` munkamappával), dokumentációnak maradtak itt. Újrafuttatás előtt az útvonalakat igazítani kell.

- `f.py`, `lib.py`, `tab.py`: angol Wikipédia letöltés, infobox-pályafutás és szezontáblázat olvasása.
- `lists.py`: átigazolási listák az eordo/transfermarkt-data adataiból. `nat_a.py`, `fill.py`: légiós góllisták; a Transfermarktból hiányzó góllövők a Wikipédia szezontábláiból.
- `sets.py`: klubhármasok (Wikipédia + Transfermarkt meccsszám). `k3.py`: Közös klub kérdések.
- `uel.py`, `uel2.py`: döntők összeállításai az angol Wikipédia döntő-cikkeiből.
- `quiz.py` (BL, EB, VB témák), `mc.py` (általános kvíz): kérdések a fenti, ellenőrzött adatokból.
- `integrate.py`: beépítés a lib/ fájlokba. Az új kvízkérdések és listák a tömbök végére kerülnek; a `daypool` is csak a végén bővül, hogy a korábbi napok ne változzanak.

Tanulság: a Transfermarkt-adatból hiányzó játékosok (pl. Pauleta, Olić, Huntelaar, Kluivert) kimaradtak a régi légiós listákból.
Új nemzetiségi listánál mindig vesd össze a Wikipédiával.
