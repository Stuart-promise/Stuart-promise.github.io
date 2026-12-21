(() => {
  const editable = 'input:not([type]),input:is([type="text"],[type="search"],[type="email"],[type="url"],[type="password"],[type="number"],[type="tel"]),textarea,select,[contenteditable]:not([contenteditable="false"])';
  let touchAt = -Infinity;
  addEventListener('touchstart', () => { touchAt = performance.now(); }, {capture:true, passive:true});
  function gameSurface(event) {
    return (event.pointerType === 'touch' || performance.now() - touchAt < 1500 || matchMedia('(pointer:coarse)').matches)
      && event.composedPath().some(node => node instanceof Element && node.matches('game-key,canvas,[data-act],[data-action],[data-key],.stick'))
      && !event.composedPath().some(node => node instanceof Element && node.matches(editable));
  }
  for (const type of ['contextmenu','selectstart']) {
    document.addEventListener(type, event => { if (gameSurface(event)) event.preventDefault(); }, true);
  }
  document.addEventListener('dragstart', event => {
    if (event.target instanceof HTMLImageElement && gameSurface(event)) event.preventDefault();
  }, true);
})();
