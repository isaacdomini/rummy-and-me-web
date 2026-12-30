// Keeps a copy of the game on the phone, so it opens with no internet.
// With internet the newest version is always used, and the copy is refreshed. This file never needs to change with a new version.
const CACHE = 'rummy-and-me-copy', HOME = new URL('./', self.location).href;
const FILES = ['./', 'config.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
const PATIENCE = 5000;                                      // on a very slow line, the copy opens after this long

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache:'reload' })))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(HOME)) return;      // Firebase and everything else goes straight through
  if ([ '/privacy', '/privacy/', '/privacy.html', '/support', '/support/', '/support.html' ].includes(url.pathname)) return;
  const key = request.mode === 'navigate' ? HOME : url.origin + url.pathname;
  const fresh = fetch(key, { cache:'no-cache' }).then(async r => {
    if (r.ok && !r.redirected) await (await caches.open(CACHE)).put(key, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith((async () => {
    const copy = await (await caches.open(CACHE)).match(key);
    if (!copy) return fresh;
    const late = new Promise(done => setTimeout(done, PATIENCE, copy));
    return Promise.race([fresh.then(r => r.ok ? r : copy, () => copy), late]);
  })());
});
