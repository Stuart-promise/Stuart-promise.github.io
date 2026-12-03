import manifest from './audio-index.mjs';
const {clips,parts,size}=manifest;
const total=parts.reduce((n,x)=>n+x[1],0);
const key=n=>new URL('./audio/'+parts[n][0].slice(0,24)+'.part',import.meta.url).href;
async function verified(n,bytes) {
  if(bytes.byteLength!==parts[n][1])return false;
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  return Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('')===parts[n][0];
}
function recent(map,id,value=map.get(id)) {
  map.delete(id);map.set(id,value);return value;
}
function loader(bases,stats,onProgress) {
  const loaded=new Set(),busy=new Map(),ram=new Map(),controllers=new Set();
  let cache,loop,wake,closed=false,storageFailed=false;
  const name='pet234-ck-audio:'+new URL('.',import.meta.url).pathname;
  function progress(){onProgress({...stats});}
  function mark(n) {
    if(!loaded.has(n)) {
      loaded.add(n);
      stats.loaded+=parts[n][1];
      progress();
    }
  }
  function failedCache(reason) {
    storageFailed=true;
    stats.cacheError=reason?.message||'浏览器缓存不可用';
    progress();
  }
  const ready=(async()=>{
    try {
      cache=await caches.open(name);
      const keys=new Set((await cache.keys()).map(req=>req.url));
      // Verify on actual reads, not on every launch of the game.
      parts.forEach((_,i)=>{if(keys.has(key(i))){loaded.add(i);stats.loaded+=parts[i][1];}});
      progress();
    }catch(reason){failedCache(reason);}
  })();
  async function get(n,speculative=false) {
    await ready;
    if(ram.has(n))return recent(ram,n);
    if(busy.has(n))return busy.get(n);
    const job=(async()=>{
      const url=key(n);
      let bytes;
      if(cache) {
        try {
          const found=await cache.match(url);
          if(found) {
            const data=await found.arrayBuffer();
            if(await verified(n,data)) {bytes=data;mark(n);}
            else await cache.delete(url);
          }
        }catch(e){failedCache(e);}
      }
      if(!bytes) {
        if(loaded.delete(n)) {stats.loaded-=parts[n][1];progress();}
        for(const base of bases) {
          if(closed)throw Error('音频已停止');
          const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);
          controllers.add(controller);
          try {
            const target=new URL(parts[n][0].slice(0,24)+'.part',new URL(base,import.meta.url));
            const response=await fetch(target,{signal:controller.signal,cache:'no-store',
              priority:speculative?'low':'auto',credentials:'omit',referrerPolicy:'no-referrer'});
            if(!response.ok)continue;
            const data=await response.arrayBuffer();
            if(await verified(n,data)) {bytes=data;stats.downloaded+=data.byteLength;break;}
          } catch {} finally {controllers.delete(controller);clearTimeout(timer);}
        }
        if(!bytes)throw Error('音频分片暂时无法加载');
        if(cache)try {
          await cache.put(url,new Response(bytes));mark(n);
        } catch(e){failedCache(e);}
      }
      if(!closed) {
        recent(ram,n,bytes);
        if(ram.size>8)ram.delete(ram.keys().next().value);
      }
      return bytes;
    })().finally(()=>busy.delete(n));
    busy.set(n,job);
    return job;
  }
  async function warm() {
    if(loop||!stats.background||closed)return;
    loop=true;
    clearTimeout(wake);
    await ready;
    try {
      for (let i=0;i<parts.length&&stats.background&&!closed&&!storageFailed;i++) {
        if(loaded.has(i))continue;
        if(document.hidden||!navigator.onLine)break;
        await get(i,true);
      }
    }catch(e){
      stats.lastError=e.message;
      if(!closed)wake=setTimeout(warm,30000);
    }finally {loop=false;progress();}
  }
  window.addEventListener('online',warm);
  document.addEventListener('visibilitychange',warm);
  return {
    async bytes(id) {
      const [offset,n]=clips[id],result=new Uint8Array(n);
      const first=Math.floor(offset/size),last=Math.floor((offset+n-1)/size);
      await Promise.all(Array.from({length:last-first+1},async (_,i)=>{
        const k=first+i,start=Math.max(offset,size*k),end=Math.min(offset+n,size*(k+1));
        const data=await get(k);
        result.set(new Uint8Array(data,start-size*k,end-start),start-offset);
      }));
      return result.buffer;
    },
    background(enabled) {
      stats.background=Boolean(enabled);
      if(stats.background){if(cache)storageFailed=false;warm();}
      progress();
    },
    stop() {
      closed=true;clearTimeout(wake);
      controllers.forEach(c=>c.abort());
      window.removeEventListener('online',warm);
      document.removeEventListener('visibilitychange',warm);
      ram.clear();
    }
  };
}

