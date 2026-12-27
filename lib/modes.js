// Kapufa – további módok (2026-12-11, Ádám promptjai alapján):
//  Legdrágább átigazolások TOP 10 (+ posztonként), Nemzetiség TOP 10 → Edzés, kitalálós lista.
//  Az átigazolásos listák a Bajnokságban is mennek: napi közös lista, tabellával (Ádám kérése).
//  Klubok kezdőbetű szerint, feleletválasztós kvíz → Edzés.
//  (A klubos álomcsapat- és a válogatott-párbajt Ádám kérésére kivettük.)
// A motor (engine.js) adja a közös segédfüggvényeket; ez a fájl csak nézeteket és eseménykezelőket ad vissza.
/* eslint-disable */
import { ic } from './icons.js';
import { shareBtn } from './sharecard.js';

export function makeModes(X, M) {
  const { esc, top, inputBlock, match, render, go, S, saveMe, getMe, getEveryone, getUid, LS, dbOn, round, dayKey, norm, shareText, appUrl, picker, pick } = X;
  const best = () => Object.assign({}, LS.get('solo', {}), (getMe() && getMe().solo) || {});
  const LV = ['könnyű', 'közepes', 'nehéz'];
  const LVID = { 'könnyű': 'konnyu', 'közepes': 'kozepes', 'nehéz': 'nehez', 'hardcore': 'hardcore' };
  const SETS = [...M.tr, ...M.tp, ...M.nat];
  const setOf = (id) => SETS.find((s) => s.id === id);
  const cnt = (s) => new Set(s.rows.map((r) => r.n)).size;
  const isTr = (s) => s.id.startsWith('tr_') || s.id.startsWith('tp_');
  const fee = (x) => '€' + (Number.isInteger(x) ? x : x.toFixed(1).replace('.', ',')) + ' M';
  /* ---------- súgó (Ádám, 2026-12-11): a 💡 megmutatja a kezdőbetűket, listánként max 5, pontlevonás nincs ---------- */
  const MAXH = 5;
  const fp = (x) => String(Math.round((+x || 0) * 10) / 10).replace('.', ',');
  const hCount = (o) => Object.keys(o.h || {}).length;
  const score = (o) => o.found.length;
  const inits = (n) => n.replace(/\(.*?\)/g, ' ').split(/[\s-]+/).filter(Boolean).map((w) => w[0].toUpperCase() + '.').join(' ');
  function hintCell(s, r, o, over) {
    if ((o.h || {})[r.n]) return `<span class="hint">${esc(inits(r.n))}</span>`;
    if (over || hCount(o) >= MAXH) return '';
    return `<button class="hico" data-xact="hint" data-v="${esc(r.n)}" aria-label="Kezdőbetűk mutatása">${ic('hint')}</button>`;
  }
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- Bajnokság: napi átigazolás-lista ---------- */
  const DK = 'ta' + round; // napi átigazolás-lista; 2026-12-11 nullázás óta 'ta' (előtte 'tr'). A Ki vagyok? kulcsai p{n}_{szint} alakúak.
  // Könnyítés (Ádám, 2026-12-13): a 4. fordulótól csak könnyű és közepes listák jönnek naponta (a korábbi napok változatlanok)
  const EASY0 = M.daypool.filter((id) => { const x = setOf(id); return x && (x.d === 'könnyű' || x.d === 'közepes'); }), USED = M.daypool.slice(0, 3);
  const EASYPOOL = [...EASY0.filter((id) => !USED.includes(id)), ...EASY0.filter((id) => USED.includes(id))]; // az 1–3. forduló listái a sor végére
  // Ádám (2026-12-14): a napi lista mindig a teljes 2000–2026-os időszakot nézze, ezért az 5. fordulótól nincsenek évtizedre szűkített listák (…_d00/_d10/_d20, tr_d2000…)
  const FULLPOOL = EASYPOOL.filter((id) => !/_d(00|10|20|20[0-2]0)$/.test(id));
  const daySet = () => round >= 5 ? setOf(FULLPOOL[(round - 5) % FULLPOOL.length]) : round === 4 ? setOf(EASYPOOL[0]) : setOf(M.daypool[((round - 1) % M.daypool.length + M.daypool.length) % M.daypool.length]);
  const myDay = () => { const m = getMe(); return (m && m.days && m.days[DK]) || LS.get('trday', {})[DK] || null; };
  function daySave(done) {
    const o = S.xt, v = { id: o.id, d: dayKey, p: score(o), f: o.found.slice(), m: o.miss, h: o.h || {}, done: !!done };
    const l = LS.get('trday', {}); l[DK] = v; LS.set('trday', l);
    const m = getMe(); if (m) { const days = Object.assign({}, m.days || {}); days[DK] = v; saveMe({ days }); }
  }
  function dayBoard() {
    return getEveryone().filter((p) => p.nick && p.days && p.days[DK] && p.days[DK].done)
      .map((p) => ({ id: p.id, me: p.id === getUid(), nick: p.nick, p: p.days[DK].p || 0, m: p.days[DK].m || 0 }))
      .sort((a, b) => b.p - a.p || a.m - b.m);
  }
  function ligaCard(from = '') {
    const s = daySet(), v = myDay(), n = cnt(s);
    const st = v && v.done ? `kész: <b>${fp(v.p)}/${n}</b>` : v ? 'Folytatás' : 'Kezdés';
    const bd = dbOn() && !from ? dayBoard().slice(0, 3) : []; // a saját bajnokságban nem a nyílt tabella top 3-a látszik
    return `<div class="card"><div class="meta"><h3>Átigazolások · mai lista</h3></div><p class="note" style="margin:2px 0 0">Mindenkinek ugyanaz a TOP 10, naponta egyszer.</p>
    <button class="card mode" data-xact="day"${from ? ` data-from="${from}"` : ''} style="margin:6px 0 0"><span class="tag g">${round}. forduló</span><h3>${esc(s.title)}</h3><p style="margin-top:2px">${esc(s.sub)}</p>${s.per ? `<p class="per" style="margin:2px 0 0">${ic('clock', 15)} ${esc(s.per)}</p>` : ''}<p style="margin-top:4px;color:var(--tx)">${st}</p></button>
    ${bd.length ? `<ul class="feed">${bd.map((x, i) => `<li class="${x.me ? 'me' : ''}"><span>${i + 1}. <b>${esc(X.dispNick ? X.dispNick(x.id, x.nick) : x.nick)}</b></span><span class="fr"><b>${fp(x.p)}</b>/${n}</span></li>`).join('')}</ul>` : ''}</div>`;
  }

  /* ---------- 1–2. TOP 10 listák ---------- */
  const POSN = [['kapus', 'Kapusok'], ['középhátvéd', 'Középhátvédek'], ['szélső hátvéd', 'Szélső hátvédek'], ['középpályás', 'Középpályások'], ['szélső', 'Szélsők'], ['középcsatár', 'Középcsatárok']];
  function setBtn(s, b) {
    const today = !(myDay() && myDay().done) && daySet().id === s.id;
    return `<button class="card mode" ${today ? 'data-xact="day"' : `data-xset="${esc(s.id)}"`}><h3>${esc(s.title)}</h3><p>${esc(s.sub)}${s.per ? ` · <span class="per">${ic('clock', 15)} ${esc(s.per)}</span>` : ''}</p><p>${today ? 'Ma ez a Bajnokság listája, előbb ott játszd le.' : `${esc(s.d)}${b[s.id] != null ? ` · legjobb: ${b[s.id]}/${cnt(s)}` : ''}${cnt(s) > 10 ? ' · holtverseny miatt több név' : ''}`}</p></button>`;
  }
  function vList(kind) {
    const b = best(), tab = kind === 'tr' ? (S.trTab || 'klub') : 'nat';
    const title = kind === 'tr' ? 'Legdrágább átigazolások' : 'Légiósok';
    const today = (s) => !(myDay() && myDay().done) && daySet().id === s.id;
    const item = (s, g) => ({ id: s.id, g, played: b[s.id] != null, skip: today(s), t: s.title + ' ' + s.sub, html: setBtn(s, b) });
    const LVG = LV.map((l) => [l, l.charAt(0).toUpperCase() + l.slice(1)]);
    let body;
    if (tab === 'poszt') body = picker('tp', POSN.map(([p, t]) => [p, t]), M.tp.map((s) => item(s, s.rows[0].po)), 'Vagy keress: bajnokság, évtized');
    else if (tab === 'klub') body = picker('tr', LVG.filter(([l]) => M.tr.some((s) => s.d === l)), M.tr.map((s) => item(s, s.d)), 'Vagy keress: klub, bajnokság, ország');
    else body = picker('nat', LVG.filter(([l]) => M.nat.some((s) => s.d === l)), M.nat.map((s) => item(s, s.d)), 'Vagy keress: ország, bajnokság');
    return `${top(title, 'train')}<p class="note" style="margin-top:0">${kind === 'tr' ? 'Találd ki a 10 legdrágább igazolást!' : 'Egy nemzet játékosai egy bajnokságban: ki szerezte a legtöbb gólt, ki játszott a legtöbbet?'}</p>
    ${kind === 'tr' ? `<div class="tabs" role="group" aria-label="Lista fajtája"><button data-xact="trtab" data-v="klub" aria-pressed="${tab === 'klub'}">Klubok, bajnokságok</button><button data-xact="trtab" data-v="poszt" aria-pressed="${tab === 'poszt'}">Posztonként</button></div>` : ''}
    ${body}`;
  }

  function detail(s, r) {
    if (isTr(s)) return `${esc(r.from)} → ${esc(r.to)} · ${r.y}${r.a ? `<span class="flag">${esc(r.a)}</span>` : ''}`;
    return `${esc(r.c)}${r.a ? `<span class="flag">${esc(r.a)}</span>` : ''}`;
  }
  const valOf = (s, r) => isTr(s) ? fee(r.fee) : `${r.v} ${s.stat}`;
  function vTop() {
    const o = S.xt, s = setOf(o.id), over = o.gave || o.found.length === new Set(s.rows.map((r) => r.n)).size;
    const names = [...new Set(s.rows.map((r) => r.n))];
    const back = o.daily ? (S.from || 'myl') : isTr(s) ? 'xTrL' : 'xNatL';
    const bd = o.daily && over && dbOn() && S.from !== 'lgTab' ? dayBoard() : []; // bajnokságból indítva a bajnokság saját tabellája a mérvadó, ne a nyílt
    const end = o.daily
      ? `<div class="card" style="text-align:center"><div class="score">${fp(score(o))}<span style="color:var(--mu);font-size:36px">/${names.length}</span></div><div class="row" style="margin-top:12px"><button class="btn y" data-xact="dayshare">Megosztás</button><button class="btn o" data-go="${S.from || 'home'}">${S.from === 'lgTab' ? 'Vissza a bajnokságba' : 'Vissza'}</button></div><p class="msg ${S.mk}" role="status">${esc(S.msg)}</p></div>
        ${bd.length ? `<div class="card"><h3>Mai tabella</h3><table><thead><tr><th>#</th><th>Játékos</th><th class="n">Pont</th></tr></thead><tbody>${bd.map((x, i) => `<tr class="${x.me ? 'me' : ''}"><td>${i + 1}.</td><td>${esc(x.nick)}</td><td class="n">${fp(x.p)}</td></tr>`).join('')}</tbody></table></div>` : ''}`
      : `<div class="card" style="text-align:center"><div class="score">${fp(score(o))}<span style="color:var(--mu);font-size:36px">/${names.length}</span></div><div class="row" style="margin-top:12px"><button class="btn" data-xset="${esc(s.id)}">Újra</button><button class="btn o" data-go="${back}">Másik lista</button></div><div class="row" style="margin-top:10px">${shareBtn({ mode: isTr(s) ? 'Átigazolások' : 'Légiósok', sub: s.title, score: fp(score(o)), max: names.length })}</div></div>`;
    return `${top(o.daily ? 'Átigazolások' : isTr(s) ? 'Átigazolások' : 'Légiósok', back)}<h2 style="margin:-6px 0 4px">${esc(s.title)}</h2><p style="margin:0 0 6px;color:var(--mu)">${o.daily ? `Napi kihívás · ${round}. forduló · ` : ''}${esc(s.sub)}</p>${s.per ? `<p class="per">⏱ ${esc(s.per)}</p>` : ''}
    ${over ? end : inputBlock('Kit tippelsz?', o.daily ? '' : 'Tipp')}
    ${over || hCount(o) >= MAXH ? '' : `<p class="note hnote">${ic('hint', 16)} = kezdőbetűk, ${MAXH - hCount(o)} maradt</p>`}
    <ul class="slots">${s.rows.map((r) => { const hit = o.found.includes(r.n), show = hit || over;
      return `<li class="${hit ? 'hit' : show ? 'gave' : ''}${S.newHit === r.n ? ' new' : ''}"><span class="rk">${r.r}.</span><span class="nm">${show ? `${esc(r.n)}<span class="sub">${detail(s, r)}</span>` : `<span class="hid">• • • • •</span>${hintCell(s, r, o, over)}`}</span><span class="tt">${valOf(s, r)}</span></li>`; }).join('')}</ul>
    ${over ? `<p class="note">${esc(s.note)}</p>` : `<div class="row" style="margin-top:14px"><button class="btn o" data-xact="give">${S.sure === 'give' ? 'Biztosan? Lezárom' : 'Lista lezárása'}</button></div>`}`;
  }
  function topSave() {
    const o = S.xt, ss = setOf(o.id), mx = ss ? cnt(ss) : 10;
    if (!o.rid) o.rid = Date.now().toString(36);
    X.xp && X.xp(o.daily ? { kind: 'day', key: 'day:' + o.id + ':' + dayKey, daily: true, score: score(o), max: mx } : { kind: 'top', key: 'top:' + o.id + ':' + o.rid, rep: ['set:' + o.id], score: score(o), max: mx });
    if (o.daily) return daySave(true);
    const b = best();
    if (b[o.id] == null || score(o) > b[o.id]) { if (b[o.id] != null) S.newRec = { was: b[o.id], now: score(o), max: mx }; b[o.id] = score(o); LS.set('solo', b); saveMe({ solo: b }); }
  }
  function topGuess(text) {
    const o = S.xt, s = setOf(o.id), names = [...new Set(s.rows.map((r) => r.n))];
    const m = match(text, [...names.filter((n) => !o.found.includes(n)), ...(s.next || [])]);
    S.input = '';
    if (m.none) { S.msg = 'Ezt a nevet nem ismerem. Válassz a javaslatokból.'; S.mk = 'mu'; S.input = text; return render(); }
    if (m.ambiguous) { S.msg = 'Több játékosra is illik. Írd be a teljes nevet.'; S.mk = 'mu'; S.input = text; return render(); }
    if (o.found.includes(m.name)) { S.msg = `${m.name} már megvan.`; S.mk = 'mu'; return render(); }
    const rows = s.rows.filter((r) => r.n === m.name);
    if (rows.length) {
      o.found.push(m.name); S.newHit = m.name; const done = o.found.length === names.length; S.fx = done ? 'party' : 'hit';
      S.msg = `Talált! ${rows.map((r) => `${r.r}. ${m.name} – ${valOf(s, r)}`).join(', ')}`; S.mk = 'ok';
      if (done) topSave(); else if (o.daily) daySave(false);
      return render();
    }
    o.miss++; S.fx = 'miss'; S.mk = 'er';
    S.msg = `Haver, ez kapufa lett! ${m.name} nincs a listán.`;
    if (o.daily) daySave(false);
    render();
  }
  function startDay() {
    const s = daySet(), v = myDay();
    S.xt = { id: s.id, found: v ? (v.f || []).slice() : [], miss: v ? v.m || 0 : 0, h: v && v.h ? JSON.parse(JSON.stringify(v.h)) : {}, gave: !!(v && v.done), daily: true };
    if (v && v.done && S.xt.found.length < cnt(s)) S.xt.gave = true;
    S.msg = ''; S.input = ''; go('xTop');
  }

  /* ---------- 9. Klubok kezdőbetű szerint ---------- */
  const AB = M.abc, CL = AB.clubs;
  const PRE = new Set(['fc', 'ac', 'as', 'sc', 'sv', 'tsg', 'vfb', 'rb', '1']);
  const cnorm = (t) => norm(t).split(' ').filter((w) => !PRE.has(w)).join(' ');
  const CKEYS = CL.map((c) => [cnorm(c.n), norm(c.n), ...c.al.map(norm)]);
  const lev = (a, b) => { const d = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let p = d[0]; d[0] = i; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } } return d[b.length]; };
  function clubOf(text) {
    const q = norm(text), qc = cnorm(text); if (!q) return [];
    let hit = CL.map((_, i) => i).filter((i) => CKEYS[i].includes(q) || CKEYS[i].includes(qc));
    if (!hit.length) hit = CL.map((_, i) => i).filter((i) => CKEYS[i].some((k) => k.length >= 5 && lev(qc || q, k) <= (k.length > 8 ? 2 : 1)));
    return hit;
  }
  const LGF = { 'Premier League': '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'La Liga': '🇪🇸', 'Serie A': '🇮🇹', 'Bundesliga': '🇩🇪', 'Ligue 1': '🇫🇷' };
  function vAbcL() {
    const b = best();
    const grid = (L) => `<div class="lvgrid" style="grid-template-columns:repeat(4,1fr)">${L.map((s) => `<button class="lvb${b[s.id] === s.ix.length ? ' done' : ''}" style="min-height:64px;align-items:center" data-xact="abc" data-v="${esc(s.id)}"><span class="lvn" style="font:800 24px var(--f-d),sans-serif">${esc(s.letter)}</span><span class="lvs"><small>${b[s.id] != null ? `${b[s.id]}/${s.ix.length}` : `${s.ix.length} klub`}</small></span></button>`).join('')}</div>`;
    return `${top('Klubok A-tól Z-ig', 'train')}<p class="note" style="margin-top:0">Sorold fel a betűvel kezdődő klubokat a top 5 bajnokságból.</p>
    <h3 style="margin:18px 0 6px">Mind az öt bajnokság</h3>${grid(AB.sets.filter((s) => !s.lg))}
    ${Object.keys(LGF).map((lg) => `<h3 style="margin:18px 0 6px">${LGF[lg]} ${esc(lg)}</h3>${grid(AB.sets.filter((s) => s.lg === lg))}`).join('')}`;
  }
  function vAbc() {
    const o = S.ab, s = AB.sets.find((x) => x.id === o.id), over = o.gave || o.found.length === s.ix.length;
    return `${top('Betűre', 'xAbcL')}<h2 style="margin:-6px 0 4px">„${esc(s.letter)}” betűs klubok</h2><p style="margin:0 0 6px;color:var(--mu)">${s.lg ? `${LGF[s.lg]} ${esc(s.lg)}` : 'Premier League, La Liga, Serie A, Bundesliga, Ligue 1'}</p>
    ${over ? `<div class="card" style="text-align:center"><div class="score">${o.found.length}<span style="color:var(--mu);font-size:36px">/${s.ix.length}</span></div><div class="row" style="margin-top:12px"><button class="btn" data-xact="abc" data-v="${esc(s.id)}">Újra</button><button class="btn o" data-go="xAbcL">Másik betű</button></div><div class="row" style="margin-top:10px">${shareBtn({ mode: 'Klubok A-tól Z-ig', sub: `„${s.letter}” betű${s.lg ? ' · ' + s.lg : ''}`, score: o.found.length, max: s.ix.length })}</div></div>` : inputBlock('Melyik klubra gondolsz?', 'Tipp', 'club')}
    <table style="margin-top:12px"><thead><tr><th>Klub</th><th>Ország</th><th>Bajnokság</th></tr></thead><tbody>${s.ix.map((i) => { const c = CL[i], hit = o.found.includes(i), show = hit || over;
      return `<tr class="${hit ? 'me' : ''}"><td>${show ? `${hit ? '✓ ' : ''}${esc(c.n)}` : '<span class="hid">• • • • •</span>'}</td><td>${show ? `${c.f} ${esc(c.c)}` : ''}</td><td>${show ? esc(c.lg) : ''}</td></tr>`; }).join('')}</tbody></table>
    ${over ? '' : `<div class="row" style="margin-top:14px"><button class="btn o" data-xact="abcgive">${S.sure === 'abcgive' ? 'Biztosan? Lezárom' : 'Lista lezárása'}</button></div>`}`;
  }
  function abcSave() { const o = S.ab, b = best(); if (!o.rid) { o.rid = Date.now().toString(36); const st = AB.sets.find((x) => x.id === o.id); X.xp && X.xp({ kind: 'abc', key: 'abc:' + o.id + ':' + o.rid, rep: ['abc:' + o.id], score: o.found.length, max: st ? st.ix.length : 1 }); } if (b[o.id] == null || o.found.length > b[o.id]) { if (b[o.id] != null) S.newRec = { was: b[o.id], now: o.found.length, max: (AB.sets.find((x) => x.id === o.id) || { ix: [] }).ix.length }; b[o.id] = o.found.length; LS.set('solo', b); saveMe({ solo: b }); } }
  function abcGuess(text) {
    const o = S.ab, s = AB.sets.find((x) => x.id === o.id), h = clubOf(text);
    S.input = '';
    if (!h.length) { S.msg = 'Ilyen klubot nem találok a top 5 bajnokság idei csapatai között.'; S.mk = 'mu'; S.input = text; return render(); }
    const inSet = h.filter((i) => s.ix.includes(i));
    if (!inSet.length) { o.miss++; S.fx = 'miss'; S.mk = 'er'; S.msg = 'Haver, ez kapufa lett! Ez a klub nincs a listán.'; return render(); }
    const nw = inSet.filter((i) => !o.found.includes(i));
    if (!nw.length) { S.msg = `${CL[inSet[0]].n} már megvan.`; S.mk = 'mu'; return render(); }
    if (nw.length > 1) { S.msg = 'Több klubra is illik. Írd be pontosabban.'; S.mk = 'mu'; S.input = text; return render(); }
    o.found.push(nw[0]); const done = o.found.length === s.ix.length; S.fx = done ? 'party' : 'hit';
    S.msg = ''; S.mk = ''; if (done) abcSave(); render();
  }

  /* ---------- 10. Feleletválasztós kvíz ---------- */
  const MC = M.mc, MCT = M.mct || {}, ABCD = ['A', 'B', 'C', 'D'];
  // témakvízek (Ádám, 2026-12-13): kulcs „téma|szint”, pl. „bl|közepes”; az általános kvíz kulcsa csak a szint
  const mcL = (key) => { const [t, l] = key.includes('|') ? key.split('|') : [null, key]; return t ? MCT[t].lv[l] : MC[l]; };
  const mcId = (key) => { const [t, l] = key.includes('|') ? key.split('|') : [null, key]; return 'mc_' + (t ? t + '_' : '') + LVID[l]; };
  const mcLv = (key) => (key.includes('|') ? key.split('|')[1] : key);
  const mcTitle = (key) => (key.includes('|') ? MCT[key.split('|')[0]].name + ' kvíz' : 'Feleletválasztós kvíz');
  const themeCards = () => { const b = best(); return Object.entries(MCT).map(([t, x]) => `<h3 style="margin:18px 0 4px">${esc(x.name)}</h3><p class="note" style="margin:0 0 4px">${esc(x.sub)}</p>${Object.keys(x.lv).map((l) => `<button class="card mode" data-xact="mc" data-v="${esc(t + '|' + l)}"><span class="tag">${esc(l)}</span><p style="margin-top:2px">${b[mcId(t + '|' + l)] != null ? `legjobb: ${b[mcId(t + '|' + l)]} pont` : 'Kezdés'}</p></button>`).join('')}`).join(''); };
  function vMcL() {
    const b = best();
    return `${top('Feleletválasztós kvíz', 'train')}<p class="note" style="margin-top:0">Négy válaszból egy a helyes.</p>
    <h3 style="margin:6px 0 4px">Vegyes</h3>${LV.map((l) => `<button class="card mode" data-xact="mc" data-v="${esc(l)}"><span class="tag">${esc(l)}</span><p style="margin-top:2px">${b['mc_' + LVID[l]] != null ? `legjobb: ${b['mc_' + LVID[l]]} pont` : 'Kezdés'}</p></button>`).join('')}${themeCards()}`;
  }
  function mcStart(lv) {
    const QL = mcL(lv), qs = pick.pick('mc_' + lv, QL, 10, (q) => q.q).map((q) => { const i = QL.indexOf(q), opts = shuffle([q.a, ...q.w]); return { i, opts, ok: opts.indexOf(q.a) }; });
    S.mc = { lv, qs, qi: 0, pick: null, res: [] }; S.msg = ''; go('xMc');
  }
  function vMc() {
    const o = S.mc, L = mcL(o.lv), T = mcTitle(o.lv), LVN = mcLv(o.lv);
    if (o.qi >= o.qs.length) { const pts = o.res.filter(Boolean).length;
      return `${top(T, 'xMcL')}<div class="card" style="text-align:center"><div class="score"><span data-count="${pts}">${pts}</span><span style="color:var(--mu);font-size:36px">/10</span></div><p class="note" style="margin:4px 0 12px">${esc(LVN)} · ${o.res.map((x) => (x ? '🟩' : '🟥')).join('')}</p>
      <div class="row"><button class="btn" data-xact="mc" data-v="${esc(o.lv)}">Új kör</button><button class="btn o" data-go="xMcL">Másik szint</button></div><div class="row" style="margin-top:10px">${shareBtn({ mode: T, sub: LVN, score: pts, max: 10, sq: o.res.map((x) => (x ? 'ok' : 'er')) })}</div></div>
      <ul class="res card">${o.qs.map((x, n) => `<li><span>${esc(L[x.i].q)}<span class="sub">${esc(L[x.i].a)}</span></span><b>${o.res[n] ? '✓' : '✗'}</b></li>`).join('')}</ul>`; }
    const x = o.qs[o.qi], q = L[x.i], done = o.pick != null;
    return `${top(T, 'xMcL')}<div class="cnt"><span>${esc(LVN)}</span><span><b>${o.qi + 1}</b>/10</span></div>
    <div class="card"><h3 style="margin:0">${esc(q.q)}</h3></div>
    <div style="display:grid;gap:8px;margin-top:10px">${x.opts.map((t, k) => { const cls = !done ? 'o' : k === x.ok ? 'mcok' : k === o.pick ? 'mcer' : 'o';
      return `<button class="btn ${cls}" style="justify-content:flex-start;text-align:left" data-xact="mcpick" data-v="${k}"${done ? ' disabled' : ''}><b style="margin-right:10px">${ABCD[k]})</b>${esc(t)}</button>`; }).join('')}</div>
    ${done ? `<p class="msg ${o.pick === x.ok ? 'ok' : 'er'}" role="status">${o.pick === x.ok ? 'Helyes!' : `Nem, a helyes válasz: ${ABCD[x.ok]}) ${esc(q.a)}.`} ${esc(q.x)}</p><div class="row"><button class="btn" data-xact="mcnext">${o.qi === 9 ? 'Eredmény' : 'Következő'}</button></div>` : ''}`;
  }
  function mcPick(k) {
    const o = S.mc; if (o.pick != null) return; const x = o.qs[o.qi];
    o.pick = k; o.res.push(k === x.ok); S.fx = k === x.ok ? 'hit' : 'miss'; render();
  }
  function mcNext() {
    const o = S.mc; o.qi++; o.pick = null;
    if (o.qi >= o.qs.length) { const pts = o.res.filter(Boolean).length, id = mcId(o.lv), b = best(); X.xp && X.xp({ kind: 'mc', key: 'mc:' + id + ':' + Date.now(), rep: o.qs.map((q) => 'mc:' + o.lv + ':' + q.i), score: pts, max: o.qs.length }); if (b[id] == null || pts > b[id]) { if (b[id] != null) S.newRec = { was: b[id], now: pts, max: o.qs.length }; b[id] = pts; LS.set('solo', b); saveMe({ solo: b }); } if (pts >= 8) S.fx = 'party'; }
    render();
  }

  const api = {
    themeCards, themeIds: () => Object.entries(MCT).flatMap(([t, x]) => Object.keys(x.lv).map((l) => [mcId(t + '|' + l), `${x.name} kvíz · ${l}`])),
    names: M.names,
    ligaCard,
    /* félbehagyott játék a főoldal „Folytatod?” sorához (Ádám, 2026-12-14); a napi lista nem ide tartozik, az a szerveren van */
    resume(k, o) {
      if (!o) return null;
      if (k === 'xt') { if (o.daily) return null; const s = setOf(o.id); if (!s) return null; const n = cnt(s), tr = isTr(s);
        return { v: 'xTop', end: o.gave || o.found.length >= n, t: s.title, s: tr ? 'Átigazolások' : 'Légiósok', p: o.found.length + '/' + n, f: o.found.length / n, c: tr ? 'bl' : 'or', i: tr ? 'shuffle' : 'ball' }; }
      if (k === 'ab') { const s = AB.sets.find((x) => x.id === o.id); if (!s) return null; const n = s.ix.length;
        return { v: 'xAbc', end: o.gave || o.found.length >= n, t: `„${s.letter}” betűs klubok`, s: 'Klubok A-tól Z-ig', p: o.found.length + '/' + n, f: o.found.length / n, c: 'or', i: 'target' }; }
      if (k === 'mc') { const n = o.qs.length;
        return { v: 'xMc', end: o.qi >= n, t: mcTitle(o.lv).replace('Feleletválasztós kvíz', 'Kvíz'), s: 'Egyedül · ' + mcLv(o.lv), p: Math.min(o.qi + 1, n) + '/' + n, f: o.qi / n, c: 'or', i: 'help' }; }
      return null;
    },
    dayRow() { const s = daySet(), v = myDay(), n = cnt(s); return { t: 'Átigazolások', s: s.title, n, p: v && v.done ? Number(v.p) || 0 : 0, st: v && v.done ? `${fp(v.p)}/${n}` : v ? 'folyamatban' : '', done: !!(v && v.done), go: !(v && v.done) }; },
    dayStatus() { const v = myDay(); return v && v.done ? `kész (${fp(v.p)}/${cnt(daySet())})` : v ? 'folyamatban' : 'hátra van'; },
    views: { xTrL: () => vList('tr'), xNatL: () => vList('nat'), xTop: vTop, xAbcL: vAbcL, xAbc: vAbc, xMcL: vMcL, xMc: vMc },
    guess(view, text) {
      if (view === 'xTop') { topGuess(text); return true; }
      if (view === 'xAbc') { abcGuess(text); return true; }
      return false;
    },
    click(b) {
      const ds = b.dataset;
      if (ds.xset && S.xt && S.xt.id === ds.xset && !(api.resume('xt', S.xt) || { end: true }).end) { S.hOpen = null; S.msg = ''; go('xTop'); return true; }
      if (ds.xset) { S.xt = { id: ds.xset, found: [], miss: 0, h: {}, gave: false }; S.hOpen = null; S.msg = ''; go('xTop'); return true; }
      const a = ds.xact; if (!a) return false;
      if ((a === 'give' || a === 'abcgive') && S.sure !== a) { S.sure = a; render(); return true; }
      S.sure = null;
      if (a === 'hint') { const o = S.xt; if (!o.h) o.h = {}; if (hCount(o) < MAXH) { o.h[ds.v] = ['i']; if (o.daily) daySave(false); } render(); return true; }
      if (a === 'dayshare') { const s = daySet(), v = myDay(); shareText(`Kapufa · Átigazolások · ${round}. forduló · ${s.title}: ${v ? fp(v.p) : 0}/${cnt(s)}\nJátssz te is: ${appUrl()}`, { mode: 'Átigazolások', sub: `${round}. forduló · ${s.title}`, score: v ? fp(v.p) : 0, max: cnt(s) }); }
      if (a === 'give') { S.xt.gave = true; topSave(); S.msg = ''; render(); }
      if (a === 'day') startDay();
      if (a === 'trtab') { S.trTab = ds.v; render(); }
      if (a === 'abc' && S.ab && S.ab.id === ds.v && !(api.resume('ab', S.ab) || { end: true }).end) { S.msg = ''; S.input = ''; go('xAbc'); return true; }
      if (a === 'abc') { S.ab = { id: ds.v, found: [], miss: 0, gave: false }; S.msg = ''; S.input = ''; go('xAbc'); }
      if (a === 'abcgive') { S.ab.gave = true; abcSave(); S.msg = ''; render(); }
      if (a === 'mc' && S.mc && S.mc.lv === ds.v && S.mc.qi < S.mc.qs.length) { S.msg = ''; go('xMc'); return true; }
      if (a === 'mc') mcStart(ds.v);
      if (a === 'mcpick') mcPick(+ds.v);
      if (a === 'mcnext') mcNext();
      return true;
    },
  };
  return api;
}
