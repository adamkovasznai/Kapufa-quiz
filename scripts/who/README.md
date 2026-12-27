# Ki vagyok? bővítés (2026-12-11)

Szintenként +35 játékos, így mind a 4 szinten 50 játszható (nem `x`) játékos van.

- `w_konnyu.py`, `w_kozepes.py`, `w_nehez.py`, `w_hardcore.py`: `(név, zászló, nemzetiség, poszt, [évtizedek], [5 nyom, nehezebbtől a könnyebbig])`
- `merge.py`: a `lib/data.json` `who` listájának végére fűzi őket `v: 2` jelöléssel (újrafuttatható).

Forrás: Claude tudása, nyomonként átnézve; a bizonytalan állításokat kihagytuk vagy általánosabbra írtuk.
Aktív játékosoknál a klub 2025 végi állapot.

Motor (`lib/engine.js`): az 1. forduló (2026-12-11) és a pilot-számítás csak az eredeti (`v` nélküli) játékosokkal fut,
így a mai kör nem változik. A 2. fordulótól a teljes 50-es kör jön, a már látott játékosok (1. forduló, pilot) a ciklus végére kerülnek.

## Az 1000 új játékos nyomainak átírása (2026-12-27)

A `v: 4` játékosok nyomai eredetileg adatból generált mondatok voltak („Profi a Santosban indult.”). Mind az 5000 nyom kézzel írt lett.

- Csak a `c` mező változott; a név, a szint, a poszt és a sorrend nem, így a napi körök és a pontszámok ugyanazok.
- Stílus: rövid, egyes szám első személyű mondatok, történetek, becenevek, emlékezetes meccsek, nehezebbtől a könnyebbig. Az utolsó nyom: nemzetiség, poszt és a legismertebb dolog.
- Kimarad: a játékos saját neve. Betegséget, családi tragédiát, bűnügyet kerüljük; a hivatalos eltiltás maradhat.
- Forrás: az angol (magyar játékosoknál a magyar) Wikipedia-cikk. Néhány közismert tény általános tudásból való.
