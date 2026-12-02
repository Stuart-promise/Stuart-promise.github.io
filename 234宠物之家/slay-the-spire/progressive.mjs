const cacheName = 'slay-the-spire-original-assets-v1';
const cloudBase = 'https://111.228.4.20/game-assets/slay-the-spire/';
const localHost = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const packBase = localHost ? new URL('./assets/', import.meta.url) : cloudBase;
const digest = async bytes => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
  n => n.toString(16).padStart(2, '0')).join('');

// Every block stays inside a range used by the previous release, so existing full
// range caches also work immediately. New players keep verified 1 MiB checkpoints.
export async function openGameResources() {
  const descriptor = new URL('./progressive-index.json',import.meta.url);
  const response = await fetch(descriptor).catch(async e => await globalThis.caches?.match(descriptor) || Promise.reject(e));
  if (!response.ok) throw Error('无法打开游戏资源目录');
  const {archive, blocks, entries} = await response.json();
  const url = new URL(archive.url, packBase);
  const fsRows = new Map(entries.map(r => [r[0], r]));
  const cache = await globalThis.caches?.open(cacheName).catch(() => null);
  let writable = !!cache;
  const keys = new Set((await cache?.keys().catch(() => []) || []).map(k => k.url));
  const recent = new Map();
  const temporary = new Map();
  const pending = new Map();
  const persistent = new Set();
  const views = new Map();
  const blockKey = b => new URL('./.spire-block-cache/'+archive.sha256+'/'+b[0], packBase).href;
  const oldKey = b => new URL('./.spire-range-cache/'+archive.sha256+'/'+b[3]+'-'+b[4], packBase).href;
  let storedBytes = 0;
  function complete(b) {
    if (persistent.has(b)) return;
    persistent.add(b);
    storedBytes += b[1];
  }
  for (const b of blocks) if (keys.has(blockKey(b)) || keys.has(oldKey(b))) complete(b);
  async function loadBlock(b) {
    const start = b[0], size = b[1], end = start+size-1, key = blockKey(b), old = oldKey(b);
    for (const cacheURL of [key,old]) {
      if (!cache) break;
      const hit = await cache.match(cacheURL);
      if (!hit) { keys.delete(cacheURL); continue; }
      const bytes = cacheURL === key ? await hit.arrayBuffer() :
        await (await hit.blob()).slice(start-b[3],end-b[3]+1).arrayBuffer();
      if (bytes.byteLength === size && await digest(bytes) === b[2]) {complete(b); return new Uint8Array(bytes);}
      await cache.delete(cacheURL);
      keys.delete(cacheURL);
    }
    const r = await fetch(url, {headers:{Range:'bytes='+start+'-'+end}, cache:'no-store'});
    if (r.status !== 206 || r.headers.get('content-range') !== 'bytes '+start+'-'+end+'/'+archive.size) {
      await r.body?.cancel();
      throw Error('资源服务器没有返回所需的片段');
    }
    const bytes = await r.arrayBuffer();
    if (bytes.byteLength !== size || await digest(bytes) !== b[2]) throw Error('资源片段校验失败，请重试');
    if (writable) {
      try { const blob=new Blob([bytes]); views.set(b,blob); await cache.put(key, new Response(blob)); keys.add(key); complete(b); }
      catch { writable = false; temporary.set(b,new Uint8Array(bytes)); }
    }
    else temporary.set(b,new Uint8Array(bytes));
    return new Uint8Array(bytes);
  }
  function readBlock(b) {
    const hit = recent.get(b);
    if (temporary.has(b)) return Promise.resolve(temporary.get(b));
    if (hit) {
      recent.delete(b);
      recent.set(b,hit);
      return Promise.resolve(hit);
    }
    if (!pending.has(b)) {
      pending.set(b, loadBlock(b).then(bytes => {
        recent.set(b,bytes);
        if (recent.size > 12) recent.delete(recent.keys().next().value);
        return bytes;
      }).finally(() => pending.delete(b)));
    }
    return pending.get(b);
  }
  function blocksFor(r) {
    const start = r[1], end = start + r[2];
    if (!r[2]) return [];
    let lo=0, hi=blocks.length;
    while (lo<hi) {
      const mid=(lo+hi)>>>1;
      if (blocks[mid][0]+blocks[mid][1] <= start) lo=mid+1;
      else hi=mid;
    }
    const found=[];
    while (lo<blocks.length && blocks[lo][0]<end) found.push(blocks[lo++]);
    return found;
  }
  async function read(path) {
    const r = fsRows.get(path);
    if (!r) throw Error('资源目录中没有 '+path);
    const parts = [];
    for (const b of blocksFor(r)) {
      const buf = await readBlock(b);
      parts.push(buf.subarray(Math.max(0,r[1]-b[0]),Math.min(b[1],r[1]+r[2]-b[0])));
    }
    let stream = new Blob(parts).stream();
    if (r[4] === 8) stream = stream.pipeThrough(new DecompressionStream('deflate-raw'));
    const bytes = await new Response(stream).arrayBuffer();
    if (bytes.byteLength !== r[3] || await digest(bytes) !== r[5]) throw Error('游戏文件校验失败 '+path);
    return new Uint8Array(bytes);
  }
  async function warm(list, callbacks, concurrency) {
    let next = 0, done = 0;
    const total = list.reduce((n,b) => n+b[1],0);
    let error;
    async function worker() {
      while (!error && next < list.length) {
        const b = list[next++];
        try {
          if (!persistent.has(b)) await readBlock(b);
          done += b[1];
          callbacks(done,total,storedBytes,archive.size);
        } catch (e) { error = e; }
      }
    }
    await Promise.all(Array.from({length:concurrency},worker));
    if (error) throw error;
  }
  // Browser main-thread synchronous XHR can bypass a service worker. Keep Blob handles
  // for existing disk blocks and use a real HTTP range only for a missing block.
  async function primeViews() {
    if (!cache) return;
    const prior = new Map();
    for (const b of persistent) {
      if (views.has(b)) continue;
      const key=blockKey(b), old=oldKey(b);
      const direct=keys.has(key), source=direct ? key : old;
      let blob=prior.get(source);
      if (!blob) {
        const response=await cache.match(source);
        if (!response) continue;
        blob=await response.blob();
        if (!direct) prior.set(source,blob);
      }
      views.set(b,direct ? blob : blob.slice(b[0]-b[3],b[0]-b[3]+b[1]));
    }
  }
  function bytesNow(url,block) {
    const xhr=new XMLHttpRequest();
    xhr.open('GET',url,false);
    xhr.overrideMimeType('text/plain; charset=x-user-defined');
    if (block) xhr.setRequestHeader('Range','bytes='+block[0]+'-'+(block[0]+block[1]-1));
    xhr.send();
    if (block) {
      if (xhr.status!==206 || xhr.getResponseHeader('content-range')!=='bytes '+block[0]+'-'+(block[0]+block[1]-1)+'/'+archive.size)
        throw Error('完整资源尚未下载');
    } else if (xhr.status!==200) throw Error('本机缓存暂时无法读取');
    const str=xhr.responseText, bytes=new Uint8Array(str.length);
    for (let i=0;i<str.length;i++) bytes[i]=str.charCodeAt(i)&255;
    return bytes;
  }
  function readNow(entry) {
    const slices=blocksFor(entry), stored=new Uint8Array(entry[2]);
    for (const b of slices) {
      let bytes=recent.get(b) || temporary.get(b);
      if (!bytes && views.has(b)) {
        const url=URL.createObjectURL(views.get(b));
        try { bytes=bytesNow(url); } finally { URL.revokeObjectURL(url); }
        if (bytes.byteLength!==b[1] || globalThis.sha256(bytes)!==b[2]) { views.delete(b); bytes=null; }
      }
      if (!bytes) {
        bytes=bytesNow(url,b);
        if (bytes.byteLength!==b[1] || globalThis.sha256(bytes)!==b[2]) throw Error('资源片段校验失败');
        const blob=new Blob([bytes]);
        views.set(b,blob);
        if (writable) cache.put(blockKey(b),new Response(blob)).then(()=>{keys.add(blockKey(b));complete(b);}).catch(()=>{writable=false;});
      }
      recent.set(b,bytes); if (recent.size>12)recent.delete(recent.keys().next().value);
      const from=Math.max(0,entry[1]-b[0]), to=Math.min(b[1],entry[1]+entry[2]-b[0]);
      stored.set(bytes.subarray(from,to),Math.max(0,b[0]-entry[1]));
    }
    const bytes=entry[4]===8 ? globalThis.fflate.inflateSync(stored) : stored;
    if (bytes.length!==entry[3] || globalThis.sha256(bytes)!==entry[5]) throw Error('游戏文件校验失败');
    return bytes;
  }
  return {read, readNow, primeViews, entries, blocks, size:archive.size, blocksFor, warm,
    isCached: row => blocksFor(row).every(b => persistent.has(b)),
    get storedBytes() { return storedBytes; }, get canCache() { return writable; }};
}

