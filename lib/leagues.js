// Saját társaságok: létrehozás, meghívó link/kód, csatlakozás, saját tabella.
// A pontok ugyanabból a napi fordulóból jönnek, mint a nagy Társaságban (players.days),
// a társaság csak a tagokat és a kiválasztott játékokat számolja, a létrehozás napjától.
/* eslint-disable */

const LVS = [['konnyu', 'könnyű'], ['kozepes', 'közepes'], ['nehez', 'nehéz']]; // hardcore megszűnt (2026-12-14): a régi bajnokságokban sem számít
const ALLM = { who: LVS.map(([k]) => k), tr: true };
/* a társaság Ki vagyok? szintje (Ádám, 2026-12-14): egy kulcs = fix szint, több kulcs = vegyes (könnyűtől a nehézig), üres = nincs Ki vagyok?
   (az adatbázis csak a régi szintkulcsokat fogadja el, ezért a „vegyes” = mindhárom szint) */
const okW = (m) => ((m && m.who) || []).filter((k) => LVS.some(([x]) => x === k));
const lvlOf = (m) => { const w = okW(m); return w.length === 1 ? LVS.find(([k]) => k === w[0])[1] : w.length > 1 ? 'vegyes' : null; };
const LVOPT = [['vegyes', 'Vegyes'], ...LVS.map(([, v]) => [v, v.charAt(0).toUpperCase() + v.slice(1)])];

