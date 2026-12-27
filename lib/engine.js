// A játék motorja: a Claude-os pilotból átemelve, változatlan logikával.
// start(root, backend, DATA): root = a DOM-elem, backend = { use('db'|'user') } (Supabase-adapter), DATA = kérdésbank.
/* eslint-disable */
import { inGame, snapSave, snapLoad, blockPull } from './stay.js';
import { makeModes } from './modes.js';
import { ic } from './icons.js';
import MD from './modes-data.json';
import { makePush } from './push.js';
import { makeLeagues } from './leagues.js';
import { makeFinals, XI_NAMES } from './finals.js';
import { makeLive } from './live.js';
import { makeSzezon, SZ_NAMES } from './szezon.js';
import { makeXP, rankOf, RANKS, BADGES } from './xp.js';
import { makePick } from './pick.js';
import { shareResult, shareBtn } from './sharecard.js';

/* Vizsgált időszak minden TOP 10 listához (Ádám: „legyen ott, hogy mikortól nézed”) */
const PER_TR = '2000 nyara – 2026. dec. 11.';
function addPeriods() {
  for (const x of [...MD.tr, ...(MD.tp || [])]) {
    if (x.per) continue;
    const m = (x.title + ' ' + x.sub).match(/(\d{4})[–-](\d{4})/) || (x.title + ' ' + x.sub).match(/(\d{4})-tól/);
    x.per = m ? (m[2] ? `${m[1]}–${m[2]}${m[2] === "2026" ? ". dec. 11." : ""}` : `${m[1]}–2026. dec. 11.`) : PER_TR;
  }
  for (const x of MD.nat) {
    if (x.per) continue;
    const i = x.sub.lastIndexOf(' · ');
    if (i > 0) { x.per = x.sub.slice(i + 3).replace(/^(\d{4}\/\d{2}–\d{4}\/\d{2})$/, '$1 idények'); x.sub = x.sub.slice(0, i); } else x.per = '';
  }
}
addPeriods();
export function start(root, backend, DATA) {
const $app = root;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS = { get(k, d) { try { const v = localStorage.getItem('kapufa:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('kapufa:' + k, JSON.stringify(v)); } catch (e) {} } };
const PK = makePick(LS);
// a régi „látott” lista (prSeen) átvétele
if (!LS.get('seen', {}).who) { const old = Object.values(LS.get('prSeen', {})).flat().filter((x) => typeof x === 'string'); if (old.length) PK.note('who', old, (x) => x); }

/* ---- név-egyezés (elírást is elfogad) ---- */
const norm = (t) => { const s = String(t || '').toLowerCase(); return (/^[\x00-\x7f]*$/.test(s) ? s : deacc(s)).replace(/[^a-z0-9]+/g, ' ').trim(); };
const deacc = (s) => s.replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/[đð]/g, 'd').replace(/ı/g, 'i').replace(/þ/g, 'th').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/* szerkesztési távolság; ha biztosan nagyobb max-nál, hamarabb kiszáll (ilyenkor 99) */
const LEVD = [];
const lev = (a, b, max = 99) => {
  const n = b.length, d = LEVD; if (Math.abs(a.length - n) > max) return 99;
  for (let j = 0; j <= n; j++) d[j] = j;
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0], low = i; d[0] = i; const c = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) { const t = d[j]; let v = prev + (c === b.charCodeAt(j - 1) ? 0 : 1); if (t + 1 < v) v = t + 1; if (d[j - 1] + 1 < v) v = d[j - 1] + 1; d[j] = v; prev = t; if (v < low) low = v; }
    if (low > max) return 99;
  }
  return d[n];
};
const tol = (k) => (k.length <= 4 ? 0 : k.length <= 7 ? 1 : k.length <= 12 ? 2 : 3);
const ALIAS = { 'Javier Hernández': ['chicharito'], 'Cristiano Ronaldo': ['cr7'], 'Ronaldo (Nazário)': ['r9'], 'Zinédine Zidane': ['zizou'], 'Zlatan Ibrahimović': ['ibra', 'zlatan'], 'Andrés Iniesta':['iniesta'], 'Thiago Alcântara':['thiago'], 'Juan Román Riquelme':['riquelme'] };
const SKIP = new Set(['de', 'van', 'der', 'da', 'di', 'la']);
/* ugyanannak a játékosnak több írásmódja szerepel a névlistákban (pl. Transfermarkt becenév vs. Wikipédia teljes név): egy csoport = egy játékos, az első alak jelenik meg a javaslatokban */
const SAME = [['Javier Hernández', 'Chicharito'], ['Ronaldinho', 'Ronaldinho Gaúcho'], ['Ronaldo', 'Ronaldo (Nazário)'], ['Yakubu', 'Yakubu Aiyegbeni'], ['Andrés Iniesta', 'Iniesta'], ['Daniel Osvaldo', 'Pablo Daniel Osvaldo'], ['Thiago Alcântara', 'Thiago Alcántara'],
  // 2026-12-14: az 1000 új Ki vagyok? játékos ismert becenevei (Wikipédia „known as” alakja)
  ['Mikel John Obi', 'John Obi Mikel'], ['André Ayew', 'Dede Ayew'], ['Nacho', 'Nacho Fernández'], ['Maicon', 'Maicon Douglas'], ['Dante', 'Dante Bonfim'], ['Munir El Haddadi', 'Munir'], ['Alexander Frei', 'Alex Frei'], ['Juan Fernando Quintero', 'Juanfer Quintero'], ['Allan', 'Allan Marques'], ['Abdul Rahman Baba', 'Baba Rahman'], ['Raúl González', 'Raúl'], ['Son Heung-min', 'Heung-min Son']];
const GRP = new Map(); SAME.forEach((g) => g.forEach((n) => GRP.set(n, g)));
const sameAs = (n) => GRP.get(n) || [n];
/* keysOf: [kulcs, erős-e]. Erős = teljes név, vezetéknév, becenév: ha pontosan ezt írja be, az elfogadható. A keresztnév önmagában gyenge (csak elírás-tűréssel él). */
const keysOf = (p) => { const w = norm(p.replace(/\(.*?\)/g, ' ')).split(' ').filter(Boolean); const k = [[w.join(' '), 1], [w.slice().reverse().join(' '), 1]]; for (let i = 1; i < w.length; i++) { if (!SKIP.has(w[i]) || i < w.length - 1) k.push([w.slice(i).join(' '), 1]); } if (w.length > 1 && w[0].length >= 4) k.push([w[0], 0]); for (const a of ALIAS[p] || []) k.push([a, 1]); const seen = new Set(); return k.filter(([x]) => x && !SKIP.has(x) && !seen.has(x) && seen.add(x)); };
const QUIZ = [...new Set([...MD.names, ...DATA.who.map((p) => p.n), ...DATA.sets.flatMap((s) => [...s.rows.map((r) => r.n), ...s.next])])];
let ALL = [], NN = [], BUCKET = new Map(), STRONG = new Map();
/* a névindex kis adagokban épül, hogy közben az app ne akadjon; amíg nincs kész, a régi index él */
function* indexNames(list) {
  const all = [...new Set([...QUIZ, ...list, ...XI_NAMES, ...SZ_NAMES])], nn = [], bucket = new Map(), strong = new Map(); /* a kvíz nevei előre kerülnek a javaslatoknál */
  for (let i = 0; i < all.length; i++) {
    nn.push(norm(all[i]));
    for (const [k, st] of keysOf(all[i])) { const b = k[0]; if (!bucket.has(b)) bucket.set(b, []); bucket.get(b).push([k, i]); if (st) { if (!strong.has(k)) strong.set(k, []); strong.get(k).push(i); } }
    if (i % 50 === 49) yield;
  }
  ALL = all; NN = nn; BUCKET = bucket; STRONG = strong; lastQ = '';
}
let building = null, lastQ = '', lastHits = [];
const indexAll = () => { const g = building; if (!g) return; building = null; while (!g.next().done); }; // tippnél már a teljes lista kell
function indexSlow(list) {
  const g = building = indexNames(list);
  const step = () => { if (building !== g) return; const t = performance.now(); while (performance.now() - t < 6) if (g.next().done) { building = null; return; } setTimeout(step, 12); };
  setTimeout(step, 12);
}
building = indexNames([]); indexAll();
const expand = (names) => [...new Set(names.flatMap(sameAs))];
/* fuzzy: az összes azonos legjobb távolságú név */
function fuzzy(q) {
  let bestD = 99, out = new Set();
  for (const [k, i] of BUCKET.get(q[0]) || []) { if (Math.abs(k.length - q.length) > 3) continue; const x = lev(q, k, tol(k)); if (x > tol(k)) continue; if (x < bestD) { bestD = x; out = new Set([i]); } else if (x === bestD) out.add(i); }
  return [...out].map((i) => ALL[i]);
}
/* prefer: a most elfogadható nevek (a jó válasz / a lista még hiányzó nevei).
   1. pontos egyezés: a teljes név, vezetéknév vagy becenév pontosan (ékezet nélkül) – ha ez illik egy elfogadható névre, elfogadjuk;
   2. különben elírás-tűrés a legközelebbi nevekre. Az írásmód-csoportok (SAME) egy játékosnak számítanak. */
/* egy játékos: az írásmód-csoport (SAME) és az ékezet nélkül azonos alakok (pl. Julián Alvarez / Julián Álvarez) */
const gk = (n) => norm(sameAs(n)[0]);
function match(input, prefer) {
  const q = norm(input); if (!q) return { none: true };
  indexAll();
  const pick = (c, exactFirst) => {
    const all = expand(c); if (!all.length) return null;
    if (prefer) {
      const hit = [...new Set(all.filter((n) => prefer.includes(n)))];
      if (hit.length === 1) return { name: hit[0] };
      if (hit.length > 1) { if (new Set(hit.map(gk)).size === 1) return { name: hit[0] }; const ex = hit.filter((n) => sameAs(n).some((m) => norm(m) === q)); return ex.length === 1 || (ex.length && new Set(ex.map(gk)).size === 1) ? { name: ex[0] } : { ambiguous: true }; }
    }
    const base = exactFirst && exactFirst.length ? exactFirst : c;
    const groups = new Set(base.map(gk));
    return groups.size === 1 ? { name: base[0] } : { ambiguous: true };
  };
  const exact = ALL.filter((_, i) => NN[i] === q);
  const strong = (STRONG.get(q) || []).map((i) => ALL[i]);
  const t0 = pick([...new Set([...exact, ...strong])], exact);
  if (t0) return t0;
  return pick(fuzzy(q)) || { none: true };
}
/* népszerűség: hány kvízlistában/fordulóban szerepel a név (a híresebb játékos kerül előre a javaslatoknál) */
const FREQ = new Map();
[...DATA.who.map((p) => p.n), ...DATA.sets.flatMap((x) => x.rows.map((r) => r.n)), ...['tr', 'tp', 'nat'].flatMap((k) => (MD[k] || []).flatMap((x) => x.rows.map((r) => r.n)))].forEach((n) => FREQ.set(n, (FREQ.get(n) || 0) + 1));
// a Ki vagyok? játékosai ismert nevek: erősebb súly (pl. „Marcelo” előzze meg a ritkább Marcelókat)
DATA.who.forEach((p) => FREQ.set(p.n, (FREQ.get(p.n) || 0) + 3));
function suggest(input) {
  const q = norm(input); if (q.length < 2) return [];
  const cand = [];
  // csak a beírt részt tartalmazó nevek jöhetnek szóba; ha tovább gépel, elég az előző találatokat szűrni
  const from = lastQ && q.startsWith(lastQ) ? lastHits : null, hits = [];
  if (from) { for (const i of from) if (NN[i].includes(q)) hits.push(i); } else for (let i = 0; i < NN.length; i++) if (NN[i].includes(q)) hits.push(i);
  lastQ = q; lastHits = hits;
  for (const i of hits) { const t = NN[i]; const tier = t === q ? -1 : (' ' + t + ' ').includes(' ' + q + ' ') && (q.length >= 4 || FREQ.has(ALL[i])) ? 0 : t.startsWith(q) || t.includes(' ' + q) ? 1 : q.length >= 4 && t.includes(q) ? 3 : -9; if (tier > -9) cand.push([tier, i]); }
  if (cand.length < 3 && q.length >= 5) for (const [k, i] of BUCKET.get(q[0]) || []) { if (Math.abs(k.length - q.length) <= 2 && NN[i] !== q && lev(q, k, tol(k)) <= tol(k)) cand.push([4, i]); }
  const fr = (i) => FREQ.get(sameAs(ALL[i])[0]) || FREQ.get(ALL[i]) || 0, qz = (i) => (i < QUIZ.length ? 0 : 1);
  cand.sort((a, b) => a[0] - b[0] || fr(b[1]) - fr(a[1]) || qz(a[1]) - qz(b[1]) || a[1] - b[1]);
  const out = [], seen = new Set();
  for (const [, i] of cand) { const g = sameAs(ALL[i])[0], k = norm(g); if (seen.has(k)) continue; seen.add(k); out.push(g); if (out.length >= 6) break; }
  return out;
}
(typeof fetch === 'function' ? fetch('/names.json') : Promise.reject()).then((r) => r.json()).then((list) => { if (Array.isArray(list)) indexSlow(list.filter((x) => typeof x === 'string')); }).catch(() => {});

/* ---- klubok: színek, ország, nevek, egyezés ---- */
const COL = { 'Real Madrid': ['#FFFFFF', '#FEBE10'], 'Manchester United': ['#DA291C', '#FBE122'], 'Tottenham Hotspur': ['#FFFFFF', '#132257'], 'Liverpool': ['#C8102E', '#00B2A9'], 'Barcelona': ['#A50044', '#004D98'], 'AC Milan': ['#FB090B', '#111111'], 'Ajax': ['#D2122E', '#FFFFFF'], 'Arsenal': ['#EF0107', '#FFFFFF'], 'Juventus': ['#111111', '#FFFFFF'], 'Chelsea': ['#034694', '#FFFFFF'], 'Inter': ['#0068A8', '#111111'], 'Bayern München': ['#DC052D', '#FFFFFF'], 'Atlético Madrid': ['#CB3524', '#FFFFFF'], 'Paris Saint-Germain': ['#004170', '#DA291C'], 'Valencia': ['#FFFFFF', '#EE7F00'], 'Schalke 04': ['#004D9D', '#FFFFFF'], 'Porto': ['#003893', '#FFFFFF'], 'Villarreal': ['#FFE667', '#005187'] };
const CTRY = { 'Real Madrid': '🇪🇸 Spanyolország', 'Barcelona': '🇪🇸 Spanyolország', 'Atlético Madrid': '🇪🇸 Spanyolország', 'Valencia': '🇪🇸 Spanyolország', 'Villarreal': '🇪🇸 Spanyolország', 'Chelsea': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'Manchester United': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'Liverpool': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'Arsenal': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'Juventus': '🇮🇹 Olaszország', 'Inter': '🇮🇹 Olaszország', 'Bayern München': '🇩🇪 Németország', 'Schalke 04': '🇩🇪 Németország', 'Paris Saint-Germain': '🇫🇷 Franciaország', 'Ajax': '🇳🇱 Hollandia', 'Porto': '🇵🇹 Portugália', 'Manchester City': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'Tottenham Hotspur': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'Leicester City': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'Everton': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'Newcastle United': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'West Ham United': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'Aston Villa': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'AC Milan': '🇮🇹 Olaszország', 'Napoli': '🇮🇹 Olaszország', 'Roma': '🇮🇹 Olaszország', 'Lazio': '🇮🇹 Olaszország', 'Fiorentina': '🇮🇹 Olaszország', 'Udinese': '🇮🇹 Olaszország', 'Atalanta': '🇮🇹 Olaszország', 'Borussia Dortmund': '🇩🇪 Németország', 'Werder Bremen': '🇩🇪 Németország', 'Bayer Leverkusen': '🇩🇪 Németország', 'Monaco': '🇲🇨 Monaco (francia bajnokság)', 'Lyon': '🇫🇷 Franciaország', 'Marseille': '🇫🇷 Franciaország', 'Sevilla': '🇪🇸 Spanyolország', 'Real Betis': '🇪🇸 Spanyolország', 'Benfica': '🇵🇹 Portugália', 'Sporting CP': '🇵🇹 Portugália', 'Galatasaray': '🇹🇷 Törökország', 'Fenerbahçe': '🇹🇷 Törökország', 'Beşiktaş': '🇹🇷 Törökország', 'PSV': '🇳🇱 Hollandia', 'Feyenoord': '🇳🇱 Hollandia', 'Celtic': '🏴󠁧󠁢󠁳󠁣󠁴󠁿 Skócia', 'Shakhtar Donetsk': '🇺🇦 Ukrajna', 'Crystal Palace': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'Wolverhampton Wanderers': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'Southampton': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'Fulham': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'Sunderland': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'Blackburn Rovers': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'Brighton & Hove Albion': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'Leeds United': '🏴󠁧󠁢󠁥󠁮󠁧󠁿 Anglia', 'Eintracht Frankfurt': '🇩🇪 Németország', 'VfL Wolfsburg': '🇩🇪 Németország', 'RB Leipzig': '🇩🇪 Németország', 'Borussia Mönchengladbach': '🇩🇪 Németország', 'VfB Stuttgart': '🇩🇪 Németország', 'Hamburger SV': '🇩🇪 Németország', 'Real Sociedad': '🇪🇸 Spanyolország', 'Athletic Bilbao': '🇪🇸 Spanyolország', 'Deportivo La Coruña': '🇪🇸 Spanyolország', 'Lille': '🇫🇷 Franciaország', 'Rennes': '🇫🇷 Franciaország', 'Nice': '🇫🇷 Franciaország', 'Torino': '🇮🇹 Olaszország', 'Sampdoria': '🇮🇹 Olaszország', 'Genoa': '🇮🇹 Olaszország', 'Bologna': '🇮🇹 Olaszország', 'Rangers': '🏴󠁧󠁢󠁳󠁣󠁴󠁿 Skócia', 'Olympiakosz': '🇬🇷 Görögország', 'Red Bull Salzburg': '🇦🇹 Ausztria', 'Ferencváros': '🇭🇺 Magyarország' };
const cc = (c) => { const k = COL[c]; return k ? `<i class="cc" style="--a:${k[0]};--b:${k[1]}" aria-hidden="true"></i>` : ''; };
const clubTag = (c) => `<span class="club">${cc(c)}${esc(c)}</span>`;
const CALIAS = { 'Real Madrid': ['real'], 'Barcelona': ['barca', 'fc barcelona', 'barcelona'], 'Manchester United': ['man utd', 'man united', 'manu', 'mu', 'united', 'manchester u'], 'Manchester City': ['man city', 'city'], 'Bayern München': ['bayern', 'bayern munich', 'fc bayern', 'bayern munchen'], 'Juventus': ['juve'], 'Inter': ['internazionale', 'inter milan', 'inter milano', 'fc inter'], 'AC Milan': ['milan'], 'Atlético Madrid': ['atletico', 'atleti', 'atletico de madrid'], 'Paris Saint-Germain': ['psg', 'paris', 'paris sg', 'paris saint germain'], 'Tottenham Hotspur': ['tottenham', 'spurs'], 'Borussia Dortmund': ['dortmund', 'bvb'], 'Schalke 04': ['schalke'], 'Porto': ['fc porto'], 'Sporting CP': ['sporting', 'sporting lisbon', 'sporting lisszabon'], 'Ajax': ['ajax amsterdam'], 'Valencia': ['valencia cf'], 'Villarreal': ['villareal', 'villarreal cf'], 'Bayer Leverkusen': ['leverkusen'], 'PSV': ['psv eindhoven'], 'Lyon': ['olympique lyonnais', 'ol'], 'Marseille': ['olympique de marseille', 'om'], 'Benfica': ['sl benfica'], 'Napoli': ['ssc napoli'], 'Roma': ['as roma'], 'Lazio': ['ss lazio'], 'Galatasaray': ['gala', 'cimbom'], 'Fenerbahçe': ['fener'], 'Wolverhampton Wanderers': ['wolves', 'wolverhampton'], 'Borussia Mönchengladbach': ['gladbach', 'mgladbach', 'monchengladbach'], 'Deportivo La Coruña': ['depor', 'la coruna', 'deportivo'], 'Ferencváros': ['fradi', 'ftc'], 'RB Leipzig': ['leipzig'], 'Brighton & Hove Albion': ['brighton'], 'Eintracht Frankfurt': ['frankfurt', 'eintracht'], 'VfL Wolfsburg': ['wolfsburg'], 'VfB Stuttgart': ['stuttgart'], 'Hamburger SV': ['hamburg', 'hsv'], 'Athletic Bilbao': ['bilbao', 'athletic'], 'Red Bull Salzburg': ['salzburg', 'rb salzburg'], 'Leeds United': ['leeds'], 'Blackburn Rovers': ['blackburn'], 'Rangers': ['glasgow rangers'], 'Crystal Palace': ['palace'] };
const CLUBS = [...new Set([...Object.keys(CALIAS), ...(DATA.k3 || []).flatMap((q) => Object.values(q.clubs).flat()), ...DATA.sets.flatMap((s) => [s.base, ...s.others]), 'Manchester City', 'Tottenham Hotspur', 'Borussia Dortmund', 'Napoli', 'Roma', 'Lazio', 'Fiorentina', 'Atalanta', 'Sevilla', 'Real Betis', 'Athletic Bilbao', 'Real Sociedad', 'Benfica', 'Sporting CP', 'Braga', 'Galatasaray', 'Fenerbahçe', 'Beşiktaş', 'Trabzonspor', 'PSV', 'Feyenoord', 'AZ', 'Lyon', 'Marseille', 'Monaco', 'Lille', 'Bayer Leverkusen', 'RB Leipzig', 'VfL Wolfsburg', 'Werder Bremen', 'Hamburger SV', 'Everton', 'Newcastle United', 'Aston Villa', 'West Ham United', 'Leicester City', 'Celtic', 'Rangers', 'Boca Juniors', 'River Plate', 'Santos', 'Flamengo', 'Ferencváros', 'Dinamo Zagreb', 'Shakhtar Donetsk', 'Dynamo Kyiv', 'Zenit', 'Olympiacos', 'Anderlecht', 'Club Brugge', 'Sampdoria', 'Parma', 'Udinese', 'Torino', 'Deportivo La Coruña', 'Málaga', 'Real Zaragoza', 'Espanyol', 'Celta', 'Nice', 'Bordeaux'])];
const cnorm = (t) => norm(t).split(' ').filter((w) => w && !/^(fc|cf|ac|afc|sc|sv|ssc|as|cd|rc|fk|sk|sl|club|cp|\d+)$/.test(w)).join(' ');
const CKEYS = []; CLUBS.forEach((c) => { for (const k of new Set([cnorm(c), norm(c), ...(CALIAS[c] || [])])) if (k) CKEYS.push([k, c]); });
function clubMatch(input) {
  const q = cnorm(input) || norm(input); if (!q) return { none: true };
  const ex = [...new Set(CKEYS.filter(([k]) => k === q || k === norm(input)).map(([, c]) => c))];
  if (ex.length === 1) return { name: ex[0] }; if (ex.length > 1) return { ambiguous: true };
  let bd = 99, out = new Set();
  for (const [k, c] of CKEYS) { if (Math.abs(k.length - q.length) > 3) continue; const x = lev(q, k); if (x > tol(k)) continue; if (x < bd) { bd = x; out = new Set([c]); } else if (x === bd) out.add(c); }
  return out.size === 1 ? { name: [...out][0] } : out.size ? { ambiguous: true } : { none: true };
}
function clubSuggest(input) {
  const q = norm(input); if (q.length < 2) return [];
  const out = []; for (const c of CLUBS) { const n = norm(c); if ((n.startsWith(q) || n.includes(' ' + q) || (CALIAS[c] || []).some((a) => a.startsWith(q))) && n !== q) out.push(c); if (out.length >= 6) break; }
  return out;
}

/* ---- napi forduló ---- */
const START = Date.UTC(2026, 11, 11); // újraindítás napja = 1. forduló
const now = new Date();
const dayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
const round = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - START) / 86400000) + 1;
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
function perm(n, seed) { const r = rng(seed), a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const LV = ['könnyű', 'közepes', 'nehéz']; // Ádám (2026-12-14): hardcore szint nincs többé (a régi hardcore kulcsok olvashatók maradnak)
const byLv = Object.fromEntries([...LV, 'hardcore'].map((l) => [l, DATA.who.filter((p) => p.l === l && !(p.v >= 3))]));
// Könnyítés (Ádám, 2026-12-13, „Teljes csomag”): a 4. fordulótól (2026-12-14) új szintbeosztás.
// könnyű = marad; közepes = 50 új, ismert játékos (v:3); nehéz = a régi közepes; hardcore = a régi nehéz + hardcore.
// A korábbi fordulók (1–3) a régi beosztással számolódnak, így a lejátszott körök nem változnak.
const NEWR = 4;
const POOL = { 'könnyű': byLv['könnyű'], 'közepes': DATA.who.filter((p) => p.l === 'közepes' && p.v === 3), 'nehéz': byLv['közepes'], 'hardcore': [...byLv['nehéz'], ...byLv['hardcore']] };
// Bővítés (Ádám, 2026-12-14: „legyen 1000 új kivagyok”): +1000 játékos (v:4), a nyomok a Wikipédia és a Wikidata egyező adataiból.
// A napi sorban NEWR2-től (2026-12-28) szerepelnek; a korábbi fordulók ugyanazok maradnak. Edzés és élő meccs: azonnal a bővített kör.
const NEWR2 = 18;
const POOLX = Object.fromEntries(LV.map((l) => [l, [...POOL[l], ...DATA.who.filter((p) => p.v === 4 && p.l === l)]]));
// Ádám (2026-12-13): könnyűn kívül minden szinten mindkét joker (nemzetiség, poszt) ingyenes, csak az új nyom −1
const FREENAT = ['közepes', 'nehéz', 'hardcore', 'vegyes'];
// v:2 = 2026-12-11-i bővítés (szintenként +35). A pilot és az 1. forduló számítása csak az eredeti játékosokkal fut, így nem változik.
const byLv0 = Object.fromEntries([...LV, 'hardcore'].map((l) => [l, byLv[l].filter((p) => !p.v)]));
const LVID = { 'könnyű': 'konnyu', 'közepes': 'kozepes', 'nehéz': 'nehez', 'hardcore': 'hardcore', 'vegyes': 'vegyes' };
// Ádám (2026-12-14): nincs szintválasztás a játékban. A bajnokság szintje vegyes (alapból) vagy fix; ALLV = minden kör-kulcs, amit olvasunk.
const ALLV = [...LV, 'vegyes'];
const MIXD = [['könnyű', 0], ['közepes', 0], ['közepes', 1], ['nehéz', 0], ['nehéz', 1]];
// Pilot (2026-12-06-tól) fordulói: csak arra kell, hogy az új indulás első napján ne jöjjenek a már látott játékosok.
function pilotLevel(lv, r) {
  const L = r <= 1 ? byLv0[lv].slice(0, 10) : byLv0[lv].filter((p) => !p.x), n = L.length, d = Math.max(0, r - 1), out = [], seed = { konnyu: 11, kozepes: 23, nehez: 37, hardcore: 41 }[LVID[lv]];
  const seq = [], dd = r <= 1 ? d : r - 2;
  const first = r <= 1 ? [] : pilotLevel(lv, 1).map((p) => L.indexOf(p)).filter((i) => i >= 0);
  for (let c = 0; seq.length < dd * 5 + 5; c++) { let p = perm(n, seed + c * 101); const last = new Set(c === 0 ? first : seq.slice(-5)); p = [...p.filter((i) => !last.has(i)), ...p.filter((i) => last.has(i))]; seq.push(...p); }
  for (let t = 0; t < 5; t++) out.push(L[seq[dd * 5 + t]]);
  return out;
}
// Újraindítás (Ádám, 2026-12-11): 1. forduló = 2026-12-11. Az első ciklus a pilot 1. fordulóját és a 2026-12-11-i
// (6.) pilotszámozású fordulót a sor végére teszi, így az új 1. forduló csupa még nem látott játékossal indul.
// 2. fordulótól (2026-12-12) a bővített kör (szintenként 50 játékos) jön; az 1. forduló és a pilotban látott játékosok a sor végére kerülnek.
function dailyNew(lv, r) {
  const L = POOL[lv].filter((p) => !p.x), n = L.length, d = r - NEWR, out = [], seed = { konnyu: 411, kozepes: 423, nehez: 437, hardcore: 441 }[LVID[lv]];
  const seen = new Set(); for (let q = 1; q < NEWR; q++) for (const l of LV) dailyLevel(l, q).forEach((p) => seen.add(L.indexOf(p)));
  const seq = [];
  for (let c = 0; seq.length < d * 5 + 5; c++) { let p = perm(n, seed + c * 101); const last = new Set(c === 0 ? [...seen] : seq.slice(-5)); p = [...p.filter((i) => !last.has(i)), ...p.filter((i) => last.has(i))]; seq.push(...p); }
  for (let t = 0; t < 5; t++) out.push(L[seq[d * 5 + t]]);
  return out;
}
// NEWR2-től: a bővített kör. A v:4 játékosok ismertség szerint vannak sorban, ezért 110-es adagokban jönnek (a legismertebbek előbb);
// a korábbi fordulókban már látott játékosok az első ciklus végére kerülnek
function dailyNew2(lv, r) {
  const L = POOLX[lv].filter((p) => !p.x), n = L.length, d = r - NEWR2, out = [], CH = 110, seed = { konnyu: 511, kozepes: 523, nehez: 537, hardcore: 541 }[LVID[lv]];
  const seen = new Set(); for (let q = 1; q < NEWR2; q++) for (const l of LV) dailyLevel(l, q).forEach((p) => seen.add(L.indexOf(p)));
  seen.delete(-1);
  const seq = [];
  for (let c = 0; seq.length < d * 5 + 5; c++) { let p = []; for (let o = 0; o < n; o += CH) p.push(...perm(Math.min(CH, n - o), seed + c * 101 + o).map((k) => k + o)); const last = new Set(c === 0 ? [...seen] : seq.slice(-5)); p = [...p.filter((i) => !last.has(i)), ...p.filter((i) => last.has(i))]; seq.push(...p); }
  for (let t = 0; t < 5; t++) out.push(L[seq[d * 5 + t]]);
  return out;
}
const DLC = new Map();
function dailyLevel(lv, r) { const k = lv + '|' + r; if (!DLC.has(k)) DLC.set(k, dailyLevel0(lv, r)); return DLC.get(k); }
function dailyLevel0(lv, r) {
  if (lv === 'vegyes') return MIXD.map(([l, i]) => dailyLevel(l, Math.max(r, NEWR))[i]); // közös vegyes sor: könnyűtől a nehézig, mindenkinek ugyanaz
  if (r >= NEWR2) return dailyNew2(lv, r);
  if (r >= NEWR) return dailyNew(lv, r);
  if (r <= 1) return dailyLevel1(lv, r);
  const L = byLv[lv].filter((p) => !p.x), n = L.length, d = r - 2, out = [], seed = { konnyu: 311, kozepes: 323, nehez: 337, hardcore: 341 }[LVID[lv]];
  const seen = [...dailyLevel1(lv, 1), ...pilotLevel(lv, 1), ...pilotLevel(lv, 6)].map((p) => L.indexOf(p)).filter((i) => i >= 0);
  const seq = [];
  for (let c = 0; seq.length < d * 5 + 5; c++) { let p = perm(n, seed + c * 101); const last = new Set(c === 0 ? seen : seq.slice(-5)); p = [...p.filter((i) => !last.has(i)), ...p.filter((i) => last.has(i))]; seq.push(...p); }
  for (let t = 0; t < 5; t++) out.push(L[seq[d * 5 + t]]);
  return out;
}
function dailyLevel1(lv, r) {
  const L = byLv0[lv].filter((p) => !p.x), n = L.length, d = Math.max(0, r - 1), out = [], seed = { konnyu: 211, kozepes: 223, nehez: 237, hardcore: 241 }[LVID[lv]];
  const seen = [...pilotLevel(lv, 1), ...pilotLevel(lv, 6)].map((p) => L.indexOf(p)).filter((i) => i >= 0);
  const seq = [];
  for (let c = 0; seq.length < d * 5 + 5; c++) { let p = perm(n, seed + c * 101); const last = new Set(c === 0 ? seen : seq.slice(-5)); p = [...p.filter((i) => !last.has(i)), ...p.filter((i) => last.has(i))]; seq.push(...p); }
  for (let t = 0; t < 5; t++) out.push(L[seq[d * 5 + t]]);
  return out;
}
function dailyPlayers(r) {
  const d = Math.max(0, r - 1), cyc = Math.floor(d / 10);
  const pick = (l, s) => { const L = byLv[l]; return L[perm(L.length, s + cyc * 101)[d % L.length]]; };
  const a = pick('könnyű', 11), b = pick('közepes', 23), c = pick('nehéz', 37), e = pick('hardcore', 41);
  const mid = [...byLv['közepes'], ...byLv['nehéz']].filter((p) => p !== b && p !== c);
  const x = mid[perm(mid.length, 59 + cyc * 7)[d % mid.length]];
  return [a, b, x, c, e];
}
const RD = {}; const RL = (lv) => RD[lv || S.lv] || 1;
const TDC = {}; const TD = () => { const k = S.lv + RL(); return (TDC[k] = TDC[k] || dailyLevel(S.lv, RL())); };
// 2026-12-11-i újraindítás: új kulcselőtag (s), a régi r… bejegyzések (tesztkörök) már nem számítanak.
// Kulcs-előtag: 2026-12-11 délután Ádám kérésére nullázott rangsor → 'p' (előtte 's', még korábban 'r'). Új nullázásnál új betű kell.
const KEY = (lv) => 'p' + RL(lv) + '_' + LVID[lv || S.lv];
const NEED = 3;
const LEG = /^(\d{4}-\d\d-\d\d)_(konnyu|kozepes|nehez|hardcore)$/;
const LVOF = Object.fromEntries(Object.entries(LVID).map(([a, b]) => [b, a]));
/* minden kör-bejegyzés egységes alakban: {lv, r, d, done} */
function entries(p) {
  const out = [];
  for (const [k, v] of Object.entries((p && p.days) || {})) {
    if (!v || typeof v !== 'object') continue;
    const m = null, m2 = k.match(/^p(\d+)_(konnyu|kozepes|nehez|hardcore|vegyes)$/);
    if (m) out.push({ lv: LVOF[m[2]], r: 1, d: m[1], done: dayDone(v), v });
    else if (m2) out.push({ lv: LVOF[m2[2]], r: +m2[1], d: String(v.d || ''), done: dayDone(v), v });
  }
  return out;
}
function finishers(lv, r) { return everyone.flatMap((p) => entries(p).filter((e) => e.lv === lv && e.r === r && e.done).map((e) => e.d)).sort(); }
function computeRounds() {
  // Ádám döntése (2026-12-11): minden nap éjfélkor minden szint új fordulót kap.
  for (const l of ALLV) RD[l] = round;
}
/* régi, dátumos kulcsok átnevezése r1_… alakra */
function migrate(m) { let ch = false; const days = {}; for (const [k, v] of Object.entries((m && m.days) || {})) { const x = k.match(LEG); if (x) { days['r1_' + x[2]] = Object.assign({}, v, { d: x[1], r: 1 }); ch = true; } else days[k] = v; } if (m) m.days = days; return ch; }
function loadW() {
  for (const l of ALLV) {
    const key = KEY(l), loc = LS.get('who-' + key, null);
    const remote = me && me.days && me.days[key] ? fromDay(me.days[key]) : null;
    S.W[l] = remote && prog(remote) >= prog(loc) ? remote : loc;
  }
}
// zöld csak az 1. nyomos találat (5 pont), sárga a későbbi találat, piros a mellé (megosztásban emoji, az appban négyzet)
const sq = (p) => (p >= 5 ? '🟩' : p >= 1 ? '🟨' : '🟥');
const sqk = (p) => (p >= 5 ? 'ok' : p >= 1 ? 'ac' : 'er');
const sqh = (p) => `<i class="sqb ${p >= 5 ? 'ok' : p >= 1 ? 'ac' : 'er'}" title="${p} pont"></i>`;

/* ---- állapot ---- */
let db = null, uid = null, me = null, everyone = [], dbState = 'loading';
const S = { pk: {}, pkL: {}, view: 'home', lv: 'könnyű', W: {}, solo: null, tab: 'today', msg: '', mk: 'mu', input: '' };
Object.defineProperty(S, 'who', { get() { return S.W[S.lv] || null; }, set(v) { S.W[S.lv] = v; } });
const myNick = () => (me && me.nick) || LS.get('nick', '');
// azonos becenevek megkülönböztetése a listákban: a második „Ádám 2”, a harmadik „Ádám 3”…
function dispNick(id, nick) {
  const n = nick || ((everyone.find((p) => p.id === id) || {}).nick) || ''; if (!n) return '';
  const k = norm(n), same = everyone.filter((p) => p.nick && norm(p.nick) === k).map((p) => p.id).sort();
  const i = same.indexOf(id); return i > 0 ? `${n} ${i + 1}` : n;
}
const nickTaken = (v) => { const k = norm(v); return !!k && everyone.some((p) => p.id !== uid && p.nick && norm(p.nick) === k); };
const freeNick = (v) => { for (let i = 2; i < 100; i++) { const t = (v.slice(0, 18) + i); if (!nickTaken(t)) return t; } return v; };
// aktív játékos: van az aktuális szezonban lejátszott fordulója
const active = (p) => Object.keys(p.days || {}).some((k) => /^(p\d|ta\d)/.test(k));

const sum = (a) => (a || []).reduce((x, y) => x + y, 0);
const dayDone = (d) => !!d && (d.done || (d.s || []).length >= 5);
const prog = (w) => !w ? -1 : w.done ? 999 : w.i * 10 + w.k;
function fromDay(d) { return { i: d.i != null ? d.i : (d.s || []).length, k: d.k || 0, j: (d.j || []).slice(), res: (d.s || []).slice(), done: dayDone(d) }; }
function saveWhoLocal() {
  LS.set('who-' + KEY(), S.who);
  if (me && S.who) { const w = S.who, days = Object.assign({}, me.days || {}); days[KEY()] = { p: sum(w.res), s: w.res.slice(), r: RL(), d: dayKey, lv: S.lv, i: w.i, k: w.k, j: (w.j || []).slice(), done: !!w.done }; saveMe({ days }); }
  if (S.who && S.who.done) { const h = LS.get('hist', {}); h[KEY()] = { d: dayKey, lv: S.lv, s: S.who.res.slice(), p: sum(S.who.res) }; LS.set('hist', h); }
}
async function saveMe(patch) {
  me = Object.assign({}, me || {}, patch);
  LS.set('nick', me.nick || '');
  if (db && uid) { const body = JSON.parse(JSON.stringify(me)); wq = wq.then(() => db.doc('players/' + uid).set(body)).catch(() => { S.dbErr = 'A tabellába most nem sikerült menteni (lehet, hogy csak megtekintő jogod van).'; render(); }); }
}
let wq = Promise.resolve();

/* ---- statisztika, sorozat ---- */
const dshift = (ds, n) => { const [y, m, d] = ds.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, d + n)); return t.toISOString().slice(0, 10); };
function myRounds() {
  const out = new Map();
  for (const e of entries(me)) if (e.done && e.d) out.set(e.lv + e.r, { lv: e.lv, d: e.d, s: (e.v.s || []).map(Number), p: e.v.p || 0 });
  for (const [k, v] of Object.entries(LS.get('hist', {}))) { const m = k.match(/^p(\d+)_(\w+)$/); if (m && LVOF[m[2]] && !out.has(LVOF[m[2]] + m[1])) out.set(LVOF[m[2]] + m[1], { lv: LVOF[m[2]], d: v.d, s: (v.s || []).map(Number), p: v.p || 0 }); }
  return [...out.values()];
}
function streaks(dates) {
  const set = new Set(dates); let cur = 0, d = set.has(dayKey) ? dayKey : dshift(dayKey, -1);
  while (set.has(d)) { cur++; d = dshift(d, -1); }
  let best = 0, run = 0, prev = null; for (const x of [...set].sort()) { run = prev && dshift(prev, 1) === x ? run + 1 : 1; best = Math.max(best, run); prev = x; }
  return { cur, best, today: set.has(dayKey) };
}
function myStats() {
  const R = myRounds(), st = streaks(R.map((r) => r.d));
  const lv = Object.fromEntries(ALLV.map((l) => { const rs = R.filter((r) => r.lv === l), all = rs.flatMap((r) => r.s); return [l, { n: rs.length, avg: rs.length ? sum(rs.map((r) => r.p)) / rs.length : 0, hit: all.length ? all.filter((x) => x > 0).length / all.length : 0, best: rs.length ? Math.max(...rs.map((r) => r.p)) : 0 }]; }));
  return { R, st, lv, total: sum(R.map((r) => r.p)) };
}
const nap = (d) => d === dayKey ? 'ma' : d === dshift(dayKey, -1) ? 'tegnap' : d.slice(5).replace('-', '.') + '.';
function feed(n) {
  return everyone.filter((p) => p.nick).flatMap((p) => entries(p).filter((e) => e.done && e.d).map((e) => ({ nick: p.nick, me: p.id === uid, lv: e.lv, r: e.r, d: e.d, p: e.v.p || 0, s: (e.v.s || []).map(Number) }))).sort((a, b) => (b.d > a.d ? 1 : b.d < a.d ? -1 : b.p - a.p)).slice(0, n);
}

