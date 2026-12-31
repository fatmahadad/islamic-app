/* نور — service worker: offline-first for content, network-first for the shell */
const CACHE = "nur-v1";
const CORE = [
  "./", "index.html", "styles.css", "app.js", "fonts/fonts.css", "icon.svg", "manifest.webmanifest",
  "data/quran/index.json", "data/quran/daily.json", "data/hadith/index.json", "data/hadith/categories.json"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin !== location.origin) return;
  const isContent = u.pathname.indexOf("/data/") >= 0 || u.pathname.indexOf("/fonts/") >= 0;
  if (isContent) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
      return res;
    })));
    return;
  }
  e.respondWith(fetch(req).then((res) => {
    const copy = res.clone();
    caches.open(CACHE).then((c) => c.put(req, copy));
    return res;
  }).catch(() => caches.match(req).then((hit) => hit || caches.match("index.html"))));
});
