const C="ventr-v22";
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html","photo-config.js","directory-config.js","focus.js","firebase-events.js","global-events.js","controls.js","controls.css","backup.js","account-config.js","account.js","focus.css","onboarding.js","onboarding.css","polish.js","polish.css","updates.js","discovery.js","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png"])));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;const u=new URL(e.request.url);
if(u.pathname.endsWith("events.json")){e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));return}
e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
