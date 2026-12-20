// TurboMap service worker (only active when served over http/https, e.g. tools/serve.py or a static host).
// - App shell, place data and CDN libraries: stale-while-revalidate, so the app opens offline.
// - NSW base map tiles: served from the "tm-tiles-v1" cache filled by the "Save this area offline" button.
const SHELL = "tm-shell-v11", TILES = "tm-tiles-v1";
const PRECACHE = ["./", "index.html", "css/app.css", "manifest.json",
  ...["core", "user", "tools", "tides-engine", "tides", "live", "main"].map(f => `js/${f}.js`),
  ...["registry", "tides_ref", "waterfalls", "launches", "campsites", "viewpoints", "water", "swimming", "streams", "trails", "parks", "closures", "trips", "tripstops", "falls_detected", "campspots", "onenight", "onenightstops", "refuge", "refugestops", "refugetrip"].map(f => `layers/${f}.js`),
  "layers/img/refuge_lidar.png", "paddle3d.html", "trips3d/index.js", "trips3d/trip8.js",
  // CDN libraries: precached so the very first visit is enough to work offline
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css", "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
  "https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.css", "https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js",
  "https://unpkg.com/@tmcw/togeojson@5.8.1/dist/togeojson.umd.js", "https://unpkg.com/suncalc@1.9.0/suncalc.js",
  "https://unpkg.com/three@0.170.0/build/three.module.js"];
// "tm-trip-v1" (written by Save this trip: slope tiles, PDF, 3D files) is never versioned, so deploys don't wipe a saved trip.

self.addEventListener("install", e => e.waitUntil(caches.open(SHELL).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("tm-shell") && k !== SHELL) await caches.delete(k);
  await self.clients.claim();
})()));

const isTile = u => u.hostname === "maps.six.nsw.gov.au" && u.pathname.includes("/tile/");
const isCov = u => u.hostname === "maps.vodafone.com.au";
const isLib = u => ["unpkg.com", "fonts.googleapis.com", "fonts.gstatic.com"].includes(u.hostname);

self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (isTile(u)) {
    e.respondWith(caches.open(TILES).then(async c => (await c.match(req.url)) || (await caches.match(req.url)) || fetch(req)));
    return;
  }
  if (isCov(u)) {   // phone coverage: keep every tile seen (or saved by "Save this trip"), serve it when offline
    e.respondWith(caches.open(TILES).then(async c => {
      const hit = await c.match(req.url);
      if (hit) return hit;
      const r = await fetch(req); if (r.ok || r.type === "opaque") c.put(req.url, r.clone()); return r;
    }));
    return;
  }
  if (u.origin === location.origin || isLib(u)) {
    e.respondWith(caches.open(SHELL).then(async c => {
      const hit = (await c.match(req, { ignoreSearch: u.origin === location.origin })) || (await caches.match(req, { ignoreSearch: u.origin === location.origin }));
      const net = fetch(req).then(r => { if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
  }
});
