// Service Worker for WebBasePairPuzzle Progressive Web App (PWA) support.
// Stores the app shell and icons in browser cache so the site loads quickly
// and works offline after the first visit.

// Versioned cache identifier; bump this string when releasing updated files
// so returning browsers replace old cached copies with fresh ones.
const CACHE_NAME = 'webbasepairpuzzle-v.0.0.2';

// Relative URLs of local files to pre-cache during installation.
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

// Install event: open the versioned cache, store core assets, and activate
// this worker immediately without waiting for existing tabs to close.
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' }))))
  );
  self.skipWaiting();
});

// Fetch event (network-first for same-origin GET requests with cache fallback):
// always serves fresh files when online and falls back to cache offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});

// Activate event: delete older caches whose name differs from CACHE_NAME,
// then take immediate control of all open pages for this origin.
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
