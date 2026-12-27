// Permite instalar la aplicación y abrirla sin cobertura. Primero la red; si falla, la copia guardada.
const C='mia-5',FIJOS=['./','index.html','estilo.css','app.js','datos.js','anybody.woff2','arte/tiempo.svg','arte/noticias.svg','arte/vocabulario.svg','arte/chispa.svg','arte/nueva.svg','manifest.json','icono-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FIJOS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('mia-')&&k!=C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
  e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});
