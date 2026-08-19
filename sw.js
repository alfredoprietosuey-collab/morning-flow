const CACHE = 'morning-flow-v2';
const ASSETS = [
  './', './index.html', './styles.css', './app.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png',
  './videos/01-lymphatic-hops.mp4', './videos/02-body-wave.mp4',
  './videos/03-arm-swings.mp4', './videos/04-trunk-twists.mp4',
  './videos/05-dead-arms.mp4', './videos/06-golf-swings.mp4',
  './videos/07-march-slap.mp4', './videos/08-trunk-twists-ii.mp4',
  './videos/09-ballerina.mp4', './videos/10-swing-step-backs.mp4',
  './videos/11-chop-lunges.mp4', './videos/12-horse-stance.mp4'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  event.respondWith(caches.match(event.request).then(hit => hit || fetch(event.request)));
});