// Unity's WebGL backend submits compressed AudioClip payloads to WebAudio.
// Tiny tagged clips return metadata immediately, then defer fetching until
// playback. All ordinary browser audio still uses the native implementation.
export function installCkAudio({bases=['./audio/'],onProgress=()=>{}}={}) {
  if(window.ckAudio)return window.ckAudio;
  const stats={loaded:0,total,downloaded:0,background:false,markers:0,plays:0,pcm:0,activeMusic:0,
    errors:0,lastError:'',cacheError:''};
  const files=loader(bases,stats,onProgress);
  const ctxProto=(window.AudioContext||window.webkitAudioContext).prototype;
  const srcProto=window.AudioBufferSourceNode.prototype;
  const originalDecode=ctxProto.decodeAudioData;
  const originalBuffer=Object.getOwnPropertyDescriptor(srcProto,'buffer');
  const tagged=new WeakMap(),sources=new WeakMap(),ready=new Map(),pending=new Map();
  const blocked=new Set(),playing=new Set();
  let closed=false;
  const report=error=>{stats.errors++;stats.lastError=error?.message||String(error);onProgress({...stats});};
  async function decodeShort(id,ctx) {
    if(ready.has(id))return recent(ready,id);
    if(pending.has(id))return pending.get(id);
    const task=(async()=>{
      const raw=await files.bytes(id),clip=clips[id];
      const full=await originalDecode.call(ctx,raw);
      const hz=full.sampleRate,delay=Math.round(clip[4]*hz/32000);
      const length=Math.max(1,Math.round(clip[2]*hz));
      const value=ctx.createBuffer(full.numberOfChannels,length,hz);
      for(let i=0;i<full.numberOfChannels;i++) {
        value.getChannelData(i).set(full.getChannelData(i).subarray(delay,delay+length));
      }
      if(!closed) {
        const cost=x=>x.numberOfChannels*x.length*4;
        ready.set(id,value);stats.pcm+=cost(value);
        while(stats.pcm>16*1024*1024&&ready.size>1) {
          const k=ready.keys().next().value;
          stats.pcm-=cost(ready.get(k));ready.delete(k);
        }
      }
      return value;
    })().finally(()=>pending.delete(id));
    pending.set(id,task);
    return task;
  }
  ctxProto.decodeAudioData=function(data,done) {
    if(data.byteLength!==48)return originalDecode.apply(this,arguments);
    const v=new DataView(data);
    if(v.getUint32(32)!==0x434b2d41||v.getUint32(36)!==0x55443031)return originalDecode.apply(this,arguments);
    const id=v.getUint32(40,true),item=clips[id];
    if(!item)throw Error('音频索引无效');
    stats.markers++;
    const sampleRate=this.sampleRate,duration=item[2],length=Math.round(duration*sampleRate);
    const buffer={sampleRate,length,duration,numberOfChannels:item[3],
      getChannelData(i){return ready.get(id)?.getChannelData(i)||new Float32Array(length);}};
    tagged.set(buffer,id);
    const reply=Promise.resolve(buffer);
    // Unity immediately queries .length while instantiating sound datablocks.
    // The marker already has a duration even when playback data is remote.
    if(done)done(buffer);
    return reply;
  };
  Object.defineProperty(srcProto,'buffer',{
    ...originalBuffer,
    get(){return sources.get(this)||originalBuffer.get.call(this);},
    set(b) {
      if(!tagged.has(b))return originalBuffer.set.call(this,b);
      sources.set(this,b);
      if(b.duration>=12)bindLong(this,b);
      else bindShort(this,b);
    }
  });
  function bindShort(node,meta) {
    const id=tagged.get(meta),ctx=node.context;
    const start=node.start.bind(node),stop=node.stop.bind(node);
    let active=false,stopAt=Infinity,done=false;
    function finish() {
      if(done)return;done=true;
      queueMicrotask(()=>node.dispatchEvent(new Event('ended')));
    }
    node.start=(when=0,offset=0,duration)=>{
      const due=Math.max(when,ctx.currentTime);
      const play=pcm=>{
        if(done||closed)return;
        const late=Math.max(0,ctx.currentTime-due);
        if(stopAt<=ctx.currentTime||(!node.loop&&late>Math.max(.32,meta.duration)))return finish();
        if(late>.25)offset=(offset+late*node.playbackRate.value)%meta.duration;
        originalBuffer.set.call(node,pcm);
        const args=[Math.max(ctx.currentTime,due),offset];
        if(duration!=null)args.push(duration);
        start(...args);active=true;stats.plays++;
        if(stopAt!==Infinity)stop(stopAt);
      };
      if(ready.has(id))play(recent(ready,id));
      else decodeShort(id,ctx).then(play).catch(e=>{report(e);finish();});
    };
    node.stop=(when=0)=>{
      stopAt=when;
      if(active)stop(when);
      else if(when<=ctx.currentTime)finish();
    };
  }
  function bindLong(node,meta) {
    // Media elements decode incrementally. Only active music or long ambient
    // loops need a blob and a WebAudio node, never a whole PCM album.
    const ctx=node.context,route=ctx.createGain();
    node.connect=route.connect.bind(route);
    node.disconnect=(...args)=>{
      route.disconnect(...args);
      // Unity clears onended before releasing a channel, but keeps it when
      // reconnecting for a change in spatial blend.
      if(playing.has(finish)&&node.onended===null)finish();
    };
    let due=0,stopAt=Infinity,el,mixer,url,timer,done=false,started=false,offset;
    function finish() {
      if(done)return;
      done=true;playing.delete(finish);blocked.delete(attempt);
      clearInterval(timer);
      if(el){el.onended=el.onerror=null;el.pause();el.removeAttribute('src');el.load();stats.activeMusic--;}
      if(mixer)mixer.disconnect();
      if(url)URL.revokeObjectURL(url);
      queueMicrotask(()=>node.dispatchEvent(new Event('ended')));
    }
    function attempt() {
      if(done)return;
      blocked.delete(attempt);
      el.play().catch(e=>{
        if(done)return;
        if(e.name==='NotAllowedError')blocked.add(attempt);
        else{report(e);finish();}
      });
    }
    function tick() {
      if(done)return;
      if(stopAt<=ctx.currentTime)return finish();
      if(!el||ctx.currentTime<due||el.readyState<1)return;
      const rate=Math.max(.0625,Math.min(16,node.playbackRate.value));
      if(el.playbackRate!==rate)el.playbackRate=rate;
      el.loop=node.loop;
      if(!started) {
        started=true;
        const at=offset+Math.max(0,ctx.currentTime-due)*rate;
        if(!node.loop&&at>=meta.duration)return finish();
        el.currentTime=at%meta.duration;
        stats.plays++;attempt();
      }else if(node.loop&&node.loopEnd>0&&node.loopEnd<meta.duration-.05&&el.currentTime>=node.loopEnd) {
        el.currentTime=node.loopStart;
      }
    }
    node.start=(when=0,at=0,duration)=>{
      offset=at;due=Math.max(ctx.currentTime,when);
      if(duration!=null)stopAt=Math.min(stopAt,due+duration);
      playing.add(finish);
      files.bytes(tagged.get(meta)).then(bytes=>{
        if(done||closed)return;
        url=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));
        el=new Audio();stats.activeMusic++;
        el.preload='auto';el.preservesPitch=false;
        mixer=ctx.createMediaElementSource(el);mixer.connect(route);
        el.onerror=()=>{report(Error('浏览器无法播放音乐'));finish();};
        el.onended=finish;
        el.src=url;el.load();
        timer=setInterval(tick,60);
      }).catch(e=>{report(e);finish();});
    };
    node.stop=(when=0)=>{stopAt=when;if(when<=ctx.currentTime)finish();};
  }
  const resume=()=>{for (const play of [...blocked])play();};
  window.addEventListener('pointerdown',resume,true);
  window.addEventListener('keydown',resume,true);
  return window.ckAudio={
    start(enabled=true){files.background(enabled);},
    background(enabled){files.background(enabled);},
    status(){return {...stats};},
    stop(){
      closed=true;files.stop();
      for(const finish of [...playing])finish();
      ready.clear();pending.clear();
      ctxProto.decodeAudioData=originalDecode;
      Object.defineProperty(srcProto,'buffer',originalBuffer);
      window.removeEventListener('pointerdown',resume,true);
      window.removeEventListener('keydown',resume,true);
      delete window.ckAudio;
    }
  };
}
