const C="kjv-v1";
self.oninstall=e=>e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html","style.css","app.js","manifest.json","data/index.json"])).then(()=>skipWaiting()));
self.onactivate=e=>e.waitUntil(clients.claim());
self.onfetch=e=>e.respondWith(fetch(e.request).then(r=>{if(r.ok&&e.request.method=="GET"){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
