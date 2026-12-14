// Döntők kvíz (Ádám, 2026-12-14): BEK/BL, EB és VB döntők, írd be a két döntős csapatot.
// Forrás: en.wikipedia.org (List of European Cup and UEFA Champions League finals, List of UEFA European Championship finals,
// List of FIFA World Cup finals), letöltve 2026-12-14. Kimaradt: az 1950-es vb (nem volt döntő, csoportkör döntötte el)
// és a 2026-os vb döntője (a források ellentmondanak egymásnak). A 2026-os BL-döntő (PSG–Arsenal) két Wikipédia-oldal szerint is megvan.
/* eslint-disable */
import { shareBtn } from './sharecard.js';

/* csapatok: megjelenő név → elfogadott írásmódok (ékezet nélkül, kisbetűvel is jó) */
const T = {
  'Real Madrid': ['real', 'real madrid'], 'Reims': ['stade de reims', 'reims'], 'Fiorentina': ['fiorentina'], 'AC Milan': ['milan', 'ac milan'],
  'Eintracht Frankfurt': ['eintracht', 'frankfurt'], 'Benfica': ['benfica'], 'Barcelona': ['barca', 'fc barcelona', 'barcelona'], 'Inter': ['inter', 'internazionale', 'inter milan'],
  'Partizan': ['partizan', 'partizan belgrad'], 'Celtic': ['celtic'], 'Manchester United': ['manchester united', 'man utd', 'man united', 'united'], 'Ajax': ['ajax'],
  'Feyenoord': ['feyenoord'], 'Panathinaikosz': ['panathinaikos', 'panathinaikosz'], 'Juventus': ['juve', 'juventus'], 'Bayern München': ['bayern', 'bayern munchen', 'bayern munich'],
  'Atlético Madrid': ['atletico', 'atletico madrid', 'atleti'], 'Leeds United': ['leeds', 'leeds united'], 'Saint-Étienne': ['saint etienne', 'saint-etienne', 'st etienne'],
  'Liverpool': ['liverpool'], 'Borussia Mönchengladbach': ['gladbach', 'monchengladbach', 'borussia monchengladbach'], 'Club Brugge': ['brugge', 'club brugge', 'bruges'],
  'Nottingham Forest': ['nottingham', 'nottingham forest', 'forest'], 'Malmö': ['malmo', 'malmo ff'], 'Hamburg': ['hamburg', 'hamburger sv', 'hsv'], 'Aston Villa': ['aston villa', 'villa'],
  'Roma': ['roma', 'as roma'], 'Steaua București': ['steaua', 'steaua bukarest', 'steaua bucuresti', 'fcsb'], 'Porto': ['porto', 'fc porto'], 'PSV': ['psv', 'psv eindhoven'],
  'Crvena zvezda': ['crvena zvezda', 'red star', 'voros csillag', 'red star belgrade'], 'Marseille': ['marseille', 'om'], 'Sampdoria': ['sampdoria'],
  'Borussia Dortmund': ['dortmund', 'bvb', 'borussia dortmund'], 'Valencia': ['valencia'], 'Bayer Leverkusen': ['leverkusen', 'bayer leverkusen'], 'Monaco': ['monaco'],
  'Arsenal': ['arsenal'], 'Chelsea': ['chelsea'], 'Tottenham Hotspur': ['tottenham', 'spurs', 'tottenham hotspur'], 'Paris Saint-Germain': ['psg', 'paris', 'paris saint germain', 'paris sg'],
  'Manchester City': ['manchester city', 'man city', 'city'],
  'Uruguay': ['uruguay'], 'Argentína': ['argentina'], 'Olaszország': ['olaszorszag', 'olasz', 'italy', 'italia'], 'Csehszlovákia': ['csehszlovakia'],
  'Magyarország': ['magyarorszag', 'magyar', 'hungary'], 'NSZK': ['nszk', 'nyugat-nemetorszag', 'nyugat nemetorszag', 'nemetorszag', 'nemet'], 'Brazília': ['brazilia', 'brazil'],
  'Svédország': ['svedorszag', 'sved'], 'Anglia': ['anglia', 'angol', 'england'], 'Hollandia': ['hollandia', 'holland', 'netherlands'], 'Franciaország': ['franciaorszag', 'francia', 'france'],
  'Németország': ['nemetorszag', 'nemet', 'germany'], 'Spanyolország': ['spanyolorszag', 'spanyol', 'spain'], 'Horvátország': ['horvatorszag', 'horvat', 'croatia'],
  'Szovjetunió': ['szovjetunio', 'szovjet', 'ussr', 'szu'], 'Jugoszlávia': ['jugoszlavia', 'jugo'], 'Belgium': ['belgium', 'belga'], 'Dánia': ['dania', 'dan', 'denmark'],
  'Csehország': ['csehorszag', 'cseh', 'czech'], 'Görögország': ['gorogorszag', 'gorog', 'greece'], 'Portugália': ['portugalia', 'portugal', 'portugal'],
};

