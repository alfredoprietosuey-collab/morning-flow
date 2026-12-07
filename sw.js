const CACHE = 'morning-flow-v5';
const ASSETS = [
  './', './index.html', './styles.css?v=5', './app.js?v=5', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png',
  './videos/01-lymphatic-hops.mp4', './videos/02-body-wave.mp4',
  './videos/03-arm-swings.mp4', './videos/04-trunk-twists.mp4',
  './videos/05-dead-arms.mp4', './videos/06-golf-swings.mp4',
  './videos/07-march-slap.mp4', './videos/08-trunk-twists-ii.mp4',
  './videos/09-ballerina.mp4', './videos/10-swing-step-backs.mp4',
  './videos/11-chop-lunges.mp4', './videos/12-horse-stance.mp4',
  './videos/belly-v.mp4', './videos/belly-together.mp4', './videos/belly-alternate.mp4'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('morning-flow-') && k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(async () => {
      const cache = await caches.open(CACHE);
      return cache.match('./index.html');
    }));
    return;
  }
  event.respondWith(caches.open(CACHE).then(async cache =>
    (await cache.match(event.request)) || fetch(event.request)
  ));
});
