(async function() {
  const $=id=>document.getElementById(id);
  const canvas=$('unity-canvas'),screen=canvas.parentElement;
  const touch=navigator.maxTouchPoints>0 || matchMedia('(pointer:coarse)').matches;
  if(touch) {
    // The original desktop options can reset the back buffer to 960x540
    // while Unity renders its viewport at the phone canvas's CSS dimensions.
    const size=()=>{
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(w && h && (canvas.width!==w || canvas.height!==h)) {canvas.width=w;canvas.height=h;}
    };
    new ResizeObserver(size).observe(canvas);
    new MutationObserver(size).observe(canvas,{attributes:true,attributeFilter:['width','height']});
    size();
  }
  const progress=(fraction,text)=>{
    const pct=Math.min(100,Math.floor(fraction*100));
    $('progress').style.width=pct+'%';$('percent').textContent=pct+'%';
    if(text)$('loading-title').textContent=text;
  };
  async function controller() {
    if(!navigator.serviceWorker)return false;
    try{
      const reg=await navigator.serviceWorker.register('./offline-worker.js');
      const expected=new URL('./offline-worker.js',location.href).href;
      if(navigator.serviceWorker.controller?.scriptURL===expected)return true;
      const w=reg.installing||reg.waiting||reg.active;
      if(!w)return false;
      if(!['activated','redundant'].includes(w.state))await new Promise(resolve=>w.addEventListener('statechange',()=>{
        if(['activated','redundant'].includes(w.state))resolve();
      }));
      return navigator.serviceWorker.controller?.scriptURL===expected;
    }catch{return false;}
  }
  async function background(game) {
    const label=$('cache-state');
    label.hidden=false;
    let delay=2500;
    for(;;){
      try{
        if(!game.canCache){label.textContent='设备缓存空间不足';return;}
        await game.background((n,total)=>label.textContent='后台缓存 '+Math.floor(n/total*100)+'%');
        label.textContent='游戏资源已缓存';
        return;
      }catch{
        if(!game.canCache){label.textContent='设备缓存空间不足';return;}
        label.textContent='缓存暂停 · 联网后继续';
        await new Promise(resolve=>{
          const resume=()=>{clearTimeout(timer);removeEventListener('online',resume);resolve();};
          const timer=setTimeout(resume,delay);
          addEventListener('online',resume,{once:true});
        });
        delay=Math.min(30000,delay*2);
      }
    }
  }
  try{
    const local=controller();
    const loader=new Promise((ok,fail)=>{
      const tag=document.createElement('script');tag.src=STOLEN_PLAYER.loader;tag.onload=ok;tag.onerror=fail;document.head.append(tag);
    });
    const state=(async()=>{await PetAccount.ready;return PetGameCloud.prepare();})();
    let store;
    if(await local){
      store=await openStolenStore(new URL('./',location.href));
      $('cache-message').textContent='已完成的片段会保存在此设备。';
      await store.prepare((n,total)=>{
        progress(n/total*.85,'正在准备店铺');
        $('message').textContent='开店所需资源 '+Math.ceil(n/1e6)+' / '+Math.ceil(total/1e6)+' MB';
      });
    }else{
      $('message').textContent='正在准备设备兼容资源包。';
      await installGamePayload('payload.b327b79285cc.json');
    }
    await loader;
    const game=await createUnityInstance(canvas,{
      pet234Database:await state,pet234Stream:store,
      pet234TouchScreen:touch?screen:null,devicePixelRatio:touch?1:window.devicePixelRatio,
      dataUrl:'Build/WebGL.data',frameworkUrl:STOLEN_PLAYER.framework,codeUrl:'Build/WebGL.wasm',
      streamingAssetsUrl:'StreamingAssets',companyName:'Probably Stolen',productName:'Probably Stolen',productVersion:'1.0',
      cacheControl:()=>'no-store',showBanner:(message,type)=>{
        if(type==='error'){$('unity-warning').textContent=message;console.error(message);}
      }
    },p=>progress(store ? .85+.15*p : p,'正在打开店铺'));
    $('loading').hidden=true;$('fullscreen').disabled=false;
    $('fullscreen').onclick=()=>{if(screen.requestFullscreen)screen.requestFullscreen().catch(()=>game.SetFullscreen(1));else game.SetFullscreen(1);};
    installShopTouch(canvas,$('touch-actions'));canvas.focus({preventScroll:true});
    if(store)void background(store);
  }catch(error){
    console.error(error);$('message').textContent='暂时无法打开店铺。'+(error?.message||String(error));
    $('retry').hidden=false;$('retry').onclick=()=>location.reload();
  }
})();
