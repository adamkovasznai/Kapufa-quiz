# Az új módok adatai (lib/modes-data.json)

1. `tr.py`: a Transfermarkt-adatok (github.com/eordo/transfermarkt-data, top 5 bajnokság, 1992–2025/26) összefésülése átigazolásonként.
2. `mk_tr.py`: a 22 legdrágább-átigazolás TOP 10 lista.
3. `mk_modes.py`: a nemzetiség-listák, a válogatott- és klubpárbajok kézzel ellenőrzött adatai, és a `lib/modes-data.json` kiírása.
4. `mk_nat.py PERF PROFILES`: az 55 új nemzetiség-lista (2000/01–2024/25, bajnoki gólok) a github.com/salimt/football-datasets
   Transfermarkt-adataiból (`player_performances.csv` Git LFS-ből, `player_profiles.csv`). Kimenet: `/tmp/build/nat_sets.json`, amit a `mk_modes.py` hozzáfűz a kézi listákhoz.
