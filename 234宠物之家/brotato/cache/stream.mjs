import {loadCatalog,cachedHashes,canStoreChunks,chunk,assemble} from './parts.mjs';
const scope=new URL('../',import.meta.url);
let registration,game,booting,catalog,backgroundTask,notify,trackLookup,activeRequests=0,backgroundComplete=false;
const staged=new Map();
let availableParts=new Set();
const canDownload=()=>!document.hidden && navigator.onLine && !navigator.connection?.saveData;
function clock(catalog,ids,phase,known,callback) {
  const unique=[...new Set(ids)], counted=new Set();
  const sizes=id=>catalog.parts[id][1];
  const total=unique.reduce((n,id)=>n+sizes(id),0);
  let loaded=0;
  for(const id of unique)if(known.has(catalog.parts[id][0])){counted.add(id);loaded+=sizes(id);}
  const cached=loaded;
  const report=()=>callback?.({phase,loaded,total,cached,done:counted.size,count:unique.length});
  report();
  return id=>{if(!counted.has(id)){counted.add(id);loaded+=sizes(id);report();}};
}
export function registerBrotatoOffline() {
  if(registration)return registration;
  registration=(async()=>{
    if(!('serviceWorker' in navigator))return;
    try{
      const reg = await navigator.serviceWorker.register(new URL('offline-sw.mjs',scope),{scope:scope.href,type:'module',updateViaCache:'none'});
      reg.active?.postMessage('warm-brotato-shell');
      navigator.serviceWorker.ready.then(current=>current.active?.postMessage('warm-brotato-shell')).catch(()=>{});
      if(navigator.serviceWorker.controller?.scriptURL.startsWith(new URL('offline-sw.mjs',scope).href)) return;
      await new Promise(resolve=>{
        const accept=()=>{if(navigator.serviceWorker.controller?.scriptURL.startsWith(new URL('offline-sw.mjs',scope).href))finish();};
        const finish=()=>{clearTimeout(timer);navigator.serviceWorker.removeEventListener('controllerchange',accept);resolve();};
        const timer=setTimeout(finish,5500);
        navigator.serviceWorker.addEventListener('controllerchange',accept);accept();
      });
    }catch{}
  })();
  return registration;
}
export async function prepareBrotato(progress) {
  if(!booting)booting=(async()=>{
    await registerBrotatoOffline();
    catalog=await loadCatalog();
    const known=await cachedHashes();
    availableParts=known;
    const missing=record=>record.parts.reduce((total,id)=>{
      const [hash,size]=catalog.parts[id];
      return total+(known.has(hash)?0:size);
    },0);
    // After an update, finish whichever playable pack needs fewer network bytes.
    const legacy=catalog.legacyOpening;
    const opening=legacy && missing(legacy)<missing(catalog.opening)?legacy:catalog.opening;
    const mark=clock(catalog,opening.parts,'opening',known,progress);
    return assemble(catalog,opening,{compressed:true,onPart:mark});
  })().finally(()=>{booting=null;});
  return booting;
}
function musicInfo(name) {
  if(!trackLookup && catalog){
    trackLookup=new Map();
    for(const track of catalog.tracks){trackLookup.set(track.path,track);trackLookup.set(track.imported,track);}
  }
  return trackLookup?.get(name);
}
// The Godot music nodes keep their original full-length arrangement during a slow or interrupted download.
window.BrotatoAssets = {
  wantMusic(name) {
    if(!game || !catalog)return '';
    const track=musicInfo(name);
    if(!track)return '';
    if(!navigator.onLine && track.parts.some(id=>!availableParts.has(catalog.parts[id][0])))return '';
    const old=staged.get(track.hash);
    if(old) {
      if(old.bytes) {
        const target='/brotato-audio-'+track.hash+'.mp3';
        try{game.copyToFS(target,old.bytes);old.path=target;}catch{staged.delete(track.hash);}
        old.bytes=null;
      }
      return old.path||'';
    }
    const state={path:''};staged.set(track.hash,state);
    activeRequests++;
    assemble(catalog,track,{concurrency:2,onPart:id=>{availableParts.add(catalog.parts[id][0]);notify?.(id);}}).then(bytes=>{
      if(staged.get(track.hash)!==state)return;
      state.bytes=bytes;
      // If the user switched scenes while loading, do not pin a discarded song in linear memory.
      setTimeout(()=>{if(staged.get(track.hash)===state&&state.bytes)staged.delete(track.hash);},5000);
    }).catch(()=>{
      setTimeout(()=>{if(staged.get(track.hash)===state)staged.delete(track.hash);},12000);
    }).finally(()=>{activeRequests--;});
    return '';
  },
  releaseMusic(name) {
    const track=musicInfo(name);
    if(!track)return;
    staged.delete(track.hash);
  }
};
function background() {
  if(!game||!catalog||backgroundTask||backgroundComplete||!canDownload())return;
  backgroundTask=(async()=>{
    if(!await canStoreChunks())return;
    const known=await cachedHashes();
    const ids=[...new Set(catalog.tracks.flatMap(track=>track.parts))];
    notify=clock(catalog,ids,'background',known,progressCallback);
    for(const id of ids) {
      if(known.has(catalog.parts[id][0]))continue;
      if(!canDownload())return;
      while(activeRequests>0 && canDownload())await new Promise(resolve=>setTimeout(resolve,200));
      if(!canDownload() || !await canStoreChunks())return;
      await chunk(catalog,id,true);availableParts.add(catalog.parts[id][0]);notify(id);
    }
    backgroundComplete=true;
  })().catch(()=>{}).finally(()=>{backgroundTask=null;});
}
let progressCallback,eventsSet=false;
export function startBrotatoBackground(engine,progress) {
  game=engine;progressCallback=progress;
  if(!eventsSet) {
    eventsSet=true;
    addEventListener('online',background);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)background();});
    setInterval(background,90000);
    const requestPersistence=async()=>{
      try{if(navigator.storage?.persist && !await navigator.storage.persisted())await navigator.storage.persist();}catch{}
    };
    addEventListener('pointerdown',requestPersistence,{once:true,passive:true});
  }
  background();
}