/* ---- nézetek ---- */
const logo = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 14h22M9 20h22M9 26h22M15 10v26M21 10v26M27 10v26" stroke="#64748B" stroke-width="1"/><rect x="5" y="8" width="4" height="28" rx="1" fill="currentColor"/><rect x="31" y="8" width="4" height="28" rx="1" fill="currentColor"/><rect x="5" y="6" width="30" height="4" rx="1" fill="currentColor"/><circle cx="31" cy="11" r="5" fill="#F5B800" stroke="#121212" stroke-width="1"/></svg>`;
// Szabályok: az első sor a rövid változat (1–2 mondat), a többi a „Hogyan számolunk?” alatt
const RULES = {
  who: ['5 nyom, 5 pont. Minden új nyom vagy joker −1. Elég a vezetéknév eleje.', 'Öt játékos, mindegyikhez legfeljebb 5 nyom. Az 1. nyomnál a találat 5 pont, minden újabb nyom 1 ponttal kevesebbet ér.', 'A jokerek (nemzetiség, poszt) 1 pontba kerülnek, de a könnyű szinten kívül ingyenesek. Rossz tippre jön a következő nyom; ha már nincs több, a játékos 0 pont.', 'Szintenként naponta egy forduló, a pontod a tabellára kerül, éjfélkor új forduló jön.'],
  prac: ['Mint a Ki vagyok?, csak tabella nélkül: 5 nyom, 5 pont, minden új nyom vagy joker −1.', 'Annyit játszol, amennyit akarsz.'],
  fin: ['Előbb az egyik csapat kezdőit és edzőjét írod be, aztán a másikét. Elég a vezetéknév.', 'Minden talált név 1 pont, csapatonként 12, összesen 24. Csapatonként az 5. rossz tipp (kapufa) után jön a következő, a Feladom gombbal bármikor lezárhatod.', 'Csereként beállt játékos nem számít. Forrás: a döntők Wikipédia-cikkeinek összeállításai.'],
  k3: ['Melyik klubban játszott mind a három? Elsőre 3 pont.', 'Rossz tipp után megkapod az országot (2 pont), aztán a kezdőbetűt (1 pont). A „Kihagyom” 0 pont, és jön a következő.', 'Klubtagság: Wikipédia, felnőtt klubok és kölcsönök, 2026. decemberi állapot.'],
  solo: ['Ki játszotta a legtöbb meccset az alapklubban és a másik kettő egyikében? Minden talált név 1 pont.', 'Azok a játékosok számítanak, akik az alapklubban és a másik kettő legalább egyikében is játszottak. A rangsor a klubokban együtt lejátszott hivatalos felnőtt tétmeccsek száma.', 'Az 1996 és 2026. dec. 11. között aktív játékosok, teljes klubszámmal. A „Lista lezárása” felfedi a maradékot.', 'Súgó: a villanykörte megmutatja egy hiányzó játékos kezdőbetűit, listánként legfeljebb 5-ször, pontlevonás nélkül.'],
  xTop: ['Tippelj neveket a TOP 10-re. Minden talált név 1 pont.', 'A lista akkor ér véget, ha mind megvan, vagy ha lezárod.', 'Súgó: a villanykörte megmutatja egy hiányzó játékos kezdőbetűit, listánként legfeljebb 5-ször, pontlevonás nélkül.', 'A Napi kihívás listáját naponta egyszer játszhatod, a pontod a tabellára kerül.'],
  xAbc: ['Sorold fel a betűvel kezdődő klubokat a bajnokság idei első osztályából.', 'Az FC, AC és hasonló előtag nem számít. A „Lista lezárása” felfedi a hiányzókat.', 'Forrás: a bajnokságok 2026/27-es Wikipédia-oldalai.'],
  xMc: ['Négy válaszból egy a helyes, mindegyik 1 pont.', 'Egy kör 10 kérdés, foci 1990 után. A végén látod az összesítést.'],
};
const SHORT = { 'Legdrágább átigazolások': 'Átigazolások', 'Feleletválasztós kvíz': 'Kvíz', 'Statisztikáim': 'Statisztika' };
const userIco = ic('user', 22);
function top(title, back, extra = '') {
  const t = SHORT[title] || title, rule = RULES[S.view];
  const head = back ? `<button class="back" data-back data-go="${back}" aria-label="Vissza">${ic('back', 22)}</button>` : '';
  return `<div class="top">${head}${t ? `<h2 title="${esc(title)}"${['myl', 'train', 'prof'].includes(S.view) ? ' class="root"' : ''}>${esc(t)}</h2>` : `<span class="logo">${logo}<h1>Kapufa</h1></span>`}${rule ? `<button class="back hlp" data-act="help" aria-pressed="${!!S.help}" aria-label="Szabályok">${ic('help', 22)}</button>` : ''}${extra}</div>${rule && S.help ? `<div class="card rules"><p><b>${esc(rule[0])}</b></p>${rule.length > 1 ? `<details><summary>Hogyan számolunk?</summary>${rule.slice(1).map((x) => `<p>${esc(x)}</p>`).join('')}</details>` : ''}</div>` : ''}`;
}
/* üzenetek ikon: csak a Haverok fülön (Ádám, 2026-12-27) */
function msgBtn() { return !myNick() || !MSG.api ? '' : `<button class="back msgb" data-go="msgs" aria-label="Üzenetek${unread() ? ` (${unread()} olvasatlan)` : ''}">${ic('chat', 22)}${unread() ? `<span class="dot">${unread()}</span>` : ''}</button>`; }
/* alsó sáv: Főoldal · Profil · Haverok · Játékok (Ádám, 2026-12-27), játék közben nincs; olvasatlan üzenet: pont a Haverokon */
const TABV = { dtab: 't', home: 't', myl: 'b', lgTab: 'b', lgNew: 'b', lgJoin: 'b', msgs: 'b', chat: 'b', gchat: 'b', newgrp: 'b', lvMenu: 'b', train: 'e', xTrL: 'e', xNatL: 'e', soloSet: 'e', xAbcL: 'e', xMcL: 'e', prof: 'p', set: 'p', stats: 'p', acct: 'p', fb: 'p' };
function navBar() {
  const c = TABV[S.view]; if (!c || !myNick() || S.view === 'chat' || S.view === 'gchat') return '';
  const un = MSG.api ? unread() : 0, t = (id, v, i, l) => `<button data-go="${v}" class="${c === id ? 'on' : ''}"${c === id ? ' aria-current="page"' : ''}${id === 'b' && un ? ` aria-label="${l} (${un} olvasatlan üzenet)"` : ''}>${ic(i, 22)}${id === 'b' && un ? '<i class="udot"></i>' : ''}<span>${l}</span></button>`;
  return `<nav class="tabbar" aria-label="Fő menü">${t('t', 'home', 'home', 'Főoldal')}${t('p', 'prof', 'user', 'Profil')}${t('b', 'myl', 'group', 'Haverok')}${t('e', 'train', 'target', 'Játékok')}</nav>`;
}
/* a bajnokság Mai meccs sorai */
function dayRows(lvs, tr) {
  const out = ALLV.filter((x) => lvs.includes(x)).map((l) => { const w = S.W[l], done = !!(w && w.done);
    return { t: 'Ki vagyok?', s: `5 játékos · ${l === 'vegyes' ? 'vegyes' : l}`, st: dbState === 'loading' ? '…' : done ? `${sum(w.res)}/25` : w && (w.i || w.k) ? 'folyamatban' : '', done, attrs: `data-wlv="${esc(l)}" data-from="lgTab"` }; });
  if (tr) { const r = MX.dayRow(); out.push(Object.assign(r, { attrs: 'data-xact="day" data-from="lgTab"' })); }
  return out;
}
/* javaslatok a beviteli mező fajtája szerint; gépeléskor csak ez a rész cserélődik (typed), a mező és a képernyő többi része marad */
const sugList = (kind) => (kind === 'none' || S.sugOff ? [] : kind === 'sz' ? suggest(S.input).slice(0, 4) : (kind === 'club' ? clubSuggest(S.input) : kind === 'team' ? FN.suggest(S.input) : suggest(S.input)).slice(0, 5));
const sugHTML = (L) => (L.length ? `<div class="sug" role="listbox">${L.map((n) => `<button type="button" data-pick="${esc(n)}">${esc(n)}</button>`).join('')}</div>` : '');
function typed(gi) {
  S.input = gi.value; S.sugOff = false;
  const f = gi.form, m = f && f.querySelector('[data-sm]'); if (!m) return render();
  const L = sugList(f.dataset.kind || ''), old = f.querySelector('.sug'), h = sugHTML(L);
  if (old) old.remove();
  if (h) m.insertAdjacentHTML('afterend', h);
  m.hidden = !!h;
  if (!S.msg && m.classList.contains('msg')) { m.className = 'msg'; m.textContent = ''; }
  clearTimeout(typed.t); typed.t = setTimeout(hereSave, 400);
}
function inputBlock(ph, btn, kind) {
  const sug = sugList(kind), bad = S.msg && S.mk === 'er';
  const msg = `<p class="msg${S.msg ? ' ' + S.mk : ''}" data-sm role="status" aria-live="polite"${sug.length ? ' hidden' : ''}>${esc(S.msg)}</p>`;
  return `<form id="gf" class="inp" data-kind="${kind || ''}" autocomplete="off"><label for="gi" class="note" style="display:block;margin:0 0 6px">${esc(ph)}</label><div class="irow"><input id="gi" class="${bad ? 'bad' : ''}" type="text" enterkeyhint="send" value="${esc(S.input)}" placeholder="${kind === 'team' ? 'Kezdd el gépelni a csapatot…' : kind === 'club' || kind === 'none' ? 'Kezdd el gépelni a klubot…' : 'Kezdd el gépelni a nevet…'}" aria-autocomplete="list"></div>
  ${msg}${sugHTML(sug)}</form>`;
}

