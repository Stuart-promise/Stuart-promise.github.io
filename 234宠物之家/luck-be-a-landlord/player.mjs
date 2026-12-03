import {prepare,first,musicSize} from './loader.mjs';
import {prepareLuckCloud} from './cloud.mjs';
import {initLuckControls} from './game/controls.mjs';

const $=id=>document.getElementById(id);
const board=$('board'),canvas=$('canvas'),panel=$('panel');
const mb=n=>(n/1e6).toFixed(1);
let cloud,assets,fs,status,ready=false,failed=false;
const bad=()=>['stale','conflict','error'].includes(status);
const warn=()=>$('status').classList.toggle('warn',bad()||status==='offline'||!$('warning').hidden||!$('retry').hidden);
function warning(message){
  $('warning').hidden=false;
  $('warning').textContent=message;
  warn();
}
function show(kind){
  for(const name of ['guide','details','fatal'])$(name).hidden=name!==kind;
  $('title').textContent={guide:'玩法指南',details:'存档与下载',fatal:'游戏已停止'}[kind];
  if(!panel.open){
    panel.showModal();
    if(ready&&!failed)cloud.flush(true).catch(saveError);
  }
  panel.scrollTop=0;
}
function onStatus(message,code){
  const changed=status!==code;
  status=code;
  $('saved').textContent=message;
  $('status').title=message;
  warn();
  if(changed&&ready&&bad()&&!failed)show('details');
}
function saveError(e){if(!bad())onStatus(e.message||'无法写入存档','error');}
function stop(message){
  failed=true;
  $('close').hidden=true;
  $('problem').textContent=message;
  show('fatal');
}
function resume(){
  if(!ready||failed||document.hidden||panel.open)return;
  window.setLuckPaused?.(false);
  canvas.focus({preventScroll:true});
}
$('restart').onclick=()=>location.reload();
$('close').onclick=()=>panel.close();
panel.onclose=resume;
panel.oncancel=e=>{if(failed)e.preventDefault();};
for (const button of document.querySelectorAll('[data-guide]'))button.onclick=()=>show('guide');
$('status').onclick=()=>show('details');
$('sync').onclick=async()=>{
  $('sync').disabled=true;
  try {await cloud.flush(true);}catch(e){saveError(e);}
  finally{$('sync').disabled=false;}
};
$('leave').onclick=async()=>{
  $('leave').disabled=true;
  try {
    await cloud.flush(true);
    if (bad()) throw Error($('saved').textContent);
    if(['offline','pending'].includes(status)&&!confirm('进度已存本机，尚未同步到云端。要返回大厅吗？'))return;
    await cloud.close();
    location.assign('../games.html');
  }catch(e){if(confirm(e.message+'。仍要离开吗？'))location.assign('../games.html');}
  finally{$('leave').disabled=false;if(!panel.open)resume();}
};
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else{
      await $('player').requestFullscreen();
      if(matchMedia('(pointer:coarse)').matches)await screen.orientation?.lock?.('landscape').catch(()=>{});
    }
  }catch{alert('全屏暂时不可用，也可以把手机转为横屏。');}
  resume();
};
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'还原':'全屏';fit()});
function fit(){
  if(board.hidden)return;
  const style=getComputedStyle(board);
  const w=board.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
  const h=board.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
  const gap=w-h*16/9;
  // Use the edge for controls when it leaves more room for the game.
  const side=h>208 && w-62>(h-52)*16/9;
  board.classList.toggle('wide',side);
  if(side){
    const width=Math.min(102,Math.max(62,gap/2));
    board.style.setProperty('--rail',width+'px');
    board.style.setProperty('--right',Math.max(0,Math.min(width,gap-width))+'px');
  }
  const size=Math.min($('field').clientWidth,$('field').clientHeight*16/9);
  canvas.style.setProperty('--w',size+'px');
  canvas.style.setProperty('--h',(size*9/16)+'px');
}
new ResizeObserver(fit).observe(board);
canvas.addEventListener('webglcontextlost',()=>stop('浏览器释放了游戏画面，请重新进入继续存档。'));
addEventListener('pageshow',e=>{if(e.persisted&&cloud)location.reload();});