/* [év vagy idény, győztes, eredmény, vesztes] */
const BL = [['1956', 'Real Madrid', '4–3', 'Reims'], ['1957', 'Real Madrid', '2–0', 'Fiorentina'], ['1958', 'Real Madrid', '3–2 (h.u.)', 'AC Milan'], ['1959', 'Real Madrid', '2–0', 'Reims'],
  ['1960', 'Real Madrid', '7–3', 'Eintracht Frankfurt'], ['1961', 'Benfica', '3–2', 'Barcelona'], ['1962', 'Benfica', '5–3', 'Real Madrid'], ['1963', 'AC Milan', '2–1', 'Benfica'],
  ['1964', 'Inter', '3–1', 'Real Madrid'], ['1965', 'Inter', '1–0', 'Benfica'], ['1966', 'Real Madrid', '2–1', 'Partizan'], ['1967', 'Celtic', '2–1', 'Inter'],
  ['1968', 'Manchester United', '4–1 (h.u.)', 'Benfica'], ['1969', 'AC Milan', '4–1', 'Ajax'], ['1970', 'Feyenoord', '2–1 (h.u.)', 'Celtic'], ['1971', 'Ajax', '2–0', 'Panathinaikosz'],
  ['1972', 'Ajax', '2–0', 'Inter'], ['1973', 'Ajax', '1–0', 'Juventus'], ['1974', 'Bayern München', '1–1, újrajátszás 4–0', 'Atlético Madrid'], ['1975', 'Bayern München', '2–0', 'Leeds United'],
  ['1976', 'Bayern München', '1–0', 'Saint-Étienne'], ['1977', 'Liverpool', '3–1', 'Borussia Mönchengladbach'], ['1978', 'Liverpool', '1–0', 'Club Brugge'], ['1979', 'Nottingham Forest', '1–0', 'Malmö'],
  ['1980', 'Nottingham Forest', '1–0', 'Hamburg'], ['1981', 'Liverpool', '1–0', 'Real Madrid'], ['1982', 'Aston Villa', '1–0', 'Bayern München'], ['1983', 'Hamburg', '1–0', 'Juventus'],
  ['1984', 'Liverpool', '1–1, tizenegyesekkel', 'Roma'], ['1985', 'Juventus', '1–0', 'Liverpool'], ['1986', 'Steaua București', '0–0, tizenegyesekkel', 'Barcelona'], ['1987', 'Porto', '2–1', 'Bayern München'],
  ['1988', 'PSV', '0–0, tizenegyesekkel', 'Benfica'], ['1989', 'AC Milan', '4–0', 'Steaua București'], ['1990', 'AC Milan', '1–0', 'Benfica'], ['1991', 'Crvena zvezda', '0–0, tizenegyesekkel', 'Marseille'],
  ['1992', 'Barcelona', '1–0 (h.u.)', 'Sampdoria'], ['1993', 'Marseille', '1–0', 'AC Milan'], ['1994', 'AC Milan', '4–0', 'Barcelona'], ['1995', 'Ajax', '1–0', 'AC Milan'],
  ['1996', 'Juventus', '1–1, tizenegyesekkel', 'Ajax'], ['1997', 'Borussia Dortmund', '3–1', 'Juventus'], ['1998', 'Real Madrid', '1–0', 'Juventus'], ['1999', 'Manchester United', '2–1', 'Bayern München'],
  ['2000', 'Real Madrid', '3–0', 'Valencia'], ['2001', 'Bayern München', '1–1, tizenegyesekkel', 'Valencia'], ['2002', 'Real Madrid', '2–1', 'Bayer Leverkusen'], ['2003', 'AC Milan', '0–0, tizenegyesekkel', 'Juventus'],
  ['2004', 'Porto', '3–0', 'Monaco'], ['2005', 'Liverpool', '3–3, tizenegyesekkel', 'AC Milan'], ['2006', 'Barcelona', '2–1', 'Arsenal'], ['2007', 'AC Milan', '2–1', 'Liverpool'],
  ['2008', 'Manchester United', '1–1, tizenegyesekkel', 'Chelsea'], ['2009', 'Barcelona', '2–0', 'Manchester United'], ['2010', 'Inter', '2–0', 'Bayern München'], ['2011', 'Barcelona', '3–1', 'Manchester United'],
  ['2012', 'Chelsea', '1–1, tizenegyesekkel', 'Bayern München'], ['2013', 'Bayern München', '2–1', 'Borussia Dortmund'], ['2014', 'Real Madrid', '4–1 (h.u.)', 'Atlético Madrid'], ['2015', 'Barcelona', '3–1', 'Juventus'],
  ['2016', 'Real Madrid', '1–1, tizenegyesekkel', 'Atlético Madrid'], ['2017', 'Real Madrid', '4–1', 'Juventus'], ['2018', 'Real Madrid', '3–1', 'Liverpool'], ['2019', 'Liverpool', '2–0', 'Tottenham Hotspur'],
  ['2020', 'Bayern München', '1–0', 'Paris Saint-Germain'], ['2021', 'Chelsea', '1–0', 'Manchester City'], ['2022', 'Real Madrid', '1–0', 'Liverpool'], ['2023', 'Manchester City', '1–0', 'Inter'],
  ['2024', 'Real Madrid', '2–0', 'Borussia Dortmund'], ['2025', 'Paris Saint-Germain', '5–0', 'Inter'], ['2026', 'Paris Saint-Germain', '1–1, tizenegyesekkel', 'Arsenal']];