export function profileLanguages(files) {
  const languages = new Set(['zhs']);
  for (const [path, data] of Object.entries(files)) {
    if (!/STSGameplaySettings(?:\.backUp)?$/.test(path)) continue;
    try {
      const language = JSON.parse(new TextDecoder().decode(data)).LANGUAGE;
      if (typeof language === 'string') languages.add(language.toLowerCase());
    } catch { /* The game can recover a damaged preference from its backup. */ }
  }
  return languages;
}

async function compactFont(descriptor) {
  const url = new URL('startup/'+descriptor.packedHash+'.gz', packBase);
  const cache = await globalThis.caches?.open(cacheName).catch(() => null);
  const saved = await cache?.match(url);
  async function decode(response) {
    const packed = await response.arrayBuffer();
    if (packed.byteLength !== descriptor.packedBytes || await digest(packed) !== descriptor.packedHash) throw Error('中文字库校验失败');
    const stream = new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'));
    const bytes = await new Response(stream).arrayBuffer();
    if (bytes.byteLength !== descriptor.bytes || await digest(bytes) !== descriptor.hash) throw Error('中文字库不完整');
    return new Uint8Array(bytes);
  }
  if (saved) {
    try { return await decode(saved); } catch { await cache.delete(url); }
  }
  const response = await fetch(url,{credentials:'omit'});
  if (!response.ok) throw Error('开局中文字库下载失败');
  const bytes = await decode(response.clone());
  try { await cache?.put(url,response); } catch {}
  return bytes;
}

