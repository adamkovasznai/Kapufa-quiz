# 3 klubos TOP 10 – bővítés és javítás (2026-12-11)

1. `load.py`: a github.com/salimt/football-datasets Transfermarkt-adatait (player_performances.csv a Git LFS-ből,
   player_profiles.csv) játékos × csapat meccsszámokká alakítja (`/tmp/t3/db.pkl`). Utána a db.pkl-be az eordo/transfermarkt-data
   átigazolásai is bekerülnek (a hiányzó játékosok felderítéséhez, lásd a `missing()` függvényt a `top.py`-ban).
2. `top.py`: egy klubhármas TOP listája (bázis + legalább az egyik másik klub, 1996 után is aktív játékosok, teljes klubszámok).
4. `post2000.py` (2026-12-11): csak a 2000/01-től lejátszott meccsek számítanak; minden listát újraszámol idényenkénti adatból. (Az `era2000.py` egy köztes, már nem használt szűrés.)
3. `mk_sets.py`: a 40 új hármas, a Transfermarktból hiányzó játékosok Wikipédia-számai (MAN), és a régi 10 lista javítása
   (kimaradt: Alexander-Arnold, Albertini, Kessié, Lichtsteiner, Bellerín, Higuaín, Marcos Alonso, Ince, Gudjohnsen).
