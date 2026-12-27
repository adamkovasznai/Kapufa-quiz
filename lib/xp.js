// Rang, XP, jelvények, sorozatvédő (Ádám, 2026-12-14).
// Az XP a játékos saját rekordjában van: players.days._xp (a tabella így a többiek rangját is látja).
// Kalibrálás: napi játékos (Mai meccs + 1 edzés) kb. 5 hónap alatt ér Aranylabdát, sokat játszó kb. 2,7, alkalmi kb. 18 hónap alatt.
/* eslint-disable */
import { ic } from './icons.js';

export const RANKS = [
  ['Grund', 0], ['Mennyei megyei', 500], ['NB I', 2300], ['Légiós', 5000],
  ['TOP ligás', 10000], ['BL-szint', 17500], ['Aranylabda', 25000],
];
export const BADGES = [
  ['str7', '7 nap', '7 napos sorozat'],
  ['perfect', 'Hibátlan', '25/25 egy Ki vagyok? körben'],
  ['nojoker', 'Joker nélkül', 'Legalább 15 pont joker nélkül a Napi kihívásban'],
  ['all10', 'Mind a 10', 'Egy TOP 10 lista hiánytalanul'],
  ['live1', 'Élő győzelem', 'Megnyertél egy élő meccset'],
  ['week', 'A hét győztese', 'Megnyerted a heti szezont a bajnokságban'],
  ['k3', 'Klubmester', 'Közös klub: legalább 80%'],
  ['final', 'Döntős', 'Döntők: legalább 80% egy döntőben'],
  ['str30', '30 nap', '30 napos sorozat'],
  ['bl', 'BL-szint', 'Elérted a BL-szint rangot'],
];
const BADGE_XP = 50, WEEK_XP = 150, LIVE_XP = 50, DAILY_XP = 15, BASE = 20, PERF = 40, FREE_TRAIN = 3;

