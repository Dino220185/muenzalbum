/* Service Worker der Anmeldeseite: liefert die App aus dem Gerätespeicher, sobald sie dort liegt. Funktioniert offline. */
const SHELL = 'zwa-shell-f7a5881bf6', FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(SHELL); await Promise.all(FILES.map(f => c.add(new Request(f, { cache: 'reload' })).catch(() => {}))); self.skipWaiting(); })()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('zwa-') && k !== SHELL && k !== 'zwa-app' && k !== 'zwa-fonts') await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.host)) { e.respondWith((async () => { const c = await caches.open('zwa-fonts'), h = await c.match(q); if (h) return h; const r = await fetch(q); if (r.ok) c.put(q, r.clone()); return r; })()); return; }
  if (u.origin !== location.origin) return;
  e.respondWith((async () => {
    const app = await caches.open('zwa-app'), shell = await caches.open(SHELL);
    if (q.mode === 'navigate') { const a = !u.searchParams.has('anmelden') && await app.match(new URL('app.html', self.registration.scope).href); if (a) return a; try { return await fetch(q); } catch { return (await shell.match('index.html')) || Response.error(); } }
    return (await app.match(q, { ignoreSearch: true })) || (await shell.match(q, { ignoreSearch: true })) || fetch(q);
  })());
});
