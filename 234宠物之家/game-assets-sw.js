/* Each registration owns one game's static, content-addressed files. */
const scope = new URL(self.registration.scope);
importScripts(new URL('game-files.js', scope).href);
const files = new Map(self.gameFiles.map(([path,hash]) => [new URL(path, scope).pathname, hash]));
const cacheName = 'pet234-game-files-' + scope.pathname;
const cache = caches.open(cacheName);
const pending = new Map();
let filling;
const digest = async data => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)), n => n.toString(16).padStart(2,'0')).join('');
async function fingerprint(path, buffer) {
  if (!/\.(html|js|mjs|css|json|svg|txt|atlas|glsl)$/i.test(path)) return digest(buffer);
  const bytes=new Uint8Array(buffer);
  if (!bytes.includes(13)) return digest(buffer);
  // Text checkouts can have different line endings on Windows and Pages.
  let next=0;
  for(let i=0;i<bytes.length;i++) if (bytes[i]!==13 || bytes[i+1]!==10) bytes[next++]=bytes[i];
  return digest(bytes.subarray(0,next));
}
function key(path) { const url=new URL(path,scope); url.searchParams.set('content', files.get(path)); return url.href; }
async function download(path, background) {
  const stored = await cache;
  const saved = await stored.match(key(path));
  if (saved) return saved;
  // HTTP-cache hits also cover assets loaded before the first worker took control.
  for (const mode of ['force-cache','reload']) {
    const response = await fetch(new URL(path,scope), {cache:mode, credentials:'same-origin',priority:background?'low':'auto'});
    if (!response.ok || response.status !== 200) return response;
    if (await fingerprint(path,await response.clone().arrayBuffer()) !== files.get(path)) {
      if (mode === 'reload') return response;
      continue;
    }
    try { await stored.put(key(path),response.clone()); } catch { /* The live response still works with full storage. */ }
    return response;
  }
}
function asset(path, background=false) {
  if (!pending.has(path)) pending.set(path,download(path,background).finally(() => pending.delete(path)));
  return pending.get(path).then(response => response.clone());
}
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  const stored = await cache;
  const current = new Set([...files.keys()].map(key));
  for (const item of await stored.keys()) if (!current.has(item.url)) await stored.delete(item);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const r=event.request, url=new URL(r.url);
  if (r.method !== 'GET' || url.origin !== scope.origin || r.headers.has('range')) return;
  const path = url.pathname.endsWith('/') ? url.pathname+'index.html' : url.pathname;
  if (files.has(path)) event.respondWith(asset(path).catch(() => fetch(r)));
});
self.addEventListener('message', event => {
  if (event.data?.type !== 'fill-game' || !event.source?.url.startsWith(scope.href)) return;
  if (!filling) filling = (async () => {
    const first = (Array.isArray(event.data.used)?event.data.used:[]).slice(0,2000).flatMap(href => {
      try { const u=new URL(href); const path=u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname; return u.origin===scope.origin&&files.has(path)?[path]:[]; } catch { return []; }
    });
    const existing = new Set((await (await cache).keys()).map(request=>request.url));
    for (const path of new Set([...first,...files.keys()])) {
      if (existing.has(key(path))) continue;
      const open=await self.clients.matchAll({type:'window'});
      if (!open.some(c => c.url.startsWith(scope.href) && c.visibilityState !== 'hidden')) break;
      try { await asset(path,true); } catch { break; }
    }
  })().finally(() => { filling=null; });
  event.waitUntil(filling);
});
