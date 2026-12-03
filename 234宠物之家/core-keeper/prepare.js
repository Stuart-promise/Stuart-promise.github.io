// Keep integrity checks and Brotli expansion off the render thread.
importScripts('./brotli.js');
const decode = require('./decompress.js');
const here=new URL('.',location.href);
const loopback=['127.0.0.1','localhost','[::1]'].includes(here.hostname);
const path='/game-assets/core-keeper/parts/';
const jdBase=loopback
  ?new URL(here.pathname.endsWith('/local/core-keeper/')?'../../jd/parts/':path,here)
  :new URL(path,'https://111.228.4.20');
const types={frameworkUrl:'text/javascript',codeUrl:'application/wasm',dataUrl:'application/octet-stream'};
async function valid(data, hash, size) {
  return data.length===size && Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),n=>n.toString(16).padStart(2,'0')).join('')===hash;
}
async function download(url,len,reload){
  const controller=new AbortController();
  let timer;
  const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>controller.abort(),45000);};
  reset();
  try{
    const response=await fetch(url,{signal:controller.signal,cache:reload?'reload':'default',
      credentials:'omit',referrerPolicy:'no-referrer'});
    if(!response.ok)throw Error('下载错误 '+response.status);
    const data=new Uint8Array(len),reader=response.body.getReader();
    let at=0;
    while(true){
      const {value,done}=await reader.read();
      if(done)break;
      if(at+value.length>len)throw Error('资源大小不符');
      data.set(value,at);
      at+=value.length;
      reset();
    }
    if(at!==len)throw Error('资源下载不完整');
    return data;
  }finally{clearTimeout(timer);controller.abort();}
}
onmessage=async({data:{files}})=>{
  let cache,warning=false,loaded=0,cached=0;
  const quota=()=>{if(!warning)postMessage({warning:warning=true});};
  try{cache=await caches.open('pet234-ck-parts:'+here.pathname);}catch{quota();}
  const read=async({part:[hash,size,length,host],count})=>{
    const name=hash.slice(0,24)+'.part';
    // The cache key is content-based and independent of the CDN assignment.
    // A release that moves unchanged parts between hosts can reuse every byte.
    const key=new URL('parts/'+name,here).href;
    const url=host==='jd'?new URL(name,jdBase).href:key;
    let bytes,reload=false;
    try{
      const r=await cache?.match(key);
      if(r){
        const b=new Uint8Array(await r.arrayBuffer());
        if(await valid(b,hash,size)){bytes=b;cached+=size*count;}
        else reload=true;
      }
    }catch{quota();}
    for(let i=0;!bytes;i++){
      try{
        const b=await download(url,size,reload||i>0);
        if(!await valid(b,hash,size))throw Error('资源校验失败');
        bytes=b;
        try{await cache?.put(key,new Response(b,{headers:{
          'Content-Type':'application/octet-stream','Cache-Control':'public, max-age=31536000, immutable'
        }}));}catch{quota();}
      }catch(e){
        if(i>=2||!navigator.onLine)throw Error((host==='jd'?'京东云':'网站')+'资源未能读取。'+e.message);
        await new Promise(done=>setTimeout(done,300*(i+1)));
      }
    }
    const expanded=decode(bytes,length);
    if(expanded.length!==length)throw Error('游戏文件长度不符');
    postMessage({loaded:loaded+=size*count,cached});
    return new Blob([expanded]);
  };
  try{
    const result={},jobs=new Map(),queues=[[],[]];
    for(const part of Object.values(files).flat()){
      const [hash,,,host]=part;
      if(!jobs.has(hash)){
        const job={part,count:0};
        jobs.set(hash,job);
        queues[host==='jd'?1:0].push(job);
      }
      jobs.get(hash).count++;
    }
    // Start both hosts at once while bounding peak memory and HTTP requests.
    const batch=async preferred=>{
      let job;
      while((job=queues[preferred].shift()||queues[1-preferred].shift()))
        job.blob=await read(job);
    };
    await Promise.all([0,1,0,1].map(batch));
    for(const [key,parts] of Object.entries(files)){
      result[key]=new Blob(parts.map(([hash])=>jobs.get(hash).blob),{type:types[key]});
    }
    postMessage({result});
  }catch(error){postMessage({error:error.message});}
};
