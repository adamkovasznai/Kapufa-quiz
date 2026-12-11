// Kapufa – további módok (2026-12-11, Ádám promptjai alapján):
//  Legdrágább átigazolások TOP 10, Nemzetiség TOP 10 egy bajnokságban → Edzés, kitalálós lista.
//  (A klubos álomcsapat- és a válogatott-párbajt Ádám kérésére kivettük.)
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

  return {
    names: M.names,
    views: { xTrL: () => vList('tr'), xNatL: () => vList('nat'), xTop: vTop },
    guess(view, text) { if (view === 'xTop') { topGuess(text); return true; } return false; },
    click(b) {
      const ds = b.dataset;
      if (ds.xset) { S.xt = { id: ds.xset, found: [], miss: 0, gave: false }; go('xTop'); return true; }
      const a = ds.xact; if (!a) return false;
      if (a === 'give') { S.xt.gave = true; topSave(); S.msg = ''; render(); }
      return true;
    },
  };
}
