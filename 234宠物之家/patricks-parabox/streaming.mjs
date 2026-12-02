const root = new URL('./', import.meta.url);
const assets = window.PARABOX_ASSETS;
const bodies = new Map();
const packs = new Map();
let index, instance, waiting, warming = false;
const panel = document.querySelector('#level-loading');
const status = document.querySelector('#level-message');
const retry = document.querySelector('#level-retry');
const leave = document.querySelector('#level-leave');

const workerReady = (async () => {
  if (!('serviceWorker' in navigator)) return;
  await navigator.serviceWorker.register(new URL('offline-sw.js', root), {updateViaCache: 'none'});
  await navigator.serviceWorker.ready;
  if (!navigator.serviceWorker.controller)
    await new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange', resolve, {once: true}));
})().catch(() => {});
async function get(path, priority = 'auto') {
  const response = await fetch(new URL(path, root), {priority});
  if (!response.ok) throw Error('未能读取 ' + path);
  return response;
}

async function readBundle(file, paths, cache, advance) {
  const blocks = new Array(paths.length);
  const key = i => new URL('.cached/' + assets.files[paths[i]][0], root);
  const size = i => assets.files[paths[i]][1];
  async function valid(i, blob) {
    if (blob.size !== size(i)) return false;
    const hash = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
    const shortHash = Array.from(new Uint8Array(hash, 0, 12), n => n.toString(16).padStart(2, '0')).join('');
    return shortHash === assets.files[paths[i]][0];
  }
  async function accept(i, blob) {
    if (!await valid(i, blob)) throw Error('启动资源校验失败，请重试。');
    blocks[i] = blob;
    try { await cache?.put(key(i), new Response(blob)); } catch {}
    advance(blob.size);
  }
  for (let i = 0; cache && i < paths.length; i++) {
    const hit = await cache.match(key(i));
    if (!hit) continue;
    const blob = await hit.blob();
    if (!await valid(i, blob)) { await cache.delete(key(i)); continue; }
    blocks[i] = blob;
    advance(blob.size);
  }

  // A cold browser gets a single stream per Unity file. Save each old block as it arrives.
  if (!blocks.some(Boolean) && assets.downloads?.[file]) {
    const res = await fetch(new URL(assets.downloads[file], root), {priority:'high'});
    if (res.ok) {
      const reader = res.body.getReader();
      let part = 0, used = 0, bytes = new Uint8Array(size(0));
      try {
        for (;;) {
          const {done,value} = await reader.read();
          if (done) break;
          for (let offset = 0; offset < value.length;) {
            if (part >= paths.length) throw Error('启动资源长度异常');
            const count = Math.min(value.length - offset, bytes.length - used);
            bytes.set(value.subarray(offset, offset + count), used);
            used += count; offset += count;
            if (used === bytes.length) {
              await accept(part, new Blob([bytes])); part++; used = 0;
              if (part < paths.length) bytes = new Uint8Array(size(part));
            }
          }
        }
        if (part !== paths.length) throw Error('下载已中断，重新进入即可续传。');
      } finally { await reader.cancel().catch(() => {}); }
    } else { await res.body?.cancel(); }
  }
  for (let i = 0; i < paths.length; i++) {
    if (!blocks[i]) await accept(i, await (await get(paths[i], 'high')).blob());
  }
  return new Blob(blocks, {type:'application/octet-stream'});
}

export async function prepareOpening(progress) {
  if (!assets) throw Error('游戏资源清单未能载入，请重新打开游戏。');
  const cache = await window.caches?.open('pet234-parabox-content-v1').catch(() => null);
  const bundles = Object.entries(assets.bundles);
  const total = bundles.flatMap(([, paths]) => paths).reduce((n, path) => n + assets.files[path][1], 0);
  let done = 0;
  const advance = size => progress((done += size) / total);
  const [directory, blobs] = await Promise.all([
    get('Levels/index.json').then(response => response.json()),
    Promise.all(bundles.map(([file, paths]) => readBundle(file, paths, cache, advance)))
  ]);
  index = directory;
  return Object.fromEntries(bundles.map(([file], i) => [
    file.split('/').pop().split('.')[1], URL.createObjectURL(blobs[i])
  ]));
}

function loadPack(file) {
  if (!packs.has(file)) {
    const task = get('Levels/' + file, 'high').then(response => response.json()).then(levels => {
      for (const [name, body] of Object.entries(levels)) {
        if (index[name] !== file || typeof body !== 'string' || !body.length) throw Error('关卡文件有误');
        bodies.set(name, body);
      }
    }).catch(error => { packs.delete(file); throw error; });
    packs.set(file, task);
  }
  return packs.get(file);
}

async function openLevel(name) {
  waiting = name;
  panel.hidden = false;
  status.textContent = '正在载入下一关…';
  retry.hidden = leave.hidden = true;
  try {
    await loadPack(index[name]);
    if (waiting !== name) return;
    if (!bodies.has(name)) throw Error('关卡缺失');
    waiting = null;
    panel.hidden = true;
    instance.SendMessage('World', 'CompleteBrowserLevel', name);
    document.querySelector('#game').focus({preventScroll: true});
  } catch {
    if (waiting !== name) return;
    status.textContent = '这一区的关卡还没下载完成，联网后可以继续。';
    retry.hidden = leave.hidden = false;
    retry.focus({preventScroll: true});
  }
}
retry.addEventListener('click', () => { if (waiting) openLevel(waiting); });
leave.addEventListener('click', () => {
  waiting = null;
  panel.hidden = true;
  instance.SendMessage('World', 'CancelBrowserLevel');
  document.querySelector('#game').focus({preventScroll: true});
});
window.ParaboxLevels = Object.freeze({
  has: name => Object.hasOwn(index || {}, name),
  read: name => bodies.get(name),
  wait: name => { queueMicrotask(() => openLevel(name)); }
});

const audioExt = document.createElement('audio').canPlayType('audio/ogg; codecs="vorbis"') ? '.ogg' : '.m4a';
const completed = new Set();
let timer;
async function warm() {
  if (!instance || warming || !navigator.serviceWorker?.controller || !navigator.onLine || document.hidden) return;
  warming = true;
  let failed = false;
  const paths = Object.keys(assets.files).filter(path => path.startsWith('Levels/area-') || (path.startsWith('Audio/') && (path.endsWith(audioExt) || path.endsWith('.json'))));
  const order = path => path.startsWith('Levels/') ? 0 : path.includes('/SFX/') ? 1 : 2;
  paths.sort((a,b) => order(a)-order(b) || a.localeCompare(b));
  try {
    const cache = await caches.open('pet234-parabox-content-v1').catch(() => null);
    for (const path of paths) {
      if (document.hidden || !navigator.onLine) break;
      if (completed.has(path)) continue;
      try {
        const key = new URL('.cached/' + assets.files[path][0], root);
        if (!await cache?.match(key)) await (await get(path, 'low')).arrayBuffer();
        completed.add(path);
      }
      catch { failed = true; break; }
    }
  } finally {
    warming = false;
    if (failed) { clearTimeout(timer); timer = setTimeout(warm, 15000); }
  }
}
window.addEventListener('online', () => { if (waiting) openLevel(waiting); warm(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) warm(); });
export function streamDuringPlay(unity) {
  instance = unity;
  workerReady.then(warm);
}
