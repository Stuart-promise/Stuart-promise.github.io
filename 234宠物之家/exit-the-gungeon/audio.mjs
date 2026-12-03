import bank from './audio-bank.mjs';
const {nodes,events,clips,blocks}=bank;
const root=new URL('./',import.meta.url);
export const audioSize=blocks.reduce((n,[,size])=>n+size,0);
const db=v=>Math.pow(10,v/20);
const vary=p=>p ? p[0]+Math.random()*(p[1]-p[0]):0;
function bounded(map,key,value,n){
  map.delete(key); map.set(key,value);
  if(map.size>n)map.delete(map.keys().next().value);
}
async function verify(bytes,hash,len){
  if(bytes.byteLength!==len)return false;
  const d=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(d),n=>n.toString(16).padStart(2,'0')).join('')===hash;
}

export function initAudio({base='./audio/',onProgress=()=>{},onError=()=>{},onQuota=()=>{}}={}){
  if(window.xtgAudio)return window.xtgAudio;
  const dir=new URL(base,root);
  const cache=Promise.resolve().then(()=>caches.open('pet234-xtg-audio:'+root.pathname)).catch(()=>{onQuota();return null;});
  const fresh=new Set(), flights=new Map(), packed=new Map();
  let bg, loaded=0, started=false;
  function mark(i){
    if(fresh.has(i))return;
    fresh.add(i);loaded+=blocks[i][1];onProgress(loaded,audioSize);
  }
  async function read(i,background){
    const [hash,len]=blocks[i],name=hash.slice(0,24)+'.part';
    const bucket=await cache, key=new URL('audio/'+name,root).href;
    // Use a same-origin cache key even when the immutable data lives elsewhere.
    let damaged=false;
    try {
      const old=await bucket?.match(key);
      if(old){
        const bytes=await old.arrayBuffer();
        if(await verify(bytes,hash,len)){mark(i);return bytes;}
        damaged=true;
        await bucket.delete(key);
      }
    } catch{onQuota();}
    for(let t=0;;t++){
      const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),60000);
      try {
        const r=await fetch(new URL(name,dir),{credentials:'omit',priority:background?'low':'auto',
          cache:damaged||t?'reload':'default', signal:abort.signal});
        if(!r.ok)throw Error('音频未下载完整');
        const bytes=await r.arrayBuffer();
        if(!await verify(bytes,hash,len))throw Error('音频校验失败');
        try {await bucket?.put(key,new Response(bytes));} catch{onQuota();}
        mark(i);return bytes;
      } catch(error){
        if(t || navigator.onLine===false)throw error;
      } finally{clearTimeout(timer);}
    }
  }
  function get(i,background=false){
    if(packed.has(i))return Promise.resolve(packed.get(i));
    if(!flights.has(i))flights.set(i,read(i,background).finally(()=>flights.delete(i)));
    const task=flights.get(i);
    return background?task:task.then(bytes=>{bounded(packed,i,bytes,8);return bytes;});
  }
  function background(){
    started=true;
    if(!bg)bg=(async()=>{
      for(let i=0;i<blocks.length;i++){
        if(!fresh.has(i))await get(i,true);
      }
      refreshTheme();return loaded;
    })().catch(error=>{onError(error);return false;}).finally(()=>{bg=null;});
    return bg;
  }
  addEventListener('online',()=>{refreshTheme();if(started)background();});
  const decoded=new Map(),decoding=new Map();
  let decodedBytes=0,ctx,master,decoder,plays=0,decodeFailures=0,lastError='';
  function ensure(){
    if(ctx)return true;
    try{
      ctx=new (window.AudioContext||window.webkitAudioContext)();
      master=ctx.createGain();
      master.connect(ctx.destination);
      // Decode long music outside the main context at the encoded sample rate.
      if(window.OfflineAudioContext)decoder=new OfflineAudioContext(2,1,32000);
      return true;
    }catch{return !!ctx;}
  }
  function activate(){
    if(ensure()&&ctx.state!=='running')ctx.resume().catch(()=>{});
  }
  for(const ev of ['pointerdown','touchend','keydown','click'])document.addEventListener(ev,activate,true);
  if(navigator.userActivation?.isActive)activate();
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)ctx?.suspend().catch(()=>{});else if(ctx)activate();
  });
  const memory = b=>b.length*b.numberOfChannels*4;
  function decode(file){
    const [i,o,n,duration]=clips[file],key=i+':'+o;
    if(decoded.has(key)){
      const b=decoded.get(key);
      decoded.delete(key);decoded.set(key,b);
      return Promise.resolve(b);
    }
    if(!decoding.has(key)){
      const task=get(i).then(async data=>{
        let b;
        try{b=await (duration>10&&decoder?decoder:ctx).decodeAudioData(data.slice(o,o+n));}
        catch(error){decodeFailures++;throw error;}
        const m=memory(b);
        if(m<6e6){
          while(decodedBytes+m>15e6&&decoded.size){
            const old=decoded.keys().next().value;
            decodedBytes-=memory(decoded.get(old));decoded.delete(old);
          }
          decoded.set(key,b);decodedBytes+=m;
        }
        return b;
      }).finally(()=>decoding.delete(key));
      decoding.set(key,task);
    }
    return decoding.get(key);
  }

  // Walk the original bank hierarchy. Switches (weapon, character, footsteps)
  // belong to individual game objects; music states affect the entire scene.
  const switches=new Map(), states=new Map(), history=new Map();
  const active=new Set(), delays=new Set(), levels=new Map();
  const volume={mus:1,sfx:1,ui:1};
  let serial=0,theme,themeTimer;
  const groups=(node,id)=>{
    const v=switches.get(id+':'+node.group)??states.get(node.group);
    return node.cases[v]??node.cases[node.fallback]??[];
  };
  function state(group,val,id=-1){
    group=group.toLowerCase();val=val.toLowerCase();
    if(id===-1){
      if(states.get(group)===val)return;
      states.set(group,val);
      if(group==='pause')for(const v of active)gain(v,140);
    }else bounded(switches,id+':'+group,val,8192);
    if(group.startsWith('mus_'))refreshTheme();
  }
  function rtpc(name,value){
    const group=name.toLowerCase().replace(/^vol_/,'');
    if(!(group in volume)||!Number.isFinite(value))return;
    volume[group]=Math.max(0,Math.min(1,value/100));
    for(const v of active)if(v.group===group)gain(v,70);
  }
  function choose(n,id,owner){
    const arr=n.random||n.seq,key=id+':'+(n.local?owner:-1),prev=history.get(key)||[];
    let i=(1+(prev.at(-1)??-1))%arr.length;
    if(n.random){
      const w=arr.map((x,j)=>prev.includes(j)?0:(n.weight?.[j]??1));
      let p=Math.random()*w.reduce((a,b)=>a+b,0);
      i=w.findIndex(n=>(p-=n)<0);
      if(i<0)i=0;
    }
    const remember=n.seq?1:Math.min(n.avoid||0,arr.length-1);
    if(remember)bounded(history,key,[...prev,i].slice(-remember),4096);
    return arr[i];
  }
  function lineage(id){
    const path=[];
    let bus;
    while(id&&nodes[id]&&path.length<20){
      path.push(id); bus=bus||nodes[id].bus;id=nodes[id].up;
    }
    while(bus&&nodes[bus]&&path.length<28){path.push(bus);bus=nodes[bus].bus;}
    return path;
  }
  function ramp(param,target,ms=0){
    const now=ctx.currentTime;
    const initial=param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(ms?initial:target,now);
    if(ms)param.linearRampToValueAtTime(target,now+ms/1000);
  }
  function gain(v,ms=0){
    if(!v.gain)return;
    let amount=volume[v.group];
    if(v.group==='mus'&&states.get('pause')==='paused')amount*=0.35;
    const dv=v.path.reduce((sum,id)=>sum+(levels.get(id)||0),v.db);
    ramp(v.gain.gain,v.paused?0:Math.min(2,db(dv))*amount,ms);
  }
  function stop(v,fade=0){
    active.delete(v);
    if(v.source){
      ramp(v.gain.gain,0,fade);
      v.source.stop(ctx.currentTime+fade/1000);
    }
  }
  async function voice(id,owner,fade,opts={}){
    const n=nodes[id],path=lineage(id),music=path.includes(1480640314);
    if(!ensure()||(!music&&active.size>=64))return;
    const group=music?'mus':path.includes(1028032251)?'ui':'sfx';
    let d=0,c=0,delay=0;
    for(const k of path){const a=nodes[k];d+=(a.db||0)+vary(a.dr);c+=(a.pitch||0)+vary(a.pr);delay+=a.delay||0;}
    const rate=Math.pow(2,c/1200),v={path,db:d,rate,group,owner,theme:opts.theme};
    const count=opts.count??n.loop??1;
    active.add(v);
    const since=performance.now();
    try{
      const b=await decode(n.file);
      if(!active.has(v))return;
      // A short impact is only useful while its visual is still on screen.
      if(!music&&count===1&&performance.now()-since>550){active.delete(v);opts.next?.();return;}
      const source=ctx.createBufferSource(),amp=ctx.createGain();
      v.source=source;v.gain=amp;
      source.buffer=b;
      source.playbackRate.value=v.paused?0:rate;
      source.connect(amp);amp.connect(master);
      if(fade)amp.gain.value=0;
      gain(v,fade);
      let start=opts.start||0;
      const end=Math.min(opts.end||b.duration,b.duration);
      if(start>=end)start=0;
      if(count!==1){source.loop=true;source.loopStart=start;source.loopEnd=end;}
      source.onended=()=>{
        source.disconnect();amp.disconnect();
        if(active.delete(v))opts.next?.();
      };
      const at=ctx.currentTime+delay+(opts.gap||0)/1000;
      if(count===0)source.start(at,start);
      else source.start(at,start,(end-start)*count);
      plays++;
    }catch(error){
      lastError=String(error);
      if(active.delete(v)&&v.theme&&theme===v.theme)theme.key=null;
    }
  }
  function themeKey(id,owner){
    for(let depth=0;depth<8&&nodes[id]?.theme;depth++)id=groups(nodes[id],owner)[0];
    return id;
  }
  function refreshTheme(){
    if(!theme||themeTimer)return;
    themeTimer=setTimeout(()=>{
      themeTimer=null;
      if(!theme)return;
      const key=themeKey(theme.root,theme.owner);
      if(key===theme.key)return;
      const fade=theme.key?600:theme.fade;
      for(const v of active)if(v.theme)stop(v,fade);
      theme.key=key;
      play(key,theme.owner,fade,{theme});
    },30);
  }
  function play(id,owner,fade,opts={}){
    const n=nodes[id];
    if(!n)return;
    if(n.file)return voice(id,owner,fade,opts);
    if(n.seg)return play(n.seg,owner,fade,{...opts,start:n.start,end:n.end});
    if(n.theme){
      if(!theme||theme.root!==id)theme={root:id,owner,fade,key:null};
      refreshTheme();return;
    }
    if(n.seq||n.random){
      if(!n.continuous)return play(choose(n,id,owner),owner,fade,opts);
      if(n.seq?.length===1)return play(n.seq[0],owner,fade,{...opts,count:n.repeat});
      const first=n.seq?.[0]??choose(n,id,owner);
      if(opts.theme&&n.seq?.length===2){
        // Boss entrance plays once, followed by its own combat loop.
        return play(first,owner,fade,{...opts,next:()=>play(n.seq[1],owner,0,{...opts,count:0})});
      }
      let pos=0,max=n.repeat*(n.seq?.length||1);
      const next=()=>{
        if(++pos===max){opts.next?.();return;}
        const child=n.seq?n.seq[pos%n.seq.length]:choose(n,id,owner);
        play(child,owner,0,{...opts,next,gap:n.gap});
      };
      return play(first,owner,fade,{...opts,next});
    }
    for(const child of n.cases?groups(n,owner):(n.layer||[]))play(child,owner,fade,opts);
  }
  function act(a,owner){
    const {op,id,fade=0}=a;
    if(op==='Play'){play(id,owner,fade);return;}
    if(op==='SetState'){state(a.key,a.val);return;}
    const matching=x=>!a.local||owner===-1||x.owner===owner;
    if(op==='SetAkProp')levels.set(id,a.v);
    if(op==='Stop'){
      if(theme&&(!id||theme.root===id)&&matching(theme))theme=null;
      for(const p of delays)if(matching(p)&&(!id||p.id===id)){
        clearTimeout(p.timer);delays.delete(p);
      }
    }
    for(const v of active){
      if(!matching(v)||(id&&!v.path.includes(id)))continue;
      if(op==='Stop'){stop(v,fade);continue;}
      if(op==='Pause'||op==='Resume'){
        v.paused=op==='Pause';
        if(v.source)v.source.playbackRate.value=v.paused?0:v.rate;
      }
      gain(v,fade);
    }
  }
  function post(name,owner){
    const key=name.toLowerCase(),actions=events[key];
    if(!Array.isArray(actions))return 0;
    if(key==='stop_snd_all')owner=-1;
    if(key==='stop_mus_all'||key==='stop_snd_all'){
      theme=null;
      for(const v of active)if(v.theme)stop(v,180);
      levels.clear();
    }
    for(const a of actions){
      if(a.odds!==undefined&&Math.random()*100>=a.odds)continue;
      if(a.ms){
        const p={owner,id:a.id};
        delays.add(p);
        p.timer=setTimeout(()=>{delays.delete(p);act(a,owner);},a.ms);
      }else act(a,owner);
    }
    return ++serial;
  }
  return window.xtgAudio={post,state,rtpc,background,activate,onProgress,
    status:()=>({loaded,total:audioSize,events:serial,plays,active:active.size,
      theme:theme?.key,decodeFailures,lastError,context:ctx?.state})};
}