const EB = [['1960', 'Szovjetunió', '2–1 (h.u.)', 'Jugoszlávia'], ['1964', 'Spanyolország', '2–1', 'Szovjetunió'], ['1968', 'Olaszország', '1–1, újrajátszás 2–0', 'Jugoszlávia'],
  ['1972', 'NSZK', '3–0', 'Szovjetunió'], ['1976', 'Csehszlovákia', '2–2, tizenegyesekkel', 'NSZK'], ['1980', 'NSZK', '2–1', 'Belgium'], ['1984', 'Franciaország', '2–0', 'Spanyolország'],
  ['1988', 'Hollandia', '2–0', 'Szovjetunió'], ['1992', 'Dánia', '2–0', 'Németország'], ['1996', 'Németország', '2–1 (aranygól)', 'Csehország'], ['2000', 'Franciaország', '2–1 (aranygól)', 'Olaszország'],
  ['2004', 'Görögország', '1–0', 'Portugália'], ['2008', 'Spanyolország', '1–0', 'Németország'], ['2012', 'Spanyolország', '4–0', 'Olaszország'], ['2016', 'Portugália', '1–0 (h.u.)', 'Franciaország'],
  ['2021', 'Olaszország', '1–1, tizenegyesekkel', 'Anglia'], ['2024', 'Spanyolország', '2–1', 'Anglia']];
const VB = [['1930', 'Uruguay', '4–2', 'Argentína'], ['1934', 'Olaszország', '2–1 (h.u.)', 'Csehszlovákia'], ['1938', 'Olaszország', '4–2', 'Magyarország'], ['1954', 'NSZK', '3–2', 'Magyarország'],
  ['1958', 'Brazília', '5–2', 'Svédország'], ['1962', 'Brazília', '3–1', 'Csehszlovákia'], ['1966', 'Anglia', '4–2 (h.u.)', 'NSZK'], ['1970', 'Brazília', '4–1', 'Olaszország'],
  ['1974', 'NSZK', '2–1', 'Hollandia'], ['1978', 'Argentína', '3–1 (h.u.)', 'Hollandia'], ['1982', 'Olaszország', '3–1', 'NSZK'], ['1986', 'Argentína', '3–2', 'NSZK'],
  ['1990', 'NSZK', '1–0', 'Argentína'], ['1994', 'Brazília', '0–0, tizenegyesekkel', 'Olaszország'], ['1998', 'Franciaország', '3–0', 'Brazília'], ['2002', 'Brazília', '2–0', 'Németország'],
  ['2006', 'Olaszország', '1–1, tizenegyesekkel', 'Franciaország'], ['2010', 'Spanyolország', '1–0 (h.u.)', 'Hollandia'], ['2014', 'Németország', '1–0 (h.u.)', 'Argentína'], ['2018', 'Franciaország', '4–2', 'Horvátország'],
  ['2022', 'Argentína', '3–3, tizenegyesekkel', 'Franciaország']];