/* első belépés: e-mail + jelszó az első lépés, a becenév csak utána jön (Ádám, 2026-12-11) */
function vStart() {
  const login = S.am === 'login', msg = S.msg ? `<p class="msg ${S.mk}" role="status" aria-live="polite">${esc(S.msg)}</p>` : '';
  const head = `${top('', '')}<p class="intro"><b>Focikvíz a haverokkal.</b> Napi kihívás, saját bajnokság, élő meccs. És játékok egyedül is.</p>`;
  if (!S.auth) return `${head}<div class="card">${dbState === 'off' ? `<p class="note">A regisztráció most nem érhető el (nincs kapcsolat a szerverrel).</p><div class="row" style="margin-top:12px"><button class="btn" data-go="nick">Játék e-mail nélkül</button></div>` : '<p class="note">Kapcsolódás…</p>'}</div>`;
  return `${head}<div class="tabs" role="group" aria-label="Belépés"><button aria-pressed="${!login}" data-act="am-link">Regisztráció</button><button aria-pressed="${login}" data-act="am-login">Már van fiókom</button></div>
  <div class="card">${login ? `<h3>Belépés</h3>${authForm('lf', 'Belépés', true)}` : `<h3>Add meg az e-mail címed</h3><p class="note" style="margin-top:6px">Ezzel bármelyik eszközről eléred az eredményeidet. Levelet nem küldünk.</p>${authForm('lkf', 'Tovább', false)}`}${msg}</div>`;
}
function authForm(id, btn, login) {
  return `<form id="${id}"><label class="note" for="ae">E-mail</label><input id="ae" type="email" autocomplete="email" maxlength="120" value="${esc(S.ae || '')}" placeholder="nev@pelda.hu">
  <label class="note" for="ap" style="display:block;margin-top:10px">Jelszó (legalább 6 karakter)</label><input id="ap" type="password" autocomplete="${login ? 'current-password' : 'new-password'}" minlength="6" maxlength="72" placeholder="Jelszó">
  <div class="row" style="margin-top:12px"><button class="btn" type="submit"${S.busy ? ' disabled' : ''}>${S.busy ? 'Egy pillanat…' : btn}</button></div></form>`;
}
function vNick() {
  const first = !myNick();
  return `${top(first ? '' : 'Becenév', first ? '' : 'acct')}<div class="card"><h3>${first ? 'Utolsó lépés: hogy hívjunk?' : 'Hogy hívjunk?'}</h3><p class="note" style="margin-top:6px">Ezzel a névvel jelensz meg a haverok tabelláján.</p>
  <form id="nf"><input id="ni" type="text" maxlength="20" value="${esc(myNick())}" placeholder="Becenév" aria-label="Becenév"><div class="row" style="margin-top:12px"><button class="btn" type="submit">Mehet</button></div></form>${S.msg ? `<p class="msg er" role="status">${esc(S.msg)}</p>` : ''}</div>`;
}
const nickCard = () => myNick() ? `<div class="card"><div class="meta"><span>Becenév: <b>${esc(myNick())}</b></span><button class="lnk" data-act="nickedit">Módosítás</button></div></div>` : '';
function lvCard() {
  const v = PREF(), o = [['auto', 'Alkalmazkodó'], ...LV.map((l) => [l, l.charAt(0).toUpperCase() + l.slice(1)])];
  return `<div class="card"><h3>Ki vagyok? szint, ha egyedül játszol</h3><p class="note" style="margin:4px 0 8px">Alkalmazkodó: ha jól megy, nehezebb játékosok jönnek, ha nem, könnyebbek. A barátokkal játszott meccsek szintjét a bajnokság beállítása adja.</p>
  <div class="pkchips" role="group" aria-label="Egyéni játék szintje">${o.map(([k, l]) => `<button type="button" data-wpref="${esc(k)}" aria-pressed="${v === k}">${esc(l)}</button>`).join('')}</div></div>`;
}
function vAcct() {
  const A = S.acct, saved = A && !A.anon && A.email, login = S.am === 'login';
  const form = (id, btn) => `<form id="${id}"><label class="note" for="ae">E-mail</label><input id="ae" type="email" autocomplete="email" maxlength="120" value="${esc(S.ae || '')}" placeholder="nev@pelda.hu">
  <label class="note" for="ap" style="display:block;margin-top:10px">Jelszó (legalább 6 karakter)</label><input id="ap" type="password" autocomplete="${login ? 'current-password' : 'new-password'}" minlength="6" maxlength="72" placeholder="Jelszó">
  <div class="row" style="margin-top:12px"><button class="btn" type="submit"${S.busy ? ' disabled' : ''}>${S.busy ? 'Egy pillanat…' : btn}</button></div></form>`;
  const msg = S.msg ? `<p class="msg ${S.mk}" role="status" aria-live="polite">${esc(S.msg)}</p>` : '';
  if (!S.auth) return `${top('Fiók', 'set')}${nickCard()}<div class="card"><p class="note">A fiókkezelés most nem érhető el (nincs kapcsolat a szerverrel). Próbáld újra kicsit később.</p></div>${PU.card()}<p class="note"><button class="lnk" data-act="fb">Hibát találtál? Írj nekünk</button></p>`;
  if (saved) return `${top('Fiók', 'set')}${nickCard()}<div class="card"><h3>Be vagy lépve${myNick() ? ' · ' + esc(myNick()) : ''}</h3><p style="margin:6px 0 0"><b>${esc(A.email)}</b></p>
  <p class="note">Más eszközön ugyanezzel lépj be.</p>
  <div class="row" style="margin-top:12px"><button class="btn o" data-act="logout"${S.busy ? ' disabled' : ''}>${S.busy ? 'Kijelentkezés…' : 'Kijelentkezés'}</button></div>${msg}</div>${PU.card()}<p class="note"><button class="lnk" data-act="fb">Hibát találtál? Írj nekünk</button></p>`;
  return `${top('Fiók', 'set')}${nickCard()}
  <div class="tabs" role="group" aria-label="Fiók"><button aria-pressed="${!login}" data-act="am-link">Eredményeim mentése</button><button aria-pressed="${login}" data-act="am-login">Már van fiókom</button></div>
  <div class="card">${login ? `<h3>Belépés</h3>${form('lf', 'Belépés')}`
    : `<h3>Mentsd el az eredményeidet</h3><p class="note" style="margin-top:6px">Így más eszközről is eléred az eredményeidet.</p>${form('lkf', 'Mentés')}`}
  ${msg}<p class="note">Jelszó-visszaállítás még nincs, jegyezd meg.</p></div>${PU.card()}
  <div class="card"><h3>Kijelentkezés</h3><p class="note" style="margin-top:6px">Kilépni e-mailes fiókból lehet. Mentsd el fent az eredményeidet, és utána ki tudsz lépni: semmi nem vész el, visszalépve minden megvan.</p></div>
  <p class="note"><button class="lnk" data-act="fb">Hibát találtál? Írj nekünk</button></p>`;
}
function authErr(e) {
  const c = (e && (e.code || e.error_code)) || '', m = String((e && e.message) || '');
  if (c === 'confirm_needed' || /not authorized|rate limit|confirm/i.test(m)) return 'A mentés most nem ment át: a szerveren még be kell állítani az e-mailes fiókokat. Szóltunk Ádámnak.';
  if (c === 'email_exists' || c === 'user_already_exists' || /already/i.test(m)) return 'Ezzel az e-maillel már van fiók. Válaszd a „Már van fiókom” fület és lépj be.';
  if (c === 'invalid_credentials' || /invalid login/i.test(m)) return 'Hibás e-mail vagy jelszó.';
  if (c === 'weak_password' || /password/i.test(m)) return 'A jelszó túl rövid vagy gyenge (legalább 6 karakter).';
  if (c === 'email_address_invalid' || /email/i.test(m)) return 'Ez az e-mail cím nem jó, nézd meg újra.';
  if (c === 'email_provider_disabled' || /disabled/i.test(m)) return 'Az e-mailes belépés még nincs bekapcsolva a szerveren.';
  return 'Valami nem sikerült, próbáld újra egy kicsit később.';
}
// A visszajelzési e-mail cím a Vercel NEXT_PUBLIC_FEEDBACK_EMAIL változójából jön (a repó nyilvános, ezért nincs a kódban).
let FB_MAIL = process.env.NEXT_PUBLIC_FEEDBACK_EMAIL || '';
if (!FB_MAIL && typeof fetch === 'function') fetch('/api/fb-mail').then((r) => r.json()).then((j) => { if (j && j.mail) { FB_MAIL = j.mail; if (S.view === 'fb') render(); } }).catch(() => {});
function vFb() {
  const mail = FB_MAIL ? `mailto:${FB_MAIL}?subject=${encodeURIComponent('Kapufa visszajelzés')}&body=${encodeURIComponent((S.fbText || '') + '\n\n(' + (myNick() || 'névtelen') + ', ' + (S.fbFrom || '') + ')')}` : '';
  if (S.fbDone) return `${top('Visszajelzés', S.fbFrom || 'home')}<div class="card"><h3>Köszönjük!</h3><p class="note" style="margin-top:6px">Megkaptuk az üzenetedet, Ádám elolvassa.</p><div class="row" style="margin-top:12px"><button class="btn" data-go="${esc(S.fbFrom || 'home')}">Vissza</button></div></div>`;
  return `${top('Visszajelzés', S.fbFrom || 'home')}<div class="card"><h3>Írj nekünk</h3><p class="note" style="margin-top:6px">Hibát találtál, rossz egy adat, vagy van egy ötleted? Írd meg, Ádám mindet elolvassa.</p>
  <form id="fbf"><textarea id="fbt" maxlength="2000" rows="6" placeholder="Pl. a Ki vagyok? 3. nyoma rossz évszámot ír…" aria-label="Üzenet">${esc(S.fbText || '')}</textarea>
  <input id="fbc" type="email" maxlength="120" placeholder="E-mail, ha választ kérsz (nem kötelező)" aria-label="E-mail címed" value="${esc(S.fbContact || '')}" style="margin-top:10px">
  <div class="row" style="margin-top:12px"><button class="btn" type="submit"${S.busy ? ' disabled' : ''}>${S.busy ? 'Küldés…' : 'Küldés'}</button></div></form>
  ${S.msg ? `<p class="msg ${S.mk}" role="status">${esc(S.msg)}</p>` : ''}
  ${mail ? `<p class="note">Vagy írj e-mailt közvetlenül: <a class="lnk" href="${esc(mail)}">${esc(FB_MAIL)}</a></p>` : ''}</div>`;
}
/* Főoldal (Ádám, 2026-12-14): egyszerű, gyors. Rang, egy gyors játék gomb, a bajnokságaid, edzés. */
/* Főoldal (Ádám, 2026-12-27): rang a fejlécben, Folytatod? egy sorban, Napi kihívás (mindkét játék a saját sorából indul), alatta a haverok */
function dayRank() {
  const wk = KEY('vegyes'), tk = 'ta' + round;
  const L = everyone.filter((p) => p.nick).map((p) => { const d = p.days || {}, w = d[wk] && dayDone(d[wk]) ? d[wk].p || 0 : null, t = d[tk] && d[tk].done ? d[tk].p || 0 : null;
    return { id: p.id, nick: p.nick, w, t, v: (w || 0) + (t || 0), on: w != null || t != null }; }).filter((r) => r.on).sort((a, b) => b.v - a.v);
  return { L, me: L.findIndex((r) => r.id === uid) };
}
const SHIELD = (n) => `<svg class="sh" viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2 37 8v14c0 11-7.5 18.5-17 22C10.5 40.5 3 33 3 22V8z"/><text x="20" y="29" text-anchor="middle" style="font-size:16px">${n}</text></svg>`;
function vHome() {
  const r = rankOf(XP.total()), w = S.W.vegyes, tr = MX.dayRow(), dr = dbState === 'on' ? dayRank() : null, load = dbState === 'loading';
  const wg = w && (w.i || w.k), G = [
    { a: 'data-wlv="vegyes" data-from="home"', c: 'pu', i: 'user', t: 'Ki vagyok?', done: !!(w && w.done), on: !!wg, s: '5 játékos, nyomokból', max: 25, p: w && w.done ? sum(w.res) : 0 },
    { a: 'data-xact="day" data-from="home"', c: 'bl', i: 'shuffle', t: 'Átigazolások', done: tr.done, on: tr.st === 'folyamatban', s: `A ${tr.n} legdrágább · ${tr.s}`, max: tr.n, p: tr.p }];
  const left = G.filter((x) => !x.done), next = left.length > 0, go1 = left[0], tab = dr && dr.L.length;
  const pl = dr && dr.me >= 0 ? `${dr.me + 1}. hely a ${dr.L.length} játékosból` : 'Holnap új kihívás jön';
  // a két napi játék egy sorban; megnyitva egyenként indíthatók (Ádám, 2026-12-27: a Szezon az alapjáték)
  const daily = S.dayOpen && next ? `<li><button data-act="dayopen" aria-expanded="true"><span class="gi" style="background:var(--pu)">${ic('user', 22)}</span><span><b>A mai két játék</b><small>Ma mindenki ugyanezt a kettőt kapja</small></span>${ic('down', 18)}</button></li>${G.map((x) => `<li><button ${x.a} class="sub"><span class="gi" style="background:var(--${x.c})">${ic(x.i, 22)}</span><span><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span><span class="st${x.done ? ' ok' : ''}">${x.done ? `✓ ${fp(x.p)}/${x.max}` : x.on ? 'Folytatás' : 'Játék'}</span></button></li>`).join('')}${tab ? `<li><button data-go="dtab"><span>Mai tabella</span>${ic('chev', 18)}</button></li>` : ''}`
    : next ? `<li><button data-act="dayopen" aria-expanded="false"${load ? ' disabled' : ''}><span class="gi" style="background:var(--pu)">${ic('user', 22)}</span><span><b>${left.length === 2 ? '2 rövid játék vár' : `Még 1 vár: ${esc(go1.t)}`}</b><small>${left.length === 2 ? 'Ki vagyok? és Átigazolások' : esc(go1.s)}</small></span>${ic('down', 18)}</button></li>`
    : `<li><button data-go="dtab"><span class="gi" style="background:var(--pu)">${ic('user', 22)}</span><span><b>Mára kész vagy!</b><small>${pl}</small></span>${ic('chev', 18)}</button></li>`;
  return `<div class="top"><span class="logo">${logo}<h1>Kapufa</h1></span><button class="hrkc" data-go="prof" aria-label="Szinted: ${esc(r.name)}, részletek a profilban">${SHIELD(r.i + 1)}<span><small>Szinted:</small><b>${esc(r.name)}</b><i class="xpb"><i style="width:${Math.round(r.pct * 100)}%"></i></i></span></button></div>
  ${S.dbErr ? `<p class="msg er">${esc(S.dbErr)}</p>` : ''}
  ${SZ.hero()}
  ${resCard()}
  <p class="lbl">Napi kihívás</p><ul class="rows ico">${daily}</ul>
  <p class="lbl">Haverok</p>
  ${dbState === 'on' ? LG.list(true) : `<p class="msg mu">${load ? 'Betöltés…' : 'A bajnokságok most nem érhetők el.'}</p>`}
  <p class="lbl">Játékok</p><ul class="rows ico"><li><button data-go="train"><span class="gi" style="background:var(--or)">${ic('target', 22)}</span><span><b>Összes játék</b><small>Kvíz, döntők, TOP 10 listák</small></span>${ic('chev', 18)}</button></li></ul>
  ${PU.install() || ''}`;
}
function vDayTab() {
  const { L } = dayRank();
  return `${top('Napi kihívás', 'home')}<p class="note" style="margin:0 0 12px">${round}. forduló · Ki vagyok? + napi átigazolási lista, az összes játékos ellen.</p>
  ${!L.length ? '<p class="msg mu">Ma még senki nem játszott. Légy te az első!</p>' : `<table><thead><tr><th>#</th><th>Játékos</th><th class="n">Ki vagyok?</th><th class="n">Átig.</th><th class="n">Pont</th></tr></thead><tbody>${L.map((r, i) => `<tr class="${r.id === uid ? 'me' : ''}"><td>${i + 1}.</td><td>${esc(dispNick(r.id, r.nick))}</td><td class="n">${r.w == null ? '–' : r.w}</td><td class="n">${r.t == null ? '–' : fp(r.t)}</td><td class="n"><b>${fp(r.v)}</b></td></tr>`).join('')}</tbody></table>`}`;
}
/* Haverok: bajnokságok + élő meccs (Ádám, 2026-12-27) */
function vMyL() {
  return `${top('Haverok', 'home', msgBtn())}<p class="lbl first">Bajnokságaid</p>${dbState === 'on' ? LG.list() : `<p class="msg mu">${dbState === 'loading' ? 'Kapcsolódás…' : 'A bajnokságok most nem érhetők el.'}</p>`}
  ${szMyL()}<p class="lbl">Élő meccs</p><div class="card live"><p class="note">Egyszerre játszotok, a gyorsabb több pontot kap.</p><button class="btn w" data-lvact="new" data-lvback="myl">Meccset indítok</button><button class="btn o w" data-go="lvMenu">Van kódom</button></div>`;
}
/* a Szezon a haveros játékok között (Ádám, 2026-12-27); a végén a legaktívabb bajnokságod tagjai között mutatja a helyedet */
function szMyL() {
  const g = SZ.gameRow(), id = dbState === 'on' ? LG.main() : null;
  return `<p class="lbl">Játsszatok együtt</p><ul class="rows ico"><li><button data-szact="lg" data-szlg="${esc(id || '')}"><span class="gi" style="background:var(--c-sz)">${ic('ball', 22)}</span><span><b>${g.t}</b><small>${esc(g.s)}</small></span>${g.st ? `<span class="rec">${esc(g.st)}<small>e héten</small></span>` : ''}${ic('chev', 18)}</button></li></ul>`;
}
function lvBtn(l, from = '') {
  const w = S.W[l]; const loading = dbState === 'loading';
  return `<button class="lvb${w && w.done ? ' done' : ''}" data-wlv="${esc(l)}"${from ? ` data-from="${from}"` : ''}${loading ? ' disabled' : ''}><span class="lvn">${esc(l === 'vegyes' ? 'Ki vagyok?' : 'Ki vagyok? · ' + l)}</span><span class="lvs">${loading ? '…' : w && w.done ? `${sum(w.res)}/25<br><small>${w.res.map(sqh).join('')}</small>` : w && (w.i || w.k) ? `Folytatás<br><small>${RL(l)}. forduló</small>` : `Kezdés<br><small>${RL(l)}. forduló</small>`}</span></button>`;
}
/* Saját bajnokság „Mai meccs”: csak a bajnokság játékai */
function playGrid(lvs, tr) {
  const l = ALLV.filter((x) => lvs.includes(x));
  return `${l.length ? `<div class="lvgrid">${l.map((x) => lvBtn(x, 'lgTab')).join('')}</div>` : ''}${tr ? MX.ligaCard('lgTab') : ''}`;
}
function vLiga() {
  const st = myStats().st, fd = dbState === 'on' ? feed(6) : [];
  return `${top('Nyílt bajnokság', 'home')}
  <p class="note" style="margin:0 0 4px">Mindenki játszik benne: ugyanaz a napi forduló, egy nagy tabella.</p>
  <div class="card today"><div class="meta"><h3>Ki vagyok? · mai forduló</h3>${st.cur ? `<button class="streak" data-go="stats" aria-label="Statisztikám">${ic('flame', 18)} <b>${st.cur}</b> nap</button>` : ''}</div>
  <p class="note" style="margin:2px 0 10px">5 játékos, 5 nyom: minél hamarabb jössz rá, annál több pont.</p>
  <div class="lvgrid">${LV.map((l) => lvBtn(l)).join('')}</div></div>
  ${MX.ligaCard()}
  <button class="btn o w" data-go="table">Tabella</button>
  ${PU.nudge()}
`;
}
function vStats() {
  const S2 = myStats(), best = Object.assign({}, LS.get('solo', {}), (me && me.solo) || {}), single = S.stab === 'single';
  const tabs = `<div class="tabs" role="group" aria-label="Statisztika"><button data-stab="multi" aria-pressed="${!single}">Haverokkal</button><button data-stab="single" aria-pressed="${single}">Egyedül</button></div>`;
  if (single) {
    const lists = [...DATA.sets.map((x) => ({ id: x.id, name: `${cc(x.base)}${esc(x.base)} + ${esc(x.others.join(' / '))}`, of: x.rows.length })),
      ...[...MD.tr, ...(MD.tp || []), ...MD.nat].map((x) => ({ id: x.id, name: esc(x.title), of: x.rows.length }))].filter((x) => best[x.id] != null);
    const k3 = K3LV.filter((l) => k3Best(best, l) != null);
    const other = [...((MD.abc && MD.abc.sets) || []).map((x) => ({ id: x.id, name: `Klubok A-tól Z-ig · „${esc(x.letter)}”${x.lg ? ' · ' + esc(x.lg) : ''}`, of: x.ix.length })),
      ...LV.map((l) => ({ id: 'mc_' + LVID[l], name: `Feleletválasztós kvíz · ${esc(l)}`, of: 10 })), ...MX.themeIds().map(([id, n]) => ({ id, name: esc(n), of: 10 })), ...FN.ids().map(([id, n, of]) => ({ id, name: esc(n), of }))].filter((x) => best[x.id] != null);
    const found = lists.reduce((t, x) => t + Number(best[x.id] || 0), 0), full = lists.filter((x) => Number(best[x.id]) >= x.of).length;
    return `${top('Statisztika', 'prof')}${tabs}
  <div class="row"><div class="card stat"><span class="big" data-count="${lists.length}">${lists.length}</span><span class="note">kipróbált TOP 10 lista</span></div><div class="card stat"><span class="big">${full}</span><span class="note">hibátlanul kitalálva</span></div><div class="card stat"><span class="big">${found}</span><span class="note">eltalált név (legjobbak)</span></div></div>
  <div class="card"><h3>TOP 10 listák · legjobbak</h3>${lists.length ? `<ul class="res">${lists.map((x) => `<li><span>${x.name}</span><b>${best[x.id]}/${x.of}</b></li>`).join('')}</ul>` : '<p class="note">Még nincs.</p>'}</div>
  <div class="card"><h3>Közös klub · legjobbak</h3>${k3.length ? `<ul class="res">${k3.map((l) => `<li><span>${esc(l)}</span><b>${k3Best(best, l)}/${K3N * 3}</b></li>`).join('')}</ul>` : '<p class="note">Még nincs.</p>'}</div>
  ${other.length ? `<div class="card"><h3>Többi játék · legjobbak</h3><ul class="res">${other.map((x) => `<li><span>${x.name}</span><b>${best[x.id]}/${x.of}</b></li>`).join('')}</ul></div>` : ''}`;
  }
  return `${top('Statisztika', 'prof')}${tabs}
  <div class="row"><div class="card stat"><span class="big" data-count="${S2.st.cur}">${S2.st.cur}</span><span class="note">napos sorozat</span></div><div class="card stat"><span class="big">${S2.st.best}</span><span class="note">leghosszabb sorozat</span></div><div class="card stat"><span class="big">${S2.total}</span><span class="note">összes pont</span></div></div>
  <div class="card"><h3>Ki vagyok? · átlagpont</h3><div class="bars">${ALLV.filter((l) => S2.lv[l].n).map((l) => { const x = S2.lv[l]; return `<div class="bar"><span>${esc(l)}</span><span class="tr"><i style="width:${x.n ? (x.avg / 25) * 100 : 0}%"></i></span><b>${x.n ? x.avg.toFixed(1).replace('.', ',') : '–'}</b></div>`; }).join('')}</div></div>
  <div class="card"><h3>Találati arány</h3><div class="bars">${ALLV.filter((l) => S2.lv[l].n).map((l) => { const x = S2.lv[l]; return `<div class="bar"><span>${esc(l)}</span><span class="tr"><i style="width:${Math.round(x.hit * 100)}%;background:var(--ok)"></i></span><b>${x.n ? Math.round(x.hit * 100) + '%' : '–'}</b></div>`; }).join('')}</div>
  <table style="margin-top:14px"><thead><tr><th>Szint</th><th class="n">Forduló</th><th class="n">Legjobb</th></tr></thead><tbody>${ALLV.filter((l) => S2.lv[l].n).map((l) => { const x = S2.lv[l]; return `<tr><td>${esc(l)}</td><td class="n">${x.n}</td><td class="n">${x.n ? x.best + '/25' : '–'}</td></tr>`; }).join('')}</tbody></table></div>
  ${((T) => `<div class="card"><h3>Átigazolások · napi lista</h3>${T.length ? `<div class="row" style="margin-top:8px"><div class="stat" style="padding:0"><span class="big">${T.length}</span><span class="note">lejátszott nap</span></div><div class="stat" style="padding:0"><span class="big">${fp(sum(T.map((v) => v.p || 0)))}</span><span class="note">eltalált név</span></div><div class="stat" style="padding:0"><span class="big">${fp(Math.max(...T.map((v) => v.p || 0)))}</span><span class="note">legjobb nap</span></div></div>` : '<p class="note">Még nem játszottad a napi átigazolás-listát.</p>'}</div>`)(Object.entries(Object.assign({}, LS.get('trday', {}), (me && me.days) || {})).filter(([k, v]) => /^ta\d+$/.test(k) && v && v.done).map(([, v]) => v))}`;
}
const freeNat = () => (S.view === 'prac' ? !!S.pr && FREENAT.includes(S.pr.lv) : FREENAT.includes(S.lv) && RL() >= NEWR);
const avail = (k, j) => 5 - k - (freeNat() ? 0 : (j || []).length);
const DEC = { 1980: '1980-as', 1990: '1990-es', 2000: '2000-es', 2010: '2010-es', 2020: '2020-as' };
const era = (p) => !p.e ? '' : p.e[0] === p.e[1] ? DEC[p.e[0]] + ' évek' : `${DEC[p.e[0]]}–${DEC[p.e[1]]} évek`;
function pcard(p, pts, small) {
  return `<div class="pcard${small ? ' sm' : ''}"><span class="fl" aria-hidden="true">${p.f || ic('ball', 28)}</span><div class="pc"><b>${esc(p.n)}</b><span class="sub">${esc(p.na || '')} ${esc(p.po || '')}${p.e ? ' · ' + esc(era(p)) : ''}</span></div>${pts != null ? `<span class="pp ${pts > 0 ? 'ok' : 'er'}">${pts > 0 ? '+' + pts : '0'}</span>` : ''}</div>`;
}
const cap = (t) => { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); };
function jokerBlock(p, k, j, pre) {
  j = j || []; const can = avail(k, j) > 1, fn = freeNat();
  const chips = [j.includes('nat') ? `<span class="chip">${p.f} ${esc(cap(p.na))}</span>` : '', j.includes('pos') ? `<span class="chip">${ic('ball', 16)} ${esc(cap(p.po))}</span>` : ''].join('');
  const btns = [!j.includes('nat') ? `<button class="btn o sm" data-act="${pre}nat"${can || fn ? '' : ' disabled'}>${ic('card', 18)} Nemzetiség${fn ? '' : ' (−1 pont)'}</button>` : '', !j.includes('pos') ? `<button class="btn o sm" data-act="${pre}pos"${can || fn ? '' : ' disabled'}>${ic('card', 18)} Poszt${fn ? '' : ' (−1 pont)'}</button>` : ''].join('');
  return (chips || btns) ? `<div class="jok">${chips}${btns}</div>` : '';
}
function vWho() {
  const w = S.who, i = w.i, p = TD()[i], k = w.k; w.j = w.j || [];
  return `${top('Ki vagyok?', S.from || 'myl')}
  <div class="meta"><span>${RL()}. forduló · ${esc(S.lv)}</span><span>${w.res.reduce((a, b) => a + b, 0)} pont</span></div>
  <div class="pips">${TD().map((_, j) => `<i class="${j < i ? (w.res[j] > 0 ? 'ok' : 'er') : j === i ? 'on' : ''}"></i>`).join('')}</div>
  ${S.last ? `<p class="note" style="margin:6px 0 0">Az előző játékos:</p>${pcard(S.last.p, S.last.pts, true)}` : ''}
  <ol class="clues">${p.c.slice(0, k + 1).map((c, j) => `<li><b>${j + 1}</b>${esc(c)}</li>`).join('')}</ol>
  ${((m) => { if (S.last) S.msg = ''; const h = inputBlock(`Ki az? · most ${avail(k, w.j)} pont jár`, ''); S.msg = m; return h; })(S.msg)}
  <div class="row help">${k < 4 && avail(k, w.j) > 1 ? `<button class="btn o" data-act="next">Még egy nyom (−1 pont)</button>` : `<button class="btn o" data-act="pass">Passz</button>`}</div>
  ${jokerBlock(p, k, w.j, 'w')}`;
}
const APPURL = () => { try { return location.origin + '/'; } catch (e) { return ''; } };
/* ---- verzió-őr: ha közben új verzió ment élesbe (pl. órákig háttérben volt az app), visszatéréskor újratölt ---- */
let VER0 = process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA || null, verAt = 0, verNew = false;
const verGet = () => fetch('/api/version', { cache: 'no-store' }).then((r) => r.json()).then((x) => x && x.v).catch(() => null);
const verCheck = () => { const now = Date.now(); if (now - verAt < 60000) return; verAt = now; verGet().then((v) => { if (!v) return; if (!VER0) { VER0 = v; return; } if (v !== VER0) { verNew = true; verGo(); } }); };
// játék közben soha nem tölt újra: megvárja, amíg a játékos kilép a játékból, és a folyamatban lévő mentés is végez
const verGo = () => { if (verNew && !inGame(S.view) && S.view !== 'boot') wq.then(() => { if (!inGame(S.view)) location.reload(); }); };
if (typeof document !== 'undefined') { verCheck(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { verAt = 0; verCheck(); } }); setInterval(() => { if (document.visibilityState === 'visible' && !(document.activeElement && document.activeElement.tagName === 'INPUT')) verCheck(); }, 5 * 60000); }
const whoCard = () => { const w = S.who, pts = w.res.reduce((a, b) => a + b, 0); return { mode: 'Ki vagyok?', sub: `${S.lv} · ${RL()}. forduló`, score: pts, max: 25, sq: w.res.map(sqk), text: shareWho() }; };
function shareWho() { const w = S.who, pts = w.res.reduce((a, b) => a + b, 0); return `Kapufa · Ki vagyok? · ${S.lv} · ${RL()}. forduló · ${pts}/25 ${w.res.map(sq).join('')}\nJátssz te is: ${APPURL()}`; }
function shareText(t, card) {
  if (card) { shareResult(Object.assign({ text: t }, card), (m, k) => { S.msg = m; S.mk = k; render(); }); return; }
  if (navigator.share) { navigator.share({ text: t }).catch(() => {}); return; }
  (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { S.msg = 'Kimásolva, mehet a csoportba!'; S.mk = 'ok'; render(); }).catch(() => { S.msg = 'Nem sikerült kimásolni, jelöld ki a szöveget kézzel.'; S.mk = 'mu'; render(); });
}
function vWhoRes() {
  const w = S.who, pts = w.res.reduce((a, b) => a + b, 0);
  return `${top('Ki vagyok? · ' + S.lv, S.from || 'myl')}<div class="card" style="text-align:center"><div class="score"><span data-count="${pts}">${pts}</span><span style="color:var(--mu);font-size:36px">/25</span></div><p class="note" style="margin:4px 0 0">${RL()}. forduló · ${esc(S.lv)} · ${w.res.map(sqh).join('')}</p>${(() => { if (S.lv !== 'vegyes' || dbState !== 'on' || S.from === 'lgTab') return ''; const d = dayRank(); return d.me >= 0 ? `<p class="note" style="margin:8px 0 0"><button class="lnk" data-go="dtab">Ma: <b>${d.me + 1}. hely</b> a ${d.L.length} játékosból</button></p>` : ''; })()}</div>
  <div class="cards">${TD().map((p, j) => pcard(p, w.res[j])).join('')}</div>
  <div class="card"><h3>Megosztás</h3><p class="share" id="sh">${esc(shareWho())}</p><div class="row">${shareBtn(whoCard())}${S.from === 'lgTab' ? '<button class="btn o" data-go="lgTab">Bajnokság tabellája</button>' : '<button class="btn o" data-go="dtab">Mai tabella</button>'}</div><p class="msg ${S.mk}" role="status">${esc(S.msg)}</p></div>
  <div class="row"><button class="btn o" data-go="${S.from || 'myl'}">Vissza</button></div>`;
}
function vWhoLv() {
  const d = RL() >= NEWR ? { 'könnyű': 'Világsztárok', 'közepes': 'Ismert nevek, a jokerek ingyen', 'nehéz': 'Rutinos nézőknek, a jokerek ingyen', 'hardcore': 'Kultjátékosok, a jokerek ingyen' } : { 'könnyű': 'Világsztárok', 'közepes': 'Ismert nevek a 2000-es, 2010-es évekből', 'nehéz': 'Csak a figyelmes nézőknek', 'hardcore': 'Kultjátékosok, igazi fociőrülteknek' };
  return `${top('Ki vagyok?', 'myl')}
  ${LV.map((l) => { const w = S.W[l]; return `<button class="card mode" data-wlv="${esc(l)}"><span class="tag">${esc(l)} · ${RL(l)}. forduló</span><p style="margin-top:2px">${esc(d[l])} · eddig ${finishers(l, RL(l)).length} kitöltő</p><p style="margin-top:4px;color:var(--tx)">${w && w.done ? `Kész: <b>${sum(w.res)}/25</b> ${w.res.map(sqh).join('')}` : w && (w.i || w.k) ? 'Folytatás' : 'Kezdés'}</p></button>`; }).join('')}`;
}
const K3LV = ['könnyű', 'közepes', 'nehéz'];
const K3N = 10; // egy játék 10 kérdés (korábban a szint összes kérdése jött, minden alkalommal)
const k3Key = (q) => q.club + '|' + q.players.join('|');
const k3Best = (b, l) => { const n = b['k3x_' + LVID[l]], o = b['k3_' + LVID[l]]; const old = o == null ? null : Math.min(K3N * 3, Math.round(o * K3N / 18)); return n == null ? old : Math.max(n, old || 0); }; // a régi rekord (kb. 18 kérdésből) arányosan átszámolva
const K3 = (l) => (DATA.k3 || []).filter((q) => q.lv === LVID[l]);
/* Játékok (egyedül): előbb a játék, utána a szint (Ádám, 2026-12-14; név: 2026-12-27) */
/* minden játéknak saját neve, színe és ikonja van (Ádám, 2026-12-27) */
const TRG = [
  ['', [['sz', 'Szezon', 'Pörgess, igazolj, nyerd meg', 'c-sz', 'ball'], ['who', 'Ki vagyok?', 'Nyomokból találd ki, ki az', 'pu', 'user'], ['k3', 'Közös klub', 'Hol játszott mind a három?', 'c-k3', 'group'], ['mc', 'Feleletválasztós kvíz', 'Négy válaszból egy jó', 'c-mc', 'help'], ['fin', 'Döntők', 'Ki volt a kezdő 11-ben?', 'c-fin', 'medal'], ['xAbcL', 'Klubok A-tól Z-ig', 'Sorold fel egy betű összes klubját', 'c-abc', 'abc']]],
  ['TOP 10 listák', [['xTrL', 'Legdrágább átigazolások', 'Klubok, bajnokságok, posztok', 'bl', 'shuffle'], ['soloSet', 'Ki játszott többet?', 'Klubok közös játékosai', 'c-solo', 'target'], ['xNatL', 'Légiósok', 'Pl. magyarok a Bundesligában', 'c-nat', 'globe']]],
];
/* a játék rekordja: a legjobb eredmény az összes szint és lista közül */
function gameBest(id) {
  const best = Object.assign({}, LS.get('solo', {}), (me && me.solo) || {}), ls = (L) => (L || []).map((x) => [x.id, (x.rows || x.ix).length]);
  for (const l of K3LV) { const v = k3Best(best, l); if (v != null) best['k3x_' + LVID[l]] = v; }
  const ids = { who: () => [['prac', PRN * 5]], k3: () => K3LV.map((l) => ['k3x_' + LVID[l], K3N * 3]), mc: () => [...LV.map((l) => ['mc_' + LVID[l], 10]), ...MX.themeIds().map(([i]) => [i, 10])], fin: () => FN.ids().map(([i, , of]) => [i, of]),
    xAbcL: () => ls(MD.abc && MD.abc.sets), xTrL: () => ls([...MD.tr, ...(MD.tp || [])]), soloSet: () => ls(DATA.sets), xNatL: () => ls(MD.nat) }[id]();
  // a betűs játékban a listák hossza nagyon eltér (1–2 klub is lehet), ott a legtöbb talált klub a rekord, máshol az arány
  const w = (p, of) => (id === 'xAbcL' ? p : p / of);
  const L = ids.filter(([k]) => Number(best[k]) > 0).map(([k, of]) => [Number(best[k]), of]).sort((a, b) => w(...b) - w(...a) || b[0] - a[0]);
  return L[0] || null;
}
const gameRec = (id) => { if (id === 'sz') { const b = SZ.best(); return b ? `${b[0]} pont` : ''; } const r = gameBest(id); return r ? `${fp(r[0])}/${r[1]}` : ''; };
const SHEET = { who: 1, k3: 1, mc: 1, fin: 1 };
function vTrain() {
  const list = TRG.map(([g, it]) => `${g ? `<p class="lbl">${esc(g)}</p>` : ''}<ul class="rows ico">${it.map(([id, t, sub, c, i]) => `<li><button ${SHEET[id] ? `data-tsh="${id}"` : `data-go="${id}"`}><span class="gi" style="background:var(--${c})">${ic(i, 22)}</span><span><b>${esc(t)}</b><small>${esc(sub)}</small></span>${((r) => (r ? `<span class="rec"><small>Rekord</small>${r}</span>` : ''))(gameRec(id))}${ic('chev', 18)}</button></li>`).join('')}</ul>`).join('');
  return `${top('Játékok', 'home')}<p class="note" style="margin:0 0 12px">Egyedül, bármikor, annyiszor, ahányszor akarod.</p>${list}${S.tsh ? trSheet(S.tsh) : ''}`;
}
function trSheet(id) {
  const t = TRG.flatMap(([, it]) => it).find((x) => x[0] === id) || ['', ''], cur = S.tso;
  const opt = (v, l, sub = '') => `<button role="radio" data-tso="${esc(v)}" aria-checked="${cur === v}"><b>${esc(l)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`;
  let body = '', go = '';
  if (id === 'who') { const v = cur || PREF(); S.tso = v; body = `<p class="note">Milyen nehéz legyen?</p><div class="opts" role="radiogroup">${[['auto', 'Alkalmazkodó', 'ajánlott'], ...LV.map((l) => [l, l.charAt(0).toUpperCase() + l.slice(1)])].map(([a, b, c]) => opt(a, b, c)).join('').replace(`data-tso="${v}" aria-checked="false"`, `data-tso="${v}" aria-checked="true"`)}</div>`; go = `<button class="btn w" data-tpref="${esc(v)}" data-lv="start">Indítás</button>`; }
  else if (id === 'k3' || id === 'mc') { const v = cur && LV.includes(cur) ? cur : 'könnyű'; S.tso = v; body = `<p class="note">Milyen nehéz legyen?</p><div class="opts" role="radiogroup">${LV.map((l) => opt(l, l.charAt(0).toUpperCase() + l.slice(1))).join('').replace(`data-tso="${v}" aria-checked="false"`, `data-tso="${v}" aria-checked="true"`)}</div>`;
    go = id === 'k3' ? `<button class="btn w" data-k3="${esc(v)}">Indítás</button>` : `<button class="btn w" data-xact="mc" data-v="${esc(v)}">Indítás</button><button class="btn o w" data-go="xMcL" style="margin-top:8px">Témák: BL, EB, VB</button>`; }
  else if (id === 'fin') body = `<p class="note">Melyik döntő?</p>${FN.cards()}`;
  return `<button class="sheet-bg" data-act="tclose" aria-label="Bezárás" tabindex="-1"></button><div class="sheet" role="dialog" aria-label="${esc(t[1])}"><div class="sheet-h"><h3>${esc(t[1])}</h3><button class="back" data-act="tclose" aria-label="Bezárás">${ic('close', 22)}</button></div>${body}${go}</div>`;
}
/* Profil (Ádám, 2026-12-27): játékoskártya, szintek, rekordok, jelvények; a beállítások a fogaskerék mögött */
const RECN = { sz: 'Szezon', who: 'Ki vagyok?', k3: 'Közös klub', mc: 'Kvíz', fin: 'Döntők', xAbcL: 'A-tól Z-ig', xTrL: 'Átigazolás', soloSet: 'Ki többet?', xNatL: 'Légiósok' };
/* hol tart a játékos a jelvényhez: [mennyi, mennyiből kell, kiírva]; aminél nem mérhető, ott null */
function badgeProg(id, st) {
  const day = (n) => [st.cur, n, `${st.cur}/${n} nap`], rec = (r, need) => (r ? [r[0], need(r[1]), `${fp(r[0])}/${r[1]}`] : null);
  const p80 = (of) => Math.ceil(of * 0.8), all = (of) => of;
  if (id === 'str7') return day(7);
  if (id === 'str30') return day(30);
  if (id === 'bl') return [XP.total(), RANKS[5][1], `${XP.fmt(XP.total())}/${XP.fmt(RANKS[5][1])} XP`];
  if (id === 'k3') return rec(gameBest('k3'), p80);
  if (id === 'final') return rec(gameBest('fin'), p80);
  if (id === 'perfect') return rec(gameBest('who'), all);
  if (id === 'all10') return rec(['xTrL', 'soloSet', 'xNatL'].map(gameBest).filter(Boolean).sort((a, b) => b[0] / b[1] - a[0] / a[1])[0], all);
  return null;
}
function vProf() {
  const st = XP.streak(), own = XP.get().b, r = rankOf(XP.total()), games = TRG.flatMap(([, it]) => it);
  const recs = games.map(([id, , , c, i]) => [id, c, i, gameRec(id)]);
  // a BL-szint hónapokig tart: csak a célegyenesben ajánljuk következőnek
  const pct = (id) => { const p = badgeProg(id, st), q = p ? Math.min(1, p[0] / p[1]) : 0; return id === 'bl' && q < 0.7 ? 0 : q; };
  // a kiválasztott jelvény, vagy ami a legközelebb van
  const next = BADGES.filter(([id]) => !own[id]).sort((a, b) => pct(b[0]) - pct(a[0]))[0];
  const cur = BADGES.find(([id]) => id === S.bsel) || next, prog = cur && !own[cur[0]] ? badgeProg(cur[0], st) : null;
  return `${top('Profil', 'home', `<button class="back" data-go="set" aria-label="Beállítások">${ic('gear', 24)}</button>`)}
  <section class="pfc"><div class="h">${SHIELD(r.i + 1)}<div><h2>${esc(myNick() || 'Játékos')}</h2><p>${esc(r.name)}</p></div></div>
    <div class="b"><i style="width:${Math.round(r.pct * 100)}%"></i></div><small>${r.next ? `Még ${XP.fmt(r.to - XP.total())} XP a következő szintig` : `${XP.fmt(XP.total())} XP, a csúcson vagy`}</small></section>
  <ol class="lad" aria-label="Szintek">${RANKS.map(([n], i) => `<li class="${i < r.i ? 'ok' : i === r.i ? 'on' : ''}"${i === r.i ? ' aria-current="step"' : ''}><i>${i < r.i ? ic('check', 16) : i + 1}</i>${esc(n).replace('Aranylabda', 'Arany&shy;labda')}</li>`).join('')}</ol>
  <div class="stat3"><div><b>${ic('flame', 20)}${st.cur}</b>napos sorozat</div><div><b>${recs.filter((x) => x[3]).length}/${recs.length}</b>játékban rekord</div><div><b>${BADGES.filter(([id]) => own[id]).length}/${BADGES.length}</b>jelvény</div></div>
  <p class="lbl">Rekordjaid</p>
  <div class="g4">${recs.map(([id, c, i, v]) => `<button data-prec="${id}"><i style="background:var(--${c})">${ic(i, 22)}</i><b${v ? '' : ' class="no"'}>${v || '–'}</b>${esc(RECN[id])}</button>`).join('')}</div>
  <p class="lbl">Jelvények</p>
  ${cur ? `<div class="nxb" role="status"><i${own[cur[0]] ? ` style="background:var(--${cur[4]});color:#fff"` : ''}>${ic(cur[3], 24)}</i><div><b>${own[cur[0]] ? 'Megvan: ' : cur === next ? 'Következő: ' : ''}${esc(cur[1])}</b>${esc(cur[2])}${prog && prog[0] > 0 ? ` Eddig: ${prog[2]}.` : ''}</div></div>` : ''}
  <div class="g4 bdg">${BADGES.map(([id, n, , i, c]) => `<button data-bsel="${id}" class="${own[id] ? 'on' : ''}" aria-pressed="${!!cur && cur[0] === id}" aria-label="${esc(n)}, ${own[id] ? 'megvan' : 'még nincs meg'}"><i${own[id] ? ` style="background:var(--${c})"` : ''}>${ic(i, 24)}</i>${esc(n)}</button>`).join('')}</div>
  <ul class="rows" style="margin-top:18px"><li><button data-go="stats"><span>Részletes statisztika</span>${ic('chev', 18)}</button></li></ul>
  ${PU.install() || PU.nudge() || ''}`;
}
function vSet() {
  const A = S.acct, saved = A && !A.anon && A.email;
  const row = (attr, l, r = '') => `<li><button ${attr}><span>${l}</span>${r ? `<span class="note">${r}</span>` : ic('chev', 18)}</button></li>`;
  return `${top('Beállítások', 'prof')}
  <ul class="rows">${row('data-go="acct"', 'Fiók, becenév, értesítések', saved ? 'mentve' : '')}${row('data-act="fb"', 'Írj nekünk')}${row('data-act="reset"', 'Frissítés')}${saved ? row('data-act="logout"', 'Kijelentkezés') : ''}</ul>`;
}
function k3New(lv) {
  const L = K3(lv), qs = PK.pick('k3_' + LVID[lv], L, K3N, k3Key).map((q) => L.indexOf(q));
  const rb = k3Best(Object.assign({}, LS.get('solo', {}), (me && me.solo) || {}), lv) ?? undefined; // a kör előtti rekord: menet közben is mentünk
  S.k3 = { rb, rid: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), lv, qs, qi: 0, t: 0, res: [], over: false, end: false, wrong: [] }; S.msg = ''; S.input = '';
}
function vK3() {
  const o = S.k3, L = K3(o.lv), q = L[o.qs[o.qi]];
  if (o.end) { const pts = sum(o.res), max = o.qs.length * 3;
    return `${top('Közös klub', 'train')}<div class="card" style="text-align:center"><div class="score"><span data-count="${pts}">${pts}</span><span style="color:var(--mu);font-size:36px">/${max}</span></div><p class="note" style="margin:4px 0 12px">${esc(o.lv)} · ${o.res.map((x) => (x === 3 ? '🟩' : x ? '🟨' : '🟥')).join('')}</p>
    <div class="row"><button class="btn" data-k3="${esc(o.lv)}">Újra</button><button class="btn o" data-go="train">Másik szint</button></div><div class="row" style="margin-top:10px">${shareBtn({ mode: 'Közös klub', sub: o.lv, score: pts, max, sq: o.res.map((x) => (x === 3 ? 'ok' : x ? 'ac' : 'er')) })}</div></div>
    <ul class="res card">${o.qs.map((qi, n) => `<li><span>${clubTag(L[qi].club)}<span class="sub">${esc(L[qi].players.join(', '))}</span></span><b>${o.res[n]}</b></li>`).join('')}</ul>`; }
  const av = 3 - o.t;
  return `${top('Közös klub', 'train')}
  <div class="meta"><span>${esc(o.lv)}</span><span>${sum(o.res)} pont</span></div>
  <div class="pips">${o.qs.map((_, j) => `<i class="${j < o.qi ? (o.res[j] > 0 ? 'ok' : 'er') : j === o.qi ? 'on' : ''}"></i>`).join('')}</div>
  <div class="trio">${q.players.map((p) => `<div class="pl"><b>${esc(p)}</b>${o.over ? `<span class="sub">${q.clubs[p].map((c) => c === q.club ? `<mark>${esc(c)}</mark>` : esc(c)).join(' · ')}</span>` : ''}</div>`).join('')}</div>
  ${o.over ? `<div class="card ans" style="text-align:center"><p class="note" style="margin:0">A közös klub</p><h2>${clubTag(q.club)}</h2></div>
    <p class="msg ${S.mk}" role="status">${esc(S.msg)}</p><div class="row"><button class="btn" data-act="k3next">${o.qi + 1 < o.qs.length ? 'Következő' : 'Eredmény'}</button></div>` :
  `<div class="row" style="align-items:flex-end"><div><div class="pts">${av}</div><div class="note" style="margin:0">pont jár most</div></div><div style="flex:0 0 auto"><button class="btn o" data-act="k3pass">Kihagyom</button></div></div>
  ${o.t >= 1 ? `<div class="jok"><span class="chip">Ország: ${esc(CTRY[q.club] || '?')}</span>${o.t >= 2 ? `<span class="chip">Kezdőbetű: ${esc(q.club[0])}</span>` : ''}</div>` : ''}
  ${o.wrong.length ? `<p class="note" style="margin:8px 0 0">Nem: ${o.wrong.map(esc).join(', ')}</p>` : ''}
  ${inputBlock('Melyik klub?', 'Tipp', 'club')}`}`;
}
function k3Next(carry) { const o = S.k3; if (!o || !o.over || o.end) return; if (o.qi + 1 < o.qs.length) { o.qi++; o.t = 0; o.over = false; o.wrong = []; S.msg = carry || ''; S.mk = 'ok'; S.input = ''; render(); const gi = document.getElementById('gi'); if (gi) gi.focus(); } else { o.end = true; k3Save(); if (o.rb != null && sum(o.res) > o.rb) S.newRec = { was: o.rb, now: sum(o.res), max: o.qs.length * 3 }; XP.award({ kind: 'k3', key: 'k3:' + o.rid, rep: ['k3:' + o.lv], score: sum(o.res), max: o.qs.length * 3 }); S.msg = ''; S.fx = sum(o.res) >= o.qs.length * 2 ? 'party' : null; render(); window.scrollTo(0, 0); } }
// helyes válasz után magától jön a következő (Ádám kérése); rossz válasznál marad, hogy látszódjon a megoldás
function k3End(pts, text, mk) { const o = S.k3; o.over = true; o.res.push(pts); k3Save(); S.msg = text; S.mk = mk; S.input = ''; S.fx = pts ? 'hit' : 'miss'; render();
  if (pts) { const qi = o.qi; setTimeout(() => { if (S.view === 'k3' && S.k3 === o && o.qi === qi && o.over) k3Next(o.qi + 1 < o.qs.length ? text : ''); }, 1100); } }
