const CACHE = "luces-v7";
const ARCHIVOS = [
  "./", "./index.html", "./casa.js?v=7", "./app.js?v=7", "./luces.css?v=7", "./estancias.webp?v=7",
  "./manifest.webmanifest?v=6", "./simbolo.svg?v=6", "./manrope.woff2",
  "./icono-192.png?v=6", "./icono-512.png?v=6", "./icono-maskable.png?v=6", "./apple-touch-icon.png?v=6"
];
const RECURSOS = new Set(ARCHIVOS.map(ruta => new URL(ruta, self.registration.scope).href));
self.addEventListener("install", evento => {
  evento.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([...RECURSOS].map(url => new Request(url, { cache: "reload" })));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", evento => {
  evento.waitUntil((async () => {
    const claves = await caches.keys();
    await Promise.all(claves.filter(k => /^luces-v[0-9]+$/.test(k) && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", evento => {
  const req = evento.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope)) return;
  const pagina = req.mode === "navigate" &&
    RECURSOS.has(req.url.split("?")[0]) && /\/(index\.html)?$/.test(new URL(req.url).pathname);
  if (!pagina && !RECURSOS.has(req.url)) return;
  evento.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const clave = pagina ? self.registration.scope : req.url;
    const guardado = await cache.match(clave);
    if (!pagina && guardado) return guardado;
    try {
      const r = await fetch(req);
      if (r.ok && r.type === "basic") await cache.put(clave, r.clone()).catch(() => {});
      return r.ok || !guardado ? r : guardado;
    } catch (error) {
      if (guardado) return guardado;
      throw error;
    }
  })());
});
