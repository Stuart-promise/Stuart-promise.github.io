import {bindControls} from './controls.mjs';

const $=id=>document.getElementById(id);
const player=$('player'),canvas=$('game'),screenBox=$('screen'),launcher=$('launcher');
const start=$('start'),meter=$('progress'),message=$('message'),sync=$('sync'),full=$('fullscreen');
let cloud, pending, inWave=false, battle=false, ready=false, failed=false, syncing=false;
const clearControls=bindControls(canvas,()=>battle);
const mb=n=>(n/1000000).toFixed(1)+' MB';
function phase(value){player.dataset.phase=value;}
function progress(info){
  if(!info||!Number.isFinite(info.total)||!info.total)return;
  if(info.phase==='background'){
    $('cache-status').textContent=info.done>=info.count||info.loaded>=info.total?'游玩资源已缓存':'后台缓存 '+mb(info.loaded)+' / '+mb(info.total);
    return;
  }
  if(ready)return;
  meter.hidden=false;meter.max=info.total;meter.value=info.loaded;
  message.textContent=info.loaded>=info.total?'正在启动游戏…':'正在准备开局资源 '+mb(info.loaded)+' / '+mb(info.total);
}
function fail(error){
  failed=true;phase('failed');launcher.hidden=false;meter.hidden=true;
  start.hidden=false;start.disabled=false;start.textContent='重新载入';
  message.textContent='暂时无法打开游戏。'+(error?.message||String(error||'请稍后重试。'));
}
function showBattleControls(active){
  clearControls();
  battle=active;
  player.toggleAttribute('data-battle',active);
  $('cancel').textContent=active?'暂停':'返回';
}
window.BrotatoView={
  sceneChanged(path){
    inWave=String(path).split('?')[0]==='res://main.tscn';
    showBattleControls(inWave);
  },
  waveMenuChanged(open){
    showBattleControls(inWave && !open);
  },
  ready(){
    if(ready||failed)return;
    ready=true;phase('playing');launcher.hidden=true;sync.disabled=false;
    for(const bank of document.querySelectorAll('.move-bank,.action-bank'))bank.hidden=false;
    requestAnimationFrame(()=>{resize();canvas.focus({preventScroll:true});});
  }
};
function resize(){
  const r=screenBox.getBoundingClientRect();
  if(!r.width||!r.height)return;
  const scale=Math.min(devicePixelRatio||1,1.5);
  const w=Math.round(r.width*scale),h=Math.round(r.height*scale);
  if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
}
new ResizeObserver(resize).observe(screenBox);
async function preserveCache(){
  try{if(navigator.storage?.persist&&!(await navigator.storage.persisted()))await navigator.storage.persist();}catch{}
}
start.addEventListener('click',async()=>{
  if(failed){location.reload();return;}
  if(pending)return;
  phase('loading');start.hidden=true;message.textContent='正在读取存档…';void preserveCache();
  pending=(async()=>{
    const [{prepareBrotatoCloud},{startBrotato}]=await Promise.all([import('./cloud.mjs'),import('./engine/launch.mjs')]);
    cloud=await prepareBrotatoCloud({onStatus:text=>{$('account-status').textContent=text;}});
    message.textContent='正在准备开局资源…';resize();
    await startBrotato({canvas,cloud,onProgress:progress,onError:fail});
  })().catch(fail);
});
start.disabled=false;
sync.addEventListener('click',async()=>{
  if(!cloud||syncing)return;
  syncing=true;sync.disabled=true;
  try{await cloud.flush();}catch(e){$('account-status').textContent=e.message;}
  finally{syncing=false;sync.disabled=false;}
});
$('back').addEventListener('click',async event=>{
  if(!cloud||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();clearControls();
  try{await cloud.flush();}catch(e){$('account-status').textContent=e.message;}
  location.assign($('back').href);
});
if(!document.fullscreenEnabled && !player.webkitRequestFullscreen)full.hidden=true;
full.addEventListener('click',async()=>{
  try{
    if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen?.()||document.webkitExitFullscreen?.());
    else {
      if(player.requestFullscreen)await player.requestFullscreen();
      else player.webkitRequestFullscreen();
      if(matchMedia('(pointer:coarse)').matches)try{await window.screen.orientation?.lock?.('landscape');}catch{}
    }
  }catch(e){$('cache-status').textContent=e.message;}
});
function fullscreenLabel(){const active=!!(document.fullscreenElement||document.webkitFullscreenElement);$('shrink').hidden=!active;full.textContent=active?'退出全屏':'全屏';full.setAttribute('aria-pressed',String(active));resize();}
document.addEventListener('fullscreenchange',fullscreenLabel);document.addEventListener('webkitfullscreenchange',fullscreenLabel);
$('shrink').onclick=()=>full.click();
window.addEventListener('brotato-exit', async () => {
  clearControls();phase('leaving');
  try { if(cloud) await cloud.flush(); } catch(e) { $('account-status').textContent=e.message; }
  location.assign($('back').href);
},{once:true});
PetAccount.ready.then(()=>{if(!cloud)$('account-status').textContent=PetAccount.session?'已登录 · 进度随网站账号保存':'游客 · 进度保存在本机';}).catch(()=>{$('account-status').textContent='正在使用本机记录';});
import('./cache/stream.mjs').then(m=>m.registerBrotatoOffline?.()).catch(()=>{});

