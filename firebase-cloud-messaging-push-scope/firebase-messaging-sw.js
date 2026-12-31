/* Firebase Cloud Messaging Service Worker */

importScripts("https://www.gstatic.com/firebasejs/9.22.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/9.22.1/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyCMDiuqC4KQil6uCsGcYSWY0jaM8FGIOEs",
  authDomain: "plus-1-4f35b.firebaseapp.com",
  projectId: "plus-1-4f35b",
  storageBucket: "plus-1-4f35b.firebasestorage.app",
  messagingSenderId: "830552792443",
  appId: "1:830552792443:web:305a0c0b05f05fc088f1de",
  measurementId: "G-VWTY2YXB9N"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const notification = payload.notification || {};

  self.registration.showNotification(
    notification.title || "مفقس أبو يوسف الطائي",
    {
      body: notification.body || "لديك إشعار جديد من المفقس",
      icon: "../icons/launchericon-192x192.png",
      badge: "../icons/launchericon-192x192.png",
      data: payload.data || {},
      tag: (payload.data && payload.data.tag) || "hatching-plus-notification"
    }
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  event.waitUntil((async () => {
    const targetUrl = new URL("../", self.location.href).href;

    const windows = await clients.matchAll({
      type: "window",
      includeUncontrolled: true
    });

    for (const client of windows) {
      if ("focus" in client) {
        await client.focus();

        if ("navigate" in client) {
          await client.navigate(targetUrl);
        }

        return;
      }
    }

    if (clients.openWindow) {
      await clients.openWindow(targetUrl);
    }
  })());
});
