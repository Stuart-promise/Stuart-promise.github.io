const BUILD="96c7a61ce7c2e6dad4325f5a";
const FILES=["./","./player.css","./player.mjs","./unity.js","./prepare.js","./manifest.mjs","./controls.mjs","./storage.mjs","./audio.mjs","./audio-index.mjs","./brotli.js","./cloud.mjs","./art/title_text_test.webp","./art/title_background.webp","../game-touch.js?v=1","../game-touch.css?v=1","../account.js?v=hall1","../account.css?v=forum1","../creative-save.js?v=1","../creative-codec/fflate-0.8.2.js","../game-keys.js"];
const root = self.registration.scope;
const prefix='pet234-ck-shell:'+root+':';
const shell=prefix+BUILD;
const files=new Set(FILES.map(path=>new URL(path,root).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(shell).then(cache=>
  cache.addAll([...files].map(url=>new Request(url,{cache:'no-cache'})))
)));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==shell)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  let key=e.request.url;
  if(e.request.mode==='navigate' && [root,root+'index.html'].includes(key.split('?')[0]))key=root;
  if(files.has(key))e.respondWith(caches.match(key,{cacheName:shell}).then(r=>r||fetch(e.request)));
});
