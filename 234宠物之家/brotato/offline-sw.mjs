import {shellFiles} from './cache/shell-files.mjs';
import {assemble} from './cache/parts.mjs';
const scope=new URL(self.registration.scope);
const prefix='pet234-brotato-shell-'+scope.pathname;
const files=new Map(shellFiles.map(([path,hash])=>[new URL(path,scope).pathname,hash]));
const runtime=new URL('engine/godot.wasm',scope).pathname;
const cache=caches.open(prefix);
const ongoing=new Map();
function key(path){const u=new URL(path,scope);u.searchParams.set('version',files.get(path));return u.href;}
function staticFile(path, request) {
  if(!ongoing.has(path))ongoing.set(path,(async()=>{
    const target=await cache;
    const local=await target.match(key(path));if(local)return local;
    const response=await fetch(request||new URL(path,scope),{cache:'no-cache'});
    if(!response.ok || response.status!==200)return response;
    try {await target.put(key(path),response.clone());}catch{}
    return response;
  })().finally(()=>ongoing.delete(path)));
  return ongoing.get(path).then(r=>r.clone());
}
self.addEventListener('install', event => event.waitUntil((async()=>{
  // Keep a returning player's current offline shell until its replacement is usable.
  if(self.registration.active)await warm();
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async()=>{
  await self.clients.claim();
  const target=await cache;
  const wanted=new Set([...files.keys()].map(key));
  for(const req of await target.keys())if(!wanted.has(req.url))await target.delete(req);
})()));
let warmed;
function warm() {
  if(warmed)return warmed;
  warmed=(async()=>{
    const target=await cache;
    const existing=new Set((await target.keys()).map(r=>r.url));
    const paths=[...files.keys()].filter(p=>!existing.has(key(p)) && (p!==runtime || !globalThis.DecompressionStream));
    let next=0;
    async function fill(){
      while(next<paths.length){
        const path=paths[next++];
        const response=await staticFile(path);
        if(!response.ok || !await target.match(key(path)))throw new Error('Incomplete offline shell: '+path);
      }
    }
    await Promise.all([fill(),fill(),fill()]);
  })().finally(()=>{warmed=null;});
  return warmed;
}
self.addEventListener('message', e=>{
  if(e.data==='warm-brotato-shell' && e.source?.url.startsWith(scope.href))e.waitUntil(warm().catch(()=>{}));
});
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==scope.origin||req.headers.has('range'))return;
  const path=url.pathname.endsWith('/')?url.pathname+'index.html':url.pathname;
  if(path===runtime && globalThis.DecompressionStream) {
    event.respondWith((async()=>{
      try {
        const catalog=await loadCatalogFromShell();
        const original=await assemble(catalog,catalog.runtime,{compressed:true});
        return new Response(original,{headers:{'content-type':'application/wasm','content-length':String(original.length)}});
      }catch{
        // Browsers with unavailable persistent storage can still start the published plain WASM.
        return staticFile(path,req);
      }
    })());
  }else if(files.has(path))event.respondWith(staticFile(path,req).catch(()=>fetch(req)));
});
async function loadCatalogFromShell() {
  // Requests made by this worker itself are not intercepted by its fetch listener.
  const response=await staticFile(new URL('cache/assets.json',scope).pathname);
  if(!response.ok)throw Error('Missing game manifest');
  return response.json();
}

