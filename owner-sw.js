/* Owner PWA shell only. Never cache Supabase/API responses or authenticated customer data. */
const BUILD_VERSION="__BUILD_VERSION__";
const CACHE_NAME="ahmad-owner-shell-"+BUILD_VERSION;
const SHELL=[
  "./owner-console-9f2c7a81d4e6b3a0.html",
  "./app.js",
  "./styles.css",
  "./favicon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./owner.webmanifest",
  "./owner-icon-maskable-192.svg",
  "./owner-icon-maskable-512.svg"
];
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("ahmad-owner-shell-")&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener("message",event=>{
  if(event.data&&event.data.type==="SKIP_WAITING")self.skipWaiting();
});
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  const allowed=SHELL.some(path=>new URL(path,self.registration.scope).pathname===url.pathname);
  if(!allowed)return; // API, auth, and user data are deliberately network-only.
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    try{
      const response=await fetch(request,{cache:"no-store"});
      if(response&&response.ok)await cache.put(new Request(url.origin+url.pathname),response.clone());
      return response;
    }catch(error){
      const cached=await cache.match(new Request(url.origin+url.pathname));
      if(cached)return cached;
      return new Response("لا يوجد اتصال بالإنترنت. أعد الاتصال ثم حدّث الصفحة.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store"}});
    }
  })());
});