function k3Guess(text) {
  const o = S.k3, q = K3(o.lv)[o.qs[o.qi]], m = clubMatch(text);
  if (m.none) { S.msg = 'Ezt a klubot nem ismerem. Válassz a javaslatokból.'; S.mk = 'mu'; return render(); }
  if (m.ambiguous) { S.msg = 'Több klubra is illik. Írd be pontosabban.'; S.mk = 'mu'; return render(); }
  if (m.name === q.club) return k3End(3 - o.t, `Talált! ${q.club} (+${3 - o.t} pont)`, 'ok');
  if (o.wrong.includes(m.name)) { S.msg = `${m.name}: ezt már tippelted.`; S.mk = 'mu'; S.input = ''; return render(); }
  o.wrong.push(m.name); o.t++; S.fx = 'miss';
  if (o.t >= 3) return k3End(0, `Nem ${m.name}. A megoldás: ${q.club}.`, 'er');
  S.msg = `Haver, ez kapufa lett! Nem a(z) ${m.name}.`; S.mk = 'er'; S.input = ''; render();
}
function k3Save() {
  const o = S.k3, id = 'k3x_' + LVID[o.lv], best = Object.assign({}, LS.get('solo', {}), (me && me.solo) || {}), p = Math.min(sum(o.res), K3N * 3);
  if (best[id] == null || p > best[id]) { best[id] = p; LS.set('solo', best); saveMe({ solo: best }); }
}
const PRN = 5;
/* az elmúlt két hét és a mai nap napi játékosai: Egyedül és Élő meccsben ne jöjjenek vissza */
const recentNames = () => new Set(Array.from({ length: 14 }, (_, i) => round - i).filter((r) => r >= 1).flatMap((r) => LV.flatMap((l) => dailyLevel(l, r)).map((p) => p.n)));
/* Edzés szintje (Ádám, 2026-12-14): alapból alkalmazkodó (jó válasz után nehezebb, mellé után könnyebb), a Fiókban fixre állítható */
const PREF = () => { const v = LS.get('wlvPref', 'auto'); return v === 'auto' || LV.includes(v) ? v : 'auto'; };
const prStartLv = () => (PREF() === 'auto' ? ((v) => (LV.includes(v) ? v : 'közepes'))(LS.get('wlvAuto', 'közepes')) : PREF());
function prAdapt(o, got) {
  if (PREF() !== 'auto') { o.next = o.lv; return; }
  const i = LV.indexOf(o.lv), j = got >= 3 ? Math.min(i + 1, LV.length - 1) : got === 0 ? Math.max(i - 1, 0) : i;
  o.next = LV[j]; LS.set('wlvAuto', o.next);
}
function pracNew(lv) {
  // a mai napi forduló játékosai kimaradnak, hogy az Edzés ne lője le a Bajnokságot
  const daily = recentNames();
  const o = S.pr || { pts: 0, n: 0, res: [], rid: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), names: [] }; o.lv = lv;
  const L = POOLX[lv].filter((p) => !p.x && !daily.has(p.n));
  const p = PK.pick('who', L, 1, (x) => x.n)[0];
  (o.names = o.names || []).push(p.n); Object.assign(o, { p, k: 0, j: [], over: false, got: null }); S.pr = o; S.msg = ''; S.input = '';
}
function vPrac() {
  const o = S.pr, p = o.p, k = o.k;
  // Ádám (2026-12-14): az edzés is korlátos, 5 játékos után vége
  if (o.end) return `${top('Ki vagyok? · egyedül', 'train')}<div class="card" style="text-align:center"><div class="score"><span data-count="${o.pts}">${o.pts}</span><span style="color:var(--mu);font-size:36px">/${PRN * 5}</span></div><p class="note" style="margin:4px 0 12px">${(o.res || []).map(sqh).join('')}</p>
    <div class="row"><button class="btn" data-lv="start">Újra</button><button class="btn o" data-go="train">Vissza</button></div><div class="row" style="margin-top:10px">${shareBtn({ mode: 'Ki vagyok? · egyedül', sub: o.lv, score: o.pts, max: PRN * 5, sq: (o.res || []).map(sqk) })}</div></div>`;
  return `${top('Ki vagyok? · egyedül', 'train')}
  <div class="meta"><span>${Math.min(o.n + (o.over ? 0 : 1), PRN)}/${PRN} · ${o.pts} pont</span><span>${esc(o.lv)}</span></div>
  ${o.over ? pcard(p, o.got) : ''}
  <ol class="clues">${p.c.slice(0, o.over ? 5 : k + 1).map((c, j) => `<li><b>${j + 1}</b>${esc(c)}</li>`).join('')}</ol>
  ${o.over ? `<p class="msg ${S.mk}" role="status">${esc(S.msg)}</p><div class="row"><button class="btn" data-act="pnew">${o.n >= PRN ? 'Eredmény' : 'Következő játékos'}</button><button class="btn o" data-go="train">Vissza</button></div>` : `${inputBlock(`Ki az? · most ${avail(k, o.j)} pont jár`, 'Tipp')}
  <div class="row help">${k < 4 && avail(k, o.j) > 1 ? `<button class="btn o" data-act="pnext">Még egy nyom (−1 pont)</button>` : `<button class="btn o" data-act="ppass">Passz</button>`}</div>
  ${jokerBlock(p, k, o.j, 'p')}`}`;
}
function pracEnd(got, text, mk) { const o = S.pr; o.over = true; o.got = got; o.pts += got; o.n++; (o.res = o.res || []).push(got); prAdapt(o, got); S.msg = text; S.mk = mk; S.input = ''; render();
  const n0 = o.n; if (got) setTimeout(() => { if (S.view === 'prac' && S.pr === o && o.over && o.n === n0) { if (o.n >= PRN) { pracFin(o); S.msg = ''; S.fx = 'party'; render(); return; } pracNew(o.next || o.lv); S.msg = text; S.mk = 'ok'; render(); const gi = document.getElementById('gi'); if (gi) gi.focus(); } }, 1100); }
