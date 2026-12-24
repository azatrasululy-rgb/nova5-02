"use strict";

const PREFIX="nova5-02-offline-";
const CACHE=PREFIX+"v18";

const FILES=[
 "./",
 "./index.html",
 "./data.js?v=18",
 "./weapons.js?v=18",
 "./game.js?v=18",
 "./graphics.js?v=18",
 "./ships.js?v=18"
];

self.addEventListener("install",event=>{
 event.waitUntil(
  caches.open(CACHE)
  .then(cache=>cache.addAll(FILES))
  .then(()=>self.skipWaiting())
 );
});

self.addEventListener("activate",event=>{
 event.waitUntil(
  caches.keys()
  .then(keys=>Promise.all(
   keys.filter(key=>
    key.startsWith(PREFIX)&&key!==CACHE
   ).map(key=>caches.delete(key))
  ))
  .then(()=>self.clients.claim())
 );
});

self.addEventListener("fetch",event=>{
 const request=event.request;

 if(request.method!=="GET")return;

 const url=new URL(request.url);

 if(!url.href.startsWith(
  self.registration.scope
 ))return;

 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);

  try{
   const response=await fetch(request);

   if(response.ok&&response.status===200){
    try{
     await cache.put(request,response.clone());

     if(request.mode==="navigate"){
      await cache.put(
       "./index.html",
       response.clone()
      );
     }
    }catch(error){}
   }

   if(response.status>=500){
    const saved=await cache.match(request);
    if(saved)return saved;
   }

   return response;

  }catch(error){
   const saved=await cache.match(request);

   if(saved)return saved;

   if(request.mode==="navigate"){
    const page=await cache.match("./index.html");
    if(page)return page;
   }

   return new Response(
    "NOVA 0.2: Открой игру с интернетом для первой загрузки.",
    {
     status:503,
     headers:{
      "Content-Type":"text/plain; charset=utf-8"
     }
    }
   );
  }
 })());
});
