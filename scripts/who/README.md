# Ki vagyok? bővítés (2026-12-11)

Szintenként +35 játékos, így mind a 4 szinten 50 játszható (nem `x`) játékos van.

- `w_konnyu.py`, `w_kozepes.py`, `w_nehez.py`, `w_hardcore.py`: `(név, zászló, nemzetiség, poszt, [évtizedek], [5 nyom, nehezebbtől a könnyebbig])`
- `merge.py`: a `lib/data.json` `who` listájának végére fűzi őket `v: 2` jelöléssel (újrafuttatható).

Forrás: Claude tudása, nyomonként átnézve; a bizonytalan állításokat kihagytuk vagy általánosabbra írtuk.
Aktív játékosoknál a klub 2025 végi állapot.

Motor (`lib/engine.js`): az 1. forduló (2026-12-11) és a pilot-számítás csak az eredeti (`v` nélküli) játékosokkal fut,
így a mai kör nem változik. A 2. fordulótól a teljes 50-es kör jön, a már látott játékosok (1. forduló, pilot) a ciklus végére kerülnek.
