const sw = navigator.serviceWorker;

// Wait for control of both launcher and child frame before looking up cached files.
export async function setupCache() {
  if (!sw) return null;
  const script = new URL('./offline-sw.js',location.href).href;
  const active = () => sw.controller?.scriptURL === script;
  if (!active()) {
    const registration = await sw.register(script,{updateViaCache:'none'});
    if (!active()) await new Promise((resolve,reject)=>{
      const worker=registration.installing;
      const timeout=setTimeout(check,12000,true);
      function check(expired) {
        if (!active() && expired!==true && worker?.state!=='redundant') return;
        clearTimeout(timeout);
        sw.removeEventListener('controllerchange',check);
        worker?.removeEventListener('statechange',check);
        if (active()) resolve(); else reject(Error('无法缓存游戏入口。'));
      }
      sw.addEventListener('controllerchange',check);
      worker?.addEventListener('statechange',check);
      check();
    });
  }
  const result=await fetch('./cache-plan');
  if (!result.ok) return null;
  const files=await result.json();
  const loaded=new Set();
  let canStore=true;
  async function prime(stage,onProgress) {
    const jobs=files.filter(([, ,tier])=>tier===stage);
    const total=jobs.reduce((sum,[,n])=>sum+n,0);
    let size=0,cached=0,error,next=0;
    function report(){ onProgress({stage,total,size,cached,canStore}); }
    report();
    async function runner(){
      while(!error && canStore && next<jobs.length) {
        const [file,n]=jobs[next++];
        try {
          let state='hit';
          if(!loaded.has(file)){
            const response=await fetch('./game/'+file+'?__yorg_cache='+stage);
            if(!response.ok) throw Error('有资源尚未下载完成，请联网后重试。');
            state=await response.text();
          }
          if(['stored','hit'].includes(state)) loaded.add(file);
          else canStore=false;
          size+=n;
          if(state==='hit') cached+=n;
          report();
        } catch(e){ error=e; }
      }
    }
    await Promise.all(Array.from({length:stage==='boot'?4:2},runner));
    if(error) throw error;
  }
  const opening = files.reduce((bytes,[,size,tier])=>bytes+(tier==='boot'?size:0),0);
  return {prime,opening};
}