const COMP = { bl: { name: 'BEK / BL', of: 'BEK/BL-döntő', list: BL }, eb: { name: 'EB', of: 'EB-döntő', list: EB }, vb: { name: 'VB', of: 'vb-döntő', list: VB } };
const N = 10, TRIES = 3;
// a 2021-es EB a 2020-as torna (2021-ben rendezték): így ismeri mindenki, a felirat ezt jelzi
const label = (c, y) => c === 'bl' ? `${+y - 1}/${String(y).slice(2)}` : c === 'eb' && y === '2021' ? 'EB 2020 (2021-ben)' : y;

export function makeFinals(X) {
  const { esc, top, inputBlock, render, S, LS, saveMe, getMe, norm, lev, tol } = X;
  const KEYS = Object.entries(T).flatMap(([n, a]) => [...new Set([norm(n), ...a.map(norm)])].map((k) => [k, n]));
  const best = () => Object.assign({}, LS.get('solo', {}), (getMe() && getMe().solo) || {});
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const teamsOf = (c) => [...new Set(COMP[c].list.flatMap((f) => [f[1], f[3]]))];

  /* a beírt szöveg melyik csapat: pontos írásmód, utána elírás-tűrés az adott sorozat csapatai között */
  function team(text, c) {
    const q = norm(text); if (!q) return null; const ok = teamsOf(c);
    const ex = [...new Set(KEYS.filter(([k, n]) => k === q && ok.includes(n)).map(([, n]) => n))];
    if (ex.length) return ex;
    let bd = 99, out = [];
    for (const [k, n] of KEYS) { if (!ok.includes(n) || Math.abs(k.length - q.length) > 3) continue; const d = lev(q, k); if (d > tol(k)) continue; if (d < bd) { bd = d; out = [n]; } else if (d === bd && !out.includes(n)) out.push(n); }
    return out.length ? out : null;
  }
  function suggest(text) {
    const q = norm(text); if (q.length < 2 || !S.fn) return [];
    return teamsOf(S.fn.c).filter((n) => [norm(n), ...T[n].map(norm)].some((k) => k.startsWith(q) || k.includes(' ' + q))).slice(0, 5);
  }

  function start(c) {
    const L = COMP[c].list, qs = shuffle(L.map((_, i) => i)).slice(0, Math.min(N, L.length));
    S.fn = { c, qs, qi: 0, got: [], wrong: [], res: [], over: false, end: false }; S.msg = ''; S.input = '';
  }
  const cur = () => COMP[S.fn.c].list[S.fn.qs[S.fn.qi]];
  function finish(text, mk) { const o = S.fn; o.over = true; o.res.push(o.got.length); S.msg = text; S.mk = mk; S.input = ''; S.fx = o.got.length === 2 ? 'hit' : o.got.length ? 'hit' : 'miss'; save(); render(); }
  function save() {
    const o = S.fn, id = 'fin_' + o.c, b = best(), p = o.res.reduce((a, x) => a + x, 0);
    if (!o.end && o.res.length < o.qs.length) return;
    if (b[id] == null || p > b[id]) { b[id] = p; LS.set('solo', b); saveMe({ solo: b }); }
  }
  function guess(view, text) {
    if (view !== 'fin') return false;
    const o = S.fn; if (!o || o.over || o.end) return true;
    const f = cur(), m = team(text, o.c);
    if (!m) { S.msg = 'Ezt a csapatot nem ismerem. Válassz a javaslatokból.'; S.mk = 'mu'; S.input = text; render(); return true; }
    const hit = m.find((n) => (n === f[1] || n === f[3]) && !o.got.includes(n));
    if (hit) {
      o.got.push(hit); S.input = '';
      if (o.got.length === 2) { finish(`Mindkettő megvan! ${f[1]} – ${f[3]}, ${f[2]}.`, 'ok'); return true; }
      S.msg = `Talált: ${hit}. Ki volt a másik döntős?`; S.mk = 'ok'; S.fx = 'hit'; render(); return true;
    }
    if (m.some((n) => o.got.includes(n))) { S.msg = `${m[0]} már megvan.`; S.mk = 'mu'; S.input = ''; render(); return true; }
    if (o.wrong.includes(m[0])) { S.msg = `${m[0]}: ezt már tippelted.`; S.mk = 'mu'; S.input = ''; render(); return true; }
    o.wrong.push(m[0]); S.fx = 'miss';
    if (o.wrong.length >= TRIES) { finish(`Nem ${m[0]}. A döntő: ${f[1]} – ${f[3]}, ${f[2]}.`, 'er'); return true; }
    S.msg = `Haver, ez kapufa lett! Nem ${m[0]}.`; S.mk = 'er'; S.input = ''; render(); return true;
  }
  function click(b) {
    const a = b.dataset.fnact; if (!a) return false;
    if (a === 'start') { start(b.dataset.v); X.go('fin'); return true; }
    const o = S.fn; if (!o) return true;
    if (a === 'pass' && !o.over) { const f = cur(); finish(`A döntő: ${f[1]} – ${f[3]}, ${f[2]}.`, 'er'); return true; }
    if (a === 'next' && o.over) {
      if (o.qi + 1 < o.qs.length) { o.qi++; o.got = []; o.wrong = []; o.over = false; S.msg = ''; S.input = ''; render(); const gi = document.getElementById('gi'); if (gi) gi.focus(); }
      else { o.end = true; save(); S.msg = ''; S.fx = 'party'; render(); }
      return true;
    }
    return true;
  }

  /* ---- nézetek ---- */
  function cards() {
    const b = best();
    return Object.entries(COMP).map(([c, x]) => `<button class="card mode" data-fnact="start" data-v="${c}"><span class="tag">${esc(x.name)}</span><p style="margin-top:2px">${b['fin_' + c] != null ? `legjobb: ${b['fin_' + c]}/${Math.min(N, x.list.length) * 2}` : 'Kezdés'}</p></button>`).join('');
  }
  function vFin() {
    const o = S.fn; if (!o) return `${top('Döntők', 'train')}<p class="msg mu">Válassz sorozatot az Edzésben.</p>`;
    const C = COMP[o.c], L = C.list, max = o.qs.length * 2, pts = o.res.reduce((a, x) => a + x, 0);
    if (o.end) return `${top('Döntők · ' + C.name, 'train')}<div class="card" style="text-align:center"><div class="score"><span data-count="${pts}">${pts}</span><span style="color:var(--mu);font-size:36px">/${max}</span></div>
      <div class="row" style="margin-top:12px"><button class="btn" data-fnact="start" data-v="${o.c}">Újra</button><button class="btn o" data-go="train">Vissza</button></div><div class="row" style="margin-top:10px">${shareBtn({ mode: 'Döntők · ' + C.name, score: pts, max, sq: o.res.map((x) => (x === 2 ? 'ok' : x ? 'ac' : 'er')) })}</div></div>
      <ul class="res card">${o.qs.map((i, n) => `<li><span>${esc(label(o.c, L[i][0]))}<span class="sub">${esc(L[i][1])} – ${esc(L[i][3])}, ${esc(L[i][2])}</span></span><b>${o.res[n]}/2</b></li>`).join('')}</ul>`;
    const f = cur(), slot = (n) => o.over || o.got.includes(n) ? `<b>${esc(n)}</b>` : '<span class="hid">• • • • •</span>';
    return `${top('Döntők · ' + C.name, 'train')}
    <div class="meta"><span>${o.qi + 1}/${o.qs.length}</span><span>${pts} pont</span></div>
    <div class="card" style="text-align:center"><p class="note" style="margin:0">${esc(C.of)}</p><h2 style="margin:4px 0 10px">${esc(label(o.c, f[0]))}</h2>
    <p style="margin:0">${slot(f[1])} <span class="note">–</span> ${slot(f[3])}</p>${o.over ? `<p class="note" style="margin:6px 0 0">${esc(f[2])} · győztes: ${esc(f[1])}</p>` : ''}</div>
    ${o.over ? `<p class="msg ${S.mk}" role="status">${esc(S.msg)}</p><div class="row"><button class="btn" data-fnact="next">${o.qi + 1 < o.qs.length ? 'Következő' : 'Eredmény'}</button></div>`
      : `${o.wrong.length ? `<p class="note" style="margin:8px 0 0">Nem: ${o.wrong.map(esc).join(', ')} · még ${TRIES - o.wrong.length} rossz tipp fér bele</p>` : ''}
    ${inputBlock('Melyik két csapat játszotta a döntőt?', 'Tipp', 'team')}
    <div class="row help"><button class="btn o" data-fnact="pass">Kihagyom</button></div>`}`;
  }
  const ids = () => Object.entries(COMP).map(([c, x]) => ['fin_' + c, 'Döntők · ' + x.name, Math.min(N, x.list.length) * 2]);
  return { cards, guess, click, suggest, ids, views: { fin: vFin } };
}
