const CACHE_NAME = "nexitecinema-v5";
const PRECACHE = [
  "/",
  "/index.html",
  "/offline.html",
  "/privacy.html",
  "/about.html",
  "/contact.html",
  "/config.js",
  "/manifest.json",
  "/logo.svg",
  "/favicon.svg",
  "/icon-192.png",
  "/icon-512.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(PRECACHE)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const req = e.request;

  // Navigation requests: network first, fallback to offline.html
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).catch(() => caches.match(req).then(r => r || caches.match("/offline.html")))
    );
    return;
  }

  // Static assets: network first, fallback to cache
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.status === 200 && res.type === "basic") {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, clone));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
