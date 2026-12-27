// Macht die Seite installierbar; ohne Internet erscheint ein Hinweis.
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(function () {
    return new Response('<meta charset="utf-8"><p style="font-family:sans-serif;padding:24px">Keine Internetverbindung.</p>',
      { headers: { 'Content-Type': 'text/html' } });
  }));
});

// Push: der Weckruf ist leer, der Text wird bei der Stempelkarte abgeholt.
var ZIEL = "https://script.google.com/macros/s/AKfycbxABTk2-lOYu9TseEA-gmLQq7PlrLKqdN-8TS3lJ1k2uJ_ZGGwuTMsS_xLjO-sAX8Ka/exec";
self.addEventListener('push', function (e) {
  e.waitUntil(self.registration.pushManager.getSubscription().then(function (abo) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(abo.endpoint));
  }).then(function (h) {
    var hex = Array.from(new Uint8Array(h)).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    return fetch(ZIEL + '?push=' + hex, { credentials: 'omit' }).then(function (r) { return r.json(); });
  }).catch(function () { return {}; }).then(function (n) {
    return self.registration.showNotification(n.titel || '3D-Druck Service',
      { body: n.text || 'Es gibt Neuigkeiten.', icon: 'icon-192.png', badge: 'icon-192.png' });
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (alle) {
    var offen = alle.filter(function (c) { return c.url.indexOf(self.registration.scope) === 0; })[0];
    return offen ? offen.focus() : self.clients.openWindow('./');
  }));
});
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
