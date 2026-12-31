const CACHE_NAME = 'hatchery-abuyousef-v2';

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './background-music.mp3',
  './icons/launchericon-192x192.png',
  './icons/launchericon-512x512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      await Promise.allSettled(
        ASSETS_TO_CACHE.map(url => cache.add(url))
      );
      await self.skipWaiting();
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key =>
            key.startsWith('hatchery-abuyousef-') &&
            key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  const isHTML = request.mode === 'navigate';
  const isAudio = /\.(mp3|wav|ogg)$/i.test(url.pathname);

  if (isHTML || isAudio) {
    event.respondWith(
      fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache =>
            cache.put(request, copy)
          );
        }
        return response;
      }).catch(async () => {
        if (isAudio) {
          return new Response('', { status: 503 });
        }

        return await caches.match('./index.html') ||
          new Response('Offline', { status: 503 });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;

      return fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache =>
            cache.put(request, copy)
          );
        }
        return response;
      });
    })
  );
});
