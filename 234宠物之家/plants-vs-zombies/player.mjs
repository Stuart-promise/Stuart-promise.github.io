import {loadGame,initialBytes,backgroundBytes} from './assets/loader.mjs';
import {preparePvzCloud} from './cloud.mjs';

const $ = id => document.getElementById(id);
const canvas = $('canvas'), panel = $('panel'), board = $('board');
const mb = bytes => (bytes / 1e6).toFixed(1);
let game, cloud, started = false, waiting = false, failed = false;
let issue = '', saveCode = '', cacheText = '', storageWarning = '', shellWarning = '';
const badSave = () => ['stale','conflict','error'].includes(saveCode);

function update() {
  const warning = [storageWarning, shellWarning].filter(Boolean).join(' ');
  $('cache-warning').hidden = !warning;
  $('cache-warning').textContent = warning;
  $('cache-status').textContent = issue || cacheText;
  $('retry').hidden = !issue;
  $('storage').dataset.warning = String(!!issue || !!warning || badSave() || saveCode === 'offline');
  if (!failed && waiting) {
    $('blocking-title').textContent = '正在载入当前场景';
    $('blocking-status').textContent = issue || '已下载的资源会自动复用。';
    $('escape').hidden = $('unblock').hidden = !issue;
  }
}
function onProgress({stage,loaded,total,cached}) {
  const start = stage === 'initial';
  const progress = $(start ? 'progress' : 'cache-progress');
  progress.hidden = loaded === total;
  progress.value = total ? loaded / total : 1;
  if (start) {
    $('start').textContent = loaded === total ? '正在启动…' : '准备开局 ' + Math.floor(progress.value * 100) + '%';
    $('message').textContent = '开局 ' + mb(loaded) + ' / ' + mb(total) + ' MB' + (cached ? ' · 复用 ' + mb(cached) + ' MB' : '');
  } else {
    cacheText = loaded === total ? '游戏资源已全部就绪。' :
      '后续内容 ' + mb(loaded) + ' / ' + mb(total) + ' MB，游玩时继续载入。';
    update();
  }
}
function onStatus(text,code) {
  const changed = code !== saveCode;
  saveCode = code;
  $('save-status').textContent = text;
  $('storage').title = text;
  update();
  if (badSave() && changed && started && !waiting && !failed) showPanel(false);
}
function fit() {
  if (board.hidden) return;
  const style = getComputedStyle(board);
  const width = board.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const height = board.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  const gutter = (width - height * 4 / 3) / 2;
  const wide = gutter >= 66 && height >= 218;
  board.classList.toggle('wide',wide);
  if (wide) {
    const rail = Math.min(98,gutter);
    board.style.setProperty('--rail',rail+'px');
    board.style.setProperty('--margin',(gutter-rail)/2+'px');
  }
  const size = Math.min(width,$('field').clientHeight*4/3);
  canvas.style.setProperty('--w',size+'px');
  canvas.style.setProperty('--h',size*.75+'px');
}
new ResizeObserver(fit).observe(board);
for (const type of ['contextmenu','selectstart','dragstart','touchstart','touchmove']) {
  // Keep SDL's native touch events. Suppress text selection and emulated mouse clicks.
  canvas.addEventListener(type,e=>{ if(e.cancelable) e.preventDefault(); },{passive:false});
}
function checkpoint(pause) {
  if (started && !waiting && !failed) window.Module._pvzSave(pause);
}
function showPanel(guide) {
  if (!panel.open && started) checkpoint(1);
  $('guide').hidden = !guide;
  $('details').hidden = guide;
  $('panel-title').textContent = guide ? '中文指南' : '存档与下载';
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}
$('dismiss').onclick = () => panel.close();
panel.onclose = () => { if (started) canvas.focus(); };
document.querySelectorAll('[data-guide]').forEach(btn=>btn.onclick=()=>showPanel(true));
$('storage').onclick = () => showPanel(false);
$('retry').onclick = () => game.background();
$('unblock').onclick = () => failed ? location.reload() : game.background();
$('flush').onclick = async () => {
  $('flush').disabled = true;
  try { await cloud.flush(); }
  catch (e) { onStatus(e.message,'error'); }
  finally { $('flush').disabled = false; }
};
$('full').hidden = !document.fullscreenEnabled;
$('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else {
      await $('player').requestFullscreen();
      if (matchMedia('(pointer:coarse)').matches) await screen.orientation?.lock?.('landscape').catch(()=>{});
    }
  } catch { alert('浏览器暂时不支持全屏，可以转动手机横屏游玩。'); }
  canvas.focus();
};
document.addEventListener('fullscreenchange',()=> {
  $('full').textContent = document.fullscreenElement ? '还原' : '全屏';
  fit();
});
$('leave').onclick = async () => {
  $('leave').disabled = true;
  checkpoint(1);
  try {
    await cloud?.flush();
    if (badSave()) throw Error($('save-status').textContent);
    if (['offline','pending'].includes(saveCode) && !confirm('进度已存本机，还没同步到云端。现在返回大厅吗？')) return;
    await cloud?.close();
    location.assign('../games.html');
  } catch(e) {
    if (confirm(e.message+'。仍要退出吗？')) location.assign('../games.html');
  } finally { $('leave').disabled = false; }
};
function stop(message) {
  failed = true;
  if (panel.open) panel.close();
  $('blocking').hidden = false;
  $('blocking-title').textContent = '游戏已停止';
  $('blocking-status').textContent = message;
  $('escape').hidden = $('unblock').hidden = false;
  $('unblock').textContent = '重新进入';
}
canvas.addEventListener('webglcontextlost',()=>stop('浏览器释放了游戏画面，请从最近一次存档继续。'));
// Re-open the journal instead of displaying a closed session from browser history.
addEventListener('pageshow',event=>{ if (event.persisted && cloud) location.reload(); });