function background(){
  if(!ready||failed)return;
  $('retry').hidden=true;warn();
  assets.background(fs).catch(()=>{
    $('songs').textContent='部分曲目尚未下载，仍可游玩。联网后会继续下载。';
    $('retry').hidden=false;warn();
  });
}
$('retry').onclick=background;
addEventListener('online',()=>{if(!$('retry').hidden)background();});
function onStart(n,cached){
  if(failed)return;
  $('loading').hidden=n===first;
  $('loading').value=n/first;
  $('note').textContent=mb(n)+' / '+mb(first)+' MB'+(cached?' · 复用 '+mb(cached)+' MB':'');
}
function onMusic(n,count,total){
  $('music').hidden=count===total;
  $('music').value=n/musicSize;
  $('songs').textContent=count===total?'全部 '+total+' 首曲目已就绪。':
    '已就绪 '+count+' / '+total+' 首 · '+mb(n)+' / '+mb(musicSize)+' MB';
}
const engineBase=new URL('../brotato/engine/godot',import.meta.url).href;
function script(){
  return new Promise((resolve,reject)=>{
    const js=document.createElement('script');
    js.src=engineBase+'.js';
    js.onload=resolve;
    js.onerror=()=>reject(Error('网页引擎未加载，请重新进入。'));
    document.head.append(js);
  });
}
async function play(){
  initLuckControls(canvas);
  let mounted=false;
  const engine=new window.Engine({
    canvas,canvasResizePolicy:0,locale:'zh_CN',persistentPaths:[],
    onExit(code){
      ready=false;
      if(code)stop('请重新进入以恢复游戏。');
      else cloud.close().then(()=>location.assign('../games.html'),e=>stop(e.message));
    },
    onPrintError:line=>console.warn(line)
  });
  // Feed the verified in-memory module into the same Godot template as Brotato.
  const response=new Response(assets.wasm,{headers:{'Content-Type':'application/wasm'}});
  const runtime=await window.Godot(engine.config.getModuleConfig(engineBase,response));
  await runtime.initFS([]);
  engine.rtenv=runtime;
  engine.init=()=>Promise.resolve();
  fs=runtime.FS;
  fs.mkdirTree('/tracks');
  fs.mkdirTree('/userfs/logs');
  cloud.attachFS(fs,pause=>{if(ready&&!failed)window.luckCheckpoint?.(pause);});
  fs.writeFile('/game.pck',assets.game,{canOwn:true});
  assets.wasm=assets.game=null;
  window.luckTrack=name=>assets.prefer(name);
  window.luckReady=()=>{
    if(mounted||failed)return;
    mounted=ready=true;
    cloud.start();
    if(panel.open)window.luckCheckpoint?.(true);
    background();
  };
  $('intro').hidden=true;
  board.hidden=false;
  fit();
  await engine.start({args:['--main-pack','/game.pck']});
  canvas.focus();
}
$('start').onclick=async()=>{
  if(failed){location.reload();return;}
  $('start').disabled=true;
  $('start').textContent='读取存档…';
  try{
    navigator.storage?.persist?.().catch(()=>{});
    cloud=await prepareLuckCloud({onStatus});
    await script();
    if(!window.Engine.isWebGLAvailable(1))throw Error('无法开启图形加速，请检查浏览器设置。');
    $('start').textContent='准备开局…';
    assets=await prepare({onStart,onMusic,onQuota:()=>warning('浏览器未能保留全部资源，下次可能需要补下载。')});
    $('start').textContent='正在启动…';
    await play();
  }catch(e){
    failed=true;
    if(!board.hidden)stop(e.message);
    else{
      $('start').textContent='重新进入';
      $('start').disabled=false;
      $('loading').hidden=true;
      $('note').textContent=e.message||'无法启动，请联网后重试。';
    }
    cloud?.close().catch(()=>{});
  }
};
function identity(){
  const a=window.PetAccount;
  $('identity').textContent=$('owner').textContent=a?.session?
    (a.profile?.nickname||a.session.user.username)+' · 账号云存档':'游客 · 进度仅存本机';
  $('login').hidden=!!a?.session;
  $('sync').textContent=a?.session?'立即同步':'立即保存';
}
identity();
window.PetAccount?.ready.then(identity);
$('start').disabled=false;
$('note').textContent='开局约 '+mb(first)+' MB · 音乐后台下载';
async function offline(){
  const reg=await navigator.serviceWorker.register('./offline-sw.js');
  const worker=reg.installing;
  worker?.addEventListener('statechange',()=>{if(worker.state==='redundant'&&!reg.active)offlineWarning();});
}
function offlineWarning(){warning('浏览器未保留启动页，下次进入需要联网。');}
offline().catch(offlineWarning);
