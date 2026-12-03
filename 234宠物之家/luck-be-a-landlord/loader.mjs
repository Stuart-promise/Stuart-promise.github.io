import catalog from './manifest.mjs';
const root=new URL('./',import.meta.url);
const shared=new URL('../brotato/',root);
const total=record=>record.parts.reduce((n,[,bytes])=>n+bytes,0);
export const first=total(catalog.opening)+total(catalog.runtime);
export const musicSize=Object.values(catalog.tracks).reduce((n,r)=>n+total(r),0);
const url=hash=>new URL('parts/'+hash.slice(0,24)+'.part',root).href;

async function valid(bytes,hash,size) {
  if(bytes.length!==size)return false;
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')===hash;
}
async function download(hash,size,priority,retry) {
  const abort=new AbortController();
  let timer;
  const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>abort.abort(),45000);};
  reset();
  try{
    const r=await fetch(url(hash),{signal:abort.signal,credentials:'omit',priority,cache:retry?'reload':'default'});
    if(!r.ok)throw Error('HTTP '+r.status);
    const reader=r.body.getReader(), data=new Uint8Array(size);
    let at=0;
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      data.set(value,at);
      at+=value.length;
      reset();
    }
    return data.subarray(0,at);
  }finally{clearTimeout(timer);abort.abort();}
}
async function unzip(data) {
  if(globalThis.DecompressionStream)return new Uint8Array(await new Response(
    new Response(data).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  await import('../creative-codec/fflate-0.8.2.js');
  return window.fflate.gunzipSync(data);
}
export async function prepare({onStart,onMusic,onQuota}) {
  // Godot's compressed parts are identical in the two ports. Use Brotato's
  // existing keys only for those parts. No player data uses either cache.
  async function open(name){
    try {return await caches.open(name);} catch {onQuota();return null;}
  }
  const [assets,engine]=await Promise.all([
    open('pet234-lbal-parts-'+root.pathname), open('pet234-brotato-chunks-'+shared.pathname)
  ]);
  let loaded=0,cached=0;
  async function get([hash,size],kind){
    const cache=kind==='engine'?engine:assets;
    const key=kind==='engine'?new URL('cache/persisted/'+hash,shared).href:url(hash);
    let damaged=false;
    try{
      const stored=await cache?.match(key);
      if(stored){
        const data=new Uint8Array(await stored.arrayBuffer());
        if(await valid(data,hash,size)){if(kind!=='song')cached+=size;return data;}
        damaged=true;
        await cache.delete(key);
      }
    }catch{onQuota();}
    for(let i=0;;i++){
      try {
        const data=await download(hash,size,kind==='song'?'low':'high',damaged||i>0);
        if(!await valid(data,hash,size))throw Error('文件校验失败');
        try{await cache?.put(key,new Response(data));}catch{onQuota();}
        return data;
      }catch(e){
        if(i || navigator.onLine===false)throw Error('资源未下载完整。请联网后重试，已缓存的部分会保留。',{cause:e});
      }
    }
  }
  async function assemble(record,kind) {
    const bytes=new Uint8Array(total(record));
    let next=0,offset=0;
    async function read() {
      while(next<record.parts.length) {
        const part=record.parts[next++],at=offset;
        offset+=part[1];
        bytes.set(await get(part,kind),at);
        if(kind!=='song')onStart(loaded+=part[1],cached);
      }
    }
    await Promise.all([read(),read()]);
    const data=kind==='song'?bytes:await unzip(bytes);
    if(data.length!==record.bytes)throw Error('游戏资源长度不匹配。');
    return data;
  }
  const [wasm,game]=await Promise.all([assemble(catalog.runtime,'engine'),assemble(catalog.opening,'game')]);
  let task,priority,filesystem;
  let complete=0;
  const names=Object.keys(catalog.tracks), remaining=new Set(names);
  async function songs() {
    // If an offline launch has only some tracks, still install the complete ones.
    const failures=new Set();
    while(remaining.size>failures.size){
      const name=remaining.has(priority)&&!failures.has(priority)?priority:
        names.find(n=>remaining.has(n)&&!failures.has(n));
      try {
        const data=await assemble(catalog.tracks[name],'song');
        filesystem.writeFile('/tracks/'+name,data,{canOwn:true});
        complete+=data.length;
        remaining.delete(name);
        onMusic(complete,names.length-remaining.size,names.length);
      } catch(e){
        if(navigator.onLine!==false)throw e;
        failures.add(name);
      }
    }
    if(failures.size)throw Error('部分音乐尚未缓存。');
  }
  return {
    wasm, game,
    prefer(name){priority=name;},
    background(fs) {
      filesystem=fs;
      if(!task)task=songs().finally(()=>{task=null;});
      return task;
    }
  };
}
