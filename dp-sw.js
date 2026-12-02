// Service worker – App Điều phối KHG: thông báo đơn mới + mở app nhanh
const V='dp-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(['/dieu-phoi.html','/icons/dp-192.png']).catch(()=>{})));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('dp-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.mode!=='navigate')return;
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put('/dieu-phoi.html',cp)).catch(()=>{});return res}).catch(()=>caches.match('/dieu-phoi.html')))});
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){d={title:'Điều phối KHG',body:e.data&&e.data.text()}}
  const title=d.title||'Điều phối KHG';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    cs.forEach(c=>c.postMessage({type:'push',title,body:d.body,url:d.url}));
    const vis=cs.find(c=>c.visibilityState==='visible'&&c.url.includes('/dieu-phoi'));if(vis)return;
    return self.registration.showNotification(title,{body:d.body||'',tag:d.tag||'dp',renotify:true,icon:'/icons/dp-192.png',badge:'/icons/dp-192.png',
      data:{url:d.url||'/dieu-phoi.html'},vibrate:d.urgent?[300,120,300,120,300]:[200],requireInteraction:!!d.urgent});
  }))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||'/dieu-phoi.html';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{const c=cs.find(x=>x.url.includes('/dieu-phoi'));
    if(c){c.postMessage({type:'nav',url});return c.focus()}return self.clients.openWindow(url)}))});
