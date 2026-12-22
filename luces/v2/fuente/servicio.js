const prefijo='eb-luces-v2:', nombre=prefijo+'@@ID@@'
const base=self.registration.scope
const lista="@@LISTA@@".map(r=>new URL(r,base).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(nombre).then(c=>c.addAll(lista.map(url=>new Request(url,{cache:'reload'}))))))
self.addEventListener('message',e=>{if(e.data==='instalar')e.waitUntil(self.skipWaiting())})
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefijo)&&k!==nombre)await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  const r=e.request
  if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin)return
  const url=r.mode==='navigate'&&r.url.split('?')[0]===base?base:r.url
  if(!lista.includes(url))return
  e.respondWith(caches.open(nombre).then(async c=>(await c.match(url))||fetch(r)))
})