function pracFin(o) { o.end = true; const b = Object.assign({}, LS.get('solo', {}), (me && me.solo) || {}); if (b.prac == null || o.pts > b.prac) { if (b.prac != null) S.newRec = { was: b.prac, now: o.pts, max: PRN * 5 }; b.prac = o.pts; LS.set('solo', b); saveMe({ solo: b }); } XP.award({ kind: 'prac', key: 'prac:' + o.rid, rep: (o.names || []).map((n) => 'p:' + n), score: o.pts, max: PRN * 5 }); }
function pracGuess(text) {
  const o = S.pr, p = o.p, m = match(text, [p.n]);
  if (m.none) { S.msg = 'Ezt a nevet nem ismerem. Válassz a javaslatokból.'; S.mk = 'mu'; return render(); }
  if (m.ambiguous) { S.msg = 'Több játékosra is illik. Írd be a teljes nevet.'; S.mk = 'mu'; return render(); }
  if (m.name === p.n) { S.fx = 'hit'; return pracEnd(avail(o.k, o.j), `Talált! ${p.n} (+${avail(o.k, o.j)} pont)`, 'ok'); }
  S.fx = 'miss';
  if (o.k < 4 && avail(o.k, o.j) > 1) { o.k++; S.msg = `Haver, ez kapufa lett! Nem ${m.name}. Itt egy új nyom.`; S.mk = 'er'; S.input = ''; return render(); }
  pracEnd(0, `Nem ${m.name}. A megoldás: ${p.n}.`, 'er');
}
/* Választó: „Játssz egyet →”, szűrő fülek, keresés, rövid lista (Ádám: ne kelljen a végtelenségig görgetni) */
function picker(pid, groups, items, ph) {
  const st = S.pk[pid] || (S.pk[pid] = { g: 'all', q: '', n: 6 });
  const q = norm(st.q), L = items.filter((x) => (st.g === 'all' || x.g === st.g) && (!q || norm(x.t).includes(q)));
  S.pkL[pid] = L;
  const chips = groups.length > 1 ? `<div class="pkchips" role="group" aria-label="Szűrés">${[['all', 'Mind'], ...groups].map(([k, l]) => `<button data-pkg="${esc(pid)}" data-v="${esc(k)}" aria-pressed="${st.g === k}">${esc(l)}</button>`).join('')}</div>` : '';
  return `${chips}<button class="btn w rnd" data-pkr="${esc(pid)}">${ic('shuffle')} Játssz egyet</button><div style="height:12px"></div>
  <input id="pkq" type="search" data-pid="${esc(pid)}" value="${esc(st.q)}" placeholder="${esc(ph || 'Vagy keress…')}" autocomplete="off" aria-label="Keresés">
  <div class="pklist">${L.slice(0, st.n).map((x) => x.html).join('')}</div>${L.length > st.n ? `<button class="btn o w" data-pkm="${esc(pid)}">Mutass többet</button>` : ''}${!L.length ? '<p class="note">Nincs ilyen feladvány.</p>' : ''}`;
}
function pickRandom(pid) {
  const L = (S.pkL[pid] || []).filter((x) => !x.skip); if (!L.length) return;
  const fresh = L.filter((x) => !x.played), pool = fresh.length ? fresh : L, x = pool[Math.floor(Math.random() * pool.length)];
  const t = document.createElement('div'); t.innerHTML = x.html; const b = t.firstElementChild; if (!b) return;
  b.style.display = 'none'; $app.appendChild(b); b.click(); b.remove();
}
function vSoloSet() {
  const best = Object.assign({}, LS.get('solo', {}), (me && me.solo) || {});
  const items = DATA.sets.map((s) => ({ id: s.id, g: s.d, played: best[s.id] != null, t: [s.base, ...s.others].join(' '),
    html: `<button class="card mode set" data-set="${esc(s.id)}" style="--a:${((c) => (c[0] === '#FFFFFF' ? c[1] : c[0]))(COL[s.base] || ['#F5B800', '#F5B800'])}"><h3>${clubTag(s.base)}</h3><p style="margin-top:6px;color:var(--tx)">+ ${s.others.map(clubTag).join(' / ')}</p><p>${esc(s.d)}${best[s.id] != null ? ` · legjobb: ${best[s.id]}/${s.rows.length}` : ''}</p></button>` }));
  return `${top('Ki játszott többet?', 'train')}<p class="note" style="margin-top:0">Ki játszotta a legtöbb meccset az alapklubban és a másik kettő egyikében? <span class="per">${ic('clock', 15)} 1996 – 2026. dec. 11.</span></p>
  ${picker('sets', [['könnyű', 'Könnyű'], ['közepes', 'Közepes'], ['nehéz', 'Nehéz']], items, 'Vagy keress klubra, pl. Arsenal')}`;
}
/* Ki játszott többet? (3 klub TOP 10) súgó: a 💡 megmutatja a kezdőbetűket; listánként max 5, pontlevonás nincs */
const SMAX = 5, fp = (x) => String(Math.round((+x || 0) * 10) / 10).replace('.', ',');
const soloScore = (o) => o.found.length;
const inits = (n) => n.replace(/\(.*?\)/g, ' ').split(/[\s-]+/).filter(Boolean).map((w) => w[0].toUpperCase() + '.').join(' ');
function soloHint(s, r, o) {
  const h = o.h || [];
  if (h.includes(r.n)) return `<span class="hint">${esc(inits(r.n))}</span>`;
  if (h.length >= SMAX) return '';
  return `<button class="hico" data-act="shint" data-v="${esc(r.n)}" aria-label="Kezdőbetűk mutatása">${ic('hint')}</button>`;
}
function vSolo() {
  const o = S.solo, s = DATA.sets.find((x) => x.id === o.id), over = o.gave || o.found.length === s.rows.length;
  return `${top('Ki játszott többet?', 'soloSet')}<h2 style="margin:-6px 0 4px">${clubTag(s.base)}</h2><p style="margin:0 0 6px;color:var(--mu)">+ ${s.others.map(clubTag).join(' / ')}</p><p class="per">${ic('clock', 15)} 1996 – 2026. dec. 11. között aktív · teljes klubszám</p>
  ${over ? '' : inputBlock('Kit tippelsz?', 'Tipp')}
  ${over ? `<div class="card" style="text-align:center"><div class="score">${fp(soloScore(o))}<span style="color:var(--mu);font-size:36px">/${s.rows.length}</span></div><div class="row" style="margin-top:12px"><button class="btn" data-set="${esc(s.id)}">Újra</button><button class="btn o" data-go="soloSet">Másik hármas</button></div><div class="row" style="margin-top:10px">${shareBtn({ mode: 'Ki játszott többet?', sub: [s.base, ...s.others].join(' + '), score: fp(soloScore(o)), max: s.rows.length, sq: s.rows.map((r) => (o.found.includes(r.n) ? 'ok' : 'er')) })}</div></div>` : ''}
  ${over || (o.h || []).length >= SMAX ? '' : `<p class="note hnote">${ic('hint', 16)} = kezdőbetűk, ${SMAX - (o.h || []).length} maradt</p>`}
    <ul class="slots">${s.rows.map((r) => { const hit = o.found.includes(r.n), show = hit || over;
    return `<li class="${hit ? 'hit' : show ? 'gave' : ''}${S.newHit === r.n ? ' new' : ''}"><span class="rk">${r.r}.</span><span class="nm">${show ? `${esc(r.n)}<span class="sub">${Object.entries(r.a).map(([c, n]) => `${cc(c)}${esc(c)} ${esc(n)}`).join(' · ')}</span>` : `<span class="hid">• • • • •</span>${over ? '' : soloHint(s, r, o)}`}</span><span class="tt">${show ? esc(r.t) : ''}</span></li>`; }).join('')}</ul>
  ${over ? (s.asof ? `<p class="note">${esc(s.asof)}</p>` : '') : `<div class="row" style="margin-top:14px"><button class="btn o" data-act="give">${S.sure === 'give' ? 'Biztosan? Lezárom' : 'Lista lezárása'}</button></div>`}`;
}
const trKeys = (p) => Object.entries(p.days || {}).filter(([k, v]) => /^ta\d+$/.test(k) && v && v.done);
function defTlv() {
  const mine = everyone.find((p) => p.id === uid), mineL = LV.filter((l) => mine && entries(mine).some((e) => e.lv === l && e.r === RL(l)));
  if (mineL.length) return mineL[0];
  return LV.find((l) => everyone.some((p) => p.nick && entries(p).some((e) => e.lv === l && e.r === RL(l) && e.done))) || 'könnyű';
}
/* ---- üzenetek a játékosok között (Ádám, 2026-12-11) ---- */
// letiltás (Ádám UX-kör 2): helyi lista, a letiltott játékos üzenetei és neve eltűnik az üzenetekből
const BL = () => LS.get('u:' + uid + ':blocked', []);
const noBl = (l) => (l || []).filter((m) => m.from_id === uid || !BL().includes(m.from_id));
const MSG = { api: null, list: [], on: false, err: '', G: { on: false, groups: [], members: [], msgs: [] } };
const nickOf = (id) => dispNick(id) || 'Ismeretlen';
const gLast = (gid) => ((MSG.G.members.find((m) => m.group_id === gid && m.user_id === uid) || {}).last_read) || '';
const gUnread = (gid) => { const lr = gLast(gid); return MSG.G.msgs.filter((m) => m.group_id === gid && m.from_id !== uid && m.created_at > lr).length; };
const gName = (g) => g.name || MSG.G.members.filter((m) => m.group_id === g.id && m.user_id !== uid).map((m) => nickOf(m.user_id)).join(', ') || 'Csoport';
const unread = () => MSG.list.filter((m) => m.to_id === uid && !m.read_at).length + MSG.G.groups.reduce((a, g) => a + gUnread(g.id), 0);
const hhmm = (t) => { const d = new Date(t), n = new Date(); const hm = d.toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === n.toDateString() ? hm : `${d.toLocaleDateString('hu-HU', { month: 'short', day: 'numeric' })} ${hm}`; };
function grpLoad() { if (!MSG.api || !MSG.api.groups) return Promise.resolve(); return MSG.api.groups().then((x) => { MSG.G = Object.assign({ on: true }, x, { msgs: noBl(x.msgs) }); if (S.view === 'gchat' && S.gid && gUnread(S.gid)) grpRead(S.gid); }).catch(() => { MSG.G.on = false; }); }
function grpRead(gid) { const m = MSG.G.members.find((x) => x.group_id === gid && x.user_id === uid); if (m) m.last_read = new Date().toISOString(); if (MSG.api) MSG.api.readG(gid).catch(() => {}); }
function msgLoad() { if (!MSG.api) return; grpLoad().then(() => { if (S.view !== 'who' && !['gi', 'mi', 'gmi', 'gn'].includes(document.activeElement?.id)) render(); }); MSG.api.list().then((l) => { MSG.list = noBl(l); MSG.on = true; MSG.err = ''; if (S.view === 'chat' && S.peer && l.some((m) => m.from_id === S.peer && m.to_id === uid && !m.read_at)) msgRead(S.peer); if (S.view !== 'who' && !['gi', 'mi', 'gmi', 'gn'].includes(document.activeElement?.id)) render(); }).catch(() => { MSG.err = 'Az üzenetek most nem érhetők el.'; }); }
function msgRead(peer) { if (!MSG.api) return; MSG.list.forEach((m) => { if (m.from_id === peer && m.to_id === uid && !m.read_at) m.read_at = new Date().toISOString(); }); MSG.api.markRead(peer).catch(() => {}); }
function vMsgs() {
  if (!MSG.api) return `${top('Üzenetek', 'myl')}<p class="msg mu">${dbState === 'loading' ? 'Kapcsolódás…' : 'Az üzenetek most nem érhetők el.'}</p>`;
  const conv = new Map();
  for (const m of MSG.list) { const o = m.from_id === uid ? m.to_id : m.from_id; if (BL().includes(o)) continue; if (!conv.has(o)) conv.set(o, { last: m, un: 0 }); if (m.to_id === uid && !m.read_at) conv.get(o).un++; }
  const items = [...conv].map(([id, c]) => ({ t: c.last.created_at, html: `<li class="${c.un ? 'me' : ''}"><button class="lnk row-btn" data-peer="${esc(id)}"><span><b>${esc(nickOf(id))}</b>${c.un ? ` <span class="badge">${c.un}</span>` : ''}<br><small>${c.last.from_id === uid ? 'Te: ' : ''}${esc(c.last.body.slice(0, 60))}</small></span><span class="fr"><small>${hhmm(c.last.created_at)}</small></span></button></li>` }));
  for (const g of MSG.G.groups) { const last = MSG.G.msgs.find((m) => m.group_id === g.id), un = gUnread(g.id);
    items.push({ t: last ? last.created_at : g.created_at, html: `<li class="${un ? 'me' : ''}"><button class="lnk row-btn" data-gid="${esc(g.id)}"><span><b>${ic('group', 18)} ${esc(gName(g))}</b>${un ? ` <span class="badge">${un}</span>` : ''}<br><small>${last ? `${last.from_id === uid ? 'Te' : esc(nickOf(last.from_id))}: ${esc(last.body.slice(0, 50))}` : 'Még nincs üzenet'}</small></span><span class="fr"><small>${hhmm(last ? last.created_at : g.created_at)}</small></span></button></li>` }); }
  items.sort((a, b) => (b.t > a.t ? 1 : -1));
  const others = pplList(S.msq, (p) => !conv.has(p.id));
  return `${top('Üzenetek', 'myl')}<p class="note" style="margin-top:0">Írj a haveroknak: szurkolj, cukkold, vagy hívd ki őket.</p>
  ${MSG.G.on ? `<button class="btn o w" data-go="newgrp" style="margin-bottom:12px">${ic('group')} Új csoport</button>` : ''}
  ${items.length ? `<ul class="feed">${items.map((x) => x.html).join('')}</ul>` : ''}
  <h3 style="margin:18px 0 6px">${items.length ? 'Új beszélgetés' : 'Kinek írsz?'}</h3>${pplSearch('ms', S.msq)}
  ${others.length ? `<div class="pkchips">${others.map((p) => `<button data-peer="${esc(p.id)}">${esc(dispNick(p.id, p.nick))}</button>`).join('')}</div>` : `<p class="note">${pplEmpty(S.msq)}</p>`}`;
}
/* címzett-választó (1000 játékosnál is): alapból csak az ismerősök (bajnoksági társak, akikkel már beszéltél,
   csoporttársak); ismeretlen játékos csak becenév-kereséssel (min. 2 betű) jön elő, legfeljebb 8 találat */
