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

export async function prepareOpening(progress) {
  if (!assets) throw Error('游戏资源清单未能载入，请重新打开游戏。');
  await Promise.race([workerReady, new Promise(resolve => setTimeout(resolve, 6000))]);
  index = await (await get('Levels/index.json')).json();
  const queued = Object.values(assets.bundles).flat();
  const total = queued.reduce((n, p) => n + assets.files[p][1], 0);
  const bytes = new Map();
  let done = 0;
  async function download() {
    while (queued.length) {
      const path = queued.shift(), data = await (await get(path, 'high')).blob();
      if (data.size !== assets.files[path][1]) throw Error('启动文件未完整下载，请重试。');
      bytes.set(path, data);
      progress((done += data.size) / total);
    }
  }
  await Promise.all([download(), download(), download()]);
  const urls = {};
  for (const [file, parts] of Object.entries(assets.bundles)) {
    const name = file.split('/').pop().split('.')[1];
    urls[name] = URL.createObjectURL(new Blob(parts.map(path => bytes.get(path)), {type: 'application/octet-stream'}));
  }
  return urls;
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
