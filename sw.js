// Service worker : installe l'appli et l'ouvre même sans réseau.
// Le réseau d'abord, pour avoir la dernière version ; sans réponse en 5 secondes, la copie de l'appareil.
const C="action12-v3",SHELL=["./","index.html","logo.jpg","icon-192.png","manifest.webmanifest"];
const FB="https://www.gstatic.com/firebasejs/",LIB=["app","auth","firestore"].map(n=>FB+"10.14.1/firebase-"+n+"-compat.js");
const FIGE=u=>u.startsWith(FB)||u.startsWith("https://fonts.googleapis.com/")||u.startsWith("https://fonts.gstatic.com/");
const garde=(r,res)=>{if(res.ok||res.type==="opaque"){const cp=res.clone();return caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}};
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all([c.addAll(SHELL).catch(()=>{}),...LIB.map(u=>fetch(u,{mode:"no-cors"}).then(r=>garde(u,r)).catch(()=>{}))])))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;
  // Bibliothèques et polices : leur adresse contient leur version, la copie suffit
  if(FIGE(r.url)){e.respondWith(caches.match(r.url).then(m=>m||fetch(r).then(res=>{e.waitUntil(garde(r.url,res));return res})));return}
  if(new URL(r.url).origin!==location.origin)return;
  const copie=()=>caches.match(r,{ignoreSearch:r.mode==="navigate"}).then(m=>m||(r.mode==="navigate"?caches.match("index.html"):undefined));
  const reseau=fetch(r.url,{cache:"no-store",credentials:"same-origin"}).then(res=>{e.waitUntil(garde(r,res));return res});
  e.waitUntil(reseau.catch(()=>{}));
  e.respondWith(new Promise((ok,no)=>{const t=setTimeout(()=>copie().then(m=>{if(m)ok(m)}),5000);
    reseau.then(x=>{clearTimeout(t);ok(x)},err=>{clearTimeout(t);copie().then(m=>m?ok(m):no(err),no)})}))});
