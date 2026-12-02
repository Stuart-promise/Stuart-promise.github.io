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
  const blockKey = b => new URL('./.spire-block-cache/'+archive.sha256+'/'+b[0], packBase).href;
  const oldKey = b => new URL('./.spire-range-cache/'+archive.sha256+'/'+b[3]+'-'+b[4], packBase).href;
  let storedBytes = 0;
  function complete(b) {
    if (persistent.has(b)) return;
    persistent.add(b);
    storedBytes += b[1];
  }
  for (const b of blocks) if (keys.has(blockKey(b)) || keys.has(oldKey(b))) complete(b);
  async function getBlock(b) {
    const start = b[0], size = b[1], end = start+size-1, key = blockKey(b), old = oldKey(b);
    for (const cacheURL of [key,old]) {
      if (!keys.has(cacheURL)) continue;
      const hit = await cache.match(cacheURL);
      if (!hit) { keys.delete(cacheURL); continue; }
      const bytes = cacheURL === key ? await hit.arrayBuffer() :
        await (await hit.blob()).slice(start-b[3],end-b[3]+1).arrayBuffer();
      if (bytes.byteLength === size && await digest(bytes) === b[2]) return new Uint8Array(bytes);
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
      try { await cache.put(key, new Response(bytes)); keys.add(key); complete(b); }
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
      pending.set(b, getBlock(b).then(bytes => {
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
  return {read, entries, blocks, size:archive.size, blocksFor, warm,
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

export async function mountStartingGame(FS, store, languages, progress, canDemandFonts) {
  const root = '/assets';
  FS.mkdirTree(root);
  const folders = new Set([root]);
  function file(path,bytes) {
    const full = root+'/'+path;
    const slash = full.lastIndexOf('/'), dir = full.slice(0,slash);
    if (!folders.has(dir)) { FS.mkdirTree(dir); folders.add(dir); }
    return FS.createDataFile(dir,full.slice(slash+1),bytes,true,false,true);
  }
  function needsStart(path) {
    if (path.startsWith('audio/')) return path.endsWith('.wav');
    const other = /^font\/(jpn|zht|zhs)\//.exec(path);
    return !other || !canDemandFonts || languages.has(other[1]);
  }
  const initial = store.entries.filter(r => needsStart(r[0]));
  const needed = new Set(initial.flatMap(r => store.blocksFor(r)));
  const initialBlocks = store.blocks.filter(b => needed.has(b));
  const size = initialBlocks.reduce((n,b) => n+b[1],0);
  await store.warm(initialBlocks,(done,total) => progress(done,total,'download'),4);
  let next = 0, ready = 0;
  async function install() {
    while (next < initial.length) {
      const r = initial[next++];
      file(r[0],await store.read(r[0]));
      progress(++ready,initial.length,'mount');
    }
  }
  await Promise.all([install(),install()]);
  for (const r of store.entries) {
    if (needsStart(r[0])) continue;
    const node = file(r[0],new Uint8Array(0));
    node.usedBytes = r[3];
    // Sound playback uses store.read asynchronously. The remaining paths are
    // exclusively fonts for a language selected after this session started.
    if (r[0].startsWith('audio/')) continue;
    const normal = node.stream_ops;
    function ensure() {
      if (node.stream_ops === normal) return;
      const xhr = new XMLHttpRequest();
      xhr.open('GET',new URL('./__spire_font/'+encodeURIComponent(r[0]),import.meta.url),false);
      xhr.overrideMimeType('text/plain; charset=x-user-defined');
      xhr.send();
      if (xhr.status !== 200 || xhr.responseText.length !== r[3]) throw Error('此语言字体尚未缓存，请联网后重试');
      node.contents = Uint8Array.from(xhr.responseText,c => c.charCodeAt(0)&255);
      node.stream_ops = normal;
    }
    node.stream_ops = Object.assign({}, normal, {
      read(...args) { ensure(); return normal.read(...args); },
      mmap(...args) { ensure(); return normal.mmap(...args); }
    });
  }
  return {size, background:store.blocks.filter(b=>!needed.has(b))};
}
