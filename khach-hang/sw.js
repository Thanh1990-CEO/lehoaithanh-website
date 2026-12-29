// Chỉ lưu khung app, không lưu dữ liệu khách hàng.
const C='datakhach-6',F=['./','app.js?v=7','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('datakhach-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>caches.match('./')));
else if(u.pathname.endsWith('/app.js'))e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
e.waitUntil(self.registration.showNotification(d.title||'Data Khách Hàng',{body:d.body||'Còn khách chưa chào.',tag:d.tag||'giuc',renotify:true,icon:'icon-192.png',badge:'icon-192.png',data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL(e.notification.data.url,self.registration.scope).href;
e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async a=>{const c=a.find(x=>x.url.startsWith(self.registration.scope));if(c){await c.focus();c.postMessage({type:'mo',url:u})}else await self.clients.openWindow(u)}))});
