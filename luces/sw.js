"use strict";
const CACHE = "luces-v8";
const RECURSOS = new Set([
  "./", "./index.html", "./luces.css?v=8", "./react.js?v=8", "./casa.js?v=7",
  "./hogar.js?v=8", "./app.js?v=8", "./estancias.webp?v=7", "./manifest.webmanifest?v=8",
  "./simbolo.svg?v=6", "./manrope.woff2", "./icono-192.png?v=6", "./icono-512.png?v=6",
  "./icono-maskable.png?v=6", "./apple-touch-icon.png?v=6"
].map(p => new URL(p, self.registration.scope).href));
self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([...RECURSOS].map(url => new Request(url, {cache:"reload"})));
    // Los clientes de Luces anteriores al panel seguían usando red para la portada.
    // La migración no recarga ninguna pestaña abierta.
    const claves = await caches.keys();
    if (!self.registration.active || claves.includes("luces-v7")) await self.skipWaiting();
  })());
});
self.addEventListener("message", e => {
  if (e.data === "instalar") e.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys())
      if (/^luces-v[0-9]+$/.test(k) && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", e => {
  const r=e.request;
  if (r.method!=="GET" || !r.url.startsWith(self.registration.scope)) return;
  const pagina = r.mode==="navigate" && RECURSOS.has(r.url.split("?")[0]) && /\/(index\.html)?$/.test(new URL(r.url).pathname);
  if (!pagina && !RECURSOS.has(r.url)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const guardado = await cache.match(pagina ? self.registration.scope : r.url);
    return guardado || fetch(r);
  })());
});
