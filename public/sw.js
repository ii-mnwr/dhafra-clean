// Moreeb Clean service worker: the dune has patchy signal.
// - Pages a phone has opened (a plot page, My passes, the litter form) are kept, so the same plot page opens
//   again with no signal: a camp that checked in with signal can check out behind a dune.
// - The app's own scripts, styles and fonts are kept as they load (they never change under the same name).
// Pages always try the network first, so a phone with signal always gets the live page.
const PAGES = "mc-pages-v1";
const STATIC = "mc-static-v1";
const KEEP_PAGE = /^\/(p\/[A-Za-z]{1,6}-?\d{1,5}|pass|pin)\/?$/;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (![PAGES, STATIC].includes(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate" && KEEP_PAGE.test(url.pathname)) {
    e.respondWith((async () => {
      const cache = await caches.open(PAGES);
      try {
        const res = await fetch(req);
        if (res.ok) cache.put(url.pathname, res.clone());
        return res;
      } catch {
        return (await cache.match(url.pathname)) || Response.error();
      }
    })());
    return;
  }

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/fonts/") || /\.(woff2?|css|js)$/.test(url.pathname)) {
    e.respondWith((async () => {
      const cache = await caches.open(STATIC);
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    })());
  }
});
