// Élő meccs: valós idejű Ki vagyok? szoba a haverokkal (Supabase Realtime broadcast + presence, adatbázis nélkül).
// A házigazda böngészője vezeti a meccset: ő sorsolja a játékosokat, ő lépteti a nyomokat, ő számolja a pontot,
// és minden változáskor kiküldi a teljes állást ('st'). A többiek csak a saját tippjük eredményét küldik ('ans').
/* eslint-disable */

const CL = 25000;      // ennyi idő jut egy nyomra (5 nyom = 125 mp)
const REV = 6000;      // a megoldás ennyi ideig látszik a következő kérdés előtt
const TRIES = 3;       // ennyi rossz tipp után kiesik a körből
const LVS = ['könnyű', 'közepes', 'nehéz'];
const MIX = ['könnyű', 'közepes', 'közepes', 'nehéz', 'nehéz'];
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function makeLive(X) {
  const { esc, top, render, go, S, LS, getNick, inputBlock, match, pool, allWho, todayNames, shareText, appUrl, getApi, pick } = X;
  const L = { api: null, room: null, code: '', host: false, me: null, st: 'off', pres: [], G: null, until: 0, my: null, tick: null, seen: 0, err: '' };

  /* ---- meghívó link: ?elo=KOD ---- */
  try {
    const c = new URLSearchParams(location.search).get('elo');
    if (c) {
      LS.set('eloInv', clean(c));
      const q = new URLSearchParams(location.search); q.delete('elo');
      history.replaceState(history.state, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
    }
  } catch (e) {}
  function clean(c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); }
  const newCode = () => Array.from({ length: 5 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join('');
  const link = () => `${appUrl()}?elo=${encodeURIComponent(L.code)}`;
  const cap = (t) => { t = String(t || ''); return t.charAt(0).toUpperCase() + t.slice(1); };
  const sum = (o) => Object.values(o || {}).reduce((a, b) => a + b, 0);
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---- kapcsolat ---- */
  async function connect(code, host, snap) {
    leave(true);
    L.code = code; L.host = host; L.G = (snap && snap.G) || null; L.until = (snap && snap.until) || 0; L.pres = []; L.st = 'connecting'; L.err = ''; L.lostShown = false; L.my = (snap && snap.my) || null; L.seen = Date.now();
    S.lvOn = true; S.lvCode = '';
    go('lvRoom', !!snap);
    try {
      const api = await getApi(); if (!api) throw new Error('offline');
      L.api = api; L.me = await api.me(); if (!L.me) throw new Error('offline');
      if (host && !L.G) L.G = { ph: 'lobby', host: L.me, lv: ((v) => (LVS.includes(v) ? v : 'vegyes'))(S.lvLevel || 'vegyes'), n: LS.get('eloN', 5), r: 0, k: 0, q: [], sc: {}, hit: {}, got: [], out: [], nk: { [L.me]: getNick() } };
      L.room = api.join(code, { id: L.me, nick: getNick() || 'Névtelen', host }, {
        st(p) { if (L.host || !p || !p.G) return; const r0 = L.G ? L.G.r + L.G.ph : null; const same = JSON.stringify(L.G) === JSON.stringify(p.G); L.G = p.G; L.until = Date.now() + (p.rem || 0); L.seen = Date.now(); if (r0 !== null && r0 !== L.G.r + L.G.ph && L.G.ph === 'q') newRound(); if (!same) render(); },
        ans(p) { if (L.host) onAns(p); },
        hello() { if (L.host) push(); },
        bye(p) { if (!L.host && L.G && p && p.id === L.G.host) { L.G = Object.assign({}, L.G, { ph: 'gone' }); render(); } },
        presence(list) { L.pres = list; if (L.host && L.G) { for (const x of list) if (x.id && x.nick) L.G.nk[x.id] = x.nick; if (L.G.ph === 'q') checkAll(); } render(); },
        status(s) {
          if (s === 'on') { L.st = 'on'; L.seen = Date.now(); if (L.host) push(); else L.room.send('hello', { id: L.me }); }
          else if (L.st !== 'off') L.st = 'err';
          render();
        },
      });
      clearInterval(L.tick); L.tick = setInterval(tick, 250);
    } catch (e) { L.st = 'err'; L.err = 'Most nincs kapcsolat a szerverrel. Próbáld újra kicsit később.'; render(); }
  }
  function leave(silent) {
    if (L.room) { try { if (L.host) L.room.send('bye', { id: L.me }); } catch (e) {} const r = L.room; L.room = null; setTimeout(() => r.leave(), 200); }
    clearInterval(L.tick); L.tick = null; L.st = 'off'; L.G = null; L.host = false; S.lvOn = false;
    if (!silent) render();
  }

  /* ---- házigazda: állás kiküldése és léptetése ---- */
  function push() {
    if (!L.host || !L.G || !L.room) return;
    const rem = Math.max(0, L.until - Date.now());
    L.room.send('st', { G: L.G, rem }); L.lastPush = Date.now();
  }
  function startGame() {
    const G = L.G, n = G.n, skip = new Set(safe(todayNames, []));
    const want = G.lv === 'vegyes' ? Array.from({ length: n }, (_, i) => MIX[i % MIX.length]) : Array(n).fill(G.lv);
    const used = new Set(), q = [], ql = [];
    for (const lv of want) {
      const P = pool(lv) || [], fresh = pick.peek('who', P.filter((p) => !skip.has(p.n) && !used.has(p.n)), 1, (x) => x.n);
      const p = fresh[0] || shuffle(P.filter((x) => !used.has(x.n)))[0]; if (!p) continue;
      used.add(p.n); pick.note('who', [p], (x) => x.n); q.push(allWho().indexOf(p)); ql.push(lv);
    }
    Object.assign(G, { ph: 'q', r: 0, k: 0, q, ql, sc: {}, hit: {}, got: [], out: [] });
    for (const x of L.pres) if (x.id) G.sc[x.id] = 0;
    G.sc[L.me] = 0;
    newRound(); L.until = Date.now() + CL; push(); render();
  }
  function advance() {
    const G = L.G; if (!G) return;
    if (G.ph === 'q') {
      if (G.k < 4) { G.k++; L.until = Date.now() + CL; }
      else { G.ph = 'rev'; L.until = Date.now() + REV; }
    } else if (G.ph === 'rev') {
      if (G.r + 1 >= G.q.length) { G.ph = 'end'; L.until = 0; }
      else { G.r++; G.k = 0; G.got = []; G.out = []; G.ph = 'q'; L.until = Date.now() + CL; newRound(); }
    }
    push(); render();
  }
  function onAns(p) {
    const G = L.G; if (!G || G.ph !== 'q' || !p || p.r !== G.r || !p.id) return;
    if (p.nick) G.nk[p.id] = String(p.nick).slice(0, 20);
    if (G.sc[p.id] == null) G.sc[p.id] = 0;
    if (G.got.some((x) => x.id === p.id) || G.out.includes(p.id)) { push(); return; }
    if (p.ok) {
      const pts = Math.max(1, 5 - Math.max(G.k, p.k || 0) - (p.c || 0)) + (G.got.length ? 0 : 1);
      G.got.push({ id: p.id, pts }); G.sc[p.id] += pts; G.hit[p.id] = (G.hit[p.id] || 0) + 1;
    } else if (p.out) G.out.push(p.id);
    checkAll(); push(); render();
  }
  // ha mindenki, aki bent van, eltalálta vagy kiesett, nem kell kivárni a nyomokat
  function checkAll() {
    const G = L.G; if (!G || G.ph !== 'q') return;
    const ids = [...new Set(L.pres.map((x) => x.id).filter(Boolean))];
    if (!ids.length) return;
    if (ids.every((id) => G.got.some((x) => x.id === id) || G.out.includes(id))) { G.ph = 'rev'; L.until = Date.now() + REV; }
  }
  function tick() {
    if (!L.room) return;
    const now = Date.now();
    if (L.host && L.G && (L.G.ph === 'q' || L.G.ph === 'rev') && now >= L.until) advance();
    else if (L.host && L.G && now - (L.lastPush || 0) > 5000) push(); // szívverés: aki lemaradt egy üzenetről, utoléri
    // a saját találat / kiesés újraküldése, ha a házigazda még nem könyvelte el
    const my = L.my, G = L.G;
    if (!L.host && my && (my.ok || my.out) && my.msg && G && G.ph === 'q' && G.r === my.r && !G.got.some((x) => x.id === L.me) && !(G.out || []).includes(L.me) && now - my.at > 2500 && my.tries < 4) { my.at = now; my.tries++; L.room.send('ans', my.msg); }
    if (!L.G && L.st === 'on' && now - L.seen > 6000 && !L.lostShown) { L.lostShown = true; render(); }
    const t = document.getElementById('lvt'), bar = document.getElementById('lvbar');
    if (t || bar) {
      const rem = Math.max(0, L.until - now), tot = G && G.ph === 'rev' ? REV : CL;
      if (t) t.textContent = Math.ceil(rem / 1000) + ' mp';
      if (bar) bar.style.width = Math.min(100, (rem / tot) * 100) + '%';
    }
  }
  function newRound() { L.my = null; S.msg = ''; S.input = ''; S.sugOff = false; }
  // saját segítségek a körben: korábbi nyom (k) és jokerek (j); a nyomot a házigazda órája is lépteti
  function myRound() { const G = L.G; if (!L.my || L.my.r !== G.r) L.my = { r: G.r, wrong: 0, ok: false, out: false, k: 0, j: [] }; return L.my; }
  const myK = () => { const G = L.G, my = L.my && L.my.r === G.r ? L.my : null; return Math.max(G.k, my ? my.k : 0); };
  const jfree = () => { const G = L.G; return ((G.ql || [])[G.r] || '') !== 'könnyű'; }; // mint a Ki vagyok?-ban: csak könnyűn kerül pontba
  const jcost = (my) => (jfree() ? 0 : (my.j || []).length);
  const worth = () => { const my = L.my && L.my.r === L.G.r ? L.my : { j: [] }; return Math.max(1, 5 - myK() - jcost(my)); };
  function help(a) {
    const G = L.G; if (!G || G.ph !== 'q') return;
    const my = myRound(); if (my.ok || my.out) return;
    if (a === 'next' && myK() < 4 && worth() > 1) my.k = myK() + 1;
    if ((a === 'nat' || a === 'pos') && !my.j.includes(a) && (jfree() || worth() > 1)) my.j.push(a);
    if (a === 'pass') { S.msg = 'Passzoltál ebben a körben.'; S.mk = 'mu'; sendOut(my); return; }
    S.msg = ''; render();
  }
  // kiesés a körből (elfogyott tipp vagy passz): a házigazda így nem várja tovább ezt a játékost
  function sendOut(my) {
    const G = L.G; my.out = true; my.at = Date.now(); my.tries = 0; my.msg = { id: L.me, nick: getNick(), r: G.r, out: true };
    if (L.host) onAns(my.msg); else { L.room.send('ans', my.msg); render(); }
  }
  function safe(f, d) { try { return f(); } catch (e) { return d; } }

  /* ---- tipp ---- */
  function guess(view, text) {
    if (view !== 'lvRoom') return false;
    if (String(text || '').trim().length < 2) { S.msg = ''; render(); return true; } // üres / egybetűs Enter ne számítson tippnek
    const G = L.G; if (!G || G.ph !== 'q' || !L.room) return true;
    const p = allWho()[G.q[G.r]]; if (!p) return true;
    const my = myRound();
    if (my.ok || my.out || G.got.some((x) => x.id === L.me)) return true;
    const m = match(text, [p.n]);
    if (m.none) { S.msg = 'Ezt a nevet nem ismerem. Válassz a javaslatokból.'; S.mk = 'mu'; render(); return true; }
    if (m.ambiguous) { S.msg = 'Több játékosra is illik. Írd be a teljes nevet.'; S.mk = 'mu'; render(); return true; }
    S.input = '';
    if (m.name === p.n) {
      my.ok = true; my.at = Date.now(); my.tries = 0; my.msg = { id: L.me, nick: getNick(), r: G.r, ok: true, k: my.k, c: jcost(my) };
      S.msg = `Talált! ${p.n}`; S.mk = 'ok'; S.fx = 'hit';
      if (L.host) onAns(my.msg); else { L.room.send('ans', my.msg); render(); }
      return true;
    }
    my.wrong++; S.fx = 'miss';
    if (my.wrong >= TRIES) {
      S.msg = `Nem ${m.name}. Elfogyott a ${TRIES} tipped ebben a körben.`; S.mk = 'er';
      sendOut(my);
      return true;
    }
    S.msg = `Nem ${m.name}. Még ${TRIES - my.wrong} tipped van.`; S.mk = 'er'; render();
    return true;
  }

  /* ---- nézetek ---- */
  const nick = (id) => (L.G && L.G.nk && L.G.nk[id]) || (L.pres.find((x) => x.id === id) || {}).nick || 'Névtelen';
  const hostIn = () => !!L.G && L.pres.some((x) => x.id === L.G.host);
  function board(cur) {
    const G = L.G, ids = [...new Set([...Object.keys(G.sc || {}), ...L.pres.map((x) => x.id).filter(Boolean)])];
    const rows = ids.map((id) => ({ id, pts: (G.sc || {})[id] || 0, hit: (G.hit || {})[id] || 0, g: (G.got || []).find((x) => x.id === id), out: (G.out || []).includes(id), on: L.pres.some((x) => x.id === id) })).sort((a, b) => b.pts - a.pts || b.hit - a.hit);
    return `<table class="lvtab"><thead><tr><th>#</th><th>Játékos</th>${cur ? '<th></th>' : '<th class="n">Talált</th>'}<th class="n">Pont</th></tr></thead><tbody>${rows.map((r, i) => `<tr class="${r.id === L.me ? 'me' : ''}${r.on ? '' : ' off'}"><td>${i + 1}.</td><td>${esc(nick(r.id))}${r.on ? '' : ' <small class="note">(kilépett)</small>'}</td>${cur ? `<td class="n">${r.g ? `<span class="pp ok">+${r.g.pts}</span>` : r.out ? '<span class="pp er">✕</span>' : ''}</td>` : `<td class="n">${r.hit}/${G.q.length}</td>`}<td class="n"><b>${r.pts}</b></td></tr>`).join('')}</tbody></table>`;
  }
  function vMenu() {
    const msg = S.msg ? `<p class="msg ${S.mk}" role="status">${esc(S.msg)}</p>` : '';
    return `${top('Élő meccs', 'myl')}
    <p class="intro">Ki vagyok? élőben, egyszerre a haverokkal. Mindenkinél ugyanaz a nyom jelenik meg, és aki hamarabb rájön, több pontot kap.</p>
    <div class="card"><h3>Új meccs</h3><p class="note" style="margin:4px 0 12px">Te leszel a házigazda: kapsz egy kódot és egy linket, amivel a többiek belépnek.</p><button class="btn w" data-lvact="new">Meccs nyitása</button></div>
    <form class="card" id="lvjf" autocomplete="off"><h3>Belépés kóddal</h3><p class="note" style="margin:4px 0 10px">Írd be a kódot, amit a házigazdától kaptál.</p>
    <div class="irow"><input id="lvc" type="text" maxlength="6" value="${esc(S.lvCode || '')}" placeholder="pl. K7MQ2" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:.12em"><button class="btn" type="submit">Belépés</button></div>${msg}</form>`;
  }
  function vRoom() {
    const G = L.G, back = S.lvBack || 'lvMenu'; // saját bajnokságból indítva oda tér vissza
    if (L.st === 'err') return `${top('Élő meccs', back)}<p class="msg er">${esc(L.err || 'Megszakadt a kapcsolat.')}</p><div class="row" style="margin-top:12px"><button class="btn" data-lvact="retry">Újrapróbálom</button><button class="btn o" data-lvact="leave">Kilépés</button></div>`;
    if (!G) {
      const lost = L.st === 'on' && Date.now() - L.seen > 6000;
      return `${top('Élő meccs', back)}${lost ? `<p class="msg mu">Ezzel a kóddal (${esc(L.code)}) most nincs nyitott meccs. Lehet, hogy a házigazda már bezárta, vagy elírtad a kódot.</p><div class="row" style="margin-top:12px"><button class="btn o" data-lvact="leave">Vissza</button></div>` : `<p class="msg mu">Kapcsolódás a meccshez (${esc(L.code)})…</p>`}`;
    }
    if (G.ph === 'gone') return `${top('Élő meccs', back)}<p class="msg mu">A házigazda bezárta a meccset.</p>${Object.keys(G.sc || {}).length && G.q.length ? `<div class="card"><h3>Állás a végén</h3>${board(false)}</div>` : ''}<div class="row" style="margin-top:12px"><button class="btn o" data-lvact="leave">Vissza</button></div>`;
    const warn = !L.host && !hostIn() && L.st === 'on' ? '<p class="msg mu">A házigazda kapcsolata megszakadt. Ha visszajön, folytatódik a meccs.</p>' : '';
    if (G.ph === 'lobby') return vLobby(warn);
    if (G.ph === 'end') return vEnd(warn);
    const p = allWho()[G.q[G.r]] || { n: '?', c: [] }, rev = G.ph === 'rev';
    const mine = (G.got || []).find((x) => x.id === L.me), my = L.my && L.my.r === G.r ? L.my : null, kk = rev ? 4 : myK();
    const rem = Math.max(0, L.until - Date.now());
    let input = '';
    if (!rev) {
      if (mine) input = `<p class="msg ok" role="status">Talált! +${mine.pts} pont${G.got[0] && G.got[0].id === L.me ? ' (te voltál az első)' : ''}. Várjuk a többieket.</p>`;
      else if (my && my.ok) input = `<p class="msg ok" role="status">Talált! A pont mindjárt megjelenik…</p>`;
      else if (my && my.out) input = `<p class="msg ${S.mk === 'mu' ? 'mu' : 'er'}" role="status">${esc(S.msg || 'Kiszálltál ebből a körből.')} Várjuk a többieket.</p>`;
      else {
        const w = worth(), j = (my && my.j) || [], fr = jfree(), can = w > 1;
        const chips = [j.includes('nat') ? `<span class="chip">${p.f || ''} ${esc(cap(p.na))}</span>` : '', j.includes('pos') ? `<span class="chip">⚽ ${esc(cap(p.po))}</span>` : ''].join('');
        const btns = [kk < 4 ? `<button class="btn o sm" data-lvhelp="next"${can ? '' : ' disabled'}>Még egy nyom (−1 pont)</button>` : '',
          !j.includes('nat') ? `<button class="btn o sm" data-lvhelp="nat"${can || fr ? '' : ' disabled'}>Nemzetiség (${fr ? 'ingyen' : '−1 pont'})</button>` : '',
          !j.includes('pos') ? `<button class="btn o sm" data-lvhelp="pos"${can || fr ? '' : ' disabled'}>Poszt (${fr ? 'ingyen' : '−1 pont'})</button>` : '',
          `<button class="btn o sm" data-lvhelp="pass">Passz, nem tudom</button>`].join('');
        input = inputBlock(`Ki az? · most ${w}${G.got.length ? '' : ' (+1 az elsőnek)'} pont jár`, '') + `<div class="jok">${chips}${btns}</div>`;
      }
    }
    return `${top('Élő meccs', back)}${warn}
    <div class="meta"><span>${G.r + 1}. kérdés / ${G.q.length} · ${esc((G.ql || [])[G.r] || '')}</span><span id="lvt">${Math.ceil(rem / 1000)} mp</span></div>
    <div class="lvbar"><i id="lvbar" class="${rev ? 'rev' : ''}" style="width:${Math.min(100, (rem / (rev ? REV : CL)) * 100)}%"></i></div>
    <div class="pips">${G.q.map((_, j) => `<i class="${j < G.r ? 'ok' : j === G.r ? 'on' : ''}"></i>`).join('')}</div>
    ${rev ? `<div class="pcard"><span class="fl" aria-hidden="true">${p.f || '⚽'}</span><div class="pc"><b>${esc(p.n)}</b><span class="sub">${esc(p.na || '')} ${esc(p.po || '')}</span></div></div>
      <p class="note">${G.got.length ? `Eltalálta: ${G.got.map((x) => esc(nick(x.id))).join(', ')}.` : 'Most senki nem találta el.'} ${G.r + 1 < G.q.length ? 'Jön a következő kérdés…' : 'Jön az eredmény…'}</p>` : ''}
    <ol class="clues">${p.c.slice(0, kk + 1).map((c, j) => `<li><b>${j + 1}</b>${esc(c)}</li>`).join('')}</ol>
    ${input}
    <div class="card"><h3>Élő állás</h3>${board(true)}</div>
    <div class="row"><button class="btn o sm" data-lvact="${L.host ? 'close' : 'leave'}">${L.host ? (S.sure === 'lvclose' ? 'Biztosan? Koppints újra' : 'Meccs bezárása') : 'Kilépés'}</button></div>`;
  }
  function vLobby(warn) {
    const G = L.G, ids = [...new Map(L.pres.filter((x) => x.id).map((x) => [x.id, x])).values()];
    const set = L.host ? `<div class="card"><h3>Beállítások</h3>
      <p class="note" style="margin:6px 0 0">Szint: ${esc(G.lv === 'vegyes' ? 'vegyes, könnyűtől a nehézig' : G.lv)}</p>
      <p class="note" style="margin:6px 0 0">Kérdések száma</p><div class="tabs" role="group" aria-label="Kérdések száma">${[5, 10].map((n) => `<button data-lvn="${n}" aria-pressed="${G.n === n}">${n}</button>`).join('')}</div></div>` :
      `<p class="note">Beállítás: ${esc(G.lv)} · ${G.n} kérdés</p>`;
    return `${top('Élő meccs', 'lvMenu')}${warn}
    <div class="card lvcode"><span class="note">Meccskód</span><b>${esc(L.code)}</b>
    <div class="row" style="margin-top:12px"><button class="btn sm" data-lvact="share">Meghívó küldése</button><button class="btn o sm" data-lvact="copy">Link másolása</button></div></div>
    ${S.msg ? `<p class="msg ${S.mk}" role="status">${esc(S.msg)}</p>` : ''}
    <div class="card"><h3>Váró · ${ids.length} játékos</h3><ul class="lvppl">${ids.map((x) => `<li>${esc(x.nick || 'Névtelen')}${x.id === G.host ? ' <span class="tag">házigazda</span>' : ''}${x.id === L.me ? ' <small class="note">(te)</small>' : ''}</li>`).join('')}</ul></div>
    ${set}
    <div class="card"><h3>Szabályok</h3><p class="note" style="margin:4px 0 0">Mindenkinél egyszerre jelenik meg ugyanaz a nyom, ${CL / 1000} másodpercenként jön a következő. Ha eltalálod, annyi pont jár, ahány nyom még hátravolt (5-től 1-ig), és aki elsőként találja el, +1 bónuszt kap. Körönként ${TRIES} tipped van. Ha elakadsz, kérhetsz korábban új nyomot (−1 pont), és van nemzetiség- és posztjoker is (könnyű szinten −1 pont, máshol ingyen). Ha nem tudod, passzolhatsz: ha mindenki eltalálta vagy passzolt, azonnal jön a megoldás.</p></div>
    ${L.host ? `<button class="btn w" data-lvact="start">Indítás</button>` : `<p class="msg mu">Várjuk, hogy ${esc(nick(G.host))} elindítsa a meccset.</p>`}
    <div class="row" style="margin-top:10px"><button class="btn o sm" data-lvact="leave">${L.host ? 'Meccs bezárása' : 'Kilépés'}</button></div>`;
  }
  function vEnd(warn) {
    const G = L.G, ids = Object.keys(G.sc || {}).sort((a, b) => (G.sc[b] || 0) - (G.sc[a] || 0));
    const w = ids[0], place = ids.indexOf(L.me) + 1;
    if (place && X.xp && !G.xpDone) { G.xpDone = 1; const k = 'live:' + G.host + ':' + (G.q || []).map((q) => (q && (q.n || q)) || '').join('|').slice(0, 200); setTimeout(() => X.xp({ kind: 'live', key: k, win: place === 1 && (G.sc[L.me] || 0) > 0 }) && render(), 0); }
    return `${top('Élő meccs', 'lvMenu')}${warn}
    <div class="card"><span class="note">Vége a meccsnek</span><h2 style="margin:4px 0 0">${w ? `${esc(nick(w))} nyert, ${G.sc[w] || 0} ponttal` : 'Vége'}</h2>${place ? `<p class="note" style="margin:6px 0 0">Te: ${place}. hely, ${G.sc[L.me] || 0} pont</p>` : ''}</div>
    <div class="card"><h3>Eredménytábla</h3>${board(false)}</div>
    <div class="row">${L.host ? '<button class="btn" data-lvact="again">Visszavágó</button>' : ''}<button class="btn o" data-lvact="shareres">Megosztás</button></div>
    ${L.host ? '' : `<p class="note">Ha ${esc(nick(G.host))} visszavágót indít, itt kezdődik.</p>`}
    <div class="row" style="margin-top:10px"><button class="btn o sm" data-lvact="leave">Kilépés</button></div>`;
  }

  /* ---- események ---- */
  function click(b) {
    if (b.dataset.lvlv && L.host && L.G) { L.G.lv = b.dataset.lvlv; LS.set('eloLv', L.G.lv); push(); render(); return true; }
    if (b.dataset.lvn && L.host && L.G) { L.G.n = +b.dataset.lvn; LS.set('eloN', L.G.n); push(); render(); return true; }
    if (b.dataset.lvhelp) { help(b.dataset.lvhelp); return true; }
    const a = b.dataset.lvact; if (!a) return false;
    if (a === 'new') { S.msg = ''; connect(newCode(), true); return true; }
    if (a === 'start' && L.host && L.G && L.G.ph === 'lobby') { S.msg = ''; startGame(); return true; }
    if (a === 'again' && L.host && L.G) { S.msg = ''; L.G.ph = 'lobby'; startGame(); return true; }
    if (a === 'retry') { const c = L.code, h = L.host; connect(c, h, snap()); return true; }
    if (a === 'close') { if (S.sure !== 'lvclose') { S.sure = 'lvclose'; render(); return true; } S.sure = null; leave(); go(S.lvBack || 'lvMenu'); return true; }
    if (a === 'leave') { leave(); go(S.lvBack || 'lvMenu'); return true; }
    if (a === 'share') { shareText(`Gyere élő Kapufa-meccsre! Kód: ${L.code}\n${link()}`); return true; }
    if (a === 'copy') { (navigator.clipboard ? navigator.clipboard.writeText(link()) : Promise.reject()).then(() => { S.msg = 'Link kimásolva.'; S.mk = 'ok'; render(); }).catch(() => { S.msg = link(); S.mk = 'mu'; render(); }); return true; }
    if (a === 'shareres') {
      const G = L.G, ids = Object.keys(G.sc || {}).sort((x, y) => (G.sc[y] || 0) - (G.sc[x] || 0));
      shareText(`Kapufa · Élő meccs · ${ids.indexOf(L.me) + 1}. hely / ${ids.length} · ${G.sc[L.me] || 0} pont\n${ids.slice(0, 5).map((id, i) => `${i + 1}. ${nick(id)} ${G.sc[id] || 0}`).join('\n')}\nJátssz te is: ${appUrl()}`, { mode: 'Élő meccs', sub: `${ids.indexOf(L.me) + 1}. hely / ${ids.length} játékos`, score: G.sc[L.me] || 0, unit: 'pont', rows: ids.slice(0, 5).map((id) => [nick(id), G.sc[id] || 0, id === L.me]) });
      return true;
    }
    return false;
  }
  function input(e) {
    if (e.target.id === 'lvc') { S.lvCode = e.target.value; return true; }
    if (e.target.id === 'gi' && S.view === 'lvRoom' && S.mk === 'mu') S.msg = ''; // a „nem ismerem / több játékosra illik” üzenet gépeléskor tűnjön el
    return false;
  }
  function submit(e) {
    if (e.target.id !== 'lvjf') return false;
    const c = clean(document.getElementById('lvc').value); S.lvCode = c;
    if (c.length < 4) { S.msg = 'Írd be a meccskódot.'; S.mk = 'er'; render(); return true; }
    S.msg = ''; connect(c, false); return true;
  }
  // nézetváltáskor: ha kilép a szobából (pl. vissza gomb), bontjuk a kapcsolatot
  function enter(v) { if (v !== 'lvRoom' && L.room) leave(true); if (v === 'home' && getNick() && LS.get('eloInv', null)) setTimeout(pending, 0); }
  // meghívó linkről jött: becenév után rögtön belép a szobába
  function pending() { const c = LS.get('eloInv', null); if (!c || !getNick()) return false; LS.set('eloInv', null); connect(c, false); return true; }
  /* újratöltés után vissza ugyanabba a szobába: a házigazda a teljes állást viszi tovább, a vendég a saját tippjeit és jokereit */
  const snap = () => (L.st === 'off' || !L.code ? null : { t: Date.now(), code: L.code, host: L.host, G: L.G, until: L.until, my: L.my, back: S.lvBack || null });
  function restore(s) {
    if (!s || !s.code || Date.now() - s.t > 15 * 60000) return false;
    S.lvBack = s.back; connect(s.code, !!s.host, s); return true;
  }

  return { click, input, submit, enter, guess, pending, snap, restore, views: { lvMenu: vMenu, lvRoom: vRoom } };
}
