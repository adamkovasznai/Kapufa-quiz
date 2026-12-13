# Az új módok adatai (lib/modes-data.json)

1. `tr.py`: a Transfermarkt-adatok (github.com/eordo/transfermarkt-data, top 5 bajnokság, 1992–2025/26) összefésülése; a listák 2026-12-13 óta csak a 2000 nyarától kötött átigazolásokat veszik figyelembe átigazolásonként.
2. `mk_tr.py`: a 22 legdrágább-átigazolás TOP 10 lista.
3. `mk_modes.py`: a nemzetiség-listák, a válogatott- és klubpárbajok kézzel ellenőrzött adatai, és a `lib/modes-data.json` kiírása.
4. `mk_nat.py PERF PROFILES`: az 55 új nemzetiség-lista (2000/01–2024/25, bajnoki gólok) a github.com/salimt/football-datasets
   Transfermarkt-adataiból (`player_performances.csv` Git LFS-ből, `player_profiles.csv`). Kimenet: `/tmp/build/nat_sets.json`, amit a `mk_modes.py` hozzáfűz a kézi listákhoz.
5. `add2026.py` (2026-12-11): a 2026. januári és nyári átigazolások (`data/tr2026.json`, Wikipédia) hozzáfűzése a `/tmp/build/transfers.json`-hoz;
   utána `mk_tr.py` és `mk_pos.py` (a `mk_pos.py`-ban a szűrés csak a top 5 bajnokságra), majd a `lib/modes-data.json` `tr`/`tp` sorainak cseréje id szerint
   (a `daypool` sorrendje nem változik). A Wikipédiás sorok `a` mezője jelöli a forrást.
