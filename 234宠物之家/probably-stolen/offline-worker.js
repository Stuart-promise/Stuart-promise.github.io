importScripts('./stream-build.js','./stream-store.js?v=cloud1','./stream-player.js');
const cacheName='probably-stolen-shell-progressive-v6-keys1';
const base=self.registration.scope;
const shell=['../game-keys.js','index.html','cloud-save.js?v=1','web-stream-loader.js?v=cloud1',
  'stream-store.js?v=cloud1','stream-build.js','stream-player.js','shop-player.js','shop-touch.js',
  'payload.b327b79285cc.json','../account.css?v=forum1','../account.js?v=session2',
  STOLEN_FILES.index,STOLEN_FILES.headers,STOLEN_PLAYER.loader,STOLEN_PLAYER.framework,
  'StreamingAssets/UnityServicesProjectConfiguration.json','StreamingAssets/aa/catalog.json','StreamingAssets/aa/settings.json',
  ...['assets-shared','locales',...['chinese(simplified)(zh)','english(en)','french(fr)','german(de)','italian(it)',
    'japanese(ja)','korean(ko)','polish(pl)','portuguese(brazil)(ptbr)','russian(ru)','spanish(es)'].map(s=>'string-tables-'+s)]
    .map(s=>'StreamingAssets/aa/StandaloneWindows64/localization-'+s+'_assets_all.bundle')];
const urls=new Set(shell.map(p=>new URL(p,base).href));
let store;
const tracks=new Map();
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const c=await caches.open(cacheName);
  await c.addAll([...urls].map(u=>new Request(u,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith('probably-stolen-shell-') && name!==cacheName)await caches.delete(name);
  await self.clients.claim();
})()));
async function audio(id,range){
  store??=openStolenStore(base).catch(e=>{store=null;throw e;});
  const game=await store,spec=game.clips[id];
  if(!spec)return new Response(null,{status:404});
  const n=spec[1],headers={'Content-Type':'audio/mp4','Accept-Ranges':'bytes'};
  let lo=0,hi=n-1;
  if(range){
    const m=/^bytes=(\d*)-(\d*)$/.exec(range);
    if(!m || (!m[1]&&!m[2]))return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
    lo=m[1]?Number(m[1]):Math.max(0,n-Number(m[2]));hi=m[1]&&m[2]?Math.min(n-1,Number(m[2])):n-1;
    if(lo>hi)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
    headers['Content-Range']='bytes '+lo+'-'+hi+'/'+n;
  }
  if(!tracks.has(id)){
    // Keep active/recent tracks in memory. The underlying verified pieces are
    // already persisted, so seeking does not require a second disk copy.
    if(tracks.size>=3)tracks.delete(tracks.keys().next().value);
    tracks.set(id,game.audio(id).then(b=>new Blob([b],{type:'audio/mp4'})).catch(e=>{tracks.delete(id);throw e;}));
  }
  const blob=await tracks.get(id);
  headers['Content-Length']=String(hi-lo+1);
  return new Response(blob.slice(lo,hi+1),{status:range?206:200,headers});
}
self.addEventListener('fetch',event=>{
  const req=event.request;if(req.method!=='GET')return;
  const u=new URL(req.url);
  // Tabs opened by the previous shell may still request local parts.
  if(req.url.startsWith(base+'Build/WebGL.') && u.pathname.endsWith('.bin')){
    const range=req.headers.get('range');
    event.respondWith(fetch(new URL(u.pathname.split('/').pop(), 'https://111.228.4.20/game-assets/pages-0ed4cd7b/probably-stolen/Build/'), {
      headers:range ? {Range:range} : {}, cache:'no-store'
    }));
    return;
  }
  if(req.url.startsWith(base+'__stolen_audio/')){
    const id=/\/(\d+)\.m4a$/.exec(u.pathname);
    event.respondWith(id?audio(Number(id[1]),req.headers.get('range')).catch(()=>new Response(null,{status:503})):new Response(null,{status:404}));
    return;
  }
  const page=req.mode==='navigate' && (u.origin+u.pathname===base || u.origin+u.pathname===base+'index.html');
  const target=page?base+'index.html':req.url;
  const streaming=req.url.startsWith(base+'StreamingAssets/');
  if(!urls.has(target)&&!streaming)return;
  event.respondWith((async()=>{
    const c=await caches.open(cacheName);
    const prior=await c.match(target,{ignoreSearch:streaming});
    if(prior)return prior;
    const r=await fetch(req);
    if(r.ok)try{await c.put(target,r.clone());}catch{}
    return r;
  })());
});
