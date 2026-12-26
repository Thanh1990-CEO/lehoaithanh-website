// Ưu tiên mạng để luôn có bản mới; mất mạng thì mở bản đã lưu.
const C='fcsb-17';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','the-gioi.html','fcsb.css?v=17','viz.js?v=17','diem.js?v=17','app.js?v=17','world.js?v=17','ngon-ngu.js?v=17','dich.js?v=17','img/logo.webp','img/logo-s.webp','img/zalo.svg','img/facebook.svg','img/tiktok.svg'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('fcsb-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(e.request,c)))}return r}).catch(async()=>(await caches.match(e.request,{ignoreSearch:true}))||Response.error()))});
