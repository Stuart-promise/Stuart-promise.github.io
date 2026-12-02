import {unlockAudio} from './audio.mjs';
import {prepareOpening, streamDuringPlay} from './streaming.mjs';
const player = document.querySelector('#player');
const canvas = document.querySelector('#game');
const launch = document.querySelector('#launch');
const start = document.querySelector('#start');
const message = document.querySelector('#message');
const progress = document.querySelector('#progress');
const saveStatus = document.querySelector('#save-status');
const controls = document.querySelector('#touch-controls');
const fullscreen = document.querySelector('#fullscreen');
let running = false;
let failed = false;
let cloud;
let unity;

function tell(text) { message.textContent = text; }

function loadUnity() {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = './Build/Parabox.loader.js';
    script.onload = () => typeof window.createUnityInstance === 'function' ? resolve() : reject();
    script.onerror = reject;
    document.head.append(script);
  });
}

async function play() {
  if (failed) { location.reload(); return; }
  if (start.disabled) return;
  unlockAudio(false);
  start.disabled = true;
  start.hidden = true;
  tell('正在读取存档…');
  try {
    const {prepareCloud} = await import('./CloudSave/browser.mjs').catch(() => {
      throw Error('存档服务未能载入。请检查网络后重试。');
    });
    cloud = await prepareCloud({onStatus(text) { saveStatus.textContent = text; }});
    tell('正在准备地图与前三关…');
    progress.hidden = false;
    const build = await prepareOpening(value => { progress.value = value * .65; });
    unlockAudio();
    try { await loadUnity(); }
    catch { throw Error('当前未能加载游戏启动文件。请稍后重试，或返回游戏大厅。'); }

    const config = {
      dataUrl: build.data,
      frameworkUrl: build.framework,
      codeUrl: build.wasm,
      cacheControl: () => 'no-store',
      streamingAssetsUrl: './StreamingAssets',
      companyName: 'Patrick Traynor',
      productName: "Patrick's Parabox",
      productVersion: '1.0',
      devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2)
    };
    try {
      unity = await window.createUnityInstance(canvas, config, value => { progress.value = .65 + value * .35; });
      window.dispatchEvent(new CustomEvent('parabox-player-ready', {detail: unity}));
    } catch (error) {
      console.error('Parabox startup', error);
      throw Error('游戏资源未能启动。请确认网络正常，并使用支持 WebGL 的浏览器重试。');
    } finally { Object.values(build).forEach(url => URL.revokeObjectURL(url)); }
    running = true;
    launch.hidden = true;
    controls.hidden = false;
    streamDuringPlay(unity);
    canvas.focus({preventScroll: true});
  } catch (error) {
    console.error('Parabox', error);
    cloud?.close();
    cloud = undefined;
    failed = true;
    progress.hidden = true;
    tell(error?.message || '游戏未能启动，请重试。');
    start.textContent = '重新载入';
    start.disabled = false;
    start.hidden = false;
  }
}
start.addEventListener('click', play);

// The fixed arrow, Backspace, Escape and Enter bindings also work in game menus.
const keys = {
  ArrowUp: ['ArrowUp', 38], ArrowDown: ['ArrowDown', 40],
  ArrowLeft: ['ArrowLeft', 37], ArrowRight: ['ArrowRight', 39],
  Backspace: ['Backspace', 8], Enter: ['Enter', 13], Escape: ['Escape', 27],
  KeyX: ['x', 88], KeyR: ['r', 82]
};
const held = new Map();
function send(code, type) {
  const [key, keyCode] = keys[code];
  canvas.dispatchEvent(new KeyboardEvent(type, {
    key, code, keyCode, which: keyCode, bubbles: true, cancelable: true
  }));
}
function release(code) {
  const state = held.get(code);
  if (!state) return;
  cancelAnimationFrame(state.frame);
  held.delete(code);
  state.button.classList.remove('held');
  send(code, 'keyup');
}
function press(button, pointerId) {
  const code = button.dataset.code;
  release(code);
  canvas.focus({preventScroll: true});
  held.set(code, {button, pointerId, frame: 0});
  button.classList.add('held');
  send(code, 'keydown');
}
function releaseAfterInputFrame(code, pointerId) {
  const state = held.get(code);
  if (!state || state.pointerId !== pointerId || state.frame) return;
  // A quick tap must survive at least one frame of Unity input polling.
  state.frame = requestAnimationFrame(() => {
    state.frame = requestAnimationFrame(() => release(code));
  });
}
for (const button of controls.querySelectorAll('[data-code]')) {
  button.addEventListener('pointerdown', event => {
    if (!running || event.button !== 0) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    press(button, event.pointerId);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, event => releaseAfterInputFrame(button.dataset.code, event.pointerId));
  }
  button.addEventListener('click', event => {
    if (running && event.detail === 0) {
      press(button, null);
      releaseAfterInputFrame(button.dataset.code, null);
    }
  });
}
function releaseAll() { for (const code of held.keys()) release(code); }
window.addEventListener('blur', releaseAll);
document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });
for (const type of ['contextmenu', 'selectstart', 'dragstart']) {
  player.addEventListener(type, event => event.preventDefault());
}
for (const surface of [canvas, controls]) {
  surface.addEventListener('touchstart', event => event.preventDefault(), {passive: false});
}

function updateFullscreen() {
  const active = !!document.fullscreenElement || player.classList.contains('expanded');
  fullscreen.setAttribute('aria-pressed', String(active));
  fullscreen.textContent = active ? '退出全屏' : '全屏';
  if (running) canvas.focus({preventScroll: true});
}
fullscreen.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (player.classList.contains('expanded')) player.classList.remove('expanded');
    else if (player.requestFullscreen) await player.requestFullscreen();
    else player.classList.add('expanded');
  } catch { player.classList.toggle('expanded'); }
  updateFullscreen();
});
document.addEventListener('fullscreenchange', updateFullscreen);

function commitGameFiles() {
  if (!unity) return;
  try { unity.SendMessage('World', 'CommitBrowserSave'); }
  catch (error) { console.error('Parabox game save', error); }
}
window.addEventListener('pagehide', commitGameFiles, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) commitGameFiles(); }, true);
window.addEventListener('parabox-exit', () => setTimeout(() => document.querySelector('#back').click(), 0));

document.querySelector('#back').addEventListener('click', async event => {
  if (!cloud || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const target = event.currentTarget.href;
  commitGameFiles();
  try {
    // The local journal has already been committed. Give a pending upload time to finish.
    await Promise.race([cloud.flush(), new Promise(resolve => setTimeout(resolve, 1300))]);
  } catch (error) {
    console.error('Parabox save on exit', error);
  } finally { location.assign(target); }
});
