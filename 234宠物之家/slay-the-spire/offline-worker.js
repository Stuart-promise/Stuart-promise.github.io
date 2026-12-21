import {openGameResources} from './progressive.mjs';

const shellCache = 'slay-the-spire-shell-progressive-v4-keys1';
const shell = ['../game-keys.js','index.html','screen.css','game.mjs','progressive.mjs','progressive-index.json','startup-plan.json',
  'input.mjs','audio.mjs','spire-cloud.mjs','spire-fs.mjs','spire.wasm','spire.js',
  'cover.jpg','logo.png','../account.js?v=session2','../creative-codec/fflate-0.8.2.js','sha256-0.11.1.js'];
const urls = new Set(shell.map(p => new URL(p,self.registration.scope).href));
const indexURL = new URL('index.html',self.registration.scope).href;
let store;
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(shellCache);
    await cache.addAll(Array.from(urls, u => new Request(u,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('slay-the-spire-shell-') && name !== shellCache) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const prefix = self.registration.scope+'__spire_font/';
  if (url.href.startsWith(prefix)) {
    event.respondWith((async () => {
      const path = decodeURIComponent(url.href.slice(prefix.length));
      if (!/^font\/(jpn|zht|zhs)\/[A-Za-z0-9_.-]+$/.test(path)) return new Response(null,{status:404});
      try {
        store ??= openGameResources().catch(e=>{store=null; throw e;});
        const bytes = await (await store).read(path);
        return new Response(bytes,{headers:{'Content-Type':'application/octet-stream'}});
      } catch { return new Response(null,{status:503}); }
    })());
    return;
  }
  const isGame = event.request.mode === 'navigate' &&
    (url.origin+url.pathname === self.registration.scope || url.origin+url.pathname === indexURL);
  const target = isGame ? indexURL : event.request.url;
  if (!urls.has(target)) return;
  event.respondWith(caches.open(shellCache).then(async cache =>
    await cache.match(target) || fetch(event.request)));
});
