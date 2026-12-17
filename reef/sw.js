const version="1ace761b417a46f8",files=["index.html","app.webmanifest","icon.png","icon-180.png","icon-192.png","assets/fredoka-latin-600-normal-C4zohCW5.woff2","assets/index-BU1jQN3i.css","assets/index-DCKCrBEx.js"];
﻿// The packer injects files and a content hash. Never cache tester URLs or analytics.
const root = self.registration.scope;
const prefix = "reef-shell:" + root + ":";
const cacheName = prefix + version;
const shell = new Set(files.map((file) => new URL(file, root).href));
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll(
          [...shell].map((url) => new Request(url, { cache: "reload" })),
        ),
      ),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== cacheName)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  url.search = "";
  url.hash = "";
  const key = url.href === root ? root + "index.html" : url.href;
  if (!shell.has(key)) return;
  event.respondWith(
    caches
      .open(cacheName)
      .then(async (cache) => (await cache.match(key)) || fetch(event.request)),
  );
});

self.addEventListener("push", (event) => {
  event.waitUntil(
    self.registration.showNotification("Today’s Tide is ready", {
      body: "A fresh puzzle is waiting. Can you find the shortest route?",
      icon: new URL("icon-192.png", root).href,
      tag: "reef-daily",
    }),
  );
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window" });
      const existing = windows.find((w) => w.url.startsWith(root));
      if (existing) {
        await existing.focus();
        existing.postMessage("reef-daily");
        return;
      }
      await self.clients.openWindow(root + "#daily");
    })(),
  );
});
