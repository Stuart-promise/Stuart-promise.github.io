// The native UI reads hover state before processing clicks. Move first,
// then let Godot render the hover before sending a single click.
export function initLuckControls(canvas) {
  let touch, click, pressed;
  const announcer = document.createElement('span');
  announcer.setAttribute('aria-live','polite');
  announcer.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);pointer-events:none';
  canvas.after(announcer);
  window.luckDescribe = message => {
    if (announcer.textContent !== message) announcer.textContent = message;
  };
  const focus = () => canvas.focus({preventScroll: true});
  const send = (type, pos, down = false, secondary = false) => canvas.dispatchEvent(new MouseEvent(type, {
    clientX: pos.clientX, clientY: pos.clientY, bubbles: true, cancelable: true,
    view: window, button: secondary ? 2 : 0, buttons: down ? (secondary ? 2 : 1) : 0
  }));
  function release() {
    if (pressed) send('mouseup', pressed);
    pressed = null;
  }
  function reset() {
    clearTimeout(click);
    release();
    touch = null;
  }
  function pause() {
    reset();
    window.setLuckPaused?.(true);
  }
  function resume() {
    if (!document.hidden && !document.getElementById('panel')?.open) window.setLuckPaused?.(false);
  }
  window.luckCheckpoint = shouldPause => { if (shouldPause) pause(); };
  window.addEventListener('blur', pause);
  window.addEventListener('focus', resume);
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : resume());
  canvas.addEventListener('pointerdown', resume, true);
  canvas.addEventListener('keydown', resume, true);
  for (const type of ['contextmenu', 'selectstart', 'dragstart']) {
    canvas.addEventListener(type, e => e.preventDefault());
  }
  Object.assign(canvas.style, {
    touchAction:'none', userSelect:'none', webkitUserSelect:'none', webkitTouchCallout:'none'
  });
  function onTouch(e) {
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.type === 'touchstart') {
      if (touch) {
        // Hold an item, then tap with another finger to enable/disable it.
        if (!touch.mode && performance.now() - touch.since >= 350) {
          touch.mode = 'secondary';
          send('mousedown', touch.start, true, true);
          send('mouseup', touch.start, false, true);
        }
        return;
      }
      reset();
      focus();
      resume();
      touch = {start:e.changedTouches[0], since:performance.now()};
      send('mousemove', touch.start);
      return;
    }
    if (!touch) return;
    const pos = Array.from(e.changedTouches).find(p => p.identifier === touch.start.identifier);
    if (!pos) return;
    const elapsed = performance.now() - touch.since;
    if (e.type === 'touchcancel') return reset();
    if (e.type === 'touchmove') {
      const dx = Math.abs(touch.start.clientX-pos.clientX);
      const dy = Math.abs(touch.start.clientY-pos.clientY);
      if (!touch.mode && Math.max(dx,dy) > 8) {
        const rect = canvas.getBoundingClientRect();
        if (elapsed >= 350) touch.mode = 'hover';
        else if (dy > dx && touch.start.clientX < rect.right - rect.width * 0.05) {
          touch.mode = 'scroll';
          touch.last = touch.start.clientY;
        } else {
          touch.mode = 'drag';
          pressed = touch.start;
          send('mousedown', pressed, true);
        }
      }
      if (touch.mode === 'scroll' && Math.abs(touch.last-pos.clientY) >= 16) {
        canvas.dispatchEvent(new WheelEvent('wheel', {
          clientX:pos.clientX, clientY:pos.clientY, deltaY:touch.last-pos.clientY,
          bubbles:true, cancelable:true
        }));
        touch.last = pos.clientY;
      }
      if (pressed) pressed = pos;
      if (pressed || elapsed >= 350) send('mousemove', pos, !!pressed);
      return;
    }
    if (pressed) {
      release();
    } else if (!touch.mode && elapsed < 350) {
      const target = touch.start;
      click = setTimeout(() => {
        pressed = target;
        send('mousedown', target, true);
        click = setTimeout(release, 32);
      }, Math.max(0,65-elapsed));
    }
    touch = null;
  }
  for (const type of ['touchstart','touchmove','touchend','touchcancel']) {
    canvas.addEventListener(type, onTouch, {capture:true, passive:false});
  }
}
