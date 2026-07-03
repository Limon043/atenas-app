const CACHE_NAME = 'atenas-deluxe-v1';
const urlsToCache = [
  './index.html',
  './css/style.css',
  './js/app.js',
  './data/itinerary.json'
];

// Instalar el Service Worker y guardar los archivos
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

// Interceptar las peticiones para que funcione offline/rápido
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        return response || fetch(event.request);
      })
  );
});