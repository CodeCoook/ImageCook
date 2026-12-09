/* Image Cook service worker.
 *
 * 1. Delivers task-completion notifications and handles clicks on them (focus the tab that
 *    finished the task, or open the tool page if it was closed).
 * 2. In production (registered as /sw.js?cache=1) it keeps a copy of the site's static,
 *    content-hashed assets so tools you have already used keep working offline, and falls
 *    back to the last cached copy of a page when the network is unavailable.
 *
 * No files you process ever pass through here — processing happens in the page.
 * Background Sync is not used: Image Cook has no server requests to replay.
 */

const CACHE_ENABLED = new URL(self.location.href).searchParams.get("cache") === "1";
const STATIC_CACHE = "ic-static-v1";
const PAGE_CACHE = "ic-pages-v1";

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = CACHE_ENABLED ? [STATIC_CACHE, PAGE_CACHE] : [];
      for (const key of await caches.keys()) if (!keep.includes(key)) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  if (!CACHE_ENABLED) return;
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Immutable, content-hashed build assets and the PDF.js worker: cache-first.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/vendor/")) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      }),
    );
    return;
  }

  // Pages: always try the network first; use the cached copy only when offline.
  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req);
          if (res.ok) (await caches.open(PAGE_CACHE)).put(req, res.clone());
          return res;
        } catch (err) {
          const hit = await caches.match(req, { ignoreSearch: true });
          if (hit) return hit;
          throw err;
        }
      })(),
    );
  }
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  const target = new URL(data.url || "/", self.location.origin);
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      // Prefer the tab that is still showing the finished task (its result is in memory there).
      const same = windows.find((c) => new URL(c.url).pathname === target.pathname);
      if (same) {
        await same.focus();
        same.postMessage({ type: "ic:focus-task", taskId: data.taskId });
        return;
      }
      // The tab was closed: results only ever lived in that tab, so open the tool page.
      if (self.clients.openWindow) await self.clients.openWindow(target.pathname);
    })(),
  );
});
