const C='cadence-v2';const CORE=['./','./app/','./app/data.json','./app/app.js','./app/talk.js','./assets/cadence.css','./assets/cadence.js','./assets/config.js','./icons/icon-192.png','./media/mila.jpg','./media/leo.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new URL(u,new URL('../',self.registration.scope)).href))).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin||r.headers.has('range'))return;
e.respondWith(fetch(r).then(res=>{if(res.ok&&res.status===200){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res}).catch(()=>caches.match(r).then(m=>m||caches.match(new URL('../app/',self.registration.scope).href))))});
