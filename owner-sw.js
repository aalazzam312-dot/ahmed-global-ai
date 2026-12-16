const CACHE_NAME="ahmad-owner-shell-v1";
const SHELL=[
  "./owner-console-9f2c7a81d4e6b3a0.html",
  "./app.js",
  "./styles.css",
  "./favicon.svg",
  "./icon-192.png",
  "./icon-512.png"
];
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  const allowed=SHELL.some(path=>new URL(path,self.registration.scope).pathname===url.pathname);
  if(!allowed)return;
  event.respondWith(fetch(request).then(response=>{
    if(response&&response.ok){const copy=response.clone();const cacheKey=new Request(url.origin+url.pathname);caches.open(CACHE_NAME).then(cache=>cache.put(cacheKey,copy));}
    return response;
  }).catch(async()=> (await caches.match(new Request(url.origin+url.pathname))) || Response.error()));
});