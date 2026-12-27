// Service Worker for WebBasePairPuzzle PWA offline support
const CACHE_NAME = 'webbasepairpuzzle-v1';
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

// Pre-cache core application shell and icons on install
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Serve cached GET responses first, falling back to network
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request)
      .then(res => res || fetch(e.request))
  );
});

// Remove outdated caches and take control of open clients on activate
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
