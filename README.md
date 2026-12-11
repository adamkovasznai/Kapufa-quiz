# Három halott kutya

Foci kvíz a haverokkal: **Ki vagyok?** napi fordulók szintenként, közös tabellával, és **Edzés** (Három klub TOP 10, 3 játékos 1 klub).
Next.js (PWA) + Supabase, Vercelen fut.

## Beállítás

1. **Supabase**
   - Új projekt → *SQL Editor* → futtasd a `supabase/schema.sql` tartalmát.
   - *Authentication → Sign In / Providers* → kapcsold be az **Anonymous sign-ins** opciót (így nem kell regisztrálni, elég egy becenév).
   - *Project Settings → API*: innen kell a **Project URL** és az **anon public** kulcs.
2. **Vercel**
   - *Add New → Project* → válaszd ki ezt a repót.
   - Környezeti változó nem kell: a Supabase URL és a publishable kulcs alapértelmezésként a `lib/backend.ts`-ben van. Másik projekthez a `NEXT_PUBLIC_SUPABASE_URL` és `NEXT_PUBLIC_SUPABASE_ANON_KEY` változóval írható felül.
   - Deploy.
3. **Helyben**: `npm install`, `.env.local` a két változóval, `npm run dev`.

Ha a Supabase nem érhető el, az app offline módban indul: játszani lehet, a tabella nem elérhető.

## Felépítés

- `lib/engine.js` – a játék motorja (a Claude-os pilotból átemelve).
- `lib/backend.ts` – Supabase-adapter (bejelentkezés, `players` tábla, élő frissítés).
- `lib/data.json` – ellenőrzött kérdésbank (forrásai: a pilot `whoami_*.json`, `top10_*.json`, `klub3.json` fájljai).
- `public/names.json` – ~35 600 játékosnév a névkiegészítéshez.
- `public/sw.js`, `public/manifest.webmanifest` – telepíthető PWA, offline indulás.

## Ismert korlát

A névtelen bejelentkezés eszközhöz kötött: új telefonon új játékosként indulsz. Következő lépésként e-mailes belépést kötünk hozzá.
