import {mountSpireAssets} from './archive.mjs';
import {prepareSpireCloud} from './spire-cloud.mjs';
import {bindSpireFS} from './spire-fs.mjs';
import {bindInput} from './input.mjs';
import {makeAudio} from './audio.mjs';

const el = id => document.getElementById(id);
const canvas = el('spire-canvas');
const onStatus = text => { el('cloud').textContent = text; };
const show = text => { el('message').textContent = text; };
const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const index = local ? './assets/archive-index.json' : 'https://111.228.4.20/game-assets/slay-the-spire/archive-index.json';
let mounted, live = false, starting = false;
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
    const audio = makeAudio();
    audio.unlock();
    const input = bindInput(canvas,el('keyboard'),el('type-name'));
    const [cloud,mod] = await Promise.all([
      prepareSpireCloud({onStatus}),
      window.createSpire({canvas, noInitialRun:true, spireInput:input, spireAudio:audio,
        onAbort: reason => failure(new Error(String(reason)))})
    ]);
    await mountSpireAssets(mod.FS,index,{onProgress(done,total) {
      el('progress').value = done/total;
      show('正在准备原版资源 · ' + Math.round(100*done/total) + '%');
    }});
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
    function frame() {
      if (!live) return;
      try {
        if (mod._spire_frame() === 0) { live = false; void leave(); return; }
        requestAnimationFrame(frame);
      }
      catch (err) { failure(err); }
    }
    requestAnimationFrame(frame);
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
