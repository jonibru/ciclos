const version="ciclos-app-local"; // publicar.mjs la reemplaza según el contenido
const assets=["./","./style.css","./manifest.webmanifest","./icon-192.png","./icon-512.png","./maskable-512.png","./apple-touch-icon.png",
 "./js/app.js","./js/backup.js","./js/brands.js","./js/calendar.js","./js/catalog.js","./js/dom.js","./js/editor.js","./js/home.js","./js/html.js","./js/license.js","./js/logic.js","./js/picker.js","./js/premium.js","./js/privacy.js","./js/rates.js","./js/reminders.js","./js/settings.js","./js/stats.js","./js/store.js"];
const appURL=new URL("./",self.registration.scope).href;
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll(assets.map(path=>new Request(new URL(path,self.registration.scope),{cache:"reload"})));
 await self.skipWaiting()
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith("ciclos-app-")&&key!==version)await caches.delete(key);
 await self.clients.claim()
})()));
self.addEventListener("fetch",event=>{
 const r=event.request,url=new URL(r.url);
 if(r.method!=="GET"||url.origin!==self.location.origin)return;
 const page=r.mode==="navigate"&&[new URL("./",self.registration.scope).pathname,new URL(appURL).pathname].includes(url.pathname);
 if(!page&&!assets.some(path=>new URL(path,self.registration.scope).pathname===url.pathname))return;
 event.respondWith((async()=>{
  const cache=await caches.open(version);
  const saved=await cache.match(page?appURL:r,{ignoreSearch:true});
  return saved||fetch(r)
 })())
});
