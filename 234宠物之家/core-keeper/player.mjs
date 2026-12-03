import files from './manifest.mjs';
import {openCkCloud} from './cloud.mjs';
import {initCoreInput} from './controls.mjs';
import {installCkAudio} from './audio.mjs';
import {installCkStorage} from './storage.mjs';

const $=id=>document.getElementById(id);
const canvas=$('screen'),view=$('view'),panel=$('menu');
const mb=n=>(n/1e6).toFixed(1);
const first=Object.values(files).flat().reduce((a,[,size])=>a+size,0);
const account=window.PetAccount;
let instance,cloud,sound,controls,saveStatus,fatal=false,paused=false;
const bad=()=>['conflict','stale','error'].includes(saveStatus);
const attention=()=>$('open').classList.toggle('attention',bad()||saveStatus==='offline'||!$('warn').hidden||!$('retry').hidden);
function warning(s){
  $('warn').textContent=s;$('warn').hidden=false;attention();
}
function pause(){
  const stop=panel.open||document.hidden;
  if(!instance||stop===paused)return;
  paused=stop;
  controls?.setEnabled(!stop);
  if(stop)instance.Module.pauseMainLoop?.();
  else instance.Module.resumeMainLoop?.();
}
document.addEventListener('visibilitychange',pause);
window.addEventListener('pageshow',e=>{if(e.persisted&&cloud)location.reload();});
function show(){
  $('details').hidden=fatal||!instance;
  $('guide').hidden=fatal;
  $('failure').hidden=!fatal;
  $('close').hidden=fatal;
  $('title').textContent=fatal?'游戏已停止':instance?'存档与操作':'操作指南';
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  pause();
}
$('open').onclick=$('help').onclick=show;
$('close').onclick=()=>panel.close();
panel.oncancel=e=>{if(fatal)e.preventDefault();};
panel.onclose=()=>{pause();if(instance)canvas.focus();};
function status(message,state){
  const change=saveStatus!==state;
  saveStatus=state;
  $('saved').textContent=message;
  attention();
  if(instance&&change&&bad()&&!fatal)show();
}
$('sync').onclick=async()=>{
  $('sync').disabled=true;
  try{await cloud.flush();}catch(e){if(!bad())status(e.message,'error');}
  finally{$('sync').disabled=false;}
};
async function backup(previous){
  try{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(await cloud.exportBackup(previous));
    a.download='core-keeper-'+(previous?'previous-':'')+Date.now()+'.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  }catch(e){alert(e.message);}
}
$('backup').onclick=()=>backup(false);
$('previous').onclick=()=>backup(true);
$('leave').onclick=async()=>{
  if(!confirm('请先在游戏中保存并退出，否则最近的进度可能丢失。现在返回大厅吗？'))return;
  try{
    await cloud.flush();
    if(bad())throw Error($('saved').textContent);
    if(['pending','offline'].includes(saveStatus)&&!confirm('进度已存本机，暂未同步。仍然退出？'))return;
    await cloud.close();
  }catch(e){if(!confirm(e.message+'。仍要离开吗？'))return;}
  location.assign('../games.html');
};
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else{
      await $('stage').requestFullscreen();
      if(matchMedia('(pointer:coarse)').matches)await window.screen.orientation?.lock?.('landscape').catch(()=>{});
    }
    panel.close();
  }catch{alert('当前浏览器暂时不能全屏，试试横屏。');}
};
document.addEventListener('fullscreenchange',()=>$('full').textContent=document.fullscreenElement?'退出全屏':'全屏');
$('reload').onclick=()=>location.reload();
function fail(message){
  if(fatal)return;
  fatal=true;$('reason').textContent=message;show();
}
canvas.addEventListener('webglcontextlost',()=>fail('图形加速已中断，请关闭其他页面后重新进入。'));
for(const name of ['contextmenu','selectstart','dragstart'])view.addEventListener(name,e=>e.preventDefault());
function identity(){
  const owner=account?.session?(account.profile?.nickname||account.session.user.username)+' · 京东云存档':'游客 · 进度仅存本机';
  $('owner').textContent=$('identity').textContent=owner;
  $('login').hidden=!!account?.session;
  $('sync').textContent=account?.session?'同步已存进度':'备存本机进度';
}
identity();account?.ready.then(identity);
function quota(){warning('浏览器存储空间不足，部分资源下次可能需要重新下载。');}
function audioProgress({loaded:done,total,cacheError,background,lastError}){
  $('audio').value=done/total;
  $('audio').hidden=done===total;
  $('sound').textContent=done===total?'全部配乐与音效已就绪。':mb(done)+' / '+mb(total)+' MB · '+(background?'游戏中继续下载':'只下载用到的声音');
  if(done===total){$('retry').hidden=true;attention();}
  if(cacheError)quota();
  if(lastError&&!background&&done<total&&$('prefetch').checked)audioError();
}
function audioError(){
  $('sound').textContent='有些声音暂未载入，可以继续游玩。';
  $('retry').hidden=false;attention();
}
function background(enabled){
  $('retry').hidden=true;attention();
  $('prefetch-live').checked=$('prefetch').checked=enabled;
  try{localStorage.setItem('pet234-ck-audio',String(enabled));}catch{}
  if(instance)sound.background(enabled);
}
$('retry').onclick=()=>background(true);
try{$('prefetch').checked=(localStorage.getItem('pet234-ck-audio')??String(!navigator.connection?.saveData))==='true';}catch{}
$('prefetch').onchange=$('prefetch-live').onchange=e=>background(e.target.checked);
async function prepare(){
  const worker=new Worker('./prepare.js');
  try{
    return await new Promise((resolve,reject)=>{
      worker.onerror=()=>reject(Error('资源解压未完成。请重新进入。'));
      worker.onmessage=({data:d})=>{
        if(d.error)reject(Error('开局文件未就绪，请检查网络。已下载的部分会保留。'+d.error));
        if(d.warning)quota();
        if(d.loaded){
          $('progress').value=d.loaded/first;
          $('note').textContent=mb(d.loaded)+' / '+mb(first)+' MB'+(d.cached?' · 复用 '+mb(d.cached)+' MB':'');
        }
        if(d.result)resolve(d.result);
      };
      worker.postMessage({files});
    });
  }finally{worker.terminate();}
}
function loader(){
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='./unity.js';
    script.onload=resolve;script.onerror=()=>reject(Error('网页引擎未加载，请联网重试。'));
    document.head.append(script);
  });
}
$('start').onclick=async()=>{
  const start=$('start'),urls={};
  start.disabled=true;$('help').disabled=true;
  try{
    if(!window.WebAssembly||!await navigator.gpu?.requestAdapter())throw Error('当前浏览器无法使用 WebGPU，生成世界需要这项功能。请开启浏览器图形加速，或在支持 WebGPU 的浏览器里打开。还没有下载游戏。');
    navigator.storage?.persist?.().catch(()=>{});
    sound=installCkAudio({bases:[location.hostname==='127.0.0.1'?'./audio/':'https://111.228.4.20/game-assets/core-keeper/audio/'],onProgress:audioProgress});
    audioProgress(sound.status());
    start.textContent='读取存档…';
    cloud=await openCkCloud({onStatus:status});
    cloud.hasConflictCopy().then(active=>$('previous').hidden=!active).catch(()=>{});
    start.textContent='准备开局…';
    $('progress').hidden=false;$('progress').value=0;
    await loader();
    for(const [k,blob] of Object.entries(await prepare()))urls[k]=URL.createObjectURL(blob);
    start.textContent='启动引擎…';$('progress').removeAttribute('value');
    view.hidden=false;view.style.visibility='hidden';
    controls=initCoreInput(canvas,view);
    const sample=controls.sample;
    let loadingWorld,loadingTimeout,savingUntil=0;
    const boot=$('boot');
    function phase(msg,world=false){
      boot.textContent=msg;boot.hidden=!msg;loadingWorld=!!msg&&world;
      clearTimeout(loadingTimeout);
      if(msg)loadingTimeout=setTimeout(()=>phase(''),180000);
    }
    controls.sample=(...args)=>{
      if((!loadingWorld||args[0])&&!boot.hidden&&performance.now()>=savingUntil)phase('');
      return sample(...args);
    };
    // Unity's JS_Log_Dump sends gameplay messages here separately from stdout.
    window.dump=text=>{
      if(text.startsWith('Adding data blocks'))phase('正在准备物品、角色和地形');
      if(text.startsWith('Added memory pools'))phase('');
      if(text.startsWith('ECSManager: converting authoring data for the server world.'))phase('正在准备世界 · 1 / 3',true);
      if(text.startsWith('ECSManager: converting authoring data for the client world.'))phase('正在准备角色 · 2 / 3',true);
      if(text.startsWith('ECSManager: initializing worlds.'))phase('正在绘制地图 · 3 / 3',true);
      if(text.startsWith('has loaded enough'))phase('');
      if(text.startsWith('LoadManager.ExitGame: Exiting from inGame')){
        savingUntil=performance.now()+5000;
        phase('正在保存世界，请等到返回标题画面');
      }
    };
    // The PC settings otherwise put the canvas alone above the touch UI.
    canvas.requestFullscreen=()=>Promise.resolve();
    if(canvas.webkitRequestFullscreen)canvas.webkitRequestFullscreen=()=>{};
    installCkStorage();
    instance=await createUnityInstance(canvas,{
      ...urls,companyName:'Pugstorm',productName:'Core Keeper',productVersion:'1.3.1.1-93a1',
      devicePixelRatio:Math.min(devicePixelRatio,1.6,1440/Math.max(innerWidth,innerHeight)),
      showBanner:(message,kind)=>{console.warn(message);if(kind==='error')fail('游戏启动出错。请关闭其他页面后重试。');},
      onQuit:()=>{cloud.close().then(()=>location.assign('../games.html')).catch(e=>fail(e.message));}
    });
    if(fatal)return;
    $('intro').hidden=true;view.style.visibility='visible';canvas.focus();
    pause();background($('prefetch').checked);
  }catch(error){fail(error.message||String(error));}
  finally{for(const url of Object.values(urls))URL.revokeObjectURL(url);}
};
$('note').textContent='开局 '+mb(first)+' MB · 全部声音 185 MB · 需 WebGPU';
$('start').disabled=false;
function offlineWarning(){warning('浏览器未保留启动页。下次打开游戏可能需要联网。');}
async function offline(){
  const reg=await navigator.serviceWorker.register('./offline-sw.js');
  const w=reg.installing;
  w?.addEventListener('statechange',()=>{if(w.state==='redundant'&&!reg.active)offlineWarning();});
}
offline().catch(offlineWarning);
