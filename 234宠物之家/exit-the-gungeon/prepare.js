// Keep integrity checks and Brotli expansion off the render thread.
importScripts('./brotli.js');
const decode = require('./decompress.js');
async function valid(data, hash, size) {
  return data.length===size && Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),n=>n.toString(16).padStart(2,'0')).join('')===hash;
}
async function download(url,len,reload){
  const controller=new AbortController();
  let timer;
  const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>controller.abort(),45000);};
  reset();
  try{
    const response=await fetch(url,{signal:controller.signal,cache:reload?'reload':'default',credentials:'omit'});
    if(!response.ok)throw Error('下载错误 '+response.status);
    const data=new Uint8Array(len),reader=response.body.getReader();
    let at=0;
    while(true){
      const {value,done}=await reader.read();
      if(done)break;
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
  try{cache=await caches.open('pet234-xtg-parts:'+new URL('.',location.href).pathname);}catch{quota();}
  const read=async([hash,size,length])=>{
    const url=new URL('./parts/'+hash.slice(0,24)+'.part',location.href).href;
    let bytes,reload=false;
    try{
      const r=await cache?.match(url);
      if(r){
        const b=new Uint8Array(await r.arrayBuffer());
        if(await valid(b,hash,size)){bytes=b;cached+=size;}
        else reload=true;
      }
    }catch{quota();}
    for(let i=0;!bytes;i++){
      try{
        const b=await download(url,size,reload||i>0);
        if(!await valid(b,hash,size))throw Error('资源校验失败');
        bytes=b;
        try{await cache?.put(url,new Response(b));}catch{quota();}
      }catch(e){if(i>=2||!navigator.onLine)throw e;}
    }
    const expanded=decode(bytes,length);
    if(expanded.length!==length)throw Error('游戏文件长度不符');
    postMessage({loaded:loaded+=size,cached});
    return expanded;
  };
  try{
    const result={};
    for(const [key,parts] of Object.entries(files)){
      const blobs=[];
      let next=0;
      const batch=async()=>{
        while(next<parts.length){
          const index=next++;
          blobs[index]=new Blob([await read(parts[index])]);
        }
      };
      await Promise.all(Array.from({length:4},batch));
      result[key]=new Blob(blobs,{type:{frameworkUrl:'text/javascript',codeUrl:'application/wasm',dataUrl:'application/octet-stream'}[key]});
    }
    postMessage({result});
  }catch(error){postMessage({error:error.message});}
};