export async function mountStartingGame(FS, store, languages, progress) {
  const canDemand = typeof globalThis.fflate?.inflateSync==='function' && typeof globalThis.sha256==='function' &&
    typeof XMLHttpRequest==='function' && typeof URL.createObjectURL==='function';
  const response = await fetch(new URL('./startup-plan.json',import.meta.url));
  if (!response.ok) throw Error('无法读取开局资源清单');
  const plan = await response.json();
  const opening = new Set(plan.files);
  const root = '/assets';
  FS.mkdirTree(root);
  const folders = new Set([root]);
  function file(path,bytes) {
    const full = root+'/'+path;
    const slash = full.lastIndexOf('/'), dir = full.slice(0,slash);
    if (!folders.has(dir)) { FS.mkdirTree(dir); folders.add(dir); }
    return FS.createDataFile(dir,full.slice(slash+1),bytes,true,false,true);
  }
  function lazy(path,entry) {
    const node = file(path,new Uint8Array(0));
    node.usedBytes = entry[3];
    const normal = node.stream_ops;
    function ensure() {
      if (node.stream_ops === normal) return;
      try { node.contents=store.readNow(entry); } catch (error) {
        console.warn('无法读取游戏资源',entry[0],error.message);
        throw new FS.ErrnoError(29);
      }
      node.stream_ops = normal;
    }
    node.stream_ops = Object.assign({}, normal, {
      read(...args) { ensure(); return normal.read(...args); },
      mmap(...args) { ensure(); return normal.mmap(...args); }
    });
  }
  const initial=[], compact=new Map(), deferred=[];
  for (const row of store.entries) {
    const path=row[0], font=plan.fonts[path];
    const useFont = /^font\/(jpn|zht|zhs)\//.exec(path);
    if (font && canDemand && !store.isCached(row)) compact.set(row,font);
    else if (path.startsWith('audio/') ? path.endsWith('.wav') :
      !canDemand || opening.has(path) || (useFont && languages.has(useFont[1]))) initial.push(row);
    else deferred.push(row);
  }
  const needed = new Set(initial.flatMap(r => store.blocksFor(r)));
  const initialBlocks = store.blocks.filter(b => needed.has(b));
  const size = initialBlocks.reduce((n,b) => n+b[1],0);
  const fontSize = [...compact.values()].reduce((n,f) => n+f.packedBytes,0);
  let fontDone=0, assetDone=0;
  const report = () => progress(assetDone+fontDone,size+fontSize,'download');
  report();
  await Promise.all([
    store.warm(initialBlocks,done => {assetDone=done;report();},4),
    ...[...compact].map(async ([r,font]) => {
      const bytes=await compactFont(font);
      file(r[0],bytes);
      lazy('.complete-fonts/'+font.id+'.otf',r);
      fontDone+=font.packedBytes;report();
    })
  ]);
  let next = 0, ready = 0;
  async function install() {
    while (next < initial.length) {
      const r = initial[next++];
      file(r[0],await store.read(r[0]));
      progress(++ready,initial.length,'mount');
    }
  }
  await Promise.all([install(),install(),store.primeViews()]);
  for (const r of deferred) {
    if (r[0].startsWith('audio/')) {
      // The audio bridge opens the original sound asynchronously on first playback.
      const n=file(r[0],new Uint8Array(0));
      n.usedBytes=r[3];
    } else lazy(r[0],r);
  }
  // Keep complete alternate fonts available on demand while giving game content
  // first use of spare bandwidth after the opening scene.
  const fonts=new Set(store.entries.filter(r=>/^font\/(zhs|zht|jpn)\//.test(r[0])).flatMap(r=>store.blocksFor(r)));
  const pending=store.blocks.filter(b=>!needed.has(b));
  return {size:size+fontSize,background:[...pending.filter(b=>!fonts.has(b)),...pending.filter(b=>fonts.has(b))]};
}
