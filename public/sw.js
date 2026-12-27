// Egyszerű service worker: az oldal és a statikus fájlok offline is betöltődnek.
// Az adatbázis-hívásokat (Supabase) sosem cache-eli.
const CACHE = 'kapufa-v5';
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/', '/names.json', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png']))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // a build fájljainak neve a tartalommal együtt változik, ezért ami egyszer megvan, azt nem kérjük le újra: így gyorsabban indul az app
  if (u.pathname.startsWith('/_next/static/')) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); } return r; })));
    return;
  }
  // hálózat elsőként, ha nincs net, cache
  e.respondWith(fetch(e.request).then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request).then((r) => r || caches.match('/'))));
});

// Push értesítés a napi fordulóról (a szerver: app/api/push/cron)
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (er) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Kapufa', {
    body: d.body || 'Itt a mai forduló!',
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: d.tag || 'kapufa-daily',
    data: { url: d.url || '/' },
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    for (const c of cs) { if ('focus' in c) { c.navigate && c.url !== new URL(url, self.location.origin).href ? c.navigate(url) : null; return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