export function makeLeagues(X) {
  const { esc, top, render, go, S, LS, playGrid, getEveryone, getUid, getNick, dispNick, dayKey, entries, shareText, appUrl, getApi } = X;
  const L = { list: null, err: '', busy: false, loading: false };
  const fp = (n) => String(Math.round((n || 0) * 10) / 10).replace('.', ',');

  /* ---- meghívó link: ?liga=KOD ---- */
  try {
    const c = new URLSearchParams(location.search).get('liga');
    if (c) {
      LS.set('inv', c.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8));
      const q = new URLSearchParams(location.search); q.delete('liga');
      history.replaceState(history.state, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
    }
  } catch (e) {}

  const api = async () => { const a = await getApi(); if (!a) throw new Error('offline'); return a; };
  function errText(e) {
    const m = String((e && (e.message || e.code)) || e || '');
    if (/no such league/.test(m)) return 'Nincs ilyen kódú társaság. Nézd meg újra a kódot.';
    if (/full/.test(m)) return 'Ez a társaság megtelt.';
    if (/too many/.test(m)) return 'Már elég sok társaságot csináltál.';
    if (/bad name/.test(m)) return 'Adj nevet a társaságnak (max. 30 karakter).';
    if (/bad modes/.test(m)) return 'Válassz legalább egy játékot.';
    if (/does not exist|schema cache|PGRST20|42P01|42883/.test(m)) return 'A saját társaság még nincs bekapcsolva az adatbázisban.';
    if (/offline|fetch/i.test(m)) return 'Most nincs kapcsolat. Próbáld újra kicsit később.';
    return 'Valami nem sikerült. Próbáld újra.';
  }
  async function load() {
    if (L.loading) return; L.loading = true;
    try { L.list = await (await api()).mine(); L.err = ''; } catch (e) { L.err = errText(e); if (!L.list) L.list = []; }
    L.loading = false; render();
  }

  /* ---- pontszámítás ---- */
  const localDay = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const LVOF = Object.fromEntries(LVS.map(([k, v]) => [v, k]));
  function score(p, lg) {
    const start = localDay(lg.created_at), who = okW(lg.modes), lvl = lvlOf(lg.modes), tr = !!(lg.modes && lg.modes.tr);
    let tot = 0, today = 0, n = 0, played = false, dn = 0;
    if (p) {
      for (const e of entries(p)) {
        if (!e.done || !e.d || e.d < start || !(who.includes(LVOF[e.lv]) || e.lv === lvl)) continue;
        const v = Number(e.v.p) || 0; tot += v; n++; if (e.d === dayKey) { today += v; played = true; dn++; }
      }
      if (tr) for (const [k, v] of Object.entries(p.days || {})) {
        if (!/^ta\d+$/.test(k) || !v || !v.done || !v.d || v.d < start) continue;
        const x = Number(v.p) || 0; tot += x; n++; if (v.d === dayKey) { today += x; played = true; dn++; }
      }
    }
    return { tot, today, n, played, dn };
  }
  function rows(lg) {
    const ev = getEveryone(), me = getUid();
    return (lg.league_members || []).map((m) => {
      const p = ev.find((x) => x.id === m.user_id);
      return Object.assign({ id: m.user_id, me: m.user_id === me, nick: (p && p.nick ? dispNick(p.id, p.nick) : '') || (m.user_id === me ? getNick() : '') || 'Névtelen' }, score(p, lg));
    });
  }
  const modesText = (m) => {
    const l = lvlOf(m), out = [];
    if (l) out.push(`Ki vagyok? (${l})`);
    if (m && m.tr) out.push('Átigazolások');
    return out.join(' · ');
  };
  const link = (code) => `${appUrl()}?liga=${encodeURIComponent(code)}`;
  const cur = () => (L.list || []).find((x) => x.id === S.lgCur);

  /* ---- Társaság oldal kártya ---- */
  function card() {
    if (L.list == null && !L.loading) load();
    const list = L.list || [];
    const btns = `<div class="row" style="margin-top:10px"><button class="btn sm" data-lgact="new">Új társaság</button><button class="btn o sm" data-lgact="code">Belépés kóddal</button></div>`;
    if (L.list == null) return '<p class="msg mu">Betöltés…</p>';
    if (!list.length) return `<div class="card"><h3>Még nincs saját társaságod</h3><p class="note" style="margin:4px 0 0">Csinálj egyet, és küldd el a linket a haveroknak, vagy lépj be egy kóddal, amit tőlük kaptál. Itt csak azok a társaságok látszanak, amiket te hoztál létre, vagy amikbe beléptél.</p>${L.err ? `<p class="note">${esc(L.err)}</p>` : ''}${btns}</div>`;
    return `${list.map((lg) => { const r = rows(lg).sort((a, b) => b.tot - a.tot), i = r.findIndex((x) => x.me), own = lg.owner === getUid();
      return `<button class="card mode" data-lg="${esc(lg.id)}"><span class="tag">${own ? 'Te hoztad létre' : 'Meghívtak'}</span><h3>${esc(lg.name)}</h3><p style="margin-top:2px">${esc(modesText(lg.modes))}</p><p style="margin-top:4px;color:var(--tx)">${r.length} játékos${i >= 0 ? ` · ${i + 1}. hely` : ''}</p></button>`; }).join('')}
    ${btns}<p class="note">Csak azok a társaságok látszanak, amiket te hoztál létre, vagy amikbe beléptél.</p>`;
  }

  /* ---- új / szerkesztés ---- */
  function vNew() {
    const ed = S.lgEdit ? cur() : null;
    const F = S.lgF || (S.lgF = ed ? { name: ed.name, who: okW(ed.modes), tr: !!ed.modes.tr } : { name: '', who: ALLM.who.slice(), tr: true });
    return `${top(ed ? 'Beállítások' : 'Új társaság', ed ? 'lgTab' : 'myl')}
    <form id="lgf"><div class="card"><h3>Név</h3>
    <input id="lgn" type="text" maxlength="30" value="${esc(F.name)}" placeholder="pl. Csütörtöki foci" aria-label="A társaság neve" style="margin-top:8px"></div>
    <div class="card"><h3>Mit játszunk?</h3><p class="note" style="margin:2px 0 8px">Ezek pontjai számítanak a tabellán. Bármikor módosíthatod.</p>
    <p class="note" style="margin:0 0 4px;color:var(--tx)">Ki vagyok?</p>
    <p class="note" style="margin:0 0 6px">Mindenki ugyanazt a sort kapja. Vegyes: könnyűtől a nehézig.</p>
    <div class="pkchips" role="group" aria-label="Ki vagyok? szint">${LVOPT.map(([k, v]) => `<button type="button" data-lgw="${esc(k)}" aria-pressed="${lvlOf(F) === k}">${esc(v)}</button>`).join('')}</div>
    <p class="note" style="margin:10px 0 4px;color:var(--tx)">Átigazolások</p>
    <div class="pkchips" role="group" aria-label="Átigazolások"><button type="button" data-lgtr="1" aria-pressed="${F.tr}">Napi TOP 10 lista</button></div></div>
    <button class="btn w" type="submit"${L.busy ? ' disabled' : ''}>${L.busy ? 'Mentés…' : ed ? 'Mentés' : 'Létrehozás'}</button></form>
    ${S.msg ? `<p class="msg ${S.mk}" role="status">${esc(S.msg)}</p>` : ''}`;
  }

  /* ---- csatlakozás (meghívó vagy kód) ---- */
  function vJoin() {
    const inv = S.lgInv;
    if (inv && inv.loading) return `${top('Meghívó', 'myl')}<p class="msg mu">Betöltés…</p>`;
    if (inv && inv.p) {
      const p = inv.p;
      return `${top('Meghívó', 'myl')}<div class="card"><span class="tag">Társaság</span><h2 style="margin:4px 0">${esc(p.name)}</h2>
      <p class="note" style="margin:0">${esc(modesText(p.modes))} · ${p.members} játékos</p></div>
      ${p.joined ? `<p class="msg ok">Már tag vagy.</p><button class="btn w" data-lg="${esc(p.id)}">Tabella</button>` : `<button class="btn w" data-lgact="join"${L.busy ? ' disabled' : ''}>${L.busy ? 'Belépés…' : 'Belépek'}</button>`}
      ${S.msg ? `<p class="msg ${S.mk}" role="status">${esc(S.msg)}</p>` : ''}`;
    }
    return `${top('Belépés kóddal', 'myl')}<form id="lgjf" class="card"><h3>Meghívókód</h3><p class="note" style="margin:2px 0 8px">6 betű vagy szám, a haverodtól kapod.</p>
    <input id="lgc" type="text" maxlength="8" autocapitalize="characters" autocomplete="off" value="${esc(S.lgCode || '')}" placeholder="pl. K7Q2XM" aria-label="Meghívókód">
    <div class="row" style="margin-top:12px"><button class="btn" type="submit"${L.busy ? ' disabled' : ''}>Tovább</button></div></form>
    ${S.msg ? `<p class="msg ${S.mk}" role="status">${esc(S.msg)}</p>` : ''}`;
  }

  /* ---- Mai meccs: a társaság játékai egy helyen, és hogy ki játszott már ma (Ádám, 2026-12-14) ---- */
  function today(lg, r) {
    const m = lg.modes || {}, l = lvlOf(m), lvs = l ? [l] : [], all = lvs.length + (m.tr ? 1 : 0);
    const st = r.slice().sort((a, b) => b.dn - a.dn || a.nick.localeCompare(b.nick, 'hu'));
    return `<div class="card today"><h3>Mai meccs</h3><p class="note" style="margin:2px 0 10px">Ma mindenki ugyanezt játssza, amikor ráér. Ugyanazok a kérdések.</p>
    ${playGrid(lvs, !!m.tr)}
    <ul class="feed" style="margin-top:10px">${st.map((x) => `<li class="${x.me ? 'me' : ''}"><span><b>${esc(x.nick)}</b></span><span class="fr">${x.dn >= all ? 'kész' : x.dn ? `${x.dn}/${all} kész` : 'még nem játszott'}</span></li>`).join('')}</ul></div>
    <div class="card"><h3>Élő meccs</h3><p class="note" style="margin:2px 0 10px">Most, egyszerre: Ki vagyok? élőben, aki gyorsabb, több pontot kap. Nyiss egy meccset, és küldd el a linket a többieknek.</p><button class="btn w" data-lvact="new" data-lvback="lgTab" data-elolv="${esc(l || 'vegyes')}">Élő meccs nyitása</button></div>`;
  }

  /* ---- saját tabella ---- */
  function vTab() {
    const lg = cur();
    if (!lg) return `${top('Társaság', 'myl')}<p class="msg mu">${L.list == null ? 'Betöltés…' : 'Ez a társaság már nem elérhető.'}</p>`;
    const t = S.lgT || 'all', r = rows(lg);
    const list = t === 'today' ? r.filter((x) => x.played).sort((a, b) => b.today - a.today) : r.sort((a, b) => b.tot - a.tot || b.n - a.n);
    const owner = lg.owner === getUid();
    return `${top(lg.name, 'myl')}
    <p class="note" style="margin:0 0 6px">${esc(modesText(lg.modes))} · ${((d) => `${['jan.', 'febr.', 'márc.', 'ápr.', 'máj.', 'jún.', 'júl.', 'aug.', 'szept.', 'okt.', 'nov.', 'dec.'][+d.slice(5, 7) - 1]} ${+d.slice(8, 10)}.`)(localDay(lg.created_at))} óta</p>
    ${today(lg, r)}
    <div class="tabs" role="group" aria-label="Nézet"><button data-lgt="today" aria-pressed="${t === 'today'}">Ma</button><button data-lgt="all" aria-pressed="${t !== 'today'}">Összesen</button></div>
    ${!list.length ? `<p class="msg mu">${t === 'today' ? 'Ma még senki nem játszott.' : 'Még üres a tabella.'}</p>` :
      `<table><thead><tr><th>#</th><th>Játékos</th>${t === 'today' ? '' : '<th class="n">Kör</th>'}<th class="n">Pont</th></tr></thead><tbody>${list.map((x, i) => `<tr class="${x.me ? 'me' : ''}"><td>${i + 1}.</td><td>${esc(x.nick)}</td>${t === 'today' ? '' : `<td class="n">${x.n}</td>`}<td class="n">${fp(t === 'today' ? x.today : x.tot)}</td></tr>`).join('')}</tbody></table>`}
    <div class="card" style="margin-top:14px"><h3>Hívd meg a haverokat</h3><p class="note" style="margin:2px 0 8px">Kód: <b style="color:var(--tx);letter-spacing:.12em">${esc(lg.code)}</b></p>
    <div class="row"><button class="btn y" data-lgact="share">Meghívó küldése</button><button class="btn o" data-lgact="copy">Link másolása</button></div></div>
    ${S.msg ? `<p class="msg ${S.mk}" role="status">${esc(S.msg)}</p>` : ''}
    ${S.sure === 'lgdel' ? `<div class="card warn"><h3>Törlöd a(z) „${esc(lg.name)}” társaságot?</h3><p class="note" style="margin:4px 0 10px">Mindenkinek megszűnik, és nem lehet visszahozni. A pontok a nagy tabellán megmaradnak.</p><div class="row"><button class="btn r" data-lgact="del">Törlöm</button><button class="btn o" data-lgact="stay">Mégse</button></div></div>`
      : S.sure === 'lgleave' ? `<div class="card warn"><h3>Kilépsz a(z) „${esc(lg.name)}” társaságból?</h3><p class="note" style="margin:4px 0 10px">${r.length <= 1 ? 'Mivel te vagy az utolsó, a társaság törlődik.' : owner ? 'Te hoztad létre, ezért a legrégebbi tag kapja meg a beállításokat.' : 'A kóddal később visszaléphetsz.'}</p><div class="row"><button class="btn r" data-lgact="leave">Kilépek</button><button class="btn o" data-lgact="stay">Maradok</button></div></div>`
      : `<p class="note">${owner ? '<button class="lnk" data-lgact="edit">Beállítások</button> · <button class="lnk" data-lgact="del">Társaság törlése</button> · ' : ''}<button class="lnk" data-lgact="leave">Kilépés</button></p>`}`;
  }

  /* ---- események ---- */
  function enter(v) {
    if (['myl', 'home', 'lgTab', 'msgs', 'newgrp'].includes(v)) load();
    if (v === 'lgJoin' && S.lgInv && S.lgInv.loading) preview(S.lgInv.code);
  }
  async function preview(code) {
    S.lgInv = { code, loading: true };
    try {
      const p = await (await api()).preview(code);
      if (!p) { S.lgInv = null; S.lgCode = code; S.msg = 'Nincs ilyen kódú társaság. Nézd meg újra a kódot.'; S.mk = 'er'; }
      else S.lgInv = { code, p };
    } catch (e) { S.lgInv = null; S.lgCode = code; S.msg = errText(e); S.mk = 'er'; }
    render();
  }
  function click(b) {
    if (b.dataset.lg) { S.lgCur = b.dataset.lg; S.lgT = 'all'; S.sure = null; go('lgTab'); return true; }
    if (b.dataset.lgt) { S.lgT = b.dataset.lgt; S.msg = ''; render(); return true; }
    if (b.dataset.lgw) { const F = S.lgF, k = b.dataset.lgw; F.who = lvlOf(F) === k ? [] : k === 'vegyes' ? LVS.map(([x]) => x) : [LVS.find(([, v]) => v === k)[0]]; render(); return true; }
    if (b.dataset.lgtr) { S.lgF.tr = !S.lgF.tr; render(); return true; }
    const a = b.dataset.lgact; if (!a) return false;
    if (a === 'new') { S.lgEdit = false; S.lgF = null; go('lgNew'); return true; }
    if (a === 'edit') { S.lgEdit = true; S.lgF = null; go('lgNew'); return true; }
    if (a === 'code') { S.lgInv = null; S.lgCode = ''; go('lgJoin'); return true; }
    if (a === 'share' || a === 'copy') {
      const lg = cur(); if (!lg) return true;
      const txt = `Gyere a „${lg.name}” társaságba a Kapufán! Kód: ${lg.code}\n${link(lg.code)}`;
      if (a === 'share') shareText(txt);
      else (navigator.clipboard ? navigator.clipboard.writeText(link(lg.code)) : Promise.reject()).then(() => { S.msg = 'Link kimásolva.'; S.mk = 'ok'; render(); }).catch(() => { S.msg = link(lg.code); S.mk = 'mu'; render(); });
      return true;
    }
    if (a === 'join' && S.lgInv && S.lgInv.p && !L.busy) {
      L.busy = true; S.msg = ''; render();
      api().then((x) => x.join(S.lgInv.code)).then(async (id) => { LS.set('inv', null); L.busy = false; await load(); S.lgCur = id; S.lgT = 'all'; go('lgTab'); S.msg = 'Bent vagy! Jó játékot.'; S.mk = 'ok'; render(); })
        .catch((e) => { L.busy = false; S.msg = errText(e); S.mk = 'er'; render(); });
      return true;
    }
    if (a === 'stay') { S.sure = null; render(); return true; }
    if (a === 'del') {
      if (S.sure !== 'lgdel') { S.sure = 'lgdel'; S.msg = ''; render(); return true; }
      S.sure = null; const id = S.lgCur;
      api().then((x) => x.remove(id)).then(() => { L.list = (L.list || []).filter((x) => x.id !== id); go('myl'); S.msg = 'A társaság törölve.'; S.mk = 'ok'; render(); }).catch((e) => { S.msg = /not owner/.test(String(e && e.message)) ? 'Csak a létrehozó törölheti.' : errText(e); S.mk = 'er'; render(); });
      return true;
    }
    if (a === 'leave') {
      if (S.sure !== 'lgleave') { S.sure = 'lgleave'; S.msg = ''; render(); return true; }
      S.sure = null; const id = S.lgCur;
      api().then((x) => x.leave(id)).then(() => { L.list = (L.list || []).filter((x) => x.id !== id); go('myl'); }).catch((e) => { S.msg = errText(e); S.mk = 'er'; render(); });
      return true;
    }
    return false;
  }
  function input(e) {
    if (e.target.id === 'lgn' && S.lgF) { S.lgF.name = e.target.value; return true; }
    if (e.target.id === 'lgc') { S.lgCode = e.target.value; return true; }
    return false;
  }
  function submit(e) {
    if (e.target.id === 'lgf') {
      const F = S.lgF, name = (document.getElementById('lgn').value || '').trim(); F.name = name;
      if (!name) { S.msg = 'Adj nevet a társaságnak.'; S.mk = 'er'; render(); return true; }
      if (!F.who.length && !F.tr) { S.msg = 'Válassz legalább egy játékot.'; S.mk = 'er'; render(); return true; }
      if (L.busy) return true;
      const modes = { who: LVS.map(([k]) => k).filter((k) => F.who.includes(k)), tr: F.tr }, ed = S.lgEdit ? cur() : null;
      L.busy = true; S.msg = ''; render();
      api().then((x) => (ed ? x.update(ed.id, name, modes).then(() => ed.id) : x.create(name, modes).then((r) => r.id)))
        .then(async (id) => { L.busy = false; S.lgF = null; await load(); S.lgCur = id; S.lgT = 'all'; go('lgTab'); if (!ed) { S.msg = 'Kész! Küldd el a meghívót a haveroknak.'; S.mk = 'ok'; render(); } })
        .catch((er) => { L.busy = false; S.msg = errText(er); S.mk = 'er'; render(); });
      return true;
    }
    if (e.target.id === 'lgjf') {
      const c = (document.getElementById('lgc').value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      S.lgCode = c;
      if (c.length < 4) { S.msg = 'Írd be a meghívókódot.'; S.mk = 'er'; render(); return true; }
      S.msg = ''; preview(c); render();
      return true;
    }
    return false;
  }
  // indításkor (adatbázis kész, becenév megvan): függő meghívó megnyitása
  function pending() {
    const c = LS.get('inv', null);
    if (!c) return null;
    LS.set('inv', null); // egyszer nyílik meg, utána kóddal lehet újra
    S.lgInv = { code: c, loading: true };
    return 'lgJoin';
  }

  const has = () => !!(L.list && L.list.length);
  const names = () => { if (L.list == null && !L.loading) load(); return L.list == null ? null : L.list.map((x) => x.name); };
  const mates = () => new Set((L.list || []).flatMap((lg) => (lg.league_members || []).map((m) => m.user_id)));
  return { has, names, mates, card, click, input, submit, enter, pending, views: { lgNew: vNew, lgJoin: vJoin, lgTab: vTab } };
}
