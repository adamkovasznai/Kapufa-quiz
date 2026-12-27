# Szezon: keretek és erők (2026-12-27)

A végeredmény a `lib/szezon-data.json`: 411 csapat 2000-től (BL-elődöntősök, UEFA-kupa/EL-győztesek és ismert döntősök, a top 5 bajnokság első két helyezettje, vb- és Eb-elődöntősök) és kb. 4450 játékos.

- **Csapatok:** `teams.py`, `build_teams.py` (a döntők listája a `lib/finals.js`-ből, a bajnokok az angol Wikipédiáról).
- **Keretek:** Wikidata P54 (klubtagság évekkel): `wd2.py`, `wd3.py`, `wd4.py`, `wd4_f.py`. Válogatottak: a tornák Wikipédia-keretei (`w.py`, `sq.py`). A hiányzók kézzel: `fix1.py`, `addm.py`. Összerakás: `asm.py`.
- **Erők:** saját pontozás, nem hivatalos adat. Kb. 1100 játékos kézzel (`ratings.txt`, javítások: `fix.txt`, `ovr.txt`, szezononkénti eltérés: `season.txt`), a többi az ismertségből becsülve (`rate.py`).
- **Kiírás és ellenőrzés:** `out.py`, `chk.py` (940 fejből felsorolt csapat–játékos pár; 2 eltérés maradt, mindkettő csak írásmód).

Futtatás ebből a mappából: `python3 asm.py && python3 rate.py && python3 out.py && python3 chk.py`. A letöltött nyers adat (`data/`, 24 MB) nincs a repóban, a letöltő szkriptek készítik el újra.

Erő módosítása: `ovr.txt`, vagy közvetlenül a JSON-ban. A nehézség a `lib/szezon-core.js` `season()` függvényében állítható (`K`, `TOP`).

2. bővítés (172-ről 411 csapatra): csapatlista `teams2.py`, erők `ratings2.txt`, hiányzó válogatottak `redir.py`, ellenőrzés `chk2.py`. A csapat- és játékossorszámok ilyenkor megváltoznak, a félkész szezont a `szezon-core.js` `migrate()` viszi át.
