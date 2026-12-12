// Service worker minimal : permet d'installer l'appli.
// Toujours le réseau d'abord, sans cache navigateur, pour avoir la dernière version dès qu'elle est en ligne.
const C="action12-v2",SHELL=["./","index.html","logo.jpg","icon-192.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).catch(()=>{}))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r.url,{cache:"no-store",credentials:"same-origin"}).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res})
    .catch(()=>caches.match(r).then(m=>m||caches.match("index.html"))))});
