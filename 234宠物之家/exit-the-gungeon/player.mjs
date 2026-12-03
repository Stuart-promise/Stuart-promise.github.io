import files from './manifest.mjs';
import {openXtgCloud} from './cloud.mjs';
import {initXtgInput} from './controls.mjs';
import {initAudio,audioSize} from './audio.mjs';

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
  if(stop){controls?.releaseAll();instance.Module.pauseMainLoop();}
  else instance.Module.resumeMainLoop();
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
$('leave').onclick=async()=>{
  if(!confirm('返回大厅会结束当前战斗。确定退出吗？'))return;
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
  $('sync').textContent=account?.session?'立即同步':'立即保存';
}
identity();account?.ready.then(identity);
function quota(){warning('浏览器存储空间不足，部分资源下次可能需要重新下载。');}
function audioProgress(done,total){
  $('audio').value=done/total;
  $('audio').hidden=done===total;
  $('sound').textContent=done===total?'全部配乐与音效已就绪。':mb(done)+' / '+mb(total)+' MB · 游戏中继续下载';
  if(done===total){$('retry').hidden=true;attention();}
}
function audioError(){
  $('sound').textContent='有些声音暂未载入，可以继续游玩。';
  $('retry').hidden=false;attention();
}
function background(){
  $('retry').hidden=true;attention();
  sound.background().catch(audioError);
}
$('retry').onclick=background;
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
    if(!window.WebAssembly||!window.WebGL2RenderingContext)throw Error('请使用支持 WebGL 2 的浏览器并开启图形加速。');
    navigator.storage?.persist?.().catch(()=>{});
    sound=initAudio({base:'https://111.228.4.20/game-assets/exit-the-gungeon/audio/',
      onQuota:quota,onError:audioError,onProgress:audioProgress});
    sound.activate();audioProgress(0,audioSize);
    start.textContent='读取存档…';
    cloud=await openXtgCloud({onStatus:status});
    start.textContent='准备开局…';
    $('progress').hidden=false;$('progress').value=0;
    await loader();
    for(const [k,blob] of Object.entries(await prepare()))urls[k]=URL.createObjectURL(blob);
    start.textContent='启动引擎…';$('progress').removeAttribute('value');
    view.hidden=false;view.style.visibility='hidden';
    controls=initXtgInput(canvas,view);
    instance=await createUnityInstance(canvas,{
      ...urls,companyName:'Dodge Roll',productName:'Exit the Gungeon',productVersion:'2.1.3',
      devicePixelRatio:Math.min(devicePixelRatio,1.75,Math.max(1,1600/Math.max(innerWidth,innerHeight))),
      showBanner:(message,kind)=>{console.warn(message);if(kind==='error')fail('游戏启动出错。请关闭其他页面后重试。');},
      onQuit:()=>{cloud.close(false).then(()=>location.assign('../games.html')).catch(e=>fail(e.message));}
    });
    if(fatal)return;
    cloud.attach(instance);
    $('intro').hidden=true;view.style.visibility='visible';canvas.focus();
    pause();background();
  }catch(error){fail(error.message||String(error));}
  finally{for(const url of Object.values(urls))URL.revokeObjectURL(url);}
};
$('note').textContent='开局约 '+mb(first)+' MB · 声音边玩边下载';
$('start').disabled=false;
function offlineWarning(){warning('浏览器未保留启动页。下次打开游戏可能需要联网。');}
async function offline(){
  const reg=await navigator.serviceWorker.register('./offline-sw.js');
  const w=reg.installing;
  w?.addEventListener('statechange',()=>{if(w.state==='redundant'&&!reg.active)offlineWarning();});
}
offline().catch(offlineWarning);
