const cache='bali-27-v2'
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['index.html','guide.css','app.css','app.js','photos.js','leaflet.js','leaflet.css','manifest.webmanifest','192.png','512.png','bali.webp','terraces.webp','dm-sans-latin-wght-normal.woff2','fraunces-latin-wght-normal.woff2','day1.jpg','day2.jpg','day3.jpg','day4.jpg'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{if(e.request.url.startsWith(self.registration.scope)&&e.request.method==='GET')e.respondWith(fetch(e.request).catch(()=>caches.open(cache).then(c=>c.match(e.request.mode==='navigate'?'index.html':e.request,{ignoreSearch:true})).then(r=>r||Response.error())))})
