import { weekOf } from './xp.js';
// Saját bajnokságok: létrehozás, meghívó link/kód, csatlakozás, saját tabella.
// A pontok ugyanabból a napi fordulóból jönnek, mint a nagy Bajnokságban (players.days),
// a bajnokság csak a tagokat és a kiválasztott játékokat számolja, a létrehozás napjától.
/* eslint-disable */

const LVS = [['konnyu', 'könnyű'], ['kozepes', 'közepes'], ['nehez', 'nehéz']]; // hardcore megszűnt (2026-12-14): a régi bajnokságokban sem számít
const ALLM = { who: LVS.map(([k]) => k), tr: true };
/* a bajnokság Ki vagyok? szintje (Ádám, 2026-12-14): egy kulcs = fix szint, több kulcs = vegyes (könnyűtől a nehézig), üres = nincs Ki vagyok?
   (az adatbázis csak a régi szintkulcsokat fogadja el, ezért a „vegyes” = mindhárom szint) */
const okW = (m) => ((m && m.who) || []).filter((k) => LVS.some(([x]) => x === k));
const lvlOf = (m) => { const w = okW(m); return w.length === 1 ? LVS.find(([k]) => k === w[0])[1] : w.length > 1 ? 'vegyes' : null; };
const LVOPT = [['vegyes', 'Vegyes'], ...LVS.map(([, v]) => [v, v.charAt(0).toUpperCase() + v.slice(1)])];

