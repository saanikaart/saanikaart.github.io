// Saanikaart: rakendus ja kaardiandmed töötavad ilma levita; vaadatud aluskaardi ruudud jäävad puhvrisse.
const APP = 'saanikaart-app-v12';
const TILES = 'saanikaart-tiles';
const SHELL = ['./', 'index.html', 'manifest.json', 'vendor/leaflet.js', 'vendor/leaflet.css', 'icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== APP && k !== TILES).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.hostname === 'tiles.maaamet.ee') {
    // ruudud: puhvrist, muidu võrgust ja puhvrisse
    e.respondWith(caches.open(TILES).then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const r = await fetch(e.request);
      if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
      return r;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  // põllud ja rakendus: värskelt võrgust, levita puhvrist
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const cl = r.clone(); caches.open(APP).then(c => c.put(e.request, cl)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
