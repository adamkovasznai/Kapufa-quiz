// Szezon (Ádám, 2026-12-27): az alapjáték. Híres csapatot pörgetsz, beírsz valakit, aki akkor ott játszott, 11 igazolás után
// lemegy a bajnokság. A heti legjobb szezon számít a haverok tabelláján, annyiszor játszható, ahányszor akarod.
// A tiszta logika a lib/szezon-core.js-ben van, a keretek és az erők a lib/szezon-data.json-ban (készítése: scripts/szezon).
/* eslint-disable */
import D from './szezon-data.json';
import { SLOTS, YOUTH, TRIES, RESPIN, rng, place, player, squad, options, spin, season, mergeSz, addResult, ranking, migrate, EMPTY } from './szezon-core.js';
import { weekOf } from './xp.js';
import { ic } from './icons.js';
import { shareBtn } from './sharecard.js';

export const SZ_NAMES = D.p.map((p) => p[0]);
const ROLL = 1150, HOLD = 450, ROWS = 16, RH = 72; // pörgetés: ennyi ms, utána ennyit áll a csapat, sorok száma, sormagasság

/* mez a csapat színeivel; minta: v = V a mellen, h = két félből, s = eltérő ujj, c = középső csík, egyébként csíkos */
let jn = 0;
const BODY = 'M14 5 4 11l4 9 5-2v22h18V18l5 2 4-9-10-6c-2 4-14 4-16 0z';
export function jersey(col, s = 44) {
  const [a, b, k] = col.split(','), id = 'jr' + (++jn);
  const pat = !b ? '' : `<path d="${{ v: 'M10 8 22 24 34 8v7L22 31 10 15z', h: 'M22 0h22v44H22z', s: 'M0 0h13v44H0zM31 0h13v44H31z', c: 'M17 0h10v44H17z' }[k] || 'M15 0h5v44h-5zM25 0h5v44h-5zM5 0h5v44H5zM35 0h5v44h-5z'}" fill="${b}"/>`;
  return `<svg class="jrs" width="${s}" height="${s}" viewBox="0 0 44 44" aria-hidden="true"><defs><clipPath id="${id}"><path d="${BODY}"/></clipPath></defs><g clip-path="url(#${id})"><rect width="44" height="44" fill="${a}"/>${pat}</g><path d="${BODY}" fill="none" stroke="#14341F" stroke-width="2" stroke-linejoin="round"/></svg>`;
}
const tName = (t) => `${D.t[t][0]} ${D.t[t][1]}`;
const TAG = (t) => { const x = D.t[t][2]; return x.charAt(0).toUpperCase() + x.slice(1); };
const HEROES = [['Brazília', 2002], ['Milan', 2007], ['Arsenal', 2004], ['Barcelona', 2009], ['Spanyolország', 2010], ['Juventus', 2003]];

