const CACHE_NAME = 'luebeck-cache-v2'; // Neue Version erzwingt ein Update!

// App installieren und sofort aktivieren
self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(['index.html', 'manifest.json', 'icon.png']);
    })
  );
});

// Alte Caches (Gedächtnis) beim Start automatisch löschen
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

// "Network-First": Holt immer die neuste Version, wenn Internet da ist. 
// Nur wenn das Internet im Museum weg ist, wird auf den Speicher zurückgegriffen.
self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request)
      .then(response => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});