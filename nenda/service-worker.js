/* NENDA offline shell cache */
const CACHE_NAME = 'nenda-shell-v2';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/design-system.css',
  './css/themes.css',
  './css/main.css',
  './css/components.css',
  './css/animations.css',
  './css/responsive.css',
  './js/app.js',
  './js/router.js',
  './js/i18n.js',
  './js/data/destinations.js',
  './js/data/operators.js',
  './js/data/routes.js',
  './js/data/buses.js',
  './js/data/content.js',
  './js/services/storage.js',
  './js/services/search.js',
  './js/services/booking.js',
  './js/services/tracking.js',
  './js/services/qr.js',
  './js/services/pdf.js',
  './js/components/ui.js',
  './js/components/navbar.js',
  './js/components/seat-selector.js',
  './js/components/ticket.js',
  './js/components/notifications.js',
  './js/pages/home.js',
  './js/pages/search.js',
  './js/pages/seats.js',
  './js/pages/booking.js',
  './js/pages/tickets.js',
  './js/pages/ticket.js',
  './js/pages/tracking.js',
  './js/pages/profile.js',
  './js/pages/routes.js',
  './js/pages/help.js',
  './assets/icons/nenda-mark.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(APP_SHELL.map((path) => cache.add(path)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put('./index.html', response.clone());
        }
        return response;
      } catch (error) {
        return (await caches.match('./index.html')) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response && response.ok) {
        const cache = await caches.open(CACHE_NAME);
        cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      return Response.error();
    }
  })());
});
