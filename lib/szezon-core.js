// Szezon: a játék tiszta logikája (felállás, pörgetés, bajnokság), képernyő nélkül, hogy tesztelhető legyen.
// Adat (lib/szezon-data.json): p = [név, posztok, írásmódok?], t = [csapat, év, cím, színek, súly, [játékos, erő, …], válogatott?]
/* eslint-disable */

/* 4–3–3, a kapustól előre: [poszt, felirat, név, x%, y%] */
export const SLOTS = [
  ['GK', 'K', 'kapus', 50, 85], ['RB', 'JV', 'jobbhátvéd', 86, 60], ['CB', 'KV', 'középhátvéd', 62, 65], ['CB', 'KV', 'középhátvéd', 38, 65], ['LB', 'BV', 'balhátvéd', 14, 60],
  ['CM', 'KP', 'középpályás', 20, 36], ['CM', 'KP', 'középpályás', 50, 41], ['CM', 'KP', 'középpályás', 80, 36], ['RW', 'JSZ', 'jobbszélső', 84, 10], ['ST', 'CS', 'csatár', 50, 5], ['LW', 'BSZ', 'balszélső', 16, 10],
];
export const YOUTH = 60;   // az ifista ereje
export const TRIES = 3;    // tipp csapatonként
export const RESPIN = 2;   // „Másik csapat” szezononként

/* reprodukálható véletlen: a szezon a mentett magból mindig ugyanúgy jön ki */
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const canPlay = (x, s) => x.y || x.pos.includes(SLOTS[s][0]);

/* új játékos a csapatba: ha a posztján már van valaki, aki máshol is tud játszani, az arrébb megy.
   xi: 11 elem ({i, n, r, pos} vagy null). Visszaadja az új felállást és a helyet, vagy null-t, ha nem fér be. */
export function place(xi, pl) {
  const out = xi.slice(), seen = new Set();
  const put = (x) => {
    const own = x.y ? SLOTS.map((_, s) => s) : x.pos.flatMap((p) => SLOTS.map((_, s) => s).filter((s) => SLOTS[s][0] === p));
    for (const s of own) if (!out[s] && !seen.has(s)) { out[s] = x; return true; }
    for (const s of own) { if (seen.has(s)) continue; seen.add(s); const old = out[s]; if (!old) continue; out[s] = x; if (put(old)) return true; out[s] = old; }
    return false;
  };
  return put(pl) ? { xi: out, s: out.indexOf(pl) } : null;
}

export const player = (D, i, r) => ({ i, n: D.p[i][0], r, pos: D.p[i][1].split(' ') });
export function squad(D, t) { const a = D.t[t][5], out = []; for (let k = 0; k < a.length; k += 2) out.push(player(D, a[k], a[k + 1])); return out; }
/* kik férnek még be a megadott csapatból */
export function options(D, t, xi) { const has = new Set(xi.filter(Boolean).map((x) => x.i)); return squad(D, t).filter((p) => !has.has(p.i) && place(xi, p)); }

/* pörgetés: híres csapat gyakrabban, a mostanában látottak ritkábban; csak olyan, amiből még lehet jól igazolni */
export function spin(D, xi, used, recent, rand) {
  const free = D.t.map((_, t) => t).filter((t) => !used.includes(t)), at = new Map(recent.map((t, k) => [t, k]));
  const w = free.map((t) => { const k = at.get(t); return D.t[t][4] * (k == null ? 1 : k < 33 ? 0.12 : 0.5); });
  // súlyozott húzás; csak a kihúzott csapatot nézzük meg, hogy jó-e még (400 csapatnál az összes átnézése lassú lenne)
  const pick = (w) => { let x = rand() * w.reduce((a, b) => a + b, 0); for (let k = 0; k < w.length; k++) { x -= w[k]; if (x < 0) return k; } return w.length - 1; };
  const c = w.slice();
  for (let n = 0; n < free.length; n++) { const k = pick(c); if (c[k] && options(D, free[k], xi).some((p) => p.r >= 78)) return free[k]; c[k] = 0; }
  return free[pick(w)];
}

/* mentett, félkész szezon átvitele, ha közben bővült az adat: a sorszámok mások, a nevek maradnak */
export function migrate(D, o) {
  const v = D.t.length; if (o.v === v) return o;
  const ix = new Map(D.p.map((p, i) => [p[0], i]));
  return { ...o, v, t: null, used: [], no: [], tries: TRIES, xi: o.xi.map((x) => (x && !x.y && ix.has(x.n) ? { ...x, i: ix.get(x.n) } : x)) };
}

/* egy híres csapat ereje: a legjobb összeállítható 11 átlaga */
export function strength(D, t) {
  let xi = Array(11).fill(null);
  for (const p of squad(D, t)) { const r = place(xi, p); if (r) xi = r.xi; }
  return avg(xi);
}
const PW = new Map();
const power = (D, t) => { if (!PW.has(t)) PW.set(t, strength(D, t)); return PW.get(t); };
export const avg = (xi) => xi.reduce((a, x) => a + (x ? x.r : YOUTH), 0) / 11;

