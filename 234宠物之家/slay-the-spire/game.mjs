import {openGameResources,mountStartingGame,profileLanguages} from './progressive.mjs';
import {prepareSpireCloud} from './spire-cloud.mjs';
import {bindSpireFS} from './spire-fs.mjs';
import {bindInput} from './input.mjs';
import {makeAudio} from './audio.mjs';

const el = id => document.getElementById(id);
const canvas = el('spire-canvas');
const onStatus = text => { el('cloud').textContent = text; };
const show = text => { el('message').textContent = text; };
const offlineReady = (async () => {
  if (!navigator.serviceWorker) return false;
  try {
    const registration = await navigator.serviceWorker.register('./offline-worker.js',{type:'module'});
    if (navigator.serviceWorker.controller?.scriptURL === new URL('./offline-worker.js',location.href).href) return true;
    const active = registration.installing || registration.waiting || registration.active;
    if (!active) return false;
    if (active.state !== 'activated' && active.state !== 'redundant') await new Promise(resolve => {
      active.addEventListener('statechange',() => {
        if (active.state === 'activated' || active.state === 'redundant') resolve();
      });
    });
    return !!navigator.serviceWorker.controller && active.state === 'activated';
  } catch { return false; }
})();
let mounted, live = false, starting = false;
const mb = bytes => Math.ceil(bytes/1000000);
async function fillCache(store, blocks) {
  let retryDelay = 3000;
  const status = el('assets-status');
  while (live) {
    try {
      if (!store.canCache) { status.textContent = '本机缓存空间不足'; return; }
      await store.warm(blocks,(_n,_total,saved,overall) => {
        if (!store.canCache) throw Error('缓存空间不足');
        status.textContent = '资源缓存 '+Math.floor(saved/overall*100)+'%';
      },1);
      status.textContent = store.storedBytes === store.size ? '资源已缓存' : '本机缓存空间不足';
      return;
    } catch {
      if (!store.canCache) { status.textContent = '本机缓存空间不足'; return; }
      status.textContent = '后台下载暂停 · 联网后继续';
      await new Promise(resolve => {
        const resume = () => { clearTimeout(timer); window.removeEventListener('online',resume); resolve(); };
        const timer = setTimeout(resume,retryDelay);
        window.addEventListener('online',resume,{once:true});
      });
      retryDelay = Math.min(30000,retryDelay*2);
    }
  }
}
async function leave() {
  try { await mounted?.flush(); location.assign(el('hall').href); }
  catch (err) { onStatus(err.message); }
}

function failure(error) {
  live = false;
  console.error(error);
  el('launch').hidden = false;
  el('progress').hidden = true;
  el('start').hidden = false;
  el('start').textContent = '重新打开';
  el('start').onclick = () => location.reload();
  show('游戏启动或运行中断。' + (error?.message ?? String(error)));
}
async function start() {
  if (starting) return;
  starting = true;
  el('start').hidden = true;
  el('progress').hidden = false;
  show('正在准备游戏和存档…');
  try {
    const storePromise = openGameResources();
    const audio = makeAudio(async path => (await storePromise).read(path));
    audio.unlock();
    const input = bindInput(canvas,el('keyboard'),el('type-name'));
    const [cloud,store,canDemandFonts,mod] = await Promise.all([
      prepareSpireCloud({onStatus}),storePromise,offlineReady,
      offlineReady.then(() => window.createSpire({canvas, noInitialRun:true, spireInput:input, spireAudio:audio,
        onAbort: reason => failure(new Error(String(reason)))}))
    ]);
    const plan = await mountStartingGame(mod.FS,store,profileLanguages(cloud.hydrate()),(done,total,phase) => {
      el('progress').value = done/total;
      show(phase === 'download' ? '正在准备开局资源 · '+mb(done)+' / '+mb(total)+' MB' :
        '正在打开已准备的资源 · '+Math.round(100*done/total)+'%');
    },canDemandFonts);
    mod.FS.unlink('/assets/build.properties');
    mod.FS.writeFile('/assets/build.properties','distributor=web\n');
    // Desktop GLSL has an implicit default float precision. GLSL ES requires a declaration.
    for (const effect of ['grayscale','whiteSilhouette','redSilhouette','blur']) {
      const path = '/assets/shaders/' + effect + '/fragShader.fs';
      const source = mod.FS.readFile(path,{encoding:'utf8'});
      mod.FS.unlink(path);
      mod.FS.writeFile(path,'precision mediump float;\n'+source);
    }
    mounted = bindSpireFS(mod.FS,cloud,{root:'/profile',onError:err=>onStatus(err.message)});
    show('正在进入尖塔…');
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    mod.callMain([]);
    el('launch').hidden = true;
    el('progress').hidden = true;
    el('type-name').hidden = false;
    el('save').hidden = false;
    canvas.focus();
    live = true;
    el('assets-status').hidden = false;
    function frame() {
      if (!live) return;
      try {
        if (mod._spire_frame() === 0) { live = false; void leave(); return; }
        requestAnimationFrame(frame);
      }
      catch (err) { failure(err); }
    }
    requestAnimationFrame(frame);
    setTimeout(() => { void fillCache(store,plan.background); },0);
  } catch (err) { failure(err); }
}
el('start').onclick = start;
el('save').onclick = async () => {
  try { await mounted?.flush(); } catch (err) { onStatus(err.message); }
  canvas.focus();
};
el('hall').onclick = async e => {
  if (!mounted || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  await leave();
};
el('expand').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await el('shell').requestFullscreen();
  } catch { onStatus('当前浏览器未开放全屏，可横屏游玩'); }
};
document.addEventListener('fullscreenchange', () => { el('expand').textContent = document.fullscreenElement ? '退出全屏' : '全屏'; });
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); failure(new Error('图形设备已暂停，请重新打开游戏。')); });
