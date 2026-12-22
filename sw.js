const PREFIX = 'your-money-', CACHE = PREFIX + 'v1';
const FILES = ['./', 'index.html', 'onest.woff2', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

// Delete only this app's old caches: other apps can share the same github.io address.
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// Network first so updates arrive when online; saved copy when offline.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))); }
        return res;
      })
      .catch(() => caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === 'navigate' ? c.match('index.html') : undefined) || Response.error())))
  );
});
