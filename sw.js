const CACHE_NAME = 'webbasepairpuzzle-v.0.0.0';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './Icons/icon-120.png',
  './Icons/icon-152.png',
  './Icons/icon-180.png',
  './Icons/icon-192.png',
  './Icons/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request)
      .then(res => res || fetch(e.request))
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      )
    ).then(() => self.clients.claim())
  );
});
