// A single scoped cache for the launcher. Game data has its own content hashes.
const prefix = 'pet234-pvz-shell-';
const version = prefix + 'keys2';
const root = new URL('./',self.location).href;
const files = [
  './','../game-keys.js','./player.mjs','./player.css','./icon.png','./titlescreen.jpg',
  './PvZ_Logo.jpg','./PvZ_Logo_.png','./cloud.mjs','./assets/loader.mjs',
  './assets/manifest.mjs','./engine/pvz-portable.js',
  '../game-touch.css?v=1','../game-touch.js?v=1','../account.js?v=hall1',
  '../account.css?v=forum1','../creative-save.js?v=1','../creative-codec/fflate-0.8.2.js'
].map(path => new URL(path,root).href);
self.addEventListener('install',event=>{
  // Updates activate together, after players close the previous version.
  event.waitUntil(caches.open(version).then(cache=>cache.addAll(
    files.map(url=>new Request(url,{cache:'no-cache'}))
  )));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys()) if(name.startsWith(prefix) && name!==version) await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request = event.request;
  if (request.method !== 'GET') return;
  let key = request.url;
  if (request.mode === 'navigate' && [root,root+'index.html'].includes(key.split('?')[0])) key = root;
  if (files.includes(key)) event.respondWith(caches.match(key,{cacheName:version}).then(r=>r || fetch(request)));
});
