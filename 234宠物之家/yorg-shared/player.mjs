import {prepareCloud} from './cloud.mjs';
import {setupCache} from './download.mjs';

const id = document.documentElement.dataset.game;
const $ = id => document.getElementById(id);
const frame = $('frame'), panel = $('panel');
const mb = n => (n / 1e6).toFixed(1);
let cache, cloud, state, caching, active=false, fatal=false, cacheAlert=false;
const saveAlert = () => ['error','conflict','stale'].includes(state);
const warn = () => $('status').classList.toggle('warn',cacheAlert||saveAlert()||state==='offline');
function checkpoint(pause) {
  if (active && !fatal) return frame.contentWindow?.yorgCheckpoint?.(pause);
}
function show(kind) {
  for(const name of ['guide','details','fatal']) $(name).hidden=name!==kind;
  $('title').textContent={guide:'玩法指南',details:'存档与下载',fatal:'游戏已停止'}[kind];
  if (!panel.open) {
    panel.showModal();
    if (cloud && !fatal) cloud.flush(true).catch(saveError);
  }
  panel.scrollTop=0;
}
function onStatus(message,code) {
  const changed=code!==state;
  state=code;
  $('save-state').textContent=message;
  $('status').title=message;
  warn();
  if (changed && active && !fatal && saveAlert()) show('details');
}
function saveError(error) {
  if(!saveAlert()) onStatus(error.message,'error');
}
document.querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>show('guide'));
$('status').onclick=()=>show('details');
$('close').onclick=()=>panel.close();
panel.oncancel=e=>{ if(fatal)e.preventDefault(); };
panel.onclose=()=>{ if(active) frame.contentWindow?.focus(); };
$('save').onclick=async()=>{
  $('save').disabled=true;
  try { await cloud.flush(true); } catch(e) { saveError(e); }
  finally { $('save').disabled=false; }
};
$('full').hidden = !document.fullscreenEnabled;
$('full').onclick=async()=>{
  try {
    if(document.fullscreenElement) await document.exitFullscreen();
    else {
      await $('player').requestFullscreen();
      if(matchMedia('(pointer:coarse)').matches) await screen.orientation?.lock?.('landscape').catch(()=>{});
    }
  } catch { alert('浏览器暂时不支持全屏，可以转动手机横屏游玩。'); }
  frame.contentWindow?.focus();
};
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'还原':'全屏';});
window.yorgExit=$('leave').onclick=async()=>{
  if($('leave').disabled)return;
  $('leave').disabled=true;
  try {
    await cloud.flush(true);
    if(saveAlert()) throw Error($('save-state').textContent);
    if(['offline','pending'].includes(state)&&!confirm('本机进度还没同步到云端，现在返回大厅吗？'))return;
    await cloud.close();
    location.assign('../games.html');
  } catch(e) { if(confirm(e.message+'。仍要返回大厅吗？'))location.assign('../games.html'); }
  finally { $('leave').disabled=false; }
};
window.yorgError=message=>{
  fatal=true;
  $('close').hidden=true;
  $('error').textContent=message;
  show('fatal');
};
$('restart').onclick=()=>location.reload();
addEventListener('pageshow',e=>{ if(e.persisted && cloud) location.reload(); });

function noCache() {
  cacheAlert=true;
  warn();
  $('download').hidden=true;
  $('cache-state').textContent='浏览器未能保留所有资源。下次进入可能需要联网补下载。';
}
function progress({stage,size,cached,total,canStore}) {
  if(!canStore) return noCache();
  const boot=stage==='boot';
  const meter=$(boot?'progress':'download');
  meter.hidden=total===size;
  meter.value=total?size/total:1;
  const fraction=mb(size)+' / '+mb(total)+' MB';
  if(boot) {
    $('message').textContent='开局资源 '+fraction+(cached?' · 复用 '+mb(cached)+' MB':'');
  } else {
    $('cache-state').textContent=total===size?'游戏资源已缓存，可离线重开。':'后续资源 '+fraction;
  }
}
function background(){
  if(!cache || caching || fatal)return;
  $('retry').hidden=true;
  cacheAlert=false;
  warn();
  caching=cache.prime('background',progress).catch(()=>{
    $('cache-state').textContent='有些资源还没下完。恢复网络后可从已缓存的位置继续。';
    $('retry').hidden=false;
    cacheAlert=true;warn();
    caching=null;
  });
}
$('retry').onclick=background;
addEventListener('online',()=>{if(!$('retry').hidden)background();});
window.yorgReady=()=>{if(active)background();};
frame.addEventListener('load',()=>{
  if(!active || !frame.contentDocument?.body) return;
  if(!frame.contentDocument.querySelector('script')){
    window.yorgError('游戏文件未载入，请联网后重新进入。');return;
  }
  // Some menu transitions (e.g. returning directly to a save) skip the initial title.
  setTimeout(background,10000);
});

const prepared=setupCache().catch(()=>null);
prepared.then(resource=>{
  if(resource && !$('start').disabled && !retry) {
    $('message').textContent='开局约 '+mb(resource.opening)+' MB，其余边玩边下载。';
  }
});
let retry=false;
$('start').onclick=async()=>{
  if(retry){ location.reload();return; }
  $('start').disabled=true;
  $('start').textContent='读取存档…';
  try {
    navigator.storage?.persist?.().catch(()=>{});
    cloud=await prepareCloud(id,{onStatus,checkpoint});
    window.yorgCloud=cloud;
    $('start').textContent='准备开局…';
    cache=await prepared;
    if(cache)await cache.prime('boot',progress);
    else noCache();
    $('intro').hidden=true;
    $('board').hidden=false;
    active=true;
    frame.src='./game/';
    frame.focus();
  } catch(e) {
    $('start').textContent='重新进入';
    $('progress').hidden=true;
    $('message').textContent=e.message||'启动失败，请刷新重试。';
    $('start').disabled=false;
    retry=true;
    cloud?.close().catch(()=>{});
  }
};
function identity(){
  const user=window.PetAccount?.session?.user;
  const message=user?(window.PetAccount.profile?.nickname||user.username)+' · 账号云存档':'游客 · 进度仅存本机';
  $('user').textContent=$('owner').textContent=message;
  $('login').hidden=!!user;
}
identity();
window.PetAccount?.ready.then(identity);
$('start').disabled=false;
