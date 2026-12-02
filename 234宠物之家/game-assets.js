(() => {
  if (!('serviceWorker' in navigator)) return;
  addEventListener('pointerdown', async () => {
    try {
      if (!navigator.storage?.persist || localStorage.getItem('pet234:requested-game-storage')) return;
      localStorage.setItem('pet234:requested-game-storage','1');
      if (!await navigator.storage.persisted()) await navigator.storage.persist();
    } catch {}
  },{once:true,passive:true});
  const script = document.currentScript;
  const scope = new URL('./', location.href);
  const worker = new URL('game-assets-sw.js', script.src);
  worker.searchParams.set('game', scope.pathname.split('/').filter(Boolean).pop());
  const registration = navigator.serviceWorker.register(worker, {scope:scope.href, updateViaCache:'none'});
  registration.then(async () => {
    const reg = await navigator.serviceWorker.ready;
    function fill() {
      if (document.hidden || navigator.connection?.saveData) return;
      if (script.dataset.signedIn && !window.PetAccount?.session) return;
      const ready = script.dataset.ready;
      if (ready && !document.querySelector(ready)) { setTimeout(fill, 1500); return; }
      const used = [location.href, ...performance.getEntriesByType('resource').map(entry=>entry.name)];
      for (const frame of document.querySelectorAll('iframe')) {
        try {
          const view=frame.contentWindow;
          used.push(view.location.href,...view.performance.getEntriesByType('resource').map(entry=>entry.name));
        } catch { /* Cross-origin resources stay outside this game's cache. */ }
      }
      reg.active?.postMessage({type:'fill-game', used});
    }
    const idle = () => setTimeout(fill, 1200);
    if (document.readyState === 'complete') idle();
    else addEventListener('load', idle, {once:true});
    document.addEventListener('visibilitychange', () => { if (!document.hidden) idle(); });
    addEventListener('online', idle);
  }).catch(() => {});
})();