export function makeLeagues(X) {
  const { esc, top, render, go, S, LS, playGrid, getEveryone, getUid, getNick, dispNick, dayKey, entries, shareText, appUrl, getApi } = X;
  const ic = X.ic;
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
    if (/no such league/.test(m)) return 'Nincs ilyen kódú bajnokság. Nézd meg újra a kódot.';
    if (/full/.test(m)) return 'Ez a bajnokság megtelt.';
    if (/too many/.test(m)) return 'Már elég sok bajnokságot csináltál.';
    if (/bad name/.test(m)) return 'Adj nevet a bajnokságnak (max. 30 karakter).';
    if (/bad modes/.test(m)) return 'Válassz legalább egy játékot.';
    if (/does not exist|schema cache|PGRST20|42P01|42883/.test(m)) return 'A saját bajnokság még nincs bekapcsolva az adatbázisban.';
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
  function score(p, lg, from, to) {
    const c0 = localDay(lg.created_at), start = from && from > c0 ? from : c0, end = to || '9999', who = okW(lg.modes), lvl = lvlOf(lg.modes), tr = !!(lg.modes && lg.modes.tr);
    let tot = 0, today = 0, n = 0, played = false, dn = 0;
    if (p) {
      for (const e of entries(p)) {
        if (!e.done || !e.d || e.d < start || e.d > end || !(who.includes(LVOF[e.lv]) || e.lv === lvl)) continue;
        const v = Number(e.v.p) || 0; tot += v; n++; if (e.d === dayKey) { today += v; played = true; dn++; }
      }
      if (tr) for (const [k, v] of Object.entries(p.days || {})) {
        if (!/^ta\d+$/.test(k) || !v || !v.done || !v.d || v.d < start || v.d > end) continue;
        const x = Number(v.p) || 0; tot += x; n++; if (v.d === dayKey) { today += x; played = true; dn++; }
      }
    }
    return { tot, today, n, played, dn };
  }
  function rows(lg, from, to) {
    const ev = getEveryone(), me = getUid();
    return (lg.league_members || []).map((m) => {
      const p = ev.find((x) => x.id === m.user_id);
      return Object.assign({ id: m.user_id, me: m.user_id === me, p, nick: (p && p.nick ? dispNick(p.id, p.nick) : '') || (m.user_id === me ? getNick() : '') || 'Névtelen' }, score(p, lg, from, to));
    });
  }
  /* ---- heti tabella a Szezonból (Ádám, 2026-12-27): mindenkinek a heti legjobb szezonja számít ----
     Az előző heti bajnok SZ0 előtt még a napi játékokból jön (addig az volt a heti szezon). */
  const SZ0 = '2026-12-28';
  const szOf = (p, me) => (me ? X.myWeek() : (p && p.days && p.days._sz) || null);
  function szRows(lg, wk) {
    const ev = getEveryone(), me = getUid();
    return (lg.league_members || []).map((m) => {
      const p = ev.find((x) => x.id === m.user_id), mine = m.user_id === me, z = szOf(p, mine), r = z && (wk === 'all' ? z.b : (z.w || {})[wk]);
      return { id: m.user_id, me: mine, p, nick: (p && p.nick ? dispNick(p.id, p.nick) : '') || (mine ? getNick() : '') || 'Névtelen', r: Array.isArray(r) ? r : null };
    }).sort((a, b) => (b.r ? b.r[0] : -1) - (a.r ? a.r[0] : -1) || (b.r ? b.r[1] : 0) - (a.r ? a.r[1] : 0) || a.nick.localeCompare(b.nick, 'hu'));
  }
  /* a főoldalra: helyem és a közvetlen riválisom abban a bajnokságban, ahol a legtöbben játszottak a héten */
  function rival() {
    if (L.list == null) { if (!L.loading) load(); return null; }
    const wk = weekOf(dayKey), last = LS.get('lgLast', '');
    const A = L.list.map((lg) => ({ lg, r: szRows(lg, wk).filter((x) => x.r) })).filter((x) => x.r.some((y) => !y.me)).sort((a, b) => b.r.length - a.r.length || (b.lg.id === last) - (a.lg.id === last));
    if (!A.length) return null;
    const { lg, r } = A[0], i = r.findIndex((x) => x.me), o = (x) => (x ? { nick: x.nick, p: x.r[0] } : null);
    return { name: lg.name, me: i >= 0, i, ahead: o(i > 0 ? r[i - 1] : i < 0 ? r[0] : null), next: o(i === 0 ? r[1] : null), id: lg.id };
  }
  /* a Szezon végéhez: a bajnokság többi tagja, és hogy a heti legjobbammal hányadik vagyok */
  function szMates(id) {
    const lg = X.dbOn() && (L.list || []).find((x) => x.id === id); if (!lg) return null;
    const r = szRows(lg, weekOf(dayKey));
    return { name: lg.name, others: r.filter((x) => !x.me).map((x) => ({ nick: x.nick, z: x.p && x.p.days && x.p.days._sz })), place: r.findIndex((x) => x.me && x.r) + 1 };
  }
  const main = () => { const v = rival(), l = cur(); return v ? v.id : l ? l.id : null; };
  /* egy sorrend a tabellán és a bajnokságok listájában, hogy a helyezés egyezzen */
  const byPts = (a, b) => b.tot - a.tot || b.n - a.n || a.nick.localeCompare(b.nick, 'hu');
  const modesText = (m) => {
    const l = lvlOf(m), out = [];
    if (l) out.push(`Ki vagyok? (${l})`);
    if (m && m.tr) out.push('Átigazolások');
    out.unshift('Szezon');
    return out.join(' · ');
  };
  const link = (code) => `${appUrl()}?liga=${encodeURIComponent(code)}`;
  const cur = () => { const l = L.list || []; return l.find((x) => x.id === S.lgCur) || l.find((x) => x.id === LS.get('lgLast', '')) || l[0]; };

  /* ---- Bajnokság oldal kártya ---- */
  function card() {
    if (L.list == null && !L.loading) load();
    const list = L.list || [];
    const btns = `<div class="row" style="margin-top:10px"><button class="btn sm" data-lgact="new">Új bajnokság</button><button class="btn o sm" data-lgact="code">Belépés kóddal</button></div>`;
    if (L.list == null) return '<p class="msg mu">Betöltés…</p>';
    if (!list.length) return `<div class="card"><h3>Még nincs saját bajnokságod</h3><p class="note" style="margin:4px 0 0">Csinálj egyet, és küldd el a linket a haveroknak, vagy lépj be egy kóddal, amit tőlük kaptál. Itt csak azok a bajnokságok látszanak, amiket te hoztál létre, vagy amikbe beléptél.</p>${L.err ? `<p class="note">${esc(L.err)}</p>` : ''}${btns}</div>`;
    return `${list.map((lg) => { const r = rows(lg).sort((a, b) => b.tot - a.tot), i = r.findIndex((x) => x.me), own = lg.owner === getUid();
      return `<button class="card mode" data-lg="${esc(lg.id)}"><span class="tag">${own ? 'Te hoztad létre' : 'Meghívtak'}</span><h3>${esc(lg.name)}</h3><p style="margin-top:2px">${esc(modesText(lg.modes))}</p><p style="margin-top:4px;color:var(--tx)">${r.length} játékos${i >= 0 ? ` · ${i + 1}. hely` : ''}</p></button>`; }).join('')}
    ${btns}<p class="note">Csak azok a bajnokságok látszanak, amiket te hoztál létre, vagy amikbe beléptél.</p>`;
  }

  /* ---- új / szerkesztés ---- */
  function vNew() {
    const ed = S.lgEdit ? cur() : null;
    const F = S.lgF || (S.lgF = ed ? { name: ed.name, who: okW(ed.modes), tr: !!ed.modes.tr } : { name: '', who: ALLM.who.slice(), tr: true });
    return `${top(ed ? 'Beállítások' : 'Új bajnokság', ed ? 'lgTab' : 'myl')}
    <form id="lgf"><div class="card"><h3>Név</h3>
    <input id="lgn" type="text" maxlength="30" value="${esc(F.name)}" placeholder="pl. Csütörtöki foci" aria-label="A bajnokság neve" style="margin-top:8px"></div>
    <div class="card"><h3>Napi játékok</h3><p class="note" style="margin:2px 0 8px">A heti tabellát a Szezon adja. Ezek a napi játékok külön listán számítanak, bármikor módosíthatod.</p>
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
      return `${top('Meghívó', 'myl')}<div class="card"><span class="tag">Bajnokság</span><h2 style="margin:4px 0">${esc(p.name)}</h2>
      <p class="note" style="margin:0">${esc(modesText(p.modes))} · ${p.members} játékos</p></div>
      ${p.joined ? `<p class="msg ok">Már tag vagy.</p><button class="btn w" data-lg="${esc(p.id)}">Tabella</button>` : `<button class="btn w" data-lgact="join"${L.busy ? ' disabled' : ''}>${L.busy ? 'Belépés…' : 'Belépek'}</button>`}
      ${S.msg ? `<p class="msg ${S.mk}" role="status">${esc(S.msg)}</p>` : ''}`;
    }
    return `${top('Belépés kóddal', 'myl')}<form id="lgjf" class="card"><h3>Meghívókód</h3><p class="note" style="margin:2px 0 8px">6 betű vagy szám, a haverodtól kapod.</p>
    <input id="lgc" type="text" maxlength="8" autocapitalize="characters" autocomplete="off" value="${esc(S.lgCode || '')}" placeholder="pl. K7Q2XM" aria-label="Meghívókód">
    <div class="row" style="margin-top:12px"><button class="btn" type="submit"${L.busy ? ' disabled' : ''}>Tovább</button></div></form>
    ${S.msg ? `<p class="msg ${S.mk}" role="status">${esc(S.msg)}</p>` : ''}`;
  }

  /* ---- Bajnokság oldal = kezdőlap (Ádám UX-terv, 2026-12-14): egy fő gomb, heti szezon, ⋯ menü ---- */
  const DOW = ['hétfő', 'kedd', 'szerda', 'csütörtök', 'péntek', 'szombat', 'vasárnap'];
  const dsh = (ds, n) => { const [y, m, d] = ds.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
  function season(lg) {
    const wk = weekOf(dayKey), left = 6 - Math.round((Date.parse(dayKey) - Date.parse(wk)) / 864e5);
    const pw = dsh(wk, -7), pe = dsh(wk, -1);
    let last = null;
    if (localDay(lg.created_at) <= pe && X.dbOn() && getEveryone().length) {
      const r = pw < SZ0 ? rows(lg, pw, pe).filter((x) => x.tot > 0).sort((a, b) => b.tot - a.tot) : szRows(lg, pw).filter((x) => x.r).map((x) => ({ ...x, tot: x.r[0] }));
      if (r.length) { const best = r[0].tot, win = r.filter((x) => x.tot === best); last = { nick: win.map((x) => x.nick).join(', '), p: best, r: win.length === 1 ? win[0].r : null, me: win.some((x) => x.me) };
        if (X.xp().claimed(lg.id) < pw) { if (win.some((x) => x.me)) setTimeout(() => X.xp().weekWin(lg.id, pw, lg.name), 0); else X.xp().weekSeen(lg.id, pw); } }
    }
    return { wk, left, last };
  }
  function page() {
    const lg = cur(); if (!lg) return '';
    if (S.lgCur !== lg.id) { S.lgCur = lg.id; }
    LS.set('lgLast', lg.id);
    const t = ['all', 'day'].includes(S.lgT) ? S.lgT : 'week', se = season(lg);
    const dt = S.lgD === 'all' ? 'all' : 'week', r = rows(lg, dt === 'week' ? se.wk : null), td = rows(lg, dayKey, dayKey);
    const m = lg.modes || {}, l = lvlOf(m), dr = X.dayRows(l ? [l] : [], !!m.tr), all = dr.length;
    const list = r.sort(byPts);
    const next = dr.find((x) => !x.done), owner = lg.owner === getUid(), many = (L.list || []).length > 1;
    const menu = S.lgMenu ? `<div class="menu" role="menu"><button role="menuitem" data-lgact="share">Meghívó küldése</button><button role="menuitem" data-lgact="copy">Link másolása · ${esc(lg.code)}</button>${owner ? '<button role="menuitem" data-lgact="edit">Beállítások</button>' : ''}<button role="menuitem" data-lgact="new">Új bajnokság</button><button role="menuitem" data-lgact="code">Belépés kóddal</button><button role="menuitem" data-go="lvMenu">Élő meccs kóddal</button>${owner ? '<button role="menuitem" class="dg" data-lgact="del">Bajnokság törlése</button>' : ''}<button role="menuitem" class="dg" data-lgact="leave">Kilépés a bajnokságból</button></div>` : '';
    const title = `<button class="back" data-back data-go="myl" aria-label="Vissza">${ic('back', 22)}</button><h2>${esc(lg.name)}</h2>`;
    const sure = S.sure === 'lgdel' ? `<button class="modal-bg" data-lgact="stay" aria-label="Mégse" tabindex="-1"></button><div class="card warn modal" role="alertdialog" aria-modal="true"><h3>Törlöd a(z) „${esc(lg.name)}” bajnokságot?</h3><p class="note" style="margin:4px 0 10px">Mindenkinek megszűnik, és nem lehet visszahozni.</p><div class="row"><button class="btn r" data-lgact="del">Törlöm</button><button class="btn o" data-lgact="stay">Mégse</button></div></div>`
      : S.sure === 'lgleave' ? `<button class="modal-bg" data-lgact="stay" aria-label="Mégse" tabindex="-1"></button><div class="card warn modal" role="alertdialog" aria-modal="true"><h3>Kilépsz a(z) „${esc(lg.name)}” bajnokságból?</h3><p class="note" style="margin:4px 0 10px">${(lg.league_members || []).length <= 1 ? 'Mivel te vagy az utolsó, a bajnokság törlődik.' : owner ? 'Te hoztad létre, ezért a legrégebbi tag kapja meg a beállításokat.' : 'A kóddal később visszaléphetsz.'}</p><div class="row"><button class="btn r" data-lgact="leave">Kilépek</button><button class="btn o" data-lgact="stay">Maradok</button></div></div>` : '';
    /* a közös játékok: elöl a Szezon (Ádám, 2026-12-27), utána a napi játékok; ezek pontjai külön tabellán, a hetibe nem számítanak */
    const sg = X.szRow();
    const day = () => `
    <div class="card today"><div class="meta"><h3>Közös játékok</h3><span class="note">${X.round}. forduló</span></div>
    <ul class="rows in"><li><button data-szact="lg" data-szlg="${esc(lg.id)}"><span><b>${esc(sg.t)}</b><small>${esc(sg.s)}</small></span><span class="st${sg.done ? ' ok' : ''}">${esc(sg.st || 'még nincs')}</span></button></li>${dr.map((x) => `<li><button ${x.attrs}><span><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span><span class="st${x.done ? ' ok' : ''}">${x.done ? '✓ ' : ''}${esc(x.st || 'még nincs')}</span></button></li>`).join('')}</ul>
    ${!all ? '' : next ? `<button class="btn w" ${next.attrs}>${esc(next.t)} ${next.st === 'folyamatban' ? 'folytatása' : 'indítása'}</button>` : `<p class="note fin">Mára kész vagy. Holnap új napi játékok jönnek, szezont bármikor játszhatsz.</p>`}</div>
    <div class="meta" style="margin-top:22px"><h3>Napi pontok</h3><div class="seg" role="group" aria-label="Időszak"><button data-lgd="week" aria-pressed="${dt === 'week'}">Ez a hét</button><button data-lgd="all" aria-pressed="${dt === 'all'}">Összesen</button></div></div>
    <table class="tab"><thead><tr><th>#</th><th>Játékos</th><th class="c">Ma</th><th class="n">Pont</th></tr></thead><tbody>${list.map((x, i) => { const d = td.find((y) => y.id === x.id) || { dn: 0 };
      return `<tr class="${x.me ? 'me' : ''}"><td>${i + 1}.</td><td>${esc(x.nick)} ${X.xp().chip(x.p)}</td><td class="c${d.dn >= all && all ? ' ok' : ''}">${d.dn >= all && all ? '✓' : d.dn ? `${d.dn}/${all}` : '–'}</td><td class="n">${fp(x.tot)}</td></tr>`; }).join('')}</tbody></table>`;
    const W = szRows(lg, t === 'all' ? 'all' : se.wk), any = W.some((x) => x.r), GY = (x) => `${x.r[1]} GY, ${x.r[2]} D, ${x.r[3]} V`;
    const szn = () => `<div class="szhd"><h3>${t === 'all' ? 'Örök rekord' : 'Heti tabella'}</h3><span>${t === 'all' ? 'Minden idők legjobb szezonja' : se.left > 0 ? `Még ${se.left} nap` : 'Ma este zárul'}</span></div>
    <div class="szb l">${W.map((x, i) => `<div class="r${x.me ? ' me' : ''}"><span class="p">${x.r ? `${i + 1}.` : ''}</span><span class="m">${esc(x.nick)}<small>${x.r ? GY(x) + (t === 'all' && x.r[4] ? ` · ${x.r[4].replace(/-/g, '. ')}.` : '') : t === 'all' ? 'Még nincs szezonja' : 'A héten még nem játszott'}</small></span><b>${x.r ? x.r[0] : '–'}</b></div>`).join('')}</div>
    <p class="szw">${t === 'all' ? 'Mindenkinek az eddigi legjobb szezonja, ez nem indul újra.' : `${any ? 'Mindenkinek' : 'Még senki nem játszott ezen a héten. Mindenkinek'} a heti legjobb szezonja számít. Annyiszor próbálod, ahányszor akarod. Hétfőn újraindul.`}</p>
    <button class="btn w szbig" data-szact="lg" data-szlg="${esc(lg.id)}">${X.szOn() ? 'Folytatom a szezont' : 'Új szezon'}</button>
    ${t === 'week' && se.last ? `<p class="lbl">Múlt heti bajnok</p><div class="szb l"><div class="r"><span class="mono">${ic('medal', 22)}</span><span class="m">${esc(se.last.nick)}<small>${se.last.r ? GY(se.last) : 'a napi játékokból'}</small></span><b>${fp(se.last.p)}</b></div></div>` : ''}
    <button class="btn o w" style="margin-top:22px" data-lvact="new" data-lvback="lgTab" data-elolv="${esc(l || 'vegyes')}">${ic('bolt', 18)} Élő meccs most</button>
    <p class="szn">Mindenki egyszerre, a gyorsabb több pontot kap.</p>`;
    return `<div class="top">${title}${X.msgBtn()}<button class="back" data-lgact="menu" aria-label="Bajnokság menü" aria-expanded="${!!S.lgMenu}">${ic('more', 22)}</button></div>${menu}${sure}${S.msg ? `<p class="msg ${S.mk}" role="status">${esc(S.msg)}</p>` : ''}
    <div class="szsg" role="group" aria-label="Nézet">${[['week', 'E hét'], ['all', 'Örök rekord'], ['day', 'Játékok']].map(([k, v]) => `<button data-lgt="${k}" aria-pressed="${t === k}">${v}</button>`).join('')}</div>
    ${t === 'day' ? day() : szn()}
    <ul class="rows"><li><button data-lgact="share"><span>${ic('plus', 18)} Haver meghívása</span><span class="note">kód: ${esc(lg.code)}</span></button></li>${many ? '' : ''}</ul>
    `;
  }
  function vTab() {
    if (!cur()) return `${top('Bajnokság', 'myl')}<p class="msg mu">${L.list == null ? 'Betöltés…' : 'Ez a bajnokság már nem elérhető.'}</p>`;
    return page();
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
      if (!p) { S.lgInv = null; S.lgCode = code; S.msg = 'Nincs ilyen kódú bajnokság. Nézd meg újra a kódot.'; S.mk = 'er'; }
      else S.lgInv = { code, p };
    } catch (e) { S.lgInv = null; S.lgCode = code; S.msg = errText(e); S.mk = 'er'; }
    render();
  }
  function click(b) {
    if (b.dataset.lg) { S.lgCur = b.dataset.lg; LS.set('lgLast', b.dataset.lg); S.lgT = 'week'; S.sure = null; go('lgTab'); return true; }
    if (b.dataset.lgt) { S.lgT = b.dataset.lgt; S.msg = ''; render(); return true; }
    if (b.dataset.lgd) { S.lgD = b.dataset.lgd; render(); return true; }
    if (b.dataset.lgw) { const F = S.lgF, k = b.dataset.lgw; F.who = lvlOf(F) === k ? [] : k === 'vegyes' ? LVS.map(([x]) => x) : [LVS.find(([, v]) => v === k)[0]]; render(); return true; }
    if (b.dataset.lgtr) { S.lgF.tr = !S.lgF.tr; render(); return true; }
    const a = b.dataset.lgact; if (!a) return false;
    if (a === 'menu') { S.lgMenu = !S.lgMenu; render(); return true; }
    S.lgMenu = false;
    if (a === 'new') { S.lgEdit = false; S.lgF = null; go('lgNew'); return true; }
    if (a === 'edit') { S.lgEdit = true; S.lgF = null; go('lgNew'); return true; }
    if (a === 'code') { S.lgInv = null; S.lgCode = ''; go('lgJoin'); return true; }
    if (a === 'share' || a === 'copy') {
      const lg = cur(); if (!lg) return true;
      const txt = `Gyere a „${lg.name}” bajnokságba a Kapufán! Kód: ${lg.code}\n${link(lg.code)}`;
      if (a === 'share') shareText(txt);
      else (navigator.clipboard ? navigator.clipboard.writeText(link(lg.code)) : Promise.reject()).then(() => { S.msg = 'Link kimásolva.'; S.mk = 'ok'; render(); }).catch(() => { S.msg = link(lg.code); S.mk = 'mu'; render(); });
      return true;
    }
    if (a === 'join' && S.lgInv && S.lgInv.p && !L.busy) {
      L.busy = true; S.msg = ''; render();
      api().then((x) => x.join(S.lgInv.code)).then(async (id) => { LS.set('inv', null); L.busy = false; await load(); S.lgCur = id; LS.set('lgLast', id); S.lgT = 'week'; go('lgTab'); S.msg = 'Bent vagy! Jó játékot.'; S.mk = 'ok'; render(); })
        .catch((e) => { L.busy = false; S.msg = errText(e); S.mk = 'er'; render(); });
      return true;
    }
    if (a === 'stay') { S.sure = null; render(); return true; }
    if (a === 'del') {
      if (S.sure !== 'lgdel') { S.sure = 'lgdel'; S.msg = ''; render(); return true; }
      S.sure = null; const id = S.lgCur;
      api().then((x) => x.remove(id)).then(() => { L.list = (L.list || []).filter((x) => x.id !== id); LS.set('lgLast', ''); go('home'); S.msg = 'A bajnokság törölve.'; S.mk = 'ok'; render(); }).catch((e) => { S.msg = /not owner/.test(String(e && e.message)) ? 'Csak a létrehozó törölheti.' : errText(e); S.mk = 'er'; render(); });
      return true;
    }
    if (a === 'leave') {
      if (S.sure !== 'lgleave') { S.sure = 'lgleave'; S.msg = ''; render(); return true; }
      S.sure = null; const id = S.lgCur;
      api().then((x) => x.leave(id)).then(() => { L.list = (L.list || []).filter((x) => x.id !== id); LS.set('lgLast', ''); go('home'); }).catch((e) => { S.msg = errText(e); S.mk = 'er'; render(); });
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
      if (!name) { S.msg = 'Adj nevet a bajnokságnak.'; S.mk = 'er'; render(); return true; }
      if (!F.who.length && !F.tr) { S.msg = 'Válassz legalább egy játékot.'; S.mk = 'er'; render(); return true; }
      if (L.busy) return true;
      const modes = { who: LVS.map(([k]) => k).filter((k) => F.who.includes(k)), tr: F.tr }, ed = S.lgEdit ? cur() : null;
      L.busy = true; S.msg = ''; render();
      api().then((x) => (ed ? x.update(ed.id, name, modes).then(() => ed.id) : x.create(name, modes).then((r) => r.id)))
        .then(async (id) => { L.busy = false; S.lgF = null; await load(); S.lgCur = id; LS.set('lgLast', id); S.lgT = 'week'; go('lgTab'); if (!ed) { S.msg = 'Kész! Küldd el a meghívót a haveroknak.'; S.mk = 'ok'; render(); } })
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

  /* a bajnokságaid egy-egy sorban; short = főoldal: csak a sorok, az új bajnokság és a kód a Haverok oldalon van */
  function list(short) {
    if (L.list == null && !L.loading) load();
    if (L.list == null) return '<p class="msg mu">Betöltés…</p>';
    if (!L.list.length && short) return `<ul class="rows"><li><button data-go="myl" class="lgrw"><span class="mono">${ic('group', 22)}</span><span><b>Játssz a haverokkal</b><small>Csinálj bajnokságot, vagy lépj be kóddal</small></span>${ic('chev', 18)}</button></li></ul>`;
    if (!L.list.length) return `<div class="card lgempty"><span class="mono">${ic('group', 22)}</span><h3>Még nincs bajnokságod</h3><p class="note">Hozz létre egyet, és hívd meg a haverokat, vagy lépj be a kóddal, amit tőlük kaptál.</p><div class="row"><button class="btn" data-lgact="new">Új bajnokság</button><button class="btn o" data-lgact="code">Van kódom</button></div></div>${L.err ? `<p class="note">${esc(L.err)}</p>` : ''}`;
    return `<ul class="rows">${L.list.map((lg) => { const wk = weekOf(dayKey), r = szRows(lg, wk), i = r.findIndex((x) => x.me && x.r), m = lg.modes || {}, l = lvlOf(m);
      const ld = r[0] && r[0].r ? r[0] : null;
      const ini = lg.name.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || lg.name.slice(0, 2).toUpperCase(), col = ['#E53935', '#1565C0', '#7C4DFF', '#FF6B2C', '#00897B'][[...lg.id].reduce((a, c) => a + c.charCodeAt(0), 0) % 5];
      return `<li><button data-lg="${esc(lg.id)}" class="lgrw"><span class="mono">${esc(ini.length < 2 ? lg.name.slice(0, 2).toUpperCase() : ini)}</span><span><b>${esc(lg.name)}</b><small>${r.length} játékos · ${ld ? (ld.me ? 'te vezetsz' : `${esc(ld.nick)} vezet, ${ld.r[0]} pont`) : 'a héten még senki nem játszott'}</small></span>${i >= 0 ? `<span class="plc${i === 0 ? ' first' : ''}">${i + 1}.</span>` : ''}</button></li>`; }).join('')}
      </ul>${short ? '' : '<div class="two"><button data-lgact="new">+ Új bajnokság</button><button data-lgact="code">Belépés kóddal</button></div>'}${L.err ? `<p class="note">${esc(L.err)}</p>` : ''}`;
  }
  const has = () => !!(L.list && L.list.length);
  const names = () => { if (L.list == null && !L.loading) load(); return L.list == null ? null : L.list.map((x) => x.name); };
  const mates = () => new Set((L.list || []).flatMap((lg) => (lg.league_members || []).map((m) => m.user_id)));
  return { rival, main, szMates, has, names, mates, card, list, click, input, submit, enter, pending, views: { lgNew: vNew, lgJoin: vJoin, lgTab: vTab } };
}
