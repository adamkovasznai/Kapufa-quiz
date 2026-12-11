// Kapufa – négy új mód (2026-12-11, Ádám jóváhagyásával):
//  1) Legdrágább átigazolások TOP 10, 2) Nemzetiség TOP 10 egy bajnokságban  → Edzés, kitalálós lista
//  3) All-time klub álomcsapat-párbaj, 4) Válogatott korszak-összehasonlítás → Párbajok, posztonkénti szavazás
// A motor (engine.js) adja a közös segédfüggvényeket; ez a fájl csak nézeteket és eseménykezelőket ad vissza.
/* eslint-disable */
export function makeModes(X, M) {
  const { esc, top, inputBlock, match, render, go, S, saveMe, getMe, getEveryone, getUid, LS, dbOn } = X;
  const best = () => Object.assign({}, LS.get('solo', {}), (getMe() && getMe().solo) || {});
  const LV = ['könnyű', 'közepes', 'nehéz', 'hardcore'];
  const SETS = [...M.tr, ...M.nat];
  const setOf = (id) => SETS.find((s) => s.id === id);
  const fee = (x) => '€' + (Number.isInteger(x) ? x : x.toFixed(1).replace('.', ',')) + ' M';

  /* ---------- 1–2. TOP 10 listák ---------- */
  function vList(kind) {
    const L = kind === 'tr' ? M.tr : M.nat, b = best();
    const title = kind === 'tr' ? 'Legdrágább átigazolások' : 'Nemzetiség TOP 10';
    const intro = kind === 'tr'
      ? 'Találd ki a TOP 10 legdrágább átigazolást! Transfermarkt-összegek, euróban, 1992-től 2026 januárjáig.'
      : 'Egy nemzet játékosai egy bajnokságban: ki szerezte a legtöbb gólt, ki játszotta a legtöbb meccset?';
    return `${top(title, 'train')}<p class="note" style="margin-top:0">${esc(intro)}</p>
    ${LV.map((d) => { const g = L.filter((s) => s.d === d); return g.length ? `<h3 style="margin:18px 0 4px">${esc(d)}</h3>` + g.map((s) => `<button class="card mode" data-xset="${esc(s.id)}"><h3>${esc(s.title)}</h3><p>${esc(s.sub)}</p><p>${b[s.id] != null ? `Legjobb: ${b[s.id]}/${s.rows.length}` : `${s.rows.length} név a listán`}</p></button>`).join('') : ''; }).join('')}`;
  }
  function detail(s, r) {
    if (s.id.startsWith('tr_')) return `${esc(r.from)} → ${esc(r.to)} · ${r.y}`;
    return `${esc(r.c)}${r.a ? `<span class="flag">${esc(r.a)}</span>` : ''}`;
  }
  const valOf = (s, r) => s.id.startsWith('tr_') ? fee(r.fee) : `${r.v} ${s.stat}`;
  function vTop() {
    const o = S.xt, s = setOf(o.id), over = o.gave || o.found.length === s.rows.length;
    const names = [...new Set(s.rows.map((r) => r.n))];
    return `${top('', s.id.startsWith('tr_') ? 'xTrL' : 'xNatL')}<h2 style="margin:-6px 0 4px">${esc(s.title)}</h2><p style="margin:0 0 6px;color:var(--mu)">${esc(s.sub)}</p>
    <div class="cnt"><span>Eltalálva: <b>${o.found.length}/${names.length}</b></span><span>Mellé: <b>${o.miss}</b></span></div>
    ${over ? '' : inputBlock('Kit tippelsz?', 'Tipp')}
    ${over ? `<div class="card" style="text-align:center"><div class="score">${o.found.length}<span style="color:var(--mu);font-size:36px">/${names.length}</span></div><p class="note" style="margin:6px 0 12px">${o.miss} mellétipp</p><div class="row"><button class="btn" data-xset="${esc(s.id)}">Újra</button><button class="btn o" data-go="${s.id.startsWith('tr_') ? 'xTrL' : 'xNatL'}">Másik lista</button></div></div>` : ''}
    <ul class="slots">${s.rows.map((r) => { const hit = o.found.includes(r.n), show = hit || over;
      return `<li class="${hit ? 'hit' : show ? 'gave' : ''}${S.newHit === r.n ? ' new' : ''}"><span class="rk">${r.r}.</span><span class="nm">${show ? `${esc(r.n)}<span class="sub">${detail(s, r)}</span>` : '<span class="hid">• • • • •</span>'}</span><span class="tt">${valOf(s, r)}</span></li>`; }).join('')}</ul>
    ${over ? `<p class="note">${esc(s.note)}</p>` : `<div class="row" style="margin-top:14px"><button class="btn o" data-xact="give">Feladom</button></div><p class="note">${esc(s.note)}</p>`}`;
  }
  function topSave() {
    const o = S.xt, b = best();
    if (b[o.id] == null || o.found.length > b[o.id]) { b[o.id] = o.found.length; LS.set('solo', b); saveMe({ solo: b }); }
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
      if (done) topSave(); return render();
    }
    o.miss++; S.fx = 'miss'; S.mk = 'er';
    S.msg = (s.next || []).includes(m.name) ? `${m.name}: közel jártál, de nincs bent a TOP 10-ben.` : `${m.name} nincs a listán.`;
    render();
  }

  /* ---------- 3–4. Párbajok ---------- */
  const isNt = (id) => id.startsWith('nt_');
  const duelOf = (id) => (isNt(id) ? M.ntd : M.cld).find((d) => d.id === id);
  const teamOf = (id, side) => { const d = duelOf(id); return (isNt(id) ? M.nt : M.cl)[d[side]]; };
  const myVotes = () => (best().duel || {});
  function allVotes(id) { return getEveryone().map((p) => p.solo && p.solo.duel && p.solo.duel[id]).filter((v) => v && v.p); }
  const tname = (t) => (t.f ? t.f + ' ' : '') + t.t;
  function vDuelL() {
    const mv = myVotes();
    const card = (d) => { const a = teamOf(d.id, 'a'), b = teamOf(d.id, 'b'), n = allVotes(d.id).length;
      return `<button class="card mode" data-xduel="${esc(d.id)}"><h3>${esc(tname(a))} – ${esc(tname(b))}</h3><p>${mv[d.id] ? 'Már szavaztál · ' : ''}${n} szavazat eddig</p></button>`; };
    return `${top('Párbajok', 'liga')}<p class="note" style="margin-top:0">Posztonként szavazol, ki a jobb, és tippelsz eredményt. Utána látod, mit szavaztak a haverok, és mi a Kapufa tippje.</p>
    <h3 style="margin:18px 0 4px">Klub álomcsapatok · 1990–2026</h3>${M.cld.map(card).join('')}
    <h3 style="margin:22px 0 4px">Válogatottak · döntős kezdőcsapatok</h3>${M.ntd.map(card).join('')}`;
  }
  function vDuel() {
    const id = S.xd.id, d = duelOf(id), A = teamOf(id, 'a'), B = teamOf(id, 'b'), nt = isNt(id);
    const mine = myVotes()[id], edit = S.xd.edit || !mine, pick = S.xd.p, n = A.xi.length;
    const V = allVotes(id), share = (i, side) => V.length ? Math.round(100 * V.filter((v) => v.p[i] === side).length / V.length) : 0;
    const cell = (t, i, side) => { const pl = i < n ? t.xi[i] : { p: 'EDZŐ', n: t.coach }; const on = (edit ? pick[i] : mine.p[i]) === side;
      const cap = nt && t.cap === pl.n ? ' (k)' : '';
      return edit
        ? `<button class="btn o duo${on ? ' on' : ''}" data-xpick="${i}${side}" aria-pressed="${on}"><span class="ps">${esc(pl.p)}</span>${esc(pl.n)}${cap}</button>`
        : `<div class="duo st${on ? ' on' : ''}"><span class="ps">${esc(pl.p)}</span>${esc(pl.n)}${cap}<span class="sub">${V.length ? `haverok: ${share(i, side)}%` : ''}</span></div>`; };
    const rows = [...Array(n + 1).keys()].map((i) => `<div class="drow">${cell(A, i, 'a')}${cell(B, i, 'b')}</div>`).join('');
    const ready = pick.filter(Boolean).length === n + 1 && S.xd.t;
    const tbtn = (v, l) => `<button class="btn o sm${S.xd.t === v ? ' on' : ''}" data-xtip="${v}" aria-pressed="${S.xd.t === v}">${esc(l)}</button>`;
    const tipTxt = { a: A.t + ' nyer', d: 'döntetlen', b: B.t + ' nyer' };
    const head = `<div class="drow dh"><div><b>${esc(tname(A))}</b><span class="sub">${esc(nt ? A.ev : 'Álomcsapat, ' + A.form)}${nt ? ' · ' + esc(A.form) : ''}</span></div><div><b>${esc(tname(B))}</b><span class="sub">${esc(nt ? B.ev : 'Álomcsapat, ' + B.form)}${nt ? ' · ' + esc(B.form) : ''}</span></div></div>`;
    const bench = `<div class="drow bench"><div><span class="ps">KISPAD</span>${A.bench.map(esc).join(', ')}</div><div><span class="ps">KISPAD</span>${B.bench.map(esc).join(', ')}</div></div>`;
    if (edit) return `${top(nt ? 'Válogatott-párbaj' : 'Álomcsapat-párbaj', 'xDuelL')}${head}
      <p class="note" style="margin:0 0 8px">Koppints posztonként arra, aki szerinted jobb (az edzőt is).${nt ? ' (k) = csapatkapitány a döntőben.' : ''}</p>
      <div class="duel">${rows}${bench}</div>
      <h3 style="margin:18px 0 8px">Ki nyerné a meccset?</h3><div class="row">${tbtn('a', A.t)}${tbtn('d', 'Döntetlen')}${tbtn('b', B.t)}</div>
      <div class="row" style="margin-top:14px"><button class="btn w" data-xact="vote"${ready ? '' : ' disabled'}>${ready ? 'Szavazok' : `Még ${n + 1 - pick.filter(Boolean).length} poszt${S.xd.t ? '' : ' és az eredmény'}`}</button></div>
      <p class="note">${esc(nt ? M.ntnote : M.clnote)}</p>`;
    const myA = mine.p.filter((x) => x === 'a').length, tv = (v) => V.length ? Math.round(100 * V.filter((x) => x.t === v).length / V.length) : 0;
    return `${top(nt ? 'Válogatott-párbaj' : 'Álomcsapat-párbaj', 'xDuelL')}${head}
    <div class="card"><h3>A te szavazatod</h3><p style="margin:6px 0 0">${esc(A.t)} ${myA} – ${n + 1 - myA} ${esc(B.t)} posztonként · tipp: <b>${esc(tipTxt[mine.t])}</b></p></div>
    <div class="card"><h3>Kapufa tippje</h3><p style="margin:6px 0 0">${esc(A.t)} <b>${d.pa}%</b> · ${esc(B.t)} <b>${100 - d.pa}%</b></p><p style="margin:4px 0 0">Eredmény: <b>${esc(d.tip)}</b></p></div>
    ${dbOn() ? `<div class="card"><h3>Haverok (${V.length} szavazat)</h3>${V.length ? `<div class="bars">${['a', 'd', 'b'].map((v) => `<div class="bar"><span>${esc(v === 'd' ? 'Döntetlen' : v === 'a' ? A.t : B.t)}</span><span class="tr"><i style="width:${tv(v)}%"></i></span><b>${tv(v)}%</b></div>`).join('')}</div>` : '<p class="note">Még senki nem szavazott.</p>'}</div>` : ''}
    <div class="duel">${rows}${bench}</div>
    <div class="row" style="margin-top:14px"><button class="btn o" data-xact="revote">Szavazat módosítása</button><button class="btn" data-go="xDuelL">Másik párbaj</button></div>
    <p class="note">${esc(nt ? M.ntnote : M.clnote)}</p>`;
  }
  function openDuel(id) { const m = myVotes()[id], n = teamOf(id, 'a').xi.length + 1; S.xd = { id, p: m ? m.p.slice() : Array(n).fill(null), t: m ? m.t : null, edit: false }; }

  return {
    names: M.names,
    views: { xTrL: () => vList('tr'), xNatL: () => vList('nat'), xTop: vTop, xDuelL: vDuelL, xDuel: vDuel },
    guess(view, text) { if (view === 'xTop') { topGuess(text); return true; } return false; },
    click(b) {
      const ds = b.dataset;
      if (ds.xset) { S.xt = { id: ds.xset, found: [], miss: 0, gave: false }; go('xTop'); return true; }
      if (ds.xduel) { openDuel(ds.xduel); go('xDuel'); return true; }
      if (ds.xpick) { const i = +ds.xpick.slice(0, -1); S.xd.p[i] = ds.xpick.slice(-1); render(); return true; }
      if (ds.xtip) { S.xd.t = ds.xtip; render(); return true; }
      const a = ds.xact; if (!a) return false;
      if (a === 'give') { S.xt.gave = true; topSave(); S.msg = ''; render(); }
      if (a === 'vote') { const b2 = best(); b2.duel = Object.assign({}, b2.duel || {}, { [S.xd.id]: { p: S.xd.p.slice(), t: S.xd.t } }); LS.set('solo', b2); saveMe({ solo: b2 }); S.xd.edit = false; S.fx = 'hit'; render(); window.scrollTo(0, 0); }
      if (a === 'revote') { S.xd.edit = true; render(); }
      return true;
    },
  };
}
