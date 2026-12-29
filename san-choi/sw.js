// Lưu khung app và phông chữ để chơi được khi mất mạng. Đổi số ở C mỗi lần cập nhật.
const C='sanchoi-2',F=['./','app.webmanifest','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sanchoi-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
if(font)e.respondWith(caches.open(C).then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{c.put(e.request,r.clone());return r}))));
else if(u.origin===location.origin)e.respondWith(fetch(e.request).then(r=>{if(r.ok){const x=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request.mode==='navigate'?'./':e.request,x)))}return r}).catch(()=>caches.match(e.request.mode==='navigate'?'./':e.request)))});
