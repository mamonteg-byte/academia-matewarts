// Guarda la app en la tablet para que funcione sin internet.
// Al cambiar la app, sube el número de VERSION para que la tablet descargue la nueva.
const VERSION = 'matewarts-v1';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'fonts/fonts.css', 'fonts/Cinzel-0.woff2', 'fonts/CinzelDecorative-1.woff2',
  'fonts/CinzelDecorative-2.woff2', 'fonts/EBGaramond-3.woff2', 'fonts/Nunito-4.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Con internet: trae la versión nueva y la guarda. Sin internet: usa la guardada.
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok && new URL(e.request.url).origin === location.origin) {
        const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy));
      }
      return r;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html')))
  );
});
