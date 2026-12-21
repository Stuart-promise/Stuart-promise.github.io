importScripts('./offline-files.js');
const root = new URL('./', self.location.href);
const files = self.PARABOX_ASSETS.files;
const cacheName = 'pet234-parabox-content-v1';
const shellCache = 'pet234-parabox-shell-' + self.PARABOX_RELEASE;
const flights = new Map();
const sharedAccount = ['../account.js', '../account.css','../game-keys.js'].map(path => new URL(path, root).pathname);

function assetKey(hash) { return new URL('.cached/' + hash, root).href; }
async function cachedAsset(path) {
  const [hash, length] = files[path];
  let cache;
  try { cache = await caches.open(cacheName); } catch {}
  const key = assetKey(hash);
  const hit = await cache?.match(key);
  if (hit) return hit;
  if (!flights.has(key)) {
    const task = (async () => {
      // Keep same-origin audio URLs and hash-keyed offline entries across the move.
      const audio = path.startsWith('Audio/') && /\.(ogg|m4a)$/.test(path);
      const url = new URL(path, audio ? 'https://111.228.4.20/game-assets/pages-0ed4cd7b/patricks-parabox/' : root);
      const response = await fetch(url, {cache: audio ? 'default' : 'no-cache'});
      if (!response.ok || response.status !== 200) throw Error('Missing ' + path);
      const blob = await response.blob();
      if (blob.size !== length) throw Error('Incomplete ' + path);
      const bytes = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
      const actual = Array.from(new Uint8Array(bytes).slice(0, 12), n => n.toString(16).padStart(2, '0')).join('');
      if (actual !== hash) throw Error('Game update pending: ' + path);
      const headers = {'Content-Type': response.headers.get('Content-Type') || 'application/octet-stream',
                       'Content-Length': String(length), 'Accept-Ranges': 'bytes'};
      const result = new Response(blob, {headers});
      try { await cache?.put(key, result.clone()); } catch {}
      return result;
    })().finally(() => flights.delete(key));
    flights.set(key, task);
  }
  return (await flights.get(key)).clone();
}

async function ranged(path, range) {
  const response = await cachedAsset(path);
  if (!range) return response;
  const blob = await response.blob(), n = blob.size;
  const m = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!m) return new Response(blob, {headers: response.headers});
  const first = m[1] ? Number(m[1]) : Math.max(0, n - Number(m[2]));
  const last = m[1] && m[2] ? Math.min(Number(m[2]), n - 1) : n - 1;
  if (first > last || first >= n || (!m[1] && !m[2])) return new Response(null, {status: 416, headers: {'Content-Range': 'bytes */' + n}});
  return new Response(blob.slice(first, last + 1), {status: 206, headers: {
    'Content-Type': response.headers.get('Content-Type'), 'Content-Length': String(last - first + 1),
    'Content-Range': 'bytes ' + first + '-' + last + '/' + n, 'Accept-Ranges': 'bytes'
  }});
}

async function shared(request) {
  const cache = await caches.open(shellCache);
  const key = new URL(request.url).pathname;
  const previous = await cache.match(key);
  if (previous && !self.navigator.onLine) return previous;
  try {
    const response = await fetch(request);
    if (!response.ok) return previous || response;
    await cache.put(key, response.clone()).catch(() => {});
    return response;
  } catch (error) { return previous || Promise.reject(error); }
}

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(shellCache);
  await cache.add(new Request(new URL('offline-files.js', root), {cache: 'reload'}));
  const openingShell = Object.keys(files).filter(path => path === 'Build/Parabox.loader.js' || (!path.startsWith('Audio/') && !path.startsWith('Build/') && !path.startsWith('Levels/area-')));
  await Promise.all(openingShell.map(cachedAsset));
  await self.skipWaiting();
  await Promise.all(sharedAccount.map(path => shared(new Request(new URL(path, root))).catch(() => {})));
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  const keep = new Set(Object.values(files).map(([hash]) => assetKey(hash)));
  const cache = await caches.open(cacheName);
  for (const request of await cache.keys()) if (!keep.has(request.url)) await cache.delete(request);
  for (const key of await caches.keys()) if (key.startsWith('pet234-parabox-shell-') && key !== shellCache) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== root.origin) return;
  if (sharedAccount.includes(url.pathname)) { event.respondWith(shared(event.request)); return; }
  if (!url.pathname.startsWith(root.pathname)) return;
  const path = decodeURIComponent(url.pathname.slice(root.pathname.length)) || 'index.html';
  if (path === 'offline-files.js') {
    event.respondWith(caches.open(shellCache).then(cache => cache.match(new URL(path, root))).then(hit => hit || fetch(event.request)));
  } else if (Object.hasOwn(files, path)) {
    event.respondWith(ranged(path, event.request.headers.get('Range')));
  }
});