async function boot() {
  const module = await new Promise((resolve,reject)=>{
    const script = document.createElement('script');
    const config = window.Module = {
      ...game.options, canvas, noInitialRun:true,
      onRuntimeInitialized(){ resolve(config); },
      onAbort(reason){
        console.error(reason);
        const error = '游戏运行中断，请重新进入。';
        stop(error);
        reject(Error(error));
      },
      onExit(status) {
        started = false;
        if (status) stop('请重新进入游戏。');
        else cloud.close().then(()=>location.assign('../games.html'),e=>stop(e.message));
      }
    };
    script.src = './engine/pvz-portable.js';
    script.onerror = () => reject(Error('网页引擎下载失败，请重试。'));
    document.head.append(script);
  });
  game.install(module.FS);
  cloud.attachFS(module.FS,checkpoint);
  window.onGameExit = () => module.onExit(0);
  $('lobby').hidden = true;
  board.hidden = false;
  fit();
  canvas.focus();
  module.callMain([]);
  if (failed) return;
  started = true;
  cloud.start();
  game.background();
}

$('start').onclick = async () => {
  if (failed) { location.reload(); return; }
  $('start').disabled = true;
  $('start').textContent = '正在读取存档…';
  try {
    navigator.storage?.persist?.().catch(()=>{});
    cloud = await preparePvzCloud({onStatus});
    game = await loadGame({
      onProgress,
      onIssue(text){ issue = text; update(); },
      onStorageIssue(text){ storageWarning = text; update(); },
      onWait(active){
        waiting = active;
        if (failed) return;
        $('blocking').hidden = !active;
        update();
      }
    });
    await boot();
  } catch(e) {
    failed = true;
    if (!board.hidden) stop(e.message);
    else {
      $('message').textContent = e.message || '启动失败，请刷新重试。';
      $('progress').hidden = true;
      $('start').textContent = '重新进入';
      $('start').disabled = false;
    }
    cloud?.close().catch(()=>{});
  }
};

function identity() {
  const account = window.PetAccount;
  const user = account?.session?.user;
  $('identity').textContent = user ? (account.profile?.nickname || user.username) + ' · 账号云存档' : '游客 · 仅存本机';
  $('details-name').textContent = $('identity').textContent;
  $('account').hidden = !!user;
}
identity();
window.PetAccount?.ready.then(identity);
$('message').textContent = '首次开局 ' + mb(initialBytes) + ' MB · 后台下载 ' + mb(backgroundBytes) + ' MB';
$('start').disabled = false;
async function cachePage() {
  const reg = await navigator.serviceWorker.register('./offline-sw.js');
  const sw = reg.installing;
  if (sw) sw.addEventListener('statechange',()=>{
    if (sw.state==='redundant' && !reg.active) warnOffline();
  });
}
function warnOffline() {
  shellWarning = '当前浏览器未保存启动页，下次进入需要联网。';
  update();
}
cachePage().catch(warnOffline);
