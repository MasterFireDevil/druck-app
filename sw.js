// Macht die Seite installierbar; ohne Internet erscheint ein Hinweis.
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(function () {
    return new Response('<meta charset="utf-8"><p style="font-family:sans-serif;padding:24px">Keine Internetverbindung.</p>',
      { headers: { 'Content-Type': 'text/html' } });
  }));
});
