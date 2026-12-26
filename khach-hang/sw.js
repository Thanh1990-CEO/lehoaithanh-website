// Chỉ lưu khung app, không lưu dữ liệu khách hàng.
const C='datakhach-1',F=['./','app.js?v=2','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('datakhach-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>caches.match('./')));
else if(u.pathname.endsWith('/app.js'))e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))});
