// network first, cached copy when offline
const CACHE = 'food-tracker-v4';
const FILES = ['./', 'index.html', 'dishes.js', 'foods.js', 'compose.js', 'vendor/atropos/atropos.min.js', 'vendor/atropos/atropos.min.css', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
