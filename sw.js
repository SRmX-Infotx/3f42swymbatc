// Guarda la app para usarla sin internet. Al cambiar un archivo, cambia también V y version.js.
const V='taller-melamina-2026-12-26T17:53:22+01:00',F=['./','index.html','version.js','modelo.js','pdf.js','vista3d.js','app.js','manifest.webmanifest','logo-m-167.png','logo-m-180.png','logo-m-192.png','logo-m-512.png','logo-m-maskable.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
// El almacén es común a todos los sitios de esta cuenta: solo se borran las versiones viejas de esta app.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('taller-melamina-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.search)return;
  e.respondWith(caches.open(V).then(async c=>await c.match(e.request)||fetch(e.request)));
});
