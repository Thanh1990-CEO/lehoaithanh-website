// Mở app từ máy trước, cập nhật ngầm sau. Không lưu dữ liệu khách hàng.
const C='datakhach-12',F=['./','app.js?v=13','supabase.js','favicon.png','f-latin-400.woff2','f-latin-600.woff2','f-vietnamese-400.woff2','f-vietnamese-600.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('datakhach-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
e.respondWith(caches.open(C).then(c=>c.match(r.mode==='navigate'?'./':r)).then(m=>m||fetch(r)))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
self.clients.matchAll({type:'window',includeUncontrolled:true}).then(a=>a.filter(x=>x.url.startsWith(self.registration.scope)).slice(0,1).forEach(c=>c.postMessage({type:d.tag==='web'?'web':'chuong'})));
e.waitUntil(self.registration.showNotification((d.tag==='web'?'':'Làm việc đi! ')+(d.title||'Còn khách chưa chào'),{silent:false,vibrate:[400,150,400,150,800],body:d.body||'Còn khách chưa chào.',tag:d.tag||'giuc',renotify:true,icon:'icon-192.png',badge:'icon-192.png',data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL(e.notification.data.url,self.registration.scope).href;
e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async a=>{const c=a.find(x=>x.url.startsWith(self.registration.scope));if(c){await c.focus();c.postMessage({type:'mo',url:u})}else await self.clients.openWindow(u)}))});
