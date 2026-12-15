
const scope=self.registration.scope
const files=['./index.html',...["assets/index-GTpnJwYV.css","assets/index-CTY7MgDx.js"]].map(f=>new URL(f,scope).href)
const prefix='mist-lake:'+scope
const cacheName=prefix+JSON.stringify(files)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName)
 await c.addAll(files.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||!url.href.startsWith(scope))return
 url.search=''
 const index=url.href===scope||url.href===files[0]
 if(!index&&!files.includes(url.href))return
 e.respondWith((async()=>{
 const c=await caches.open(cacheName)
 if(index){
 try{const res=await fetch(e.request);if(res.ok)return res}catch{}
 return (await c.match(files[0]))||Response.error()
 }
 return (await c.match(url.href))||fetch(e.request)
 })())
})
