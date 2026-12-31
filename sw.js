// Macht die Seite installierbar. Die Hülle wird gemerkt, damit die Karte auch ohne Internet erscheint.
var SPEICHER = 'huelle-26', HUELLE = ['./', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('fetch', function (e) {
  var adresse = new URL(e.request.url);
  if (e.request.method !== 'GET' || adresse.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (antwort) {
    if (antwort.ok) { var kopie = antwort.clone(); caches.open(SPEICHER).then(function (c) { c.put(adresse.pathname, kopie); }); }
    return antwort;
  }).catch(function () {
    return caches.match(adresse.pathname).then(function (treffer) {
      if (treffer) return treffer;
      if (e.request.mode !== 'navigate') return Response.error();
      return caches.match(new URL('./', self.registration.scope).pathname).then(function (h) {
        return h || new Response('<meta charset="utf-8"><p style="font-family:sans-serif;padding:24px">Keine Internetverbindung.</p>', { headers: { 'Content-Type': 'text/html' } });
      });
    });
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
self.addEventListener('install', function (e) { e.waitUntil(caches.open(SPEICHER).then(function (c) { return c.addAll(HUELLE); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
