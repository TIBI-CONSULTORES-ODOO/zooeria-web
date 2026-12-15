/* Service worker de Zooeria (docs/PWA.md). Estrategia:
   · Lo básico (la app, íconos) se guarda al instalar para abrir sin conexión.
   · Páginas: red primero, caché si no hay conexión. Archivos con hash (_expo/static): caché primero.
   · La versión nueva NO toma el control sola: espera a que la persona toque «Actualizar» (mensaje SKIP_WAITING). */
const VERSION = "zooeria-pwa-v1";
const BASICO = ["./", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(BASICO)).catch(() => {})); });
self.addEventListener("activate", (e) => { e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k); await self.clients.claim(); })()); });
self.addEventListener("message", (e) => { if (e.data === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("fetch", (e) => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url); if (u.origin !== location.origin || u.pathname.endsWith("acceso.js")) return;
  if (r.mode === "navigate") { e.respondWith(fetch(r).then((x) => { const c = x.clone(); caches.open(VERSION).then((k) => k.put("./", c)); return x; }).catch(() => caches.match("./"))); return; }
  e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((x) => { if (x.ok && /\/(_expo|assets|icons)\//.test(u.pathname)) { const c = x.clone(); caches.open(VERSION).then((k) => k.put(r, c)); } return x; })));
});