function known() {
  const k = new Set(LG.mates());
  for (const m of MSG.list) k.add(m.from_id === uid ? m.to_id : m.from_id);
  for (const m of MSG.G.members) k.add(m.user_id);
  k.delete(uid); return k;
}
function pplList(q, keep) {
  const nq = norm(q || ''), ok = (p) => p.nick && p.id !== uid && !BL().includes(p.id) && keep(p);
  const byN = (a, b) => a.nick.localeCompare(b.nick, 'hu');
  if (nq.length < 2) { const k = known(); return everyone.filter((p) => ok(p) && k.has(p.id)).sort(byN); }
  return everyone.filter((p) => { if (!ok(p)) return false; const n = norm(p.nick); return n.startsWith(nq) || n.includes(' ' + nq); }).sort(byN).slice(0, 8);
}
const pplSearch = (id, q) => `<input id="${id}" type="search" autocomplete="off" maxlength="20" placeholder="Keresés becenévre…" aria-label="Játékos keresése becenévre" value="${esc(q || '')}" style="margin-bottom:4px">`;
const pplEmpty = (q) => norm(q || '').length >= 2 ? 'Nincs ilyen becenevű játékos.' : 'Írd be a haverod becenevének elejét (legalább 2 betű). Itt a bajnokságaid tagjai és azok látszanak, akikkel már beszéltél.';
function vNewGrp() {
  const sel = S.gsel || (S.gsel = []), ppl = [...everyone.filter((p) => sel.includes(p.id)), ...pplList(S.gq, (p) => !sel.includes(p.id))];
  return `${top('Új csoport', 'msgs')}<label class="note" for="gn">Csoport neve (nem kötelező)</label><input id="gn" type="text" maxlength="40" placeholder="pl. Hétfői foci" value="${esc(S.gname || '')}">
  <h3 style="margin:16px 0 6px">Kik legyenek benne? <span class="note">(legalább 2)</span></h3>
  ${pplSearch('gs', S.gq)}${ppl.length ? '' : `<p class="note">${pplEmpty(S.gq)}</p>`}
  <div class="pkchips">${ppl.map((p) => `<button data-gpick="${esc(p.id)}" aria-pressed="${sel.includes(p.id)}">${esc(dispNick(p.id, p.nick))}</button>`).join('')}</div>
  <button class="btn w" data-act="gcreate" style="margin-top:16px"${sel.length < 2 || S.busy ? ' disabled' : ''}>Létrehozás${sel.length ? ` (${sel.length + 1} fő)` : ''}</button>${S.msg ? `<p class="msg ${S.mk}">${esc(S.msg)}</p>` : ''}`;
}
function vGChat() {
  const g = MSG.G.groups.find((x) => x.id === S.gid); if (!g) return `${top('Csoport', 'msgs')}<p class="msg mu">Ez a csoport nem elérhető.</p>`;
  const L = MSG.G.msgs.filter((m) => m.group_id === g.id).slice().reverse(), mem = MSG.G.members.filter((m) => m.group_id === g.id);
  const menu = `<button class="back" data-act="cmenu" aria-label="Továbbiak" aria-expanded="${!!S.cmenu}">${ic('more', 22)}</button>`;
  return `${top(gName(g), 'msgs', menu)}${S.cmenu ? `<div class="card cmenu"><button class="lnk" data-act="gleave">${S.sure === 'gleave' ? 'Biztosan kilépsz? Koppints újra' : 'Kilépés a csoportból'}</button></div>` : ''}<p class="note" style="margin-top:0">${ic('group', 16)} ${mem.map((m) => m.user_id === uid ? 'te' : esc(nickOf(m.user_id))).join(', ')}</p><div class="chat">${L.length ? L.map((m) => `<div class="bub ${m.from_id === uid ? 'mine' : ''}">${m.from_id === uid ? '' : `<b class="who">${esc(nickOf(m.from_id))}</b>`}<p>${esc(m.body)}</p><small>${hhmm(m.created_at)}</small></div>`).join('') : '<p class="note">Még senki nem írt. Kezdd te!</p>'}</div>
  <form id="gmf" class="irow cbar" autocomplete="off"><input id="gmi" type="text" maxlength="500" enterkeyhint="send" placeholder="Üzenet a csoportnak…" value="${esc(S.chatTxt || '')}"><button class="btn" type="submit"${S.busy ? ' disabled' : ''}>Küldés</button></form>${MSG.err ? `<p class="msg er">${esc(MSG.err)}</p>` : ''}`;
}
function openG(gid) { S.gid = gid; S.chatTxt = ''; grpRead(gid); go('gchat'); setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 0); }
function vChat() {
  const peer = S.peer, L = MSG.list.filter((m) => (m.from_id === uid && m.to_id === peer) || (m.from_id === peer && m.to_id === uid)).slice().reverse();
  const bl = BL().includes(peer);
  const menu = `<button class="back" data-act="cmenu" aria-label="Továbbiak" aria-expanded="${!!S.cmenu}">${ic('more', 22)}</button>`;
  return `${top(nickOf(peer), 'msgs', menu)}${S.cmenu ? `<div class="card cmenu"><button class="lnk" data-act="block">${bl ? 'Letiltás feloldása' : `${esc(nickOf(peer))} letiltása`}</button><p class="note" style="margin:4px 0 0">${bl ? 'Újra látod az üzeneteit.' : 'Nem látod többé az üzeneteit, és eltűnik a listádból. Ő nem kap erről értesítést.'}</p></div>` : ''}${bl ? '<p class="msg mu">Letiltottad. Az üzenetei rejtve vannak.</p>' : ''}<div class="chat">${L.length ? L.map((m) => `<div class="bub ${m.from_id === uid ? 'mine' : ''}"><p>${esc(m.body)}</p><small>${hhmm(m.created_at)}</small></div>`).join('') : '<p class="note">Még nem írtatok egymásnak. Kezdd te!</p>'}</div>
  <form id="mf" class="irow cbar" autocomplete="off"><input id="mi" type="text" maxlength="500" enterkeyhint="send" placeholder="Üzenet…" value="${esc(S.chatTxt || '')}"><button class="btn" type="submit"${S.busy ? ' disabled' : ''}>Küldés</button></form>${MSG.err ? `<p class="msg er">${esc(MSG.err)}</p>` : ''}`;
}
function openChat(peer) { if (!peer || peer === uid) return; S.peer = peer; S.chatTxt = ''; msgRead(peer); go('chat'); setTimeout(() => { const c = document.querySelector('.chat'); if (c) c.scrollTop = c.scrollHeight; window.scrollTo(0, document.body.scrollHeight); }, 0); }
function vTableTr() {
  const DK = 'ta' + round;
  const list = everyone.filter((p) => p.nick).map((p) => { const t = (p.days || {})[DK]; const all = trKeys(p); return { id: p.id, nick: p.nick, today: t && t.done ? t.p || 0 : null, m: t && t.done ? t.m || 0 : 0, tot: all.reduce((a, [, v]) => a + (v.p || 0), 0), n: all.length }; }).filter((r) => r.n);
  const today = list.filter((r) => r.today != null).sort((a, b) => b.today - a.today || a.m - b.m), tot = list.filter((r) => r.tot > 0).sort((a, b) => b.tot - a.tot);
  const tb = (L, f) => `<table><thead><tr><th>#</th><th>Játékos</th>${f === 'today' ? '' : '<th class="n">Kör</th>'}<th class="n">Pont</th></tr></thead><tbody>${L.map((r, i) => `<tr class="${r.id === uid ? 'me' : ''}"><td>${i + 1}.</td><td>${r.id === uid || !MSG.api ? esc(dispNick(r.id, r.nick)) : `<button class="lnk" data-peer="${esc(r.id)}">${esc(dispNick(r.id, r.nick))}</button>`}</td>${f === 'today' ? '' : `<td class="n">${r.n}</td>`}<td class="n">${fp(f === 'today' ? r.today : r.tot)}</td></tr>`).join('')}</tbody></table>`;
  return `<h3 style="margin:14px 0 6px">Mai lista · ${round}. forduló</h3>${today.length ? tb(today, 'today') : '<p class="msg mu">Ma még senki nem fejezte be a napi listát.</p>'}
  <h3 style="margin:20px 0 6px">Összesen</h3>${tot.length ? tb(tot, 'all') : '<p class="msg mu">Még üres.</p>'}`;
}
function vTable() {
  const rows = everyone.filter((p) => p.nick);
  if (!S.tlv) S.tlv = defTlv();
  const tk = KEY(S.tlv || 'könnyű'), tkl = S.tlv || 'könnyű';
  const pts = (p) => S.tab === 'today' ? (((p.days || {})[tk] && dayDone(p.days[tk])) ? p.days[tk].p : (entries(p).find((e) => e.lv === tkl && e.r === RL(tkl) && e.done) || { v: {} }).v.p ?? null) : entries(p).filter((e) => e.done).reduce((a, e) => a + (e.v.p || 0), 0) + trKeys(p).reduce((a, [, v]) => a + (v.p || 0), 0);
  const list = rows.map((p) => ({ id: p.id, nick: p.nick, v: pts(p), n: entries(p).filter((e) => e.done).length + trKeys(p).length, sq: ((entries(p).find((e) => e.lv === tkl && e.r === RL(tkl)) || {}).v || {}).s })).filter((r) => r.v != null && (S.tab !== 'today' || r.sq) && (S.tab === 'today' || r.v > 0)).sort((a, b) => b.v - a.v);
  return `${top('Tabella', 'myl')}
  <div class="tabs" role="group" aria-label="Nézet"><button data-tab="today" aria-pressed="${S.tab === 'today'}">Ki vagyok? ma</button><button data-tab="tr" aria-pressed="${S.tab === 'tr'}">Átigazolások</button><button data-tab="all" aria-pressed="${S.tab === 'all'}">Összesített</button></div>
  ${S.tab === 'tr' ? (dbState === 'on' ? vTableTr() : '<p class="msg mu">A közös tabella most nem érhető el. Nézz vissza kicsit később.</p>') : `
  ${S.tab === 'today' ? `<div class="tabs" role="group" aria-label="Szint">${LV.map((l) => `<button data-tlv="${esc(l)}" aria-pressed="${(S.tlv || 'könnyű') === l}">${esc(l)}</button>`).join('')}</div>` : ''}
  ${dbState !== 'on' ? `<p class="msg mu">${dbState === 'loading' ? 'Kapcsolódás a tabellához…' : 'A közös tabella most nem érhető el. Nézz vissza kicsit később.'}</p>` :
  !list.length ? `<p class="msg mu">${S.tab === 'today' ? 'Ma még senki nem játszott. Légy te az első!' : 'Még üres a tabella.'}</p>` :
  `<table><thead><tr><th>#</th><th>Játékos</th>${S.tab === 'today' ? '<th>Sor</th>' : '<th class="n">Kör</th>'}<th class="n">Pont</th></tr></thead><tbody>${list.map((r, i) => `<tr class="${r.id === uid ? 'me' : ''}"><td>${i + 1}.</td><td>${r.id === uid || !MSG.api ? esc(dispNick(r.id, r.nick)) : `<button class="lnk" data-peer="${esc(r.id)}">${esc(dispNick(r.id, r.nick))}</button>`}</td>${S.tab === 'today' ? `<td>${(Array.isArray(r.sq) ? r.sq : []).map((x) => sqh(+x)).join('')}</td>` : `<td class="n">${r.n}</td>`}<td class="n">${fp(r.v)}</td></tr>`).join('')}</tbody></table>`}${S.tab === 'all' ? '<p class="note">Összesített: a Ki vagyok? és a napi Átigazolások pontjai együtt.</p>' : ''}`}`;
}

