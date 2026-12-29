// Mes Jeux — service worker : toujours le plus récent d'abord, copie de secours hors-ligne.
const CACHE = "mesjeux-offline";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || r.headers.has("range") || /\.(mp4|webm|mp3)$/i.test(u.pathname)) return;
  e.respondWith((async () => {
    try {
      const rep = await fetch(r, { cache: "no-cache" });
      if (rep && rep.ok) { const c = await caches.open(CACHE); c.put(r, rep.clone()); }
      return rep;
    } catch (err) {
      const c = await caches.open(CACHE);
      const hit = await c.match(r, { ignoreSearch: true });
      if (hit) return hit;
      if (r.mode === "navigate") return new Response('<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#2a1445;color:#fff;font:600 18px -apple-system,sans-serif;text-align:center;padding:24px"><div>🌙<br><br>Pas de connexion pour l’instant…<br><small style="opacity:.7">Reviens dès que le réseau est de retour !</small></div>', { headers: { "Content-Type": "text/html; charset=utf-8" } });
      return Response.error();
    }
  })());
});