export function rankOf(t) {
  let i = 0; for (let k = 0; k < RANKS.length; k++) if (t >= RANKS[k][1]) i = k;
  const nx = RANKS[i + 1];
  return { i, name: RANKS[i][0], next: nx ? nx[0] : null, from: RANKS[i][1], to: nx ? nx[1] : null, pct: nx ? Math.min(1, (t - RANKS[i][1]) / (nx[1] - RANKS[i][1])) : 1 };
}
const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const h36 = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const dshift = (ds, n) => { const [y, m, d] = ds.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
export const weekOf = (ds) => { const [y, m, d] = ds.split('-').map(Number); const wd = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; return dshift(ds, -wd); };

export function makeXP(X) {
  const { esc, S, LS, saveMe, getMe, dayKey, extraDates } = X;

  function get() {
    const m = getMe(), r = (m && m.days && m.days._xp) || null, l = LS.get('xp', null);
    const x = r && (!l || (r.t || 0) >= (l.t || 0)) ? r : l;
    return Object.assign({ t: 0, a: [], d: {}, s: {}, b: {}, k: {}, w: {} }, x ? JSON.parse(JSON.stringify(x)) : {});
  }
  function put(x) {
    x.a = [...new Set(x.a)].sort().slice(-120);
    for (const k of Object.keys(x.d)) if (k < dshift(dayKey, -3)) delete x.d[k];
    for (const k of Object.keys(x.k)) if (x.k[k] < dshift(dayKey, -30)) delete x.k[k];
    LS.set('xp', x);
    const m = getMe(); if (m) { const days = Object.assign({}, m.days || {}); days._xp = x; saveMe({ days }); }
  }

  /* sorozat sorozatvédővel: hetente (hétfőtől vasárnapig) egy kihagyott nap nem szakítja meg */
  function streak(x) {
    const set = new Set([...(x || get()).a, ...((extraDates && extraDates()) || [])]);
    let d = set.has(dayKey) ? dayKey : dshift(dayKey, -1), cur = 0; const used = new Set();
    for (let g = 0; g < 4000; g++) {
      if (set.has(d)) { cur++; d = dshift(d, -1); continue; }
      const wk = weekOf(d);
      if (!used.has(wk) && set.has(dshift(d, -1))) { used.add(wk); d = dshift(d, -1); continue; }
      break;
    }
    return { cur, today: set.has(dayKey), freeze: used.has(weekOf(dayKey)) ? 0 : 1 };
  }

  function badge(x, id, out) { if (x.b[id]) return; x.b[id] = dayKey; x.t += BADGE_XP; out.badges.push(id); }

  /* egy lejátszott játék: kind = who | prac | k3 | top | day | abc | mc | fin | solo | live
     key: egyedi azonosító (ugyanazért kétszer nem jár XP); rep: a tartalom azonosítói (ismétlésért csak alap XP);
     daily: a bajnokság Mai meccse (nem számít az edzés-keretbe) */
  function award(o) {
    const x = get(), key = h36(o.key);
    if (x.k[key]) return null;
    x.k[key] = dayKey;
    const out = { g: 0, parts: [], badges: [], up: null, before: x.t };
    const ratio = o.max ? Math.max(0, Math.min(1, (o.score || 0) / o.max)) : 0;
    let g;
    if (o.kind === 'live') { g = LIVE_XP; out.parts.push(['Élő meccs', LIVE_XP]); }
    else {
      const reps = (o.rep || []).map(h36), repeat = !o.daily && reps.length && reps.every((r) => x.s[r]);
      g = repeat ? BASE : BASE + Math.round(PERF * ratio);
      reps.forEach((r) => { x.s[r] = 1; });
      if (!o.daily) { x.d[dayKey] = (x.d[dayKey] || 0) + 1; if (x.d[dayKey] > FREE_TRAIN) g = Math.round(g / 2); }
      out.parts.push([repeat ? 'Játék (ismétlés)' : 'Játék', g]);
      if (o.daily) { g += DAILY_XP; out.parts.push(['Napi kihívás', DAILY_XP]); }
    }
    const first = !x.a.includes(dayKey); x.a.push(dayKey);
    if (first) { const st = streak(x).cur, sb = Math.min(2 * st, 20); if (st > 1 && sb) { g += sb; out.parts.push([`${st} napos sorozat`, sb]); } }
    x.t += g; out.g = g;
    const st = streak(x).cur;
    if (st >= 7) badge(x, 'str7', out);
    if (st >= 30) badge(x, 'str30', out);
    if ((o.kind === 'who' || o.kind === 'prac') && o.max === 25 && o.score >= 25) badge(x, 'perfect', out);
    if (o.kind === 'who' && o.nojoker && o.score >= 15) badge(x, 'nojoker', out);
    if ((o.kind === 'top' || o.kind === 'day') && o.max && o.score >= o.max) badge(x, 'all10', out);
    if (o.kind === 'live' && o.win) badge(x, 'live1', out);
    if (o.kind === 'k3' && ratio >= 0.8) badge(x, 'k3', out);
    if (o.kind === 'fin' && ratio >= 0.8) badge(x, 'final', out);
    finish(x, out);
    return out;
  }
  function finish(x, out) {
    if (rankOf(x.t).i >= 5) badge(x, 'bl', out);
    const r0 = rankOf(out.before), r1 = rankOf(x.t);
    if (r1.i > r0.i) { out.up = r1.name; S.lvlUp = { fresh: true }; }
    out.g = x.t - out.before;
    put(x);
    S.xpGain = out;
  }
  /* heti szezon győzelme: a bajnokság hívja, egyszer hetente és csapatonként */
  function weekWin(lgId, wk, name) {
    const x = get(); if (x.w[lgId] && x.w[lgId] >= wk) return;
    x.w[lgId] = wk;
    const out = { g: 0, parts: [[`A hét győztese · ${name}`, WEEK_XP]], badges: [], up: null, before: x.t };
    x.t += WEEK_XP; badge(x, 'week', out); finish(x, out); X.render();
  }
  function weekSeen(lgId, wk) { const x = get(); if (!x.w[lgId] || x.w[lgId] < wk) { x.w[lgId] = wk; put(x); } }
  const claimed = (lgId) => get().w[lgId] || '';

  /* ---- megjelenítés ---- */
  function bar(t, cls = '') {
    const r = rankOf(t);
    return `<div class="rnk ${cls}"><div class="rnkh"><span class="rnkn">${esc(r.name)}</span><span class="note">${r.next ? `${fmt(t)} / ${fmt(r.to)} XP · következő: ${esc(r.next)}` : `${fmt(t)} XP`}</span></div><div class="xpb"><i style="width:${Math.round(r.pct * 100)}%"></i></div></div>`;
  }
  function toast() {
    const o = S.xpGain; if (!o) return '';
    const b = o.badges.map((id) => BADGES.find((x) => x[0] === id)).filter(Boolean);
    return `<div class="xpt" role="status"><div class="xph"><b>+${fmt(o.g)} XP</b><span class="note">${o.parts.map(([l, v]) => `${esc(l)} ${v}`).join(' · ')}</span></div>
      ${o.up ? `<p class="xpup">Új szint: <b>${esc(o.up)}</b></p>` : ''}${b.map((x) => `<p class="xpbg">${ic('medal', 18)} Új jelvény: <b>${esc(x[1])}</b></p>`).join('')}${bar(get().t, 'sm')}</div>`;
  }
  function badgeGrid() {
    const x = get();
    return `<div class="bdg">${BADGES.map(([id, n, d]) => `<div class="bd${x.b[id] ? ' on' : ''}" title="${esc(d)}"><span class="bdi">${ic('medal', 22)}</span><span class="bdn">${esc(n)}</span></div>`).join('')}</div>`;
  }
  const total = () => get().t;
  const tOf = (p) => (p && p.days && p.days._xp && p.days._xp.t) || 0;
  const chip = (p) => { const t = tOf(p); return t ? `<span class="rkc">${esc(rankOf(t).name)}</span>` : ''; };
  return { award, weekWin, weekSeen, claimed, streak: () => streak(), bar, toast, badgeGrid, total, tOf, chip, get, badgesOwned: () => Object.keys(get().b).length };
}
