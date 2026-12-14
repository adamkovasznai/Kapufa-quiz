// Push értesítés a napi fordulóról (Web Push, VAPID).
// iPhone-on csak a főképernyőre tett appban működik (iOS 16.4+), és csak gombnyomásra lehet engedélyt kérni.
/* eslint-disable */

// A nyilvános VAPID-kulcs nyilvánosra van szánva (a böngésző ezzel azonosítja a küldőt), a privát párja csak Vercelen van.
const VAPID_PUBLIC = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || 'BA3sE27QiCBorV3fyA1qMMNl3Eax1CUiiuvZVb1zHmAmKuO6zqMMqwkSPNYLYC1dhLQRd8HZJGhCJj05FHj-3kA';

const b64ToBytes = (s) => {
  const p = (s + '='.repeat((4 - (s.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(p); const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
};

import { ic } from './icons.js';

export function makePush({ esc, render, getApi, LS }) {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1);
  const standalone = typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true);
  const supported = typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const P = { sub: null, checked: false, busy: false, msg: '', mk: 'mu', prefs: LS.get('push', { m: true, e: true }) };

  async function reg() {
    const r = await navigator.serviceWorker.getRegistration();
    return r || navigator.serviceWorker.register('/sw.js');
  }
  async function check() {
    if (!supported) { P.checked = true; return; }
    try { const r = await navigator.serviceWorker.getRegistration(); P.sub = r ? await r.pushManager.getSubscription() : null; } catch (e) { P.sub = null; }
    P.checked = true;
  }
  // ha már fel van iratkozva, a feliratkozást a mostani fiókhoz kötjük (pl. belépés után)
  check().then(() => { render(); if (P.sub) save().catch(() => {}); });

  async function save() {
    if (!P.sub) return;
    const api = await getApi(); if (!api) throw new Error('offline');
    await api.save(P.sub.toJSON(), P.prefs);
  }
  async function enable() {
    const perm = await Notification.requestPermission(); // gombnyomásra, ahogy az iOS megköveteli
    if (perm !== 'granted') throw Object.assign(new Error('denied'), { code: perm });
    const r = await reg(); await navigator.serviceWorker.ready;
    P.sub = (await r.pushManager.getSubscription()) || (await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(VAPID_PUBLIC) }));
    try { await save(); } catch (e) { P.sub = null; throw e; } // csak akkor „bekapcsolt”, ha a szerver is tudja
  }
  async function disable() {
    const s = P.sub; P.sub = null;
    if (!s) return;
    const api = await getApi().catch(() => null);
    if (api) await api.remove(s.endpoint).catch(() => {});
    await s.unsubscribe().catch(() => {});
  }

  function run(p, ok) {
    P.busy = true; P.msg = ''; render();
    p.then(() => { P.msg = ok; P.mk = 'ok'; })
      .catch((e) => {
        P.mk = 'er';
        P.msg = e && e.code === 'denied' ? 'Le van tiltva az értesítés. iPhone-on: Beállítások → Értesítések → Kapufa → Értesítések engedélyezése, aztán próbáld újra.'
          : e && e.code === 'default' ? 'Nem adtál engedélyt. Ha meggondolod magad, nyomd meg újra a gombot.'
          : 'Most nem sikerült bekapcsolni (nincs kapcsolat a szerverrel?). Próbáld újra később.';
      })
      .finally(() => { P.busy = false; render(); });
  }

  const guide = `<ol class="note" style="margin:8px 0 0;padding-left:20px;line-height:1.5">
    <li>Nyisd meg az oldalt <b>Safariban</b>.</li>
    <li>Koppints alul a <b>Megosztás</b> gombra (négyzet felfelé mutató nyíllal).</li>
    <li>Görgess le, és válaszd a <b>Főképernyőhöz adás</b> lehetőséget, majd a <b>Hozzáadás</b>-t.</li>
    <li>Indítsd a Kapufát a <b>főképernyőről</b>, és itt, a Fiók oldalon kapcsold be az értesítéseket.</li></ol>`;

  function card() {
    const msg = P.msg ? `<p class="msg ${P.mk}" role="status" aria-live="polite">${esc(P.msg)}</p>` : '';
    const head = '<h3>Értesítések</h3>';
    if (ios && !standalone) return `<div class="card">${head}<p class="note" style="margin-top:6px">iPhone-on csak akkor kapsz értesítést a napi fordulóról, ha a Kapufát a főképernyőre teszed, és onnan indítod:</p>${guide}</div>`;
    if (!supported) return `<div class="card">${head}<p class="note" style="margin-top:6px">Ez a böngésző nem tud értesítést küldeni. iPhone-on frissíts legalább iOS 16.4-re, és tedd a Kapufát a főképernyőre.</p></div>`;
    if (!P.checked) return `<div class="card">${head}<p class="note">Egy pillanat…</p></div>`;
    if (!P.sub) return `<div class="card">${head}<p class="note" style="margin-top:6px">Reggel szólunk, ha itt a mai forduló, este pedig emlékeztetünk, ha még nem játszottál.</p>
      <div class="row" style="margin-top:12px"><button class="btn" data-act="push-on"${P.busy ? ' disabled' : ''}>${P.busy ? 'Egy pillanat…' : `${ic('bell')} Értesítések bekapcsolása`}</button></div>${msg}</div>`;
    const tg = (k, label) => `<button aria-pressed="${!!P.prefs[k]}" data-act="push-${k}"${P.busy ? ' disabled' : ''}>${label}</button>`;
    return `<div class="card">${head}<p class="note" style="margin-top:6px">Be vannak kapcsolva ezen az eszközön. Mikor szóljunk?</p>
      <div class="tabs" role="group" aria-label="Értesítések" style="margin-top:8px">${tg('m', 'Reggel 8-kor: új forduló')}${tg('e', 'Este 7-kor, ha még nem játszottam')}</div>
      <div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap"><button class="btn o" data-act="push-test"${P.busy ? ' disabled' : ''}>Próbaértesítés</button><button class="btn o" data-act="push-off"${P.busy ? ' disabled' : ''}>Értesítések kikapcsolása</button></div>${msg}</div>`;
  }

  // rövid figyelmeztetés a Bajnokság oldalon, amíg nincs bekapcsolva
  function nudge() {
    if (!P.checked || P.sub || LS.get('pushHide', false) || (!supported && !ios)) return '';
    return `<div class="card"><div class="meta"><h3>Szóljunk a napi fordulóról?</h3><button class="lnk" data-act="push-hide" aria-label="Elrejtés">${ic('close', 18)}</button></div>
      <p class="note" style="margin:6px 0 0">Reggel jön az értesítés, ha itt az új forduló.</p><div class="row" style="margin-top:10px"><button class="btn o" data-go="acct">Beállítás</button></div></div>`;
  }

  function click(b) {
    const a = b.dataset.act; if (!a || !a.startsWith('push-')) return false;
    if (P.busy) return true;
    if (a === 'push-hide') { LS.set('pushHide', true); render(); return true; }
    if (a === 'push-on') { run(enable(), 'Kész! Reggel szólunk, ha itt a mai forduló.'); return true; }
    if (a === 'push-test') {
      run(save().then(() => getApi()).then((api) => api.test()).then((r) => { if (!r.sent) throw new Error('none'); }), 'Elküldtük, pár másodpercen belül meg kell jönnie.');
      return true;
    }
    if (a === 'push-off') { run(disable(), 'Kikapcsoltad az értesítéseket ezen az eszközön.'); return true; }
    if (a === 'push-m' || a === 'push-e') {
      const k = a.slice(5); P.prefs = Object.assign({}, P.prefs, { [k]: !P.prefs[k] }); LS.set('push', P.prefs);
      run(save(), 'Elmentve.'); return true;
    }
    return true;
  }

  /* ---- telepítés a telefonra (PWA): Androidon/Chrome-ban gomb, iPhone-on rövid útmutató ---- */
  const android = /Android/.test(ua);
  let deferred = null;
  if (typeof window !== 'undefined') {
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; render(); });
    window.addEventListener('appinstalled', () => { deferred = null; LS.set('instHide', true); render(); });
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {}); // offline indulás + telepíthetőség
  }
  function install() {
    if (standalone || LS.get('instHide', false)) return '';
    const hide = `<button class="lnk" data-act="inst-hide" aria-label="Elrejtés">${ic('close', 18)}</button>`;
    if (deferred) return `<div class="card"><div class="meta"><h3>Telepítsd a telefonodra</h3>${hide}</div><p class="note" style="margin:6px 0 0">Ikonnal indul, teljes képernyőn, mint egy app.</p><div class="row" style="margin-top:10px"><button class="btn" data-act="inst-do">Telepítés</button></div></div>`;
    if (ios) return `<div class="card"><div class="meta"><h3>Telepítsd a telefonodra</h3>${hide}</div><p class="note" style="margin:6px 0 0">Safariban: <b>Megosztás</b> (négyzet felfelé nyíllal) → <b>Főképernyőhöz adás</b> → <b>Hozzáadás</b>. Utána a főképernyőről indítsd.</p></div>`;
    if (android) return `<div class="card"><div class="meta"><h3>Telepítsd a telefonodra</h3>${hide}</div><p class="note" style="margin:6px 0 0">Chrome-ban: jobb felül <b>⋮</b> → <b>Hozzáadás a kezdőképernyőhöz</b> (vagy <b>Alkalmazás telepítése</b>).</p></div>`;
    return '';
  }
  function instClick(b) {
    const a = b.dataset.act; if (a !== 'inst-do' && a !== 'inst-hide') return false;
    if (a === 'inst-hide') { LS.set('instHide', true); render(); return true; }
    if (deferred) { const d = deferred; deferred = null; d.prompt(); d.userChoice.then((c) => { if (c && c.outcome === 'accepted') LS.set('instHide', true); render(); }).catch(() => render()); }
    return true;
  }

  return { card, nudge, click: (b) => instClick(b) || click(b), install };
}
