/* Firebase Cloud Messaging — مفقس أبو يوسف الطائي */

importScripts('https://www.gstatic.com/firebasejs/9.22.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.22.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyCMDiuC4KQil6uCsGcYSWY0jaM8FGIOEs',
  authDomain: 'plus-1-4f35b.firebaseapp.com',
  projectId: 'plus-1-4f35b',
  storageBucket: 'plus-1-4f35b.firebasestorage.app',
  messagingSenderId: '830552792443',
  appId: '1:830552792443:web:305a0c0b05f05fc088f1de',
  measurementId: 'G-VWTY2YXB9N'
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const data = payload.notification || {};

  const title = data.title || 'مفقس أبو يوسف الطائي';

  const options = {
    body: data.body || 'لديك إشعار جديد من المفقس',
    icon: '/icons/launchericon-192x192.png',
    badge: '/icons/launchericon-192x192.png',
    data: payload.data || {}
  };

  self.registration.showNotification(title, options);
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  event.waitUntil(
    clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then((clientList) => {

      for (const client of clientList) {
        if ('focus' in client) {
          return client.focus();
        }
      }

      if (clients.openWindow) {
        return clients.openWindow('/');
      }

    })
  );
});
