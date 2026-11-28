// Increment VERSION whenever the public app files change.
const VERSION = 'v1';
const SCOPE = self.registration.scope;
const PREFIX = 'track-group:' + SCOPE + ':';
const CACHE = PREFIX + VERSION;
const url = p => new URL(p, SCOPE).href;
const ASSETS = ['./index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'].map(url);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(p => new Request(p, {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const u = new URL(request.url);
  if (!u.href.startsWith(SCOPE)) return;
  if (request.mode === 'navigate' && (u.pathname === new URL(SCOPE).pathname || u.pathname === new URL(url('./index.html')).pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(url('./index.html'))) || fetch(request);
    })());
  } else if (ASSETS.includes(u.href)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(request)) || fetch(request);
    })());
  }
});
