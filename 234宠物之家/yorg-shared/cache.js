// Imported by a separate, narrowly scoped worker in each game's folder.
const root = self.registration.scope;
const prefix = 'pet234-yorg:' + root;
const shell = prefix + ':page:' + BUILD;
const media = prefix + ':assets';
const pages = new Set(PAGES.map(path => new URL(path,root).href));
const content = new Map(ASSETS.map(([path,hash,size,gzip,tier,offset]) => [
  new URL('game/'+path,root).href,{hash,size,gzip,tier,path,offset}
]));
const pending = new Map();
const key = (url,hash) => url+'?file='+hash;
const mime = {
  html:'text/html;charset=utf-8',css:'text/css',mjs:'text/javascript',js:'text/javascript',
  json:'application/json',woff:'font/woff',woff2:'font/woff2',ttf:'font/ttf',
  png:'image/png',ico:'image/x-icon',jpg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml',
  mp3:'audio/mpeg',ogg:'audio/ogg',wav:'audio/wav'
};
self.addEventListener('install', event => {
  event.waitUntil(caches.open(shell).then(c => c.addAll(
    [...pages].map(url => new Request(url,{cache:'no-cache'}))
  )));
});
self.addEventListener('activate',event => event.waitUntil((async()=>{
  for (const name of await caches.keys()) {
    if (name.startsWith(prefix+':page:') && name!==shell) await caches.delete(name);
  }
  const live = new Set([...content].map(([url,f])=>key(url,f.hash)));
  const cache = await caches.open(media);
  for (const req of await cache.keys()) if (!live.has(req.url)) await cache.delete(req);
  await self.clients.claim();
})()));

async function valid(bytes,{size,hash}) {
  if (bytes.length !== size) return false;
  const digest = await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('') === hash;
}
async function download(url, low, compressed, length, attempt) {
  const abort = new AbortController();
  let timer;
  function reset() {
    clearTimeout(timer);
    timer = setTimeout(()=>abort.abort(),45000);
  }
  reset();
  try {
    const response = await fetch(url,{
      signal:abort.signal, cache:attempt ? 'reload' : 'default',
      priority: low ? 'low' : 'high', credentials:'omit'
    });
    if (!response.ok) throw Error('HTTP '+response.status);
    const bytes = new Uint8Array(length);
    const data = compressed ? response.body.pipeThrough(new DecompressionStream('gzip')) : response.body;
    const reader = data.getReader();
    let offset=0;
    for (;;) {
      const {done,value} = await reader.read();
      if (done) break;
      reset();
      bytes.set(value,offset);
      offset+=value.length;
    }
    return bytes.subarray(0,offset);
  } finally {clearTimeout(timer); abort.abort();}
}
let bootPack;
async function coldPack(cache) {
  const present = new Set((await cache.keys()).map(req=>req.url));
  // A recent visit or partial install should only fetch the missing members.
  for(const [url,file] of content) {
    if(file.offset!=null && present.has(key(url,file.hash))) return null;
  }
  const src = root+'packed/'+BOOTPACK.hash.slice(0,24)+'.part';
  const bytes = await download(src,false,false,BOOTPACK.size,0);
  return await valid(bytes,BOOTPACK)?bytes:null;
}
async function get(url,file,background) {
  const id = key(url,file.hash);
  let cache,corrupt=false;
  try {
    cache = await caches.open(media);
    const stored = await cache.match(id);
    if (stored) {
      const bytes = new Uint8Array(await stored.arrayBuffer());
      if (await valid(bytes,file)) return {bytes,status:'hit'};
      await cache.delete(id);
      corrupt=true;
    }
  } catch {}
  for(let attempt=0;;attempt++){
    const packed = !attempt && file.gzip && self.DecompressionStream;
    const src = packed ? root+'packed/'+file.hash.slice(0,24)+'.part' : id;
    try {
      let bytes;
      if (!attempt && !corrupt && cache && file.offset!=null) {
        bootPack ??= coldPack(cache).catch(()=>null);
        const smallFiles = await bootPack;
        if (smallFiles) bytes = smallFiles.subarray(file.offset,file.offset+file.size);
      }
      bytes ??= await download(src,background,packed,file.size,attempt || corrupt);
      if (!await valid(bytes,file)) throw Error('校验失败');
      if (cache) {
        try {
          await cache.put(id,new Response(bytes));
          return {bytes,status:'stored'};
        } catch {}
      }
      return {bytes,status:'unavailable'};
    } catch(e) {
      if (attempt || self.navigator.onLine===false) throw e;
    }
  }
}
function read(url,file,background) {
  // Native requests and background downloads share the same pending read.
  if (!pending.has(url)) pending.set(url,get(url,file,background).finally(()=>pending.delete(url)));
  return pending.get(url);
}
function respond({bytes,status},file,request,check) {
  if (check) return new Response(status);
  const length=bytes.length;
  const headers={'Content-Type':mime[file.path.split('.').pop()]||'application/octet-stream',
    'Accept-Ranges':'bytes','Content-Length':length};
  // Some mobile browsers play audio using a small initial range request.
  const range=/^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || '');
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0,length-Number(range[2]));
    const end = range[1] && range[2] ? Math.min(length-1,Number(range[2])) : length-1;
    if (start>end) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+length}});
    headers['Content-Range']='bytes '+start+'-'+end+'/'+length;
    headers['Content-Length']=end-start+1;
    return new Response(bytes.subarray(start,end+1),{status:206,headers});
  }
  return new Response(bytes,{headers});
}
self.addEventListener('fetch',event=>{
  const req=event.request;
  if (req.method!=='GET') return;
  const url=new URL(req.url);
  const clean=url.origin+url.pathname;
  const page = req.mode==='navigate' && [root,root+'index.html'].includes(clean) ? root : req.url;
  if (pages.has(page)) {
    event.respondWith(caches.match(page,{cacheName:shell}).then(r=>r||fetch(req)));
    return;
  }
  if (clean===root+'cache-plan') {
    event.respondWith(new Response(JSON.stringify(ASSETS.map(([path, , size, gzip, tier])=>
      [path,(gzip && self.DecompressionStream)?gzip:size,tier]
    ))));
    return;
  }
  const path=clean===root+'game/' ? clean+'index.html' : clean;
  const file=content.get(path);
  if (!file) return;
  const mode=url.searchParams.get('__yorg_cache');
  event.respondWith(read(path,file,mode==='background')
    .then(result=>respond(result,file,req,mode))
    .catch(()=>new Response('资源未下载，请联网后重试。',{status:503})));
});