const pois = (l, rand) => { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= rand(); } while (p > L); return k - 1; };
/* a gyenge csapat se kapjon ki mindig: 87 alatt feleződik a hátrány */
const soft = (s) => (s >= 87 ? s : 87 - (87 - s) * 0.5);
/* 38 forduló, 20 csapat, oda-vissza. A te csapatod a 0. */

export function season(D, xi, seed, K = 0.1, TOP = 92.6) {
  const rand = rng(seed), all = D.t.map((_, t) => t), opp = [];
  while (opp.length < 19) { const w = all.map((t) => D.t[t][4]); let x = rand() * w.reduce((a, b) => a + b, 0), k = 0; while (k < all.length - 1 && (x -= w[k]) >= 0) k++; opp.push(all.splice(k, 1)[0]); }
  const raw = opp.map((t) => power(D, t)), ord = raw.slice().sort((a, b) => b - a);
  // a mezőny: a két legerősebb ellenfél igazi rivális, lefelé egyre gyengébbek
  const lvl = (r) => { const k = ord.indexOf(r); return k < 2 ? TOP - k * 0.7 : TOP - 2.5 - (k - 2) * 0.62; };
  const T = [{ t: -1, s: soft(avg(xi)) }, ...opp.map((t, k) => ({ t, s: lvl(raw[k]) }))].map((x) => ({ ...x, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 }));
  for (let a = 0; a < 20; a++) for (let b = 0; b < 20; b++) {
    if (a === b) continue;
    const A = T[a], B = T[b], d = K * (A.s - B.s) + 0.1;
    const x = pois(1.35 * Math.exp(d), rand), y = pois(1.35 * Math.exp(-d), rand);
    A.gf += x; A.ga += y; B.gf += y; B.ga += x;
    if (x > y) { A.w++; A.p += 3; B.l++; } else if (x < y) { B.w++; B.p += 3; A.l++; } else { A.d++; B.d++; A.p++; B.p++; }
  }
  // holtversenynél a gólkülönbség, aztán a több lőtt gól dönt
  T.sort((a, b) => b.p - a.p || b.gf - b.ga - a.gf + a.ga || b.gf - a.gf || a.t - b.t);
  return { tab: T.map(({ t, p, w, d, l, gf, ga }) => ({ t, p, w, d, l, gf, ga })), me: T.findIndex((x) => x.t < 0) };
}

/* ---- eredmények: players.days._sz = { w: { hétfő: [pont, gy, d, v] }, b: [pont, gy, d, v, nap], n: lejátszott szezonok } ---- */
export const EMPTY = () => ({ w: {}, b: null, n: 0 });
/* melyik szezon a jobb: a több pont, egyenlőségnél a több győzelem */
export const better = (a, b) => (!b ? !!a : !!a && (a[0] - b[0] || a[1] - b[1]) > 0);
/* két mentés egyesítése (telefon + szerver, vagy belépéskor két fiók): minden hétből a jobbik marad */
export function mergeSz(a, b) {
  const x = Object.assign(EMPTY(), a || {}), y = Object.assign(EMPTY(), b || {}), w = Object.assign({}, x.w);
  for (const [k, v] of Object.entries(y.w || {})) if (better(v, w[k])) w[k] = v;
  return { w, b: better(y.b, x.b) ? y.b : x.b, n: Math.max(x.n || 0, y.n || 0) };
}
/* új eredmény beírása; csak az utolsó 8 hét marad meg */
export function addResult(sz, week, day, r) {
  const o = mergeSz(sz, null), was = o.w[week] || null, best = o.b;
  if (better(r, was)) o.w[week] = r;
  if (better(r, best)) o.b = [...r, day];
  o.n++;
  for (const k of Object.keys(o.w).sort().slice(0, -8)) delete o.w[k];
  return { sz: o, was, best, week: better(r, was), all: better(r, best) };
}

/* egy befejezett szezon helye a többi játékos között. others = [{nick, z: _sz}] vagy null, ha nincs adat.
   Alapból az e heti legjobbakhoz mérjük; ha a héten 3-nál kevesebben játszottak, az örök rekordokhoz, hogy hétfőn se legyen üres. */
export function ranking(others, r, week, weekOnly = false) {
  if (!others) return { n: 0, i: -1, L: [], week: true };
  const by = (f) => others.map((x) => ({ nick: x.nick, r: x.z && f(x.z) })).filter((x) => Array.isArray(x.r));
  const W = by((z) => (z.w || {})[week]), B = by((z) => z.b), wk = weekOnly || W.length >= 3 || W.length === B.length;
  const L = [...(wk ? W : B), { me: true, r }].sort((a, b) => b.r[0] - a.r[0] || b.r[1] - a.r[1] || (b.me ? 1 : 0) - (a.me ? 1 : 0));
  return { n: L.length, i: L.findIndex((x) => x.me), L, week: wk };
}
