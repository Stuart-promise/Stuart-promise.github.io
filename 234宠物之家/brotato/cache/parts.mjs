const home = new URL('../', import.meta.url);
const partCacheName = 'pet234-brotato-chunks-' + home.pathname;
let cachePromise;
let hasQuota=true;
export async function canStoreChunks(){return hasQuota && !!await storage();}
let catalogPromise;
const fetching = new Map();
const sha256 = async data => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)),
  value => value.toString(16).padStart(2, '0')).join('');
function storage() {
  if (!cachePromise) {
    try { cachePromise = caches.open(partCacheName).catch(() => null); }
    catch { cachePromise = Promise.resolve(null); }
  }
  return cachePromise;
}
export async function loadCatalog() {
  if (!catalogPromise) catalogPromise = (async () => {
    const response = await fetch(new URL('cache/assets.json',home),{credentials:'same-origin'});
    if (!response.ok) throw Error('资源清单暂时无法读取。');
    const catalog = await response.json();
    if (catalog.format !== 1 || !Array.isArray(catalog.parts) || !catalog.opening || !catalog.runtime
      || !catalog.parts.every(([hash,size]) => /^[0-9a-f]{64}$/.test(hash) && Number.isSafeInteger(size) && size>0 && size<=1048576))
      throw Error('游戏资源清单版本异常。');
    return catalog;
  })().catch(error => {catalogPromise=null; throw error;});
  return catalogPromise;
}
function cacheKey(hash) { return new URL('cache/persisted/'+hash,home).href; }
export async function cachedHashes() {
  try {
    const cache=await storage();
    return new Set((cache?await cache.keys():[]).map(req=>req.url.slice(-64)));
  } catch {return new Set();}
}
async function download(catalog, id, background) {
  const [hash,size]=catalog.parts[id];
  const key=cacheKey(hash), cache=await storage();
  if(cache) {
    try {
      const saved=await cache.match(key);
      if(saved) {
        const data=new Uint8Array(await saved.arrayBuffer());
        if(data.length===size && await sha256(data)===hash) return data;
        await cache.delete(key);
      }
    } catch { /* Storage can be unavailable in private browsing. */ }
  }
  const url=new URL('chunks/'+hash+'.part',catalog.base).href;
  for(let attempt=0;attempt<2;attempt++) {
    try {
      const response=await fetch(url,{credentials:'omit',mode:'cors',cache:attempt?'reload':'default',priority:background?'low':'auto'});
      if(!response.ok)throw Error('HTTP '+response.status);
      const data=new Uint8Array(await response.arrayBuffer());
      if(data.length!==size || await sha256(data)!==hash)throw Error('资源校验未通过');
      if(cache) {
        try {await cache.put(key,new Response(data,{headers:{'Content-Type':'application/octet-stream'}}));} catch {hasQuota=false;}
      }
      return data;
    } catch(error) {
      if(attempt || !navigator.onLine) throw Error('缺少一段游戏资源，请联网后重试。已下载的部分会保留。',{cause:error});
    }
  }
}
export function chunk(catalog,id,background=false) {
  const [hash]=catalog.parts[id];
  if(!fetching.has(hash))fetching.set(hash,download(catalog,id,background).finally(()=>fetching.delete(hash)));
  return fetching.get(hash);
}
export async function assemble(catalog,record,{compressed=false,concurrency=3,onPart}={}) {
  let index=0;
  const waiting=new Map();
  function queue(at) {
    const id=record.parts[at];
    const job=chunk(catalog,id).then(bytes=>({bytes}),error=>({error}));
    waiting.set(at,job);
  }
  for(let at=0;at<Math.min(concurrency,record.parts.length);at++)queue(at);
  const stream=new ReadableStream({
    async pull(controller) {
      if(index===record.parts.length){controller.close();return;}
      const here=index++, item=await waiting.get(here);waiting.delete(here);
      if(item.error){controller.error(item.error);return;}
      if(here+concurrency<record.parts.length)queue(here+concurrency);
      onPart?.(record.parts[here]);
      controller.enqueue(item.bytes);
    }
  });
  const output=new Uint8Array(record.bytes);let at=0;
  function accept(bytes) {
    if(at+bytes.length>output.length)throw Error('游戏资源大小不匹配。');
    output.set(bytes,at);at+=bytes.length;
  }
  if(compressed && !globalThis.DecompressionStream) {
    if(!globalThis.fflate && globalThis.document) await new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src=new URL('../creative-codec/fflate-0.8.2.js',home).href;
      script.onload=resolve;script.onerror=reject;document.head.append(script);
    });
    if(!globalThis.fflate)throw Error('浏览器无法解压游戏资源。');
    const decoder=new fflate.Gunzip(accept);
    const reader=stream.getReader();
    for(;;){const {done,value}=await reader.read();if(done){decoder.push(new Uint8Array(),true);break;}decoder.push(value);}
  } else {
    const reader=(compressed?stream.pipeThrough(new DecompressionStream('gzip')):stream).getReader();
    for(;;){const {done,value}=await reader.read();if(done)break;accept(value);}
  }
  if(at!==output.length) throw Error('游戏资源未下载完整。');
  return output;
}

