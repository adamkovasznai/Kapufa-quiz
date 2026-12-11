# TOP-listás súgók adatai (lib/hints-data.json)

- `match.py`: a lib/modes-data.json átigazolásos (tr, tp) és nemzetiségi (nat) listáinak neveit Transfermarkt-játékosazonosítóhoz köti.
  - Átigazolás: eordo/transfermarkt-data (git clone → /tmp/tmd), név + év (±1) + összeg alapján. Innen jön a nemzetiség és a poszt az átigazolás idején.
  - Nemzetiségi listák: salimt/football-datasets player_profiles.csv (→ /tmp/fdx/pp.csv), név + állampolgárság, kétes esetben a klubok egyezése alapján.
  - Születési év: player_profiles.csv date_of_birth. Ahol nincs, ott csak a poszt jelenik meg.
  - Ami nem egyértelmű, kimarad (súgó nélkül marad az a hely).
- `to_hu.py`: magyar nemzetiségnév + zászló, magyar posztnév; kimenet: { listaId: { név: [nemzetiség, poszt, szül. év] } }.