/* a képernyő cseréje úgy, hogy az a mező, amelyikbe épp írsz, a helyén marad: iPhone-on a kicserélt mező miatt akadt a billentyűzet */
const isText = (el) => !!el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !/^(checkbox|radio|button|submit)$/.test(el.type)));
function paint(html) {
  const a = document.activeElement;
  if (isText(a) && a.id && $app.contains(a)) {
    const t = document.createElement('template'); t.innerHTML = html;
    const b = t.content.getElementById(a.id), up = (el, root) => { const L = []; for (; el && el !== root; el = el.parentNode) L.push(el); return L; };
    const pa = up(a, $app), pb = b ? up(b, t.content) : [];
    if (b && b.type === a.type && pa.length === pb.length && pa.every((x, i) => x.tagName === pb[i].tagName)) {
      const val = b.value;
      pa.forEach((x, i) => {
        const y = pb[i], p = x.parentNode;
        while (x.previousSibling) x.previousSibling.remove();
        while (x.nextSibling) x.nextSibling.remove();
        while (y.previousSibling) p.insertBefore(y.parentNode.firstChild, x);
        while (y.nextSibling) p.appendChild(y.nextSibling);
        for (const n of x.getAttributeNames()) if (!y.hasAttribute(n)) x.removeAttribute(n);
        for (const n of y.getAttributeNames()) if (x.getAttribute(n) !== y.getAttribute(n)) x.setAttribute(n, y.getAttribute(n));
      });
      if (a.value !== val) a.value = val;
      return true;
    }
  }
  $app.innerHTML = html;
  return false;
}
/* a háttérből jövő frissítés (tabella, üzenet) ne zavarja a gépelést és a pörgetést: megvárja, amíg végzel */
let bgWait = false;
const busyUI = () => isText(document.activeElement) || !!(S.view === 'sz' && S.sz && S.sz.roll);
const bgRender = () => { if (busyUI()) bgWait = true; else render(); };
document.addEventListener('focusout', () => { if (bgWait) setTimeout(() => { if (bgWait && !busyUI()) render(); }, 700); });
function render() {
  bgWait = false;
  const f = document.activeElement && document.activeElement.id;
  const V = { ...SZ.views, ...MX.views, ...FN.views, ...LG.views, ...LVE.views, stats: vStats, k3: vK3, whoLv: vWhoLv, train: vTrain, prac: vPrac, prof: vProf, set: vSet, nick: vNick, acct: vAcct, fb: vFb, liga: vLiga, myl: vMyL, home: vHome, dtab: vDayTab, who: vWho, whoRes: vWhoRes, soloSet: vSoloSet, solo: vSolo, table: vTable, start: vStart, boot: vBoot, msgs: vMsgs, chat: vChat, gchat: vGChat, newgrp: vNewGrp }[S.view] || vHome;
  const nav = navBar();
  $app.classList.toggle('withnav', !!nav);
  document.documentElement.classList.toggle('ing', inGame(S.view)); // játék közben nincs lehúzásos frissítés
  const sy = window.scrollY; // gépelés közben ne ugráljon a képernyő (Ádám, 2026-12-14)
  const kept = paint(V() + nav);
  if (f === 'gi' && Math.abs(window.scrollY - sy) > 1) window.scrollTo(0, sy);
  if (S.xpGain) { const tp = $app.querySelector('.top'); const h = XP.toast(); const sx = document.getElementById('szxp'); if (sx) sx.innerHTML = h; else if (tp) tp.insertAdjacentHTML('afterend', h); else $app.insertAdjacentHTML('afterbegin', h); }
  // megdöntött egyéni rekord: az eredmény fölött (Ádám, 2026-12-27); az első eredménynél nincs mit megdönteni
  if (S.newRec) { const q = S.newRec, tp = $app.querySelector('.top'); if (tp) tp.insertAdjacentHTML('afterend', `<div class="nrec" role="status">${ic('medal', 30)}<span><b>Új rekord: ${fp(q.now)}/${q.max}</b><small>Eddig ${fp(q.was)}/${q.max} volt a legjobbad.</small></span></div>`); }
  if (f && !kept) { const el = document.getElementById(f); if (el) { el.focus(); if (el.setSelectionRange) { const l = el.value.length; el.setSelectionRange(l, l); } } }
  resSave();
  hereSave();
  fx();
  lvlUp();
}
const RM = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function fx() {
  const t = S.fx; S.fx = null; S.newHit = S.view === 'solo' ? S.newHit : null;
  const raf = window.requestAnimationFrame; const fresh = S.view !== fx.v || !!t; fx.v = S.view;
  if (fresh && !RM() && raf) $app.querySelectorAll('[data-count]').forEach((el) => { if (el.dataset.done) return; el.dataset.done = 1; const n = +el.dataset.count, t0 = performance.now(); const step = (now) => { const k = Math.min(1, (now - t0) / 700); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) raf(step); }; el.textContent = '0'; raf(step); });
  // jó válasz után a képernyő ugorjon fel, hogy látszódjon az eredmény és a következő nyom (barát visszajelzése, 2026-12-13)
  if ((t === 'hit' || t === 'party') && ['who', 'whoRes', 'k3', 'prac'].includes(S.view)) { try { document.activeElement && document.activeElement.blur && document.activeElement.blur(); } catch (e) {} window.scrollTo({ top: 0, behavior: RM() ? 'auto' : 'smooth' }); }
  if (!t || RM()) return;
  const msg = $app.querySelector('.msg'); const gf = $app.querySelector('#gf');
  if (t === 'miss' && gf) { gf.classList.remove('shake'); void gf.offsetWidth; gf.classList.add('shake'); }
  if ((t === 'hit' || t === 'party') && msg) msg.classList.add('pop');
  if (t === 'party') confetti();
}
/* új szint: ünneplő ablak, addig marad, amíg a játékos be nem zárja */
function lvlUp() {
  const u = S.lvlUp; if (!u) return;
  const t = XP.total(), k = rankOf(t), left = k.next ? String(Math.max(0, Math.round(k.to - t))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : '';
  $app.insertAdjacentHTML('beforeend', `<div class="lvl-bg"></div><div class="lvl${u.fresh ? ' in' : ''}" role="dialog" aria-modal="true" aria-labelledby="lvlt">${SHIELD(k.i + 1)}<p>Új szintre léptél!</p><h2 id="lvlt">${esc(k.name)}</h2><small>${k.next ? `Következő: ${esc(k.next)}, még ${left} XP` : 'Ez a legmagasabb szint. Gratulálunk!'}</small><button class="btn w" data-act="lvlok">Tovább</button></div>`);
  if (u.fresh) { u.fresh = false; if (!RM()) confetti(); }
  const b = $app.querySelector('[data-act=lvlok]'); if (b) b.focus({ preventScroll: true });
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.lvlUp) { S.lvlUp = null; render(); } });
function confetti() {
  const box = document.createElement('div'); box.className = 'conf'; box.setAttribute('aria-hidden', 'true');
  const C = ['#FACC15', '#22C55E', '#F3F0E8', '#F87171', '#60A5FA'];
  for (let i = 0; i < 60; i++) { const p = document.createElement('i'); p.style.left = Math.random() * 100 + '%'; p.style.background = C[i % C.length]; p.style.animationDelay = Math.random() * 0.5 + 's'; p.style.animationDuration = 1.6 + Math.random() * 1.4 + 's'; p.style.setProperty('--x', (Math.random() * 160 - 80) + 'px'); p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); box.appendChild(p); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 3600);
}
/* bal felső nyíl (Ádám, 2026-12-27): oda visz vissza, ahonnan jöttél. A TRAIL az idáig vezető oldalak sora;
   ha egy oldalra visszatérsz, addig visszavágjuk, így nem lehet körbe-körbe járni. Űrlapra nem lép vissza. */
const TRAIL = [], NOBACK = ['start', 'nick', 'lgNew', 'lgJoin', 'newgrp'];
const hasView = (v) => { const need = { who: S.who, whoRes: S.who, solo: S.solo, k3: S.k3, prac: S.pr, xTop: S.xt, xAbc: S.ab, xMc: S.mc, chat: S.peer, gchat: S.gid, lgTab: S.lgCur, lgNew: S.lgF, lvRoom: S.lvOn, sz: S.sz }; return !(v in need) || !!need[v]; };
function trail(v) {
  if (v === S.view) return;
  const i = v === 'home' ? 0 : TRAIL.indexOf(v);
  if (i >= 0) TRAIL.length = i; else if (!NOBACK.includes(S.view)) TRAIL.push(S.view);
}
function goBack(parent) { let v; do v = TRAIL.pop(); while (v && (v === S.view || !hasView(v))); go(v || parent || 'home', false, true); }
function go(v, fromHistory, isBack) {
  S.msg = ''; S.input = ''; S.last = null; S.fx = null; S.help = false; S.sure = null; S.cmenu = false; S.xpGain = null; S.newRec = null; S.lgMenu = false; S.tsh = null; S.bsel = null;
  if (!fromHistory && v !== S.view) { try { history.pushState({ kv: v }, '', location.pathname + location.search + '#' + v); } catch (e) {} }
  if (v === 'who' && !S.who) { S.who = { i: 0, k: 0, res: [], done: false }; saveWhoLocal(); }
  if (v === 'who' && S.who && S.who.done) v = 'whoRes';
  if (!isBack) trail(v);
  S.view = v; SZ.enter(v); LG.enter(v); LVE.enter(v); render(); window.scrollTo(0, 0); verGo();
  const gi = document.getElementById('gi') || document.getElementById('ni'); if (gi && v !== 'home') gi.focus();
}

/* ---- játéklogika ---- */
function whoAdvance(points) {
  const w = S.who; w.res.push(points); w.i++; w.k = 0; w.j = []; S.input = '';
  if (w.i >= TD().length) { w.done = true; S.msg = ''; S.view = 'whoRes'; S.fx = sum(w.res) >= 15 ? 'party' : null; XP.award({ kind: 'who', key: 'who:' + KEY() + ':' + dayKey, daily: true, score: sum(w.res), max: TD().length * 5, nojoker: !w.jn }); }
  saveWhoLocal(); render();
}
function whoGuess(text) {
  S.last = null;
  const w = S.who, p = TD()[w.i], m = match(text, [p.n]);
  if (m.none) { S.msg = 'Ezt a nevet nem ismerem. Válassz a javaslatokból.'; S.mk = 'mu'; return render(); }
  if (m.ambiguous) { S.msg = 'Több játékosra is illik. Írd be a teljes nevet.'; S.mk = 'mu'; return render(); }
  if (m.name === p.n) { const pts = avail(w.k, w.j); S.fx = 'hit'; S.last = { p, pts }; S.msg = `Igen, ${p.n}! +${pts} pont`; S.mk = 'ok'; whoAdvance(pts); if (S.view === 'who') { S.msg = `Talált! ${p.n} (+${pts} pont)`; S.mk = 'ok'; render(); } return; }
  S.fx = 'miss';
  if (w.k < 4 && avail(w.k, w.j) > 1) { w.k++; S.msg = `Haver, ez kapufa lett! Nem ${m.name}. Itt egy új nyom.`; S.mk = 'er'; S.input = ''; saveWhoLocal(); return render(); }
  S.last = { p, pts: 0 }; S.msg = 'Haver, ez kapufa lett!'; S.mk = 'er'; whoAdvance(0); if (S.view === 'who') { S.msg = `Az előző megoldás: ${p.n} (0 pont)`; S.mk = 'er'; render(); }
}
function soloGuess(text) {
  const o = S.solo, s = DATA.sets.find((x) => x.id === o.id), m = match(text, s.rows.map((r) => r.n).filter((n) => !o.found.includes(n)));
  S.input = '';
  if (m.none) { S.msg = 'Ezt a nevet nem ismerem. Válassz a javaslatokból.'; S.mk = 'mu'; S.input = text; return render(); }
  if (m.ambiguous) { S.msg = 'Több játékosra is illik. Írd be a teljes nevet.'; S.mk = 'mu'; S.input = text; return render(); }
  if (o.found.includes(m.name)) { S.msg = `${m.name} már megvan.`; S.mk = 'mu'; return render(); }
  const row = s.rows.find((r) => r.n === m.name);
  if (row) { o.found.push(row.n); S.newHit = row.n; S.fx = o.found.length === s.rows.length ? 'party' : 'hit'; S.msg = `Talált! ${row.r}. ${row.n} – ${row.t} meccs`; S.mk = 'ok'; if (o.found.length === s.rows.length) soloEnd(); return render(); }
  o.miss++; S.fx = 'miss'; S.msg = `Haver, ez kapufa lett! ${m.name} nincs a listán.`; S.mk = 'er'; render();
}
function soloEnd() {
  const o = S.solo, best = Object.assign({}, LS.get('solo', {}), (me && me.solo) || {}), st = DATA.sets.find((x) => x.id === o.id);
  const sc = soloScore(o); if (best[o.id] == null || sc > best[o.id]) { if (best[o.id] != null) S.newRec = { was: best[o.id], now: sc, max: st ? st.rows.length : 10 }; best[o.id] = sc; LS.set('solo', best); saveMe({ solo: best }); }
  const s = DATA.sets.find((x) => x.id === o.id); if (!o.rid) o.rid = Date.now().toString(36); XP.award({ kind: 'top', key: 'solo:' + o.id + ':' + o.rid, rep: ['set:' + o.id], score: sc, max: s ? s.rows.length : 10 });
}

/* ---- új módok (lib/modes.js) ---- */
const MX = makeModes({ pick: PK,  esc, xp: (o) => XP.award(o), top, inputBlock, match, render: () => render(), go: (v) => go(v), S, saveMe, getMe: () => me, getEveryone: () => everyone, getUid: () => uid, dispNick: (id, n) => dispNick(id, n), LS, dbOn: () => dbState === 'on', round, dayKey, norm, picker: (...a) => picker(...a), shareText: (t) => shareText(t), appUrl: () => APPURL() }, MD);

const LG = makeLeagues({ esc, ic, xp: () => XP, dbOn: () => dbState === 'on', msgBtn: () => msgBtn(), dayRows: (lvs, tr) => dayRows(lvs, tr), round, top, render: () => render(), go: (v) => go(v), S, LS, getEveryone: () => everyone, getUid: () => uid, getNick: () => myNick(), dispNick: (id, n) => dispNick(id, n), dayKey, entries, shareText: (t) => shareText(t), appUrl: () => APPURL(), playGrid: (lvs, tr) => playGrid(lvs, tr), myWeek: () => SZ.results(), szOn: () => !!SZ.active(), szRow: () => SZ.gameRow(), getApi: () => (backend && backend.use ? backend.use('leagues') : Promise.resolve(null)) });

const FN = makeFinals({ esc, xp: (o) => XP.award(o), top, inputBlock, render: () => render(), go: (v) => go(v), S, LS, saveMe, getMe: () => me, norm, lev, tol, match });
const SZ = makeSzezon({ esc, xp: (o) => XP.award(o), render: () => render(), go: (v) => go(v), S, LS, saveMe, getMe: () => me, dayKey, find: FN.find, short: FN.short, match, sugList: (k) => sugList(k), sugHTML: (L) => sugHTML(L), sameAs, known: (q) => { indexAll(); return NN.includes(q); }, norm, lev, others: () => (dbState === 'on' ? everyone.filter((p) => p.id !== uid && p.nick).map((p) => ({ nick: dispNick(p.id, p.nick), z: (p.days || {})._sz })) : null), rival: () => (dbState === 'on' ? LG.rival() : null), league: () => (dbState === 'on' ? LG.main() : null), mates: (id) => LG.szMates(id) });
const LVE = makeLive({ esc, xp: (o) => XP.award(o), top, render: () => render(), go: (v, h) => go(v, h), S, LS, getNick: () => myNick(), inputBlock, match, pool: (l) => POOLX[l], allWho: () => DATA.who, todayNames: () => [...recentNames()], pick: PK, shareText: (t) => shareText(t), appUrl: () => APPURL(), getApi: () => (process.env.NODE_ENV !== 'production' && typeof window !== 'undefined' && window.__kapufaLiveMock ? Promise.resolve(window.__kapufaLiveMock) : backend && backend.use ? backend.use('live') : Promise.resolve(null)) });

const XP = makeXP({ esc, S, LS, saveMe, getMe: () => me, dayKey, render: () => render(), extraDates: () => myRounds().map((r) => r.d) });
const PU = makePush({ esc, render: () => render(), getApi: () => (backend && backend.use ? backend.use('push') : Promise.resolve(null)), LS });

/* ---- félbehagyott játék mentése + „Folytatod?” a főoldalon (Ádám, 2026-12-14) ----
   Edzés-játékonként egy mentés (localStorage 'resume'), minden rajzoláskor frissül, a játék végén törlődik.
   A napi forduló nem ide tartozik: az eddig is mentődött, és újrakezdéssel sem lehet csalni. */
const RG = { prac: 'pr', k3: 'k3', solo: 'solo', xTop: 'xt', xAbc: 'ab', xMc: 'mc', fin: 'fn' };
function resInfo(k, o) {
  try {
    if (!o) return null;
    if (k === 'pr') return { v: 'prac', end: !!o.end, t: 'Ki vagyok?', s: 'Egyedül · ' + o.pts + ' pont', p: Math.min(o.n + (o.over ? 0 : 1), PRN) + '/' + PRN, f: o.n / PRN, c: 'pu', i: 'user' };
    if (k === 'k3') { const n = o.qs.length; return { v: 'k3', end: !!o.end, t: 'Közös klub', s: o.lv, p: Math.min(o.qi + 1, n) + '/' + n, f: o.qi / n, c: 'or', i: 'group' }; }
    if (k === 'solo') { const st = DATA.sets.find((x) => x.id === o.id); if (!st) return null; const n = st.rows.length;
      return { v: 'solo', end: o.gave || o.found.length >= n, t: [st.base, ...st.others].join(' · '), s: 'Ki játszott többet?', p: o.found.length + '/' + n, f: o.found.length / n, c: 'or', i: 'target' }; }
    return k === 'fn' ? FN.resume(o) : MX.resume(k, o);
  } catch (e) { return null; }
}
const RES = () => LS.get('resume', {});
function resSave() {
  const k = RG[S.view]; if (!k || !S[k]) return;
  const inf = resInfo(k, S[k]); if (!inf) return; // pl. a napi átigazolási lista
  const R = RES();
  // csak az kerül ide, amiben már történt valami: a megnyitott, de el sem kezdett játék nem
  if (inf.end || !resStarted(k, S[k])) { if (!R[k]) return; delete R[k]; } else R[k] = { o: S[k], t: Date.now() };
  LS.set('resume', R);
}
const resStarted = (k, o) => k === 'pr' ? o.n > 0 || o.k > 0 || o.over || (o.j || []).length > 0 : k === 'k3' ? o.qi > 0 || o.t > 0 || o.over
  : k === 'mc' ? o.qi > 0 || o.pick != null : k === 'fn' ? o.got.length > 0 || o.wr.some((w) => w.length) || o.done[0]
  : o.found.length > 0 || o.miss > 0 || (Array.isArray(o.h) ? o.h.length : Object.keys(o.h || {}).length) > 0;
function resList() {
  const old = Date.now() - 14 * 864e5;
  return Object.entries(RES()).map(([k, e]) => (e && e.t > old ? Object.assign({ k, at: e.t }, resInfo(k, e.o)) : null)).filter((r) => r && r.v && !r.end).sort((a, b) => b.at - a.at).slice(0, 2);
}
function resCard() {
  const L = resList(); if (!L.length) return '';
  return `<ul class="hres">${L.map((r) => `<li><button class="hres-go" data-act="res" data-v="${r.k}">${ic(r.i, 20)}<span class="m"><b>${esc(r.t)}</b><small>Félbehagyva · ${esc(r.p)}</small></span><span class="cta">Folytatom</span></button><button class="hres-x" data-act="resx" data-v="${r.k}" aria-label="Elvetem: ${esc(r.t)}">${ic('close', 18)}</button></li>`).join('')}</ul>`;
}
function resGo(k) {
  const e = RES()[k], inf = e && resInfo(k, e.o); if (!inf || inf.end) return render();
  S[k] = e.o; S.hOpen = null; S.tsh = null; go(inf.v);
}
function resDrop(k) {
  const R = RES(); delete R[k]; LS.set('resume', R);
  if (S[k] && !(k === 'xt' && S.xt.daily)) S[k] = null;
  render();
}
for (const [k, e] of Object.entries(RES())) if (e && !S[k] && resInfo(k, e.o)) S[k] = e.o;

