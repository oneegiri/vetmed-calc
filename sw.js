/* Bump this cache version whenever a deployed shell or clinical reference changes. */
const CACHE = "vetformulary-v3-20261226";
const SHELL = ["./index.html","./styles.css","./data.js","./disease-data.js","./clinic-data.js","./app.js","./clinic.js","./pwa.js","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-512.png"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL.map(url => new Request(url, {cache:"reload"})))));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith("vetformulary-") && k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if(event.request.method!=="GET")return;
  const url = new URL(event.request.url);
  if(url.origin!==self.location.origin)return;
  const appShell = SHELL.map(path=>new URL(path,self.registration.scope).href);
  if(event.request.mode==="navigate"){
    event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(new URL("./index.html",self.registration.scope).href))||fetch(event.request)));
  }else if(appShell.includes(url.href)){
    event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(event.request))||fetch(event.request)));
  }
});
