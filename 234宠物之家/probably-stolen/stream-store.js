// Read the already-published, gzip-compressed Unity payload at independently
// verified deflate boundaries. The previous full-file Cache API is also readable.
self.openStolenStore = async function(base) {
  const absolute = path => new URL(path,base).href;
  const fetchNow = self.fetch.bind(self);
  const cache = await self.caches?.open('pet234-probably-stolen-assets-v1').catch(()=>null);
  const keys = new Set((await cache?.keys()||[]).map(k=>k.url));
  // Keep old cache keys on the page origin. Only network reads move.
  const remote = url => new URL(url.slice(absolute('./').length), 'https://111.228.4.20/game-assets/pages-0ed4cd7b/probably-stolen/').href;
  const network = new Map(), temporary = new Map(), legacy = new Map();
  let canCache = !!cache;
  async function dataFile(path) {
    const response = await fetchNow(absolute(path)).catch(async e => await caches.match(absolute(path)) || Promise.reject(e));
    if (!response.ok) throw Error('无法读取资源目录 '+path);
    return new Response(response.body.pipeThrough(new DecompressionStream('gzip')));
  }
  const index = await (await dataFile(STOLEN_FILES.index)).json();
  const data = index.files['Build/WebGL.data'], wasm = index.files['Build/WebGL.wasm'];
  const check = async(bytes,hash) => {
    const sum = await crypto.subtle.digest('SHA-256',bytes);
    if (Array.from(new Uint8Array(sum),n=>n.toString(16).padStart(2,'0')).join('') !== hash)
      throw Error('游戏资源校验失败，请重试');
  };
  const key = r => absolute('./.stolen-block/'+r[4]);
  function parts(file,row) {
    const result=[];
    let offset=0;
    for(const [path,size] of file.parts) {
      const lo=Math.max(0,row[2]-offset),hi=Math.min(size,row[2]+row[3]-offset);
      if(hi>lo)result.push({url:absolute(path),lo,hi,size});
      offset+=size;
    }
    return result;
  }
  function stored(file,r) {return keys.has(key(r)) || parts(file,r).every(p=>keys.has(p.url));}
  async function saveBlock(row, bytes) {
    const match = key(row);
    if(canCache)try{await cache.put(match,new Response(bytes));keys.add(match);}
    catch{canCache=false;}
    if(!canCache)temporary.set(match,bytes);
  }
  async function get(file,row) {
    const match=key(row);
    if(temporary.has(match))return temporary.get(match);
    if(!network.has(match)) {
      const run=async()=>{
        const cached=await cache?.match(match);
        if(cached){
          const bytes=new Uint8Array(await cached.arrayBuffer());
          try{await check(bytes,row[4]);keys.add(match);return bytes;}
          catch {await cache.delete(match);keys.delete(match);}
        }
        const slices=[];
        let allOld=true;
        for(const p of parts(file,row)) {
          if(keys.has(p.url)){
            if(!legacy.has(p.url))legacy.set(p.url,cache.match(p.url).then(hit=>hit?.blob()));
            const old=await legacy.get(p.url);
            if(old){slices.push(old.slice(p.lo,p.hi));continue;}
            keys.delete(p.url);
          }
          allOld=false;
          const range='bytes='+p.lo+'-'+(p.hi-1);
          const response=await fetchNow(remote(p.url),{headers:{Range:range},cache:'no-store'});
          if(response.status!==206 || response.headers.get('content-range')!=='bytes '+p.lo+'-'+(p.hi-1)+'/'+p.size){
            await response.body?.cancel();
            throw Error('游戏服务器未返回指定的资源片段');
          }
          slices.push(await response.blob());
        }
        const bytes=new Uint8Array(await new Blob(slices).arrayBuffer());
        if(bytes.length!==row[3])throw Error('游戏片段下载中断');
        await check(bytes,row[4]);
        if(!allOld)await saveBlock(row,bytes);
        return bytes;
      };
      const task=navigator.locks ? navigator.locks.request('stolen-block-'+row[4],run) : run();
      network.set(match,task.finally(()=>network.delete(match)));
    }
    return network.get(match);
  }
  async function decode(file,rows,write) {
    const head=rows[0],tail=rows[rows.length-1];
    const window=head[5] ? new Uint8Array(await new Response(new Blob([
      Uint8Array.from(atob(head[5]),c=>c.charCodeAt(0))
    ]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : new Uint8Array();
    let i=0;
    const stream=new ReadableStream({
      start(c){if(window.length) {
        const n=window.length,x=n^65535;
        c.enqueue(Uint8Array.of(0,n&255,n>>8,x&255,x>>8)); c.enqueue(window);
      }},
      async pull(c) {
        if(i<rows.length){ c.enqueue(await get(file,rows[i++])); return; }
        if(tail[0]+tail[1]<file.length)c.enqueue(Uint8Array.of(1,0,0,255,255));
        c.close();
      }
    }).pipeThrough(new DecompressionStream('deflate-raw'));
    const reader=stream.getReader();
    let offset=head[0]-window.length;
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      const start=Math.max(offset,head[0]);
      if(offset+value.length>start)write(start,value.subarray(start-offset));
      offset+=value.length;
    }
    if(offset!==tail[0]+tail[1])throw Error('游戏资源解压长度不符');
  }
  function isOpening(r) {return !index.clips.some(([p,n])=>r[0]>=p && r[0]+r[1]<=p+n);}
  const startData = data.segments.filter(isOpening);
  const tailData = data.segments.filter(r=>!isOpening(r));
  const cold = [...startData.map(r=>[data,r]),...wasm.segments.map(r=>[wasm,r])];
  // Each request may span adjacent blocks. Persistent keys are still per verified block.
  async function prepare(progress) {
    if(cache)for(const request of await cache.keys())keys.add(request.url);
    const jobs=[];
    const total=cold.reduce((sum,[,row])=>sum+row[3],0);
    let done=0, next=0, batch;
    const report=n=>progress(done+=n,total);
    for(const [file,row] of cold) {
      if(temporary.has(key(row)) || stored(file,row)){done+=row[3];batch=null;continue;}
      const ranges=parts(file,row);
      if(ranges.length!==1){jobs.push({file,row});batch=null;continue;}
      const range=ranges[0];
      if(!batch || batch.url!==range.url || batch.hi!==range.lo || range.hi-batch.lo>4*1024*1024) {
        batch={...range,rows:[]};
        jobs.push(batch);
      }
      batch.rows.push(row);
      batch.hi=range.hi;
    }
    report(0);
    async function download(batch) {
      if(batch.row){await get(batch.file,batch.row);report(batch.row[3]);return;}
      const {url,lo,hi,size,rows}=batch;
      const response=await fetchNow(remote(url),{headers:{Range:'bytes='+lo+'-'+(hi-1)},cache:'no-store'});
      if(response.status!==206 || response.headers.get('content-range')!=='bytes '+lo+'-'+(hi-1)+'/'+size) {
        await response.body?.cancel();
        throw Error('游戏服务器未返回指定的资源片段');
      }
      const reader=response.body.getReader();
      let index=0, used=0, block=new Uint8Array(rows[0][3]);
      try {
        for(;;){
          const {done,value}=await reader.read();
          if(done)break;
          for(let offset=0;offset<value.length;){
            if(index>=rows.length)throw Error('游戏资源长度不符');
            const count=Math.min(block.length-used,value.length-offset);
            block.set(value.subarray(offset,offset+count),used);
            used+=count;offset+=count;
            if(used===block.length){
              await check(block,rows[index][4]);await saveBlock(rows[index],block);report(used);
              index++;used=0;
              if(index<rows.length)block=new Uint8Array(rows[index][3]);
            }
          }
        }
        if(index!==rows.length)throw Error('游戏片段下载中断');
      }finally{await reader.cancel().catch(()=>{});}
    }
    let failed;
    async function worker(){
      while(!failed && next<jobs.length){
        try{await download(jobs[next++]);}catch(error){failed=error;}
      }
    }
    await Promise.all(Array.from({length:4},worker));
    if(failed)throw failed;
  }
  async function warm(items,threads,progress,background=false) {
    let next=0,done=0,failed;
    const total=items.reduce((n,[,r])=>n+r[3],0);
    async function job(){
      while(!failed && next<items.length) {
        const [f,r]=items[next++];
        try{
          if(!stored(f,r))await get(f,r);
          if(background && !canCache)throw Error('设备存储空间不足');
          progress(done+=r[3],total);
        }catch(e){failed=e;}
      }
    }
    await Promise.all(Array.from({length:threads},job));
    if(failed)throw failed;
  }
  async function openData(){
    const bytes=new Uint8Array(data.length);
    let run=[];
    for(const r of data.segments){
      if(isOpening(r))run.push(r);
      else if(run.length){await decode(data,run,(p,b)=>bytes.set(b,p));run=[];}
    }
    if(run.length)await decode(data,run,(p,b)=>bytes.set(b,p));
    const overlay=new Uint8Array(await (await dataFile(index.headers)).arrayBuffer());
    const view=new DataView(overlay.buffer);
    for(let p=0;p<overlay.length;){
      const target=view.getUint32(p,true),n=view.getUint32(p+4,true);
      p+=8;bytes.set(overlay.subarray(p,p+n),target);p+=n;
    }
    return bytes;
  }
  async function openWasm(){
    const bytes=new Uint8Array(wasm.length);
    await decode(wasm,wasm.segments,(p,b)=>bytes.set(b,p));
    return bytes;
  }
  async function audio(id){
    const [start,len,hash]=index.clips[id];
    const bytes=new Uint8Array(len);
    const rows=data.segments.filter(r=>r[0]<start+len && r[0]+r[1]>start);
    await decode(data,rows,(pos,chunk)=>{
      const lo=Math.max(pos,start),hi=Math.min(pos+chunk.length,start+len);
      if(hi>lo)bytes.set(chunk.subarray(lo-pos,hi-pos),lo-start);
    });
    await check(bytes,hash);
    return bytes;
  }
  function clip(heap,p,n) {
    if(n<150000 || heap[p+32]!==80 || heap[p+33]!==83 || heap[p+34]!==87 ||
       heap[p+35]!==69 || heap[p+36]!==66 || heap[p+37]!==49) return null;
    const id=heap[p+38]+256*heap[p+39],spec=index.clips[id];
    if(!spec)return null;
    return {url:absolute('./__stolen_audio/'+id+'.m4a'),duration:spec[3]};
  }
  return {openData,openWasm,clip,audio,clips:index.clips,
    prepare:progress=>navigator.locks ? navigator.locks.request('stolen-opening',()=>prepare(progress)) : prepare(progress),
    background:progress=>warm(tailData.map(r=>[data,r]),1,progress,true),
    get canCache(){return canCache;}};
};