/* ---- újratöltés játék közben: ugyanoda vissza (lib/stay.js) ---- */
const vBoot = () => `<p class="msg mu" role="status">Folytatjuk a játékot…</p>`;
function hereSave() {
  if (S.view === 'boot') return;
  if (!inGame(S.view)) return snapSave(null);
  const k = RG[S.view], o = { v: S.view, d: dayKey, from: S.from || null, lv: S.lv, msg: S.msg, mk: S.mk, input: S.input, last: S.last || null, tr: TRAIL.slice() };
  if (k) o.o = S[k];
  if (S.view === 'sz' && S.sz && S.sz.res) o.o = S.sz; // a félkész szezont a lib/szezon.js menti
  if (S.view === 'lvRoom') o.live = LVE.snap();
  snapSave(o);
}
window.addEventListener('pagehide', hereSave);
/* csak a saját adatok betöltése után fut, különben a napi állás és a mentés felülíródna */
let HERE = null;
function hereGo() {
  const h = HERE; HERE = null; if (!h || S.view !== 'boot') return;
  snapSave(null); // ha a visszaállítás hibára futna, a következő betöltés már a főoldalon induljon
  try {
    const k = RG[h.v], daily = h.v === 'who' || h.v === 'whoRes' || (h.v === 'xTop' && h.o && h.o.daily);
    if (daily && h.d !== dayKey) return go('home', true);
    computeRounds(); loadW();
    if (h.lv && ALLV.includes(h.lv)) S.lv = h.lv;
    S.from = h.from;
    if (k && h.o) S[k] = h.o;
    if (h.v === 'sz' && h.o) S.sz = h.o;
    if (h.v === 'lvRoom') { if (!LVE.restore(h.live)) go('home', true); return; }
    if (!hasView(h.v) || (h.v === 'fin' && !S.fn)) return go('home', true);
    TRAIL.push(...(h.tr || []));
    go(h.v, true, true);
    S.msg = h.msg || ''; S.mk = h.mk || 'mu'; S.input = h.input || ''; S.last = h.last; S.sugOff = false;
    render();
  } catch (e) { go('home', true); }
}

/* ---- események ---- */
$app.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.share) { let c = null; try { c = JSON.parse(b.dataset.share); } catch (er) {} if (c) shareResult(c, (m) => { const t = b.innerHTML; b.textContent = m; setTimeout(() => { if (b.isConnected) b.innerHTML = t; }, 2500); }); return; }
  if (b.dataset.wlv || b.dataset.xact === 'day') S.from = b.dataset.from || null;
  if (b.dataset.lvact === 'new' || b.dataset.go === 'lvMenu') { S.lvBack = b.dataset.lvback || null; S.lvLevel = b.dataset.elolv || 'vegyes'; }
  if (b.dataset.act === 'lvlok') { S.lvlUp = null; return render(); }
  if (b.dataset.back != null) return goBack(b.dataset.go);
  if (b.dataset.go === 'sz' || b.dataset.prec === 'sz') return SZ.start();
  if (b.dataset.go) { if (b.dataset.go === 'who' && !myNick()) { S.after = 'who'; return go('nick'); } return go(b.dataset.go); }
  if (SZ.click(b)) return;
  if (LG.click(b)) return;
  if (LVE.click(b)) return;
  if (b.dataset.pick) S.sugOff = true;
  if (b.dataset.pick && (SZ.guess(S.view, b.dataset.pick) || FN.guess(S.view, b.dataset.pick) || MX.guess(S.view, b.dataset.pick) || LVE.guess(S.view, b.dataset.pick))) return;
  if (b.dataset.pick) { S.input = b.dataset.pick; S.view === 'who' ? whoGuess(S.input) : S.view === 'prac' ? pracGuess(S.input) : S.view === 'k3' ? k3Guess(S.input) : soloGuess(S.input); return; }
  if (b.dataset.peer) return openChat(b.dataset.peer);
  if (b.dataset.act === 'nickedit') { S.after = 'acct'; return go('nick'); }
  if (b.dataset.gid) return openG(b.dataset.gid);
  if (b.dataset.gpick) { const a = S.gsel || (S.gsel = []), k = a.indexOf(b.dataset.gpick); k < 0 ? a.push(b.dataset.gpick) : a.splice(k, 1); const n = document.getElementById('gn'); if (n) S.gname = n.value; return render(); }
  if (b.dataset.act === 'gcreate') { const n = document.getElementById('gn'); S.gname = n ? n.value : ''; if (!MSG.api || S.busy || (S.gsel || []).length < 2) return; S.busy = true; render();
    MSG.api.createGroup((S.gname || '').trim().slice(0, 40), S.gsel).then((gid) => { S.busy = false; S.gsel = []; S.gname = ''; return grpLoad().then(() => openG(gid)); }).catch(() => { S.busy = false; S.msg = 'Nem sikerült létrehozni. Próbáld újra.'; S.mk = 'er'; render(); }); return; }
  if (b.dataset.act === 'dayopen') { S.dayOpen = !S.dayOpen; return render(); }
  if (b.dataset.act === 'cmenu') { S.cmenu = !S.cmenu; return render(); }
  if (b.dataset.act === 'block' && S.peer) { const l = BL(), id = S.peer; LS.set('u:' + uid + ':blocked', l.includes(id) ? l.filter((x) => x !== id) : [...l, id]); S.cmenu = false; if (!l.includes(id)) { MSG.list = noBl(MSG.list); MSG.G.msgs = noBl(MSG.G.msgs); return go('msgs'); } msgLoad(); return render(); }
  if (b.dataset.act === 'gleave') { if (S.sure !== 'gleave') { S.sure = 'gleave'; return render(); } S.sure = null; if (!MSG.api) return; MSG.api.leaveG(S.gid).then(() => grpLoad()).then(() => go('msgs')).catch(() => { MSG.err = 'Nem sikerült kilépni.'; render(); }); return; }

  if (b.dataset.act === 'shint') { const o = S.solo; o.h = o.h || []; if (o.h.length < SMAX && !o.h.includes(b.dataset.v)) o.h.push(b.dataset.v); S.hOpen = null; return render(); }
  if (FN.click(b)) return;
  if (MX.click(b)) return;
  if (PU.click(b)) return;
  if (b.dataset.set && S.solo && S.solo.id === b.dataset.set && !(resInfo('solo', S.solo) || { end: true }).end) { S.hOpen = null; return go('solo'); }
  if (b.dataset.set) { S.solo = { id: b.dataset.set, found: [], miss: 0, h: [], gave: false }; S.hOpen = null; return go('solo'); }
  if (b.dataset.wlv) { S.lv = b.dataset.wlv; return go('who'); }
  if (b.dataset.k3 && S.k3 && S.k3.lv === b.dataset.k3 && !S.k3.end) { S.tsh = null; return go('k3'); }
  if (b.dataset.k3) { k3New(b.dataset.k3); return go('k3'); }
  if (b.dataset.wpref) { LS.set('wlvPref', b.dataset.wpref); return render(); }
  if (b.dataset.tpref) LS.set('wlvPref', b.dataset.tpref);
  // félbehagyott edzés-kör: ugyanazzal a beállítással folytatódik, nem kezdődik elölről
  if (b.dataset.lv === 'start' && S.pr && !S.pr.end && (PREF() === 'auto' || PREF() === S.pr.lv)) { S.tsh = null; return go('prac'); }
  if (b.dataset.lv) { S.pr = null; S.tsh = null; pracNew(b.dataset.lv === 'start' ? prStartLv() : b.dataset.lv); return go('prac'); }
  if (b.dataset.tlv) { S.tlv = b.dataset.tlv; return render(); }
  if (b.dataset.pkg) { const st = S.pk[b.dataset.pkg]; st.g = b.dataset.v; st.n = 6; return render(); }
  if (b.dataset.pkm) { S.pk[b.dataset.pkm].n += 10; return render(); }
  if (b.dataset.pkr) { pickRandom(b.dataset.pkr); return; }
  if (b.dataset.tab) { S.tab = b.dataset.tab; return render(); }
  if (b.dataset.stab) { S.stab = b.dataset.stab; return render(); }
  if (b.dataset.ttab) { S.ttab = b.dataset.ttab; return render(); }
  if (b.dataset.act === 'quick' && S.pr && !S.pr.end) return go('prac');
  if (b.dataset.act === 'res') return resGo(b.dataset.v);
  if (b.dataset.act === 'resx') return resDrop(b.dataset.v);
  if (b.dataset.act === 'quick') { S.pr = null; pracNew(prStartLv()); return go('prac'); }
  if (b.dataset.prec) { const id = b.dataset.prec; if (!SHEET[id]) return go(id); go('train'); S.tsh = id; S.tso = null; return render(); }
  if (b.dataset.bsel) { S.bsel = b.dataset.bsel; return render(); }
  if (b.dataset.tsh) { S.tsh = b.dataset.tsh; S.tso = null; return render(); }
  if (b.dataset.tso) { S.tso = b.dataset.tso; return render(); }
  if (b.dataset.act === 'tclose') { S.tsh = null; return render(); }
  const a = b.dataset.act;
  if (a === 'reset') { location.reload(); return; }
  if (a === 'am-link' || a === 'am-login') { S.am = a.slice(3); S.msg = ''; return render(); }
  if (a === 'logout') {
    if (S.acct && S.acct.anon) return; // névtelen fiókból nem lehet kilépni, mert nem lehetne visszajönni
    S.sure = null; S.busy = true; render();
    const done = () => { try { Object.keys(localStorage).filter((k) => (k.startsWith('kapufa:') && !k.startsWith('kapufa:u:')) || /^sb-.*-auth-token/.test(k)).forEach((k) => localStorage.removeItem(k)); } catch (er) {} location.replace(location.pathname); };
    const out = S.auth ? Promise.race([S.auth.logout(), new Promise((r) => setTimeout(r, 4000))]) : Promise.resolve();
    out.catch(() => {}).finally(done); return;
  }
  if (a === 'next') { S.last = null; S.who.k = Math.min(4, S.who.k + 1); S.msg = ''; saveWhoLocal(); render(); }
  if (a === 'next' || a === 'wnat' || a === 'wpos') S.last = null;
  if (a === 'pass') { const p = TD()[S.who.i]; S.last = { p, pts: 0 }; whoAdvance(0); if (S.view === 'who') { S.msg = `Az előző megoldás: ${p.n} (0 pont)`; S.mk = 'er'; render(); } }
  if (a === 'wnat' || a === 'wpos') { const w = S.who; w.j = w.j || []; const t = a.slice(1); if (!w.j.includes(t) && (avail(w.k, w.j) > 1 || freeNat())) { w.j.push(t); w.jn = (w.jn || 0) + 1; S.msg = ''; saveWhoLocal(); render(); } }
  if (a === 'pnat' || a === 'ppos') { const o = S.pr; const t = a.slice(1); if (!o.j.includes(t) && (avail(o.k, o.j) > 1 || freeNat())) { o.j.push(t); S.msg = ''; render(); } }
  if (a === 'pnext') { S.pr.k = Math.min(4, S.pr.k + 1); S.msg = ''; render(); }
  if (a === 'ppass') pracEnd(0, `A megoldás: ${S.pr.p.n}.`, 'er');
  if (a === 'pnew' && S.pr.n >= PRN) { pracFin(S.pr); S.msg = ''; return render(); }
  if (a === 'pnew') { pracNew(S.pr.next || S.pr.lv); render(); const gi = document.getElementById('gi'); if (gi) gi.focus(); }
  if (a === 'k3pass') { const q = K3(S.k3.lv)[S.k3.qs[S.k3.qi]]; k3End(0, `A megoldás: ${q.club}.`, 'er'); }
  if (a === 'k3next') k3Next();
  if (a === 'give' && S.sure !== 'give') { S.sure = 'give'; return render(); }
  if (a === 'give') { S.sure = null; S.solo.gave = true; soloEnd(); S.msg = ''; render(); }
  if (a === 'share') { shareText(shareWho()); return; }
  if (a === 'fb') { S.fbFrom = S.view === 'fb' ? 'home' : S.view; S.fbDone = false; S.fbText = ''; return go('fb'); }
  if (a === 'help') { S.help = !S.help; return render(); }
  if (a === 'copy') { const t = shareWho(); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { S.msg = 'Kimásolva, mehet a csoportba!'; S.mk = 'ok'; render(); }).catch(() => { const r = document.createRange(); r.selectNodeContents(document.getElementById('sh')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); S.msg = 'Ki van jelölve, másold ki kézzel.'; S.mk = 'mu'; }); }
});
document.addEventListener('click', (e) => { if (S.sugOff || !document.querySelector('.sug')) return; if (e.target.closest && e.target.closest('.sug, #gi, #gf button[type=submit]')) return; S.sugOff = true; const g = document.querySelector('.sug'), m = g && g.parentElement.querySelector('[data-sm]'); if (g) g.remove(); if (m) m.hidden = false; });
$app.addEventListener('input', (e) => { if (LG.input(e) || LVE.input(e)) return; if (e.target.id === 'mi' || e.target.id === 'gmi') { S.chatTxt = e.target.value; return; } if (e.target.id === 'ms') { S.msq = e.target.value; return render(); } if (e.target.id === 'gs') { S.gq = e.target.value; return render(); } if (e.target.id === 'gn') { S.gname = e.target.value; return; } if (e.target.id === 'gi') return typed(e.target); if (e.target.id === 'pkq') { const st = S.pk[e.target.dataset.pid]; if (st) { st.q = e.target.value; st.n = 6; render(); } } });
$app.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' && e.target.id === 'gi') { const f = $app.querySelector('.sug button'); if (f) { e.preventDefault(); f.focus(); } } });
$app.addEventListener('submit', (e) => {
  e.preventDefault();
  if (LG.submit(e)) return;
  if (LVE.submit(e)) return;
  if ((e.target.id === 'lkf' || e.target.id === 'lf') && S.auth && !S.busy) {
    const em = document.getElementById('ae').value.trim(), pw = document.getElementById('ap').value; S.ae = em;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { S.msg = 'Ez az e-mail cím nem jó, nézd meg újra.'; S.mk = 'er'; return render(); }
    if (pw.length < 6) { S.msg = 'A jelszó legyen legalább 6 karakter.'; S.mk = 'er'; return render(); }
    S.busy = true; S.msg = ''; render();
    if (e.target.id === 'lkf') { S.auth.link(em, pw).then(() => { S.acct = { email: em, anon: false }; if (S.view === 'start') { S.busy = false; S.after = 'home'; go('nick'); return; } S.msg = 'Kész! Az eredményeid el vannak mentve ehhez az e-mailhez.'; S.mk = 'ok'; }).catch((er) => { S.msg = authErr(er); S.mk = 'er'; }).finally(() => { S.busy = false; render(); }); }
    else { S.auth.login(em, pw).then(() => { try { Object.keys(localStorage).filter((k) => k.startsWith('kapufa:') && !k.startsWith('kapufa:u:')).forEach((k) => localStorage.removeItem(k)); } catch (er) {} location.reload(); }).catch((er) => { S.busy = false; S.msg = authErr(er); S.mk = 'er'; render(); }); }
    return;
  }
  if (e.target.id === 'fbf' && !S.busy) {
    const t = document.getElementById('fbt').value.trim(), c = document.getElementById('fbc').value.trim(); S.fbText = t; S.fbContact = c;
    if (!t) { S.msg = 'Írj pár szót, mi a gond vagy az ötlet.'; S.mk = 'er'; return render(); }
    S.busy = true; S.msg = ''; render();
    const fail = () => { S.busy = false; S.msg = FB_MAIL ? 'Most nem sikerült elküldeni. Írj inkább e-mailt az alábbi címre (az üzenetedet beletettük).' : 'Most nem sikerült elküldeni. Próbáld újra kicsit később.'; S.mk = 'er'; render(); };
    (backend && backend.use ? backend.use('feedback') : Promise.resolve(null)).then((f) => { if (!f) throw 0; return f.send({ nick: myNick(), page: S.fbFrom || '', msg: t, contact: c }); })
      .then(() => { S.busy = false; S.fbDone = true; S.fbText = ''; render(); }).catch(fail);
    return;
  }
  if (e.target.id === 'nf') { const v = document.getElementById('ni').value.trim().slice(0, 20); if (!v) { S.msg = 'Írj be egy becenevet, ezzel jelensz meg a tabellán.'; S.mk = 'er'; render(); return; } if (nickTaken(v)) { S.msg = `Ez a becenév már foglalt. Próbáld így: ${freeNick(v)}`; S.mk = 'er'; render(); return; } saveMe({ nick: v }); const nx = S.after || 'home'; S.after = null; return go(nx); }
  if (e.target.id === 'gmf') { const el = document.getElementById('gmi'), v = (el ? el.value : '').trim().slice(0, 500); if (!v || !MSG.api || S.busy) return; S.busy = true; MSG.err = '';
    MSG.api.sendG(S.gid, v).then(() => { S.chatTxt = ''; S.busy = false; msgLoad(); setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 50); }).catch(() => { S.busy = false; S.chatTxt = v; MSG.err = 'Nem ment el. Próbáld újra.'; render(); }); S.chatTxt = ''; render(); return; }
  if (e.target.id === 'mf') { const el = document.getElementById('mi'), v = (el ? el.value : '').trim().slice(0, 500); if (!v || !MSG.api || S.busy) return; S.busy = true; MSG.err = '';
    MSG.api.send(S.peer, v).then(() => { S.chatTxt = ''; S.busy = false; msgLoad(); }).catch(() => { S.busy = false; S.chatTxt = v; MSG.err = 'Nem ment el. Próbáld újra.'; render(); }); S.chatTxt = ''; render(); return; }
  if (e.target.id === 'gf') { const v = document.getElementById('gi').value; if (!v.trim()) return; if (SZ.guess(S.view, v) || FN.guess(S.view, v) || MX.guess(S.view, v) || LVE.guess(S.view, v)) return; S.view === 'who' ? whoGuess(v) : S.view === 'prac' ? pracGuess(v) : S.view === 'k3' ? k3Guess(v) : soloGuess(v); }
});

/* ---- indítás + közös tabella ---- */
blockPull(() => inGame(S.view));
S.view = myNick() ? 'home' : 'start';
{ // meghívó link vagy értesítés erősebb, mint a félbehagyott játék
  if (myNick() && !LS.get('eloInv', null) && !LS.get('inv', null) && (!location.hash || inGame(location.hash.slice(1)))) HERE = snapLoad();
  if (HERE) S.view = 'boot'; }
if (location.hash === '#msgs' && myNick()) S.wantMsgs = true;
/* a telefon „vissza” gombja az appon belül lépjen vissza, ne zárja be az oldalt */
try { history.replaceState({ kv: HERE ? HERE.v : S.view }, '', location.pathname + location.search); } catch (e) {}
window.addEventListener('popstate', (e) => {
  let v = (e.state && e.state.kv) || (myNick() ? 'home' : 'nick');
  if (!hasView(v)) v = 'home';
  if (!myNick()) v = S.acct && !S.acct.anon ? 'nick' : 'start';
  go(v, true);
});
/* címsorbeli #hash is váltson nézetet (pl. #edzes, #liga, #msgs) */
const HV = { szezon: 'sz', train: 'train', edzes: 'train', jatekok: 'train', haverok: 'myl', liga: 'myl', bajnoksag: 'myl', nyilt: 'myl', baratok: 'myl', bajnoksagaim: 'myl', sajat: 'myl', elo: 'lvMenu', msgs: 'msgs', acct: 'acct', fiok: 'acct', stats: 'stats', profil: 'prof', prof: 'prof', beallitasok: 'set', table: 'table', tabella: 'table', home: 'home' };
function hashGo() {
  const h = location.hash.slice(1), v = HV[h]; if (!v || !myNick()) return;
  try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {}
  if (v === 'msgs' && !MSG.api) { S.wantMsgs = true; return; }
  go(v);
}
window.addEventListener('hashchange', hashGo);
render();
if (location.hash && location.hash !== '#msgs') hashGo();
(async () => {
  const timer = setTimeout(() => { if (dbState === 'loading') { dbState = 'off'; for (const l of ALLV) RD[l] = round; loadW(); if (HERE) hereGo(); else render(); } }, 10000);
  try {
    const C = backend; if (!C || !C.use) throw 0;
    const [d, u] = await Promise.all([C.use('db'), C.use('user')]);
    C.use('auth').then((au) => { if (!au) return; S.auth = au; return au.info().then((i) => { S.acct = i; if (S.view === 'start' && i && !i.anon) { if (myNick()) go('home'); else { S.after = 'home'; go('nick'); } return; } if (['home', 'acct', 'start'].includes(S.view)) render(); }); }).catch(() => {});
    if (!d || !u) throw 0;
    db = d; uid = await u.id(); if (!uid) throw 0;
    const mine = await db.doc('players/' + uid).get().catch(() => null);
    const md = mine && mine.exists ? JSON.parse(JSON.stringify(mine.data() || {})) : null;
    let dirty = false;
    if (md && md.nick) { me = md; if (!LS.get('nick', '')) LS.set('nick', md.nick); }
    else if (LS.get('nick', '')) { me = { nick: LS.get('nick', ''), solo: LS.get('solo', {}) }; dirty = true; }
    if (me && migrate(me)) dirty = true;
    if (dirty) saveMe({});
    hereGo();
    db.collection('players').onSnapshot((snap) => {
      clearTimeout(timer); dbState = 'on';
      const docs = snap.docs || snap || [];
      everyone = docs.map((x) => Object.assign({ id: x.id }, typeof x.data === 'function' ? x.data() : x.data));
      const before = JSON.stringify(RD); computeRounds();
      if (before !== JSON.stringify(RD) || !S.loaded) { S.loaded = true; if (S.view !== 'who') loadW(); }
      if (S.view !== 'who') bgRender();
    }, () => { clearTimeout(timer); if (dbState === 'loading') { for (const l of ALLV) RD[l] = round; loadW(); } dbState = 'off'; render(); });
    if ((S.view === 'nick' || S.view === 'start') && myNick()) S.view = 'home';
    C.use('msg').then((api) => api && api.list().then((l) => { MSG.api = api; MSG.list = noBl(l); MSG.on = true; api.subscribe(msgLoad); grpLoad().then(() => render()); if (S.wantMsgs && myNick()) { S.wantMsgs = false; go('msgs'); } else render(); })).catch(() => {}); /* ha még nincs messages tábla, az üzenetek rejtve maradnak */
    if (LVE.pending()) return; // élő meccs meghívó: ?elo=KOD
    const inv = LG.pending(); // meghívó link: ?liga=KOD
    if (inv && myNick()) return go(inv);
    if (inv) S.after = inv;
    render();
  } catch (e) { clearTimeout(timer); dbState = 'off'; for (const l of ALLV) RD[l] = round; loadW(); if (HERE) hereGo(); else render(); }
})();

}
