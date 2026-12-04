// Orbita: prende sempre la versione più recente dalla rete; senza rete usa l'ultima copia salvata
const C='orbita-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(q,{cache:'no-cache'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(q,cp))}return r})
    .catch(()=>caches.match(q,{ignoreSearch:true}).then(r=>r||caches.match('./'))))});