export function makeSzezon(X) {
  const { esc, render, go, S, LS, saveMe, getMe, dayKey, find, short, match, suggest, sameAs, known, norm, lev, xp, rival, league, others, mates } = X;
  const reduced = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  let timer = null;

  /* ---- eredmények ---- */
  const results = () => { const m = getMe(); return mergeSz((m && m.days && m.days._sz) || EMPTY(), LS.get('szr', null)); };
  const wk = weekOf(dayKey);
  const weekBest = () => results().w[wk] || null;

  /* ---- mentés: minden lépés után, így újratöltéssel sem lehet új csapatot kapni ---- */
  const save = () => { const o = S.sz; LS.set('sz', o && !o.res ? o : null); };
  const count = (o) => o.xi.filter(Boolean).length;
  const active = () => (S.sz && !S.sz.res && (count(S.sz) || S.sz.t != null) ? S.sz : null);
  /* lg: annak a bajnokságnak az azonosítója, ahonnan indult (Haverok oldal vagy bajnokság); a végén ott mutatja a helyedet */
  if (LS.get('szV', 0) !== D.t.length) { LS.set('szSeen', []); LS.set('szV', D.t.length); }
  function fresh(lg) {
    clearTimeout(timer); timer = null; S.szAll = false;
    S.sz = { id: Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), seed: Math.floor(Math.random() * 4294967296), xi: Array(11).fill(null), used: [], t: null, tries: TRIES, left: RESPIN, no: [], roll: 0, res: null, v: D.t.length };
    if (lg) S.sz.lg = lg;
    S.input = ''; save();
  }
  // mentett szezon visszatöltése (a félbemaradt pörgetés eredménye megmarad)
  const old = LS.get('sz', null);
  if (old && Array.isArray(old.xi) && old.xi.length === 11 && !old.res) { old.roll = 0; S.sz = migrate(D, old); }

  /* ---- pörgetés ---- */
  function roll(focus) {
    const o = S.sz, recent = LS.get('szSeen', []);
    const t = spin(D, o.xi, o.used, recent, Math.random);
    o.t = t; o.used.push(t); o.tries = TRIES; o.no = []; S.szGive = false; S.szCut = false;
    LS.set('szSeen', [t, ...recent.filter((x) => x !== t)].slice(0, 80));
    S.input = ''; S.msg = '';
    // a szalag: véletlen csapatok, az utolsó előtti a valódi
    const r = []; while (r.length < ROWS) { const x = Math.floor(Math.random() * D.t.length); if (x !== t && (!r.length || D.t[r[r.length - 1]][0] !== D.t[x][0])) r.push(x); }
    r[ROWS - 2] = t; S.szReel = r;
    o.roll = reduced() ? 0 : Date.now();
    save(); render(); window.scrollTo(0, 0);
    if (o.roll) timer = setTimeout(() => { timer = null; o.roll = 0; save(); if (S.view === 'sz' && S.sz === o) { render(); toInput(); } }, ROLL + HOLD);
    else toInput();
  }
  const toInput = () => { const gi = document.getElementById('gi'); if (gi) gi.focus({ preventScroll: true }); };

  /* ---- tipp ---- */
  const say = (t, mk, keep) => { S.msg = t; S.mk = mk; S.input = keep || ''; render(); toInput(); return true; };
  /* a beírt név kire illik a keretből: teljes név, vezetéknév, becenév; ha egy másik ismert játékos teljes neve, az nem talál */
  function who(text, L) {
    const names = L.map((p) => p.n), q = norm(text), al = (n) => [...new Set([...(D.p[L.find((p) => p.n === n).i][2] || []), ...sameAs(n)])].filter((x) => x !== n);
    const full = known(q);
    if (full && q.includes(' ')) {
      const hit = L.filter((p) => norm(p.n) === q || al(p.n).some((x) => norm(x) === q));
      if (hit.length) return hit;
      const near = L.filter((p) => p.n.includes(' ') && q.length > 8 && lev(norm(p.n), q) <= 2);
      if (near.length) return near;
      const via = find(text, names, al, true); // külön felvett becenevek (pl. „Mikel John Obi”)
      return L.filter((p) => via.includes(p.n));
    }
    const h = find(text, names, al);
    return L.filter((p) => h.includes(p.n));
  }
  function guess(view, text) {
    if (view !== 'sz') return false;
    const o = S.sz; if (!o || o.res || o.t == null || o.roll) return true;
    const L = squad(D, o.t), h = who(text, L); S.szGive = false;
    // ugyanarra a névre többen illenek: ha csak egy fér be közülük, őt vesszük
    if (h.length > 1) {
      const fit = h.filter((p) => !o.xi.some((x) => x && x.i === p.i) && place(o.xi, p));
      if (fit.length !== 1) return say(`Több játékosra is illik: ${h.slice(0, 3).map((p) => p.n).join(', ')}.`, 'mu', text);
      return sign(fit[0]);
    }
    if (h.length === 1) return sign(h[0], text);
    const m = match(text);
    if (m.none) return say('Ezt a nevet nem ismerem. Válassz a javaslatokból.', 'mu', text);
    if (m.ambiguous) return say('Több játékosra is illik. Írd be a teljes nevet.', 'mu', text);
    if (o.no.includes(m.name)) return say(`${m.name} már volt, nem itt játszott.`, 'mu');
    o.no.push(m.name); o.tries--; S.fx = 'miss';
    if (o.tries > 0) { save(); return say(`Kapufa! ${m.name} nem itt játszott akkor. Még ${o.tries} próbád van.`, 'er'); }
    return youth(`Kapufa! Ifista jön a csapatba, ${YOUTH}-as erővel.`);
  }
  function sign(p) {
    const o = S.sz;
    if (o.xi.some((x) => x && x.i === p.i)) return say(`${p.n} már nálad játszik.`, 'mu');
    const r = place(o.xi, p);
    if (!r) return say(`${p.n} itt játszott, de a posztja már foglalt. Írj valaki mást.`, 'mu');
    o.xi = r.xi; S.szNew = r.s; S.fx = 'hit';
    return done(`Megvan ${p.n}, ${p.r}-${rag(p.r)} erővel.`, 'ok');
  }
  /* ifista: bármelyik poszton elfér, és arrébb megy, ha később jobb jön a helyére */
  function youth(text) {
    const o = S.sz, best = options(D, o.t, o.xi).slice(0, 3);
    const r = place(o.xi, { i: -1 - count(o), n: 'Ifista', r: YOUTH, pos: [], y: 1 });
    o.xi = r.xi; S.szNew = r.s;
    return done(`${text}${best.length ? ` Jó lett volna például ${best.map((p) => p.n).join(', ')}.` : ''}`, 'er');
  }
  function done(text, mk) {
    const o = S.sz; o.t = null; o.no = []; S.szGive = false; save();
    S.msg = text; S.mk = mk; S.input = '';
    try { document.activeElement && document.activeElement.blur && document.activeElement.blur(); } catch (e) {}
    render(); window.scrollTo(0, 0); return true;
  }
  /* 74-es, 90-es, 93-as, 85-ös, 86-os: a szám utolsó szavához illő rag */
  const rag = (n) => { const u = n % 10; return u ? { 1: 'es', 2: 'es', 3: 'as', 4: 'es', 5: 'ös', 6: 'os', 7: 'es', 8: 'as', 9: 'es' }[u] : { 6: 'as', 8: 'as' }[Math.floor(n / 10)] || 'es'; };

  /* ---- a szezon lejátszása ---- */
  function finish() {
    const o = S.sz; if (!o || o.res || count(o) < 11) return;
    const s = season(D, o.xi, o.seed), me = s.tab[s.me], line = [me.p, me.w, me.d, me.l];
    const r = addResult(results(), wk, dayKey, line);
    o.res = { tab: s.tab, me: s.me, was: r.was, best: r.best, week: r.week, all: r.all };
    LS.set('szr', r.sz);
    const m = getMe(); if (m) saveMe({ days: Object.assign({}, m.days || {}, { _sz: r.sz }) });
    save(); // a kész szezon már nem folytatható
    S.msg = ''; S.fx = s.me === 0 || (r.week && r.was) ? 'party' : null; S.szFresh = true;
    xp({ kind: 'sz', key: 'sz:' + o.id, score: me.p, max: 100 });
    render(); window.scrollTo(0, 0);
  }

  function click(b) {
    const a = b.dataset.szact; if (!a) return false;
    const o = S.sz;
    const lg = b.dataset.szlg;
    if (a === 'lg') { if (active()) { if (lg) { o.lg = lg; save(); } } else fresh(lg); go('sz'); return true; }
    if (a === 'new') { fresh(o && S.view === 'sz' ? o.lg : ''); if (S.view === 'sz') { S.msg = ''; S.xpGain = null; render(); window.scrollTo(0, 0); } else go('sz'); return true; }
    if (a === 'all') { S.szAll = true; render(); return true; }
    if (a === 'cont') { go('sz'); return true; }
    if (!o) return true;
    if (a === 'roll' && o.t == null && !o.res && count(o) < 11) { roll(); return true; }
    if (a === 'other' && o.t != null && !o.roll && o.left > 0) { o.left--; roll(); return true; }
    if (a === 'youth' && o.t != null && !o.roll) {
      if (!S.szGive) { S.szGive = true; render(); return true; }
      return youth(`Ifista jött a csapatba, ${YOUTH}-as erővel.`);
    }
    if (a === 'play') { finish(); return true; }
    if (a === 'restart') { if (!S.szCut) { S.szCut = true; render(); return true; } S.szCut = false; fresh(o.lg); S.msg = ''; render(); window.scrollTo(0, 0); return true; }
    return true;
  }

  /* ---- nézetek ---- */
  function pitch(xi, o = {}) {
    return `<div class="szp" role="img" aria-label="A csapatod: ${esc(xi.map((x, i) => `${SLOTS[i][2]} ${x ? x.n : 'üres'}`).join(', '))}">${SLOTS.map(([, l, , x, y], i) => { const p = xi[i];
      return `<div class="szpl${p ? '' : ' e'}${p && o.weak === i ? ' w' : ''}${p && p.y ? ' y' : ''}${p && o.fresh === i ? ' in' : ''}" style="left:${x}%;top:${y}%"><i>${p ? p.r : l}</i><span>${p ? esc(p.y ? 'Ifista' : short(p.n)) : ''}</span></div>`; }).join('')}</div>`;
  }
  const head = (t, r = '') => `<div class="top"><button class="back" data-back data-go="home" aria-label="Bezárás">${ic('close', 22)}</button><h2>${esc(t)}</h2>${r ? `<span class="szct">${esc(r)}</span>` : ''}</div>`;
  const row = (t, c = '') => `<div class="rw${c}">${jersey(D.t[t][3], 46)}<span>${esc(D.t[t][0])}</span><em>${D.t[t][1]}</em></div>`;
  function reel(o) {
    const spinT = o.roll ? Date.now() - o.roll : 0;
    if (!o.roll) {
      // álló szalag: három csapat, a középső „?”, amíg nem pörgetsz
      const k = (o.seed + count(o) * 7) % D.t.length, n = D.t.length;
      return `<div class="szr">${row(k, ' o')}<div class="rw m q"><span>Melyik csapat jön?</span></div>${row((k + 61) % n, ' o')}</div>`;
    }
    return `<div class="szr on" role="status" aria-label="Pörög"><div class="mk"></div><div class="st" style="--to:-${(ROWS - 3) * RH}px;animation-duration:${ROLL}ms;animation-delay:-${Math.min(spinT, ROLL)}ms">${S.szReel.map((t) => row(t)).join('')}</div></div>`;
  }
  function vSz() {
    const o = S.sz; if (!o) return head('Szezon');
    if (o.res) return vEnd(o);
    const n = count(o), msg = S.msg ? `<p class="msg ${S.mk}" role="status" aria-live="polite">${esc(S.msg)}</p>` : '', nw = S.szNew; S.szNew = null;
    if (n === 11) return `${head('Szezon', 'Kész a 11')}${msg}<button class="btn w szbig" data-szact="play">Jöhet a bajnokság</button><p class="szn">38 forduló, 19 híres ellenfél.</p>${pitch(o.xi, { fresh: nw })}`;
    if (o.t == null || o.roll) return `${head('Szezon', `${n + 1}. a 11-ből`)}${o.roll ? '' : msg}${reel(o)}
      <button class="btn w szbig" data-szact="roll"${o.roll ? ' disabled' : ''}>${o.roll ? 'Pörög…' : 'Pörgetek'}</button>${pitch(o.xi, { fresh: nw })}
      ${o.roll ? '' : !n ? '<p class="szn">Pörgess egy csapatot, és írj be valakit, aki akkor ott játszott. Ha megvan mind a 11, lemegy a bajnokság.</p>' : `<p class="szn"><button class="szl" data-szact="restart">${S.szCut ? 'Biztosan elölről kezded?' : 'Elölről kezdem'}</button></p>`}`;
    const sug = S.sugOff ? [] : suggest(S.input).slice(0, 4);
    return `${head('Szezon', `${n + 1}. a 11-ből`)}<div class="szt">${jersey(D.t[o.t][3], 54)}<div><b>${esc(tName(o.t))}</b><small>${esc(TAG(o.t))}</small></div><span class="szk" aria-label="${o.tries} próbád van">${Array.from({ length: TRIES }, (_, i) => `<i class="${i < o.tries ? 'on' : ''}"></i>`).join('')}<small>${o.tries} próba</small></span></div>
      <div class="two szo"><button data-szact="other"${o.left ? '' : ' disabled'}>Másik csapat (${o.left})</button><button data-szact="youth"${S.szGive ? ' class="sure"' : ''}>${S.szGive ? 'Biztosan ifista jöjjön?' : 'Ifistát igazolok'}</button></div>
      <form id="gf" class="szf" autocomplete="off"><input id="gi" class="${S.msg && S.mk === 'er' ? 'bad' : ''}" type="text" enterkeyhint="send" value="${esc(S.input)}" placeholder="Ki játszott itt akkor?" aria-label="Játékos neve" aria-autocomplete="list" autocapitalize="words" spellcheck="false">
      <div class="szs">${sug.length ? `<div class="sug" role="listbox">${sug.map((x) => `<button type="button" data-pick="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : S.msg ? `<p class="${S.mk}" role="status" aria-live="polite">${esc(S.msg)}</p>` : '<p>Elég a vezetéknév is.</p>'}</div></form>
      ${pitch(o.xi, { fresh: nw })}`;
  }
  const line = (r) => `${r[1]} győzelem, ${r[2]} döntetlen, ${r[3]} vereség`;
  const shortLine = (r) => `${r[1]} GY, ${r[2]} D, ${r[3]} V`;
  /* a mostani csapatod helye a többi játékos legjobb szezonjai között; 5 sor látszik körülötted, a többi kérésre */
  function vRank(R, name) {
    if (!R.n) return '<p class="szw">A játékosok rangsora most nem érhető el, a pontod mentve van.</p>';
    if (R.n < 2) return '<p class="szw"><b>Te vagy az első!</b> Más még nem játszott szezont. Küldd el a haveroknak, és itt látod majd, ki hol áll.</p>';
    const all = S.szAll || R.n <= 6, from = all ? 0 : Math.max(0, Math.min(R.i - 2, R.n - 5)), L = all ? R.L : R.L.slice(from, from + 5);
    const up = R.i ? R.L[R.i - 1] : null, d = up ? up.r[0] - R.L[R.i].r[0] : 0;
    return `<div class="szhd"><h3>${R.i + 1}. hely</h3><span>${name ? esc(name) : R.week ? `a hét ${R.n} játékosából` : `${R.n} játékos örök rekordja között`}</span></div>
      <div class="szb">${L.map((x, i) => `<div class="r${x.me ? ' me' : ''}"><span class="p">${from + i + 1}.</span><span class="m">${x.me ? 'Te, ezzel a csapattal' : esc(x.nick)}</span><b>${x.r[0]}</b></div>`).join('')}${all ? '' : `<button data-szact="all">Mind a ${R.n} játékos</button>`}</div>
      ${up ? `<p class="szn up">${d ? `${d} pont választ el ${esc(up.nick)} eredményétől.` : `${esc(up.nick)} is ennyi pontot szerzett.`}</p>` : ''}`;
  }
  /* bajnokságból indított szezon: a hely a haverok között, a heti legjobbjaikhoz mérve */
  function vMates(R, M, better) {
    const left = M.others.length - (R.n - 1), none = R.n < 2;
    const you = M.place ? `A tabellán a heti legjobbad számít, azzal ${M.place}. vagy.` : '';
    const wait = !left ? '' : none ? 'A többiek a héten még nem játszottak.' : `${left} haver a héten még nem játszott.`;
    if (none) return `<p class="szw"><b>${esc(M.name)}:</b> ${M.others.length ? `te vagy az első a héten. ${wait}` : 'még egyedül vagy benne. Hívd meg a haverokat, és itt látod majd, ki hol áll.'}</p>`;
    return `${vRank(R, M.name)}${!better && you || wait ? `<p class="szn up">${better ? wait : you}</p>` : ''}`;
  }
  function vEnd(o) {
    const { tab, me, was, best, week, all } = o.res, m = tab[me], r = [m.p, m.w, m.d, m.l];
    const young = o.xi.filter((x) => x.y).length, real = o.xi.map((x, i) => [x, i]).sort((a, b) => a[0].r - b[0].r), weak = real[0][1];
    // a rangsor a többi játékosból áll (Ádám, 2026-12-27); a híres csapatok csak ellenfelek, a ligabeli hely egy mondat
    const M = o.lg ? mates(o.lg) : null, R = M ? ranking(M.others, r, wk, true) : ranking(others(), r, wk), gap = tab[0].p - m.p;
    const liga = me === 0 ? `<b>${m.l ? 'Bajnok lettél!' : 'Veretlen bajnok lettél!'}</b> A 20 csapatos ligát te nyerted.` : `A 20 csapatos ligában ${me + 1}. lettél, ${gap ? `${gap} pontra az elsőtől` : 'csak a gólkülönbség döntött'}.`;
    const w = young ? `${young === 1 ? 'Egy ifista is játszott nálad' : `${young} ifista játszott nálad`}, ${YOUTH}-as erővel.` : `A leggyengébb igazolásod ${esc(o.xi[weak].n)} volt, ${o.xi[weak].r}-${rag(o.xi[weak].r)} erővel.`;
    const chip = all && best ? `Új örök rekordod, eddig ${best[0]} volt` : week && was ? `Új heti rekordod, eddig ${was[0]} volt` : week ? 'Ez az e heti első eredményed' : `E heti legjobbad: ${was[0]} pont`;
    const lg = M ? o.lg : league(), rv = M ? null : rival();
    const card = { mode: 'Szezon', sub: R.n > 1 ? `${R.i + 1}. hely ${R.n} játékosból · ${shortLine(r)}` : line(r), score: m.p, unit: 'pont', rows: o.xi.slice().filter((x) => !x.y).sort((a, b) => b.r - a.r).slice(0, 5).map((x) => [x.n, x.r]) };
    const rl = rv && rv.me ? `<p class="szn">${esc(rv.name)}: ${rv.i === 0 ? (rv.next ? `te vezetsz, ${esc(rv.next.nick)} ${rv.next.p} pontnál tart.` : 'te vezetsz ezen a héten.') : `${rv.i + 1}. vagy, ${esc(rv.ahead.nick)} ${rv.ahead.p} ponttal előz.`}</p>` : '';
    const fr = S.szFresh; S.szFresh = false;
    return `${head('Szezon vége')}<div class="sze"><span class="${week || all ? 'new' : ''}">${esc(chip)}</span><div class="n"><b${fr ? ` data-count="${m.p}"` : ''}>${m.p}</b> pont</div><p>${line(r)}</p></div>
      ${M ? vMates(R, M, week) : vRank(R)}
      <div class="szw">${liga} ${w}</div>
      <button class="btn w szbig" data-szact="new">Még egy szezon</button>${rl}
      <div class="two">${lg ? `<button data-lg="${esc(lg)}">Tabella</button>` : '<button data-go="myl">Haverok</button>'}${shareBtn(card, '')}</div>
      ${pitch(o.xi, { weak: young ? -1 : weak })}<div id="szxp"></div>`;
  }

  /* ---- a főoldal nagy kártyája ---- */
  function hero(load) {
    const o = active(), wb = weekBest(), rv = rival(), n = o ? count(o) : 0;
    const b = wb ? `<div><b>${wb[0]} pont</b><small>e heti legjobbad</small></div>` : '';
    const f = !rv ? '' : rv.me ? `<div><b>${rv.i + 1}. hely</b><small>${rv.i ? `${esc(rv.ahead.nick)} ${rv.ahead.p} ponttal előz` : rv.next ? `${esc(rv.next.nick)} ${rv.next.p} pontnál tart` : esc(rv.name)}</small></div>`
      : rv.ahead ? `<div><b>${rv.ahead.p} pont</b><small>${esc(rv.ahead.nick)} vezet a héten</small></div>` : '';
    return `<section class="szh" aria-label="Szezon"><h2>Szezon</h2><p>Pörgess híres csapatokat, igazolj belőlük, és nyerd meg a bajnokságot.</p>
      <div class="js">${HEROES.map(([t, y]) => { const x = D.t.find((z) => z[0] === t && z[1] === y); return x ? jersey(x[3], 46) : ''; }).join('')}</div>
      ${b || f ? `<div class="s2">${b}${f}</div>` : ''}
      <button class="btn w szbig" data-szact="${o ? 'cont' : 'new'}"${load ? ' disabled' : ''}>${o ? `Folytatom a szezont, ${n}/11` : 'Új szezon'}</button></section>`;
  }
  /* belépés a nézetbe: ha nincs elkezdett szezon, újat kezdünk; a félbemaradt pörgetés véget ér */
  function enter(v) {
    if (v !== 'sz') { if (S.sz && S.sz.res && S.view !== 'sz') S.szFresh = false; return; }
    if (!S.sz) fresh();
    if (S.sz.roll && !timer) { S.sz.roll = 0; save(); }
    S.szCut = false; S.szGive = false;
  }
  /* a Játékokból és a Profilból: a befejezett szezon helyett új indul */
  const start = () => { if (!S.sz || S.sz.res) fresh(); go('sz'); };
  /* a haveros játékok listájában: felirat és az e heti eredmény */
  function gameRow() {
    const o = active(), wb = weekBest();
    return { t: 'Szezon', s: o ? `Folytatás, ${count(o)}/11 megvan` : 'A heti legjobb számít', st: wb ? `${wb[0]} pont` : '', done: !!wb };
  }
  return { start, gameRow, hero, guess, click, enter, results, weekBest, wk, active, line, shortLine, best: () => results().b, views: { sz: vSz } };
}
