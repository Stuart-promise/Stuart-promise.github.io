const key='pet234-shijie-1'
const files=['./','./courses.js','./study.js','./study.css','./sprint.js','../account.js?v=math1','../account.css?v=forum1','./THIRD_PARTY.txt','./LICENSE','./THIRD_PARTY_NOTICES.md']
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files.map(f=>new Request(f,{cache:'reload'}))))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('pet234-shijie-')&&k!==key)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==location.origin)return
 const base=new URL('./',location.href)
 const path=u.pathname===base.pathname||u.pathname===base.pathname+'index.html'?'./':files.find(f=>new URL(f,base).href===u.href)
 if(path)e.respondWith(caches.open(key).then(c=>c.match(path)).then(r=>r||fetch(e.request)))
})
