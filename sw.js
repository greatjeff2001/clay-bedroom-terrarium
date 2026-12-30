const C='clay-v76';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 const isNav=e.request.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('/index.html');
 if(isNav){
  // HTML 永遠 network-first，避免舊 index 配新切塊（或反之）混版
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(cache=>cache.put(e.request,c)).catch(()=>{})}return r}).catch(()=>caches.match(e.request)));
  return;
 }
 e.respondWith(caches.open(C).then(async c=>{
  const hit=await c.match(e.request);
  if(hit)return hit;
  const r=await fetch(e.request);
  if(r.ok)c.put(e.request,r.clone()).catch(()=>{});
  return r;
 }));
});
