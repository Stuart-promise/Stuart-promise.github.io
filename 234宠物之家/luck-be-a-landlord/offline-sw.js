const BUILD="924e468a248f56684ca0caa6";
const FILES=["./","./player.css","./player.mjs","./loader.mjs","./manifest.mjs","./cloud.mjs","./game/controls.mjs","../game-touch.js?v=1","../game-touch.css?v=1","../account.js?v=hall1","../account.css?v=forum1","../creative-save.js?v=1","../creative-codec/fflate-0.8.2.js","../brotato/engine/godot.js","../brotato/engine/godot.audio.worklet.js","./art/banana.webp","./art/bee.webp","./art/cat.webp","./art/cherry.webp","./art/coin.webp","./art/diamond.webp","./art/flower.webp","./art/lucky_cat.webp","./art/lucky_seven.webp","./art/milk.webp","../game-keys.js"];
const root = self.registration.scope;
const prefix='pet234-lbal-shell:'+root+':';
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
