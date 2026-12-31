/* Main App Service Worker + Firebase Cloud Messaging */

// Firebase Cloud Messaging
importScripts('https://www.gstatic.com/firebasejs/9.22.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.22.1/firebase-messaging-compat.js');

// Cache configuration
const CACHE_NAME = 'hatchery-abuyousef-v3';

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './background-music.mp3',
  './icons/launchericon-192x192.png',
  './icons/launchericon-512x512.png'
];

// Firebase configuration
firebase.initializeApp({
  apiKey: 'AIzaSyCMDiuqC4KQil6uCsGcYSWY0jaM8FGIOEs',
  authDomain: 'plus-1-4f35b.firebaseapp.com',
  projectId: 'plus-1-4f35b',
  storageBucket: 'plus-1-4f35b.firebasestorage.app',
  messagingSenderId: '830552792443',
  appId: '1:830552792443:web:305a0c0b05f05fc088f1de',
  measurementId: 'G-VWTY2YXB9N'
});

// Firebase Messaging
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {

  const notification = payload.notification || {};
  const data = payload.data || {};

  const title =
    notification.title ||
    data.title ||
    'مفقس أبو يوسف الطائي';

  const body =
    notification.body ||
    data.body ||
    'لديك إشعار جديد من المفقس';

  return self.registration.showNotification(title, {

    body: body,

    icon: './icons/launchericon-192x192.png',

    badge: './icons/launchericon-192x192.png',

    data: data,

    tag: data.tag || 'hatching-plus-notification'

  });

});

// Notification click
self.addEventListener('notificationclick', (event) => {

  event.notification.close();

  event.waitUntil((async () => {

    const targetUrl = new URL('./', self.registration.scope).href;

    const windows = await self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    });

    for (const client of windows) {

      if ('focus' in client) {

        await client.focus();

        if ('navigate' in client && client.url !== targetUrl) {
          await client.navigate(targetUrl);
        }

        return;
      }
    }

    if (self.clients.openWindow) {
      await self.clients.openWindow(targetUrl);
    }

  })());

});

// Install
self.addEventListener('install', (event) => {

  event.waitUntil((async () => {

    const cache = await caches.open(CACHE_NAME);

    await Promise.allSettled(
      ASSETS_TO_CACHE.map((url) => cache.add(url))
    );

    await self.skipWaiting();

  })());

});

// Activate
self.addEventListener('activate', (event) => {

  event.waitUntil((async () => {

    const keys = await caches.keys();

    await Promise.all(
      keys
        .filter((key) =>
          key.startsWith('hatchery-abuyousef-') &&
          key !== CACHE_NAME
        )
        .map((key) => caches.delete(key))
    );

    await self.clients.claim();

  })());

});

// Fetch
self.addEventListener('fetch', (event) => {

  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  const isHTML = request.mode === 'navigate';

  const isAudio = /\.(mp3|wav|ogg)$/i.test(url.pathname);

  if (isHTML || isAudio) {

    event.respondWith(

      fetch(request).then((response) => {

        if (response.ok) {

          const copy = response.clone();

          caches.open(CACHE_NAME).then((cache) =>
            cache.put(request, copy)
          );

        }

        return response;

      }).catch(async () => {

        if (isAudio) {
          return new Response('', { status: 503 });
        }

        return (
          await caches.match('./index.html')
        ) || new Response('Offline', { status: 503 });

      })

    );

    return;
  }

  event.respondWith(

    caches.match(request).then((cached) => {

      if (cached) return cached;

      return fetch(request).then((response) => {

        if (response.ok) {

          const copy = response.clone();

          caches.open(CACHE_NAME).then((cache) =>
            cache.put(request, copy)
          );

        }

        return response;

      });

    })

  );

});