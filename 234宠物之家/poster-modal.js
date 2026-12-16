(() => {
  'use strict';

  const STORAGE_KEY = 'pet234:daily-poster-day';
  const POSTER_SRC = './portal-assets/site-poster.webp?v=poster1';
  const FONT = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';

  const params = new URLSearchParams(location.search);
  if (/^[0-9]{6}$/.test(params.get('room') || '')) return;

  function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function readSeenDay() {
    try { return localStorage.getItem(STORAGE_KEY) || ''; } catch { return ''; }
  }

  function writeSeenDay(day) {
    try { localStorage.setItem(STORAGE_KEY, day); } catch {}
  }

  const today = todayKey();
  const forceShow = params.get('poster') === '1';
  if (!forceShow && readSeenDay() === today) return;

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function createPosterKey({ width, height, label, ariaLabel, variant }, onAction) {
    const state = { hovered: false, pressed: false, focused: false };
    const c = document.createElement('canvas');
    c.className = 'pm-poster-key';
    c.style.width = width + 'px';
    c.style.height = height + 'px';
    c.setAttribute('role', 'button');
    c.setAttribute('aria-label', ariaLabel || label);
    c.tabIndex = 0;

    function paint() {
      const dpr = Math.min(3, Math.max(1.5, window.devicePixelRatio || 1));
      const pw = Math.round(width * dpr);
      const ph = Math.round(height * dpr);
      if (c.width !== pw || c.height !== ph) {
        c.width = pw;
        c.height = ph;
      }
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(pw / width, 0, 0, ph / height, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const dy = state.pressed ? 1 : 0;
      if (variant === 'close') {
        const bg = state.pressed ? '#dce6df' : state.hovered ? '#ebf2ec' : '#f4f6f0';
        roundRect(ctx, 1, 1, width - 2, height - 2, width / 2);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.strokeStyle = state.focused ? '#d99832' : (state.hovered ? '#95b2a7' : '#d8dfd3');
        ctx.lineWidth = state.focused ? 2.2 : 1.1;
        ctx.stroke();

        const cx = width / 2, cy = height / 2 + dy * 0.5, arm = 5.5;
        ctx.strokeStyle = '#183f37';
        ctx.lineWidth = 2.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - arm, cy - arm);
        ctx.lineTo(cx + arm, cy + arm);
        ctx.moveTo(cx + arm, cy - arm);
        ctx.lineTo(cx - arm, cy + arm);
        ctx.stroke();
      } else {
        const bg = state.pressed ? '#0f4335' : state.hovered ? '#135443' : '#176550';
        roundRect(ctx, 1, 1, width - 2, height - 2, 11);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.strokeStyle = state.focused ? '#d99832' : '#176550';
        ctx.lineWidth = state.focused ? 2.4 : 1;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = `650 14.5px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, width / 2, height / 2 + dy + 0.5, width - 16);
      }
    }

    const pointers = new Map();
    let skipClickUntil = 0;

    c.addEventListener('pointerenter', () => { state.hovered = true; paint(); });
    c.addEventListener('pointerleave', () => {
      state.hovered = false;
      if (pointers.size === 0) state.pressed = false;
      paint();
    });
    c.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { c.setPointerCapture(e.pointerId); } catch {}
      state.pressed = true;
      paint();
    });
    const endPointer = (e, trigger) => {
      const start = pointers.get(e.pointerId);
      if (!start) return;
      pointers.delete(e.pointerId);
      if (pointers.size === 0) state.pressed = false;
      paint();
      if (trigger) {
        const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y);
        skipClickUntil = performance.now() + 450;
        if (moved < 14) onAction();
      }
    };
    c.addEventListener('pointerup', e => endPointer(e, true));
    c.addEventListener('pointercancel', e => endPointer(e, false));
    c.addEventListener('lostpointercapture', e => endPointer(e, false));
    c.addEventListener('focus', () => { state.focused = true; paint(); });
    c.addEventListener('blur', () => { pointers.clear(); state.focused = false; state.pressed = false; paint(); });
    c.addEventListener('click', () => {
      if (performance.now() < skipClickUntil) return;
      onAction();
    });
    c.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        if (!e.repeat) {
          state.pressed = true;
          paint();
          c._kd = e.key;
        }
      }
    });
    c.addEventListener('keyup', e => {
      if (c._kd && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        e.stopPropagation();
        c._kd = null;
        state.pressed = false;
        paint();
        onAction();
      }
    });
    for (const evt of ['contextmenu', 'selectstart', 'dragstart']) {
      c.addEventListener(evt, e => e.preventDefault());
    }

    requestAnimationFrame(paint);
    return c;
  }

  function showModal() {
    if (document.getElementById('pm-daily-poster')) return;
    writeSeenDay(today);

    const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const overlay = document.createElement('div');
    overlay.id = 'pm-daily-poster';
    overlay.className = 'pm-poster-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', '234宠物之家网站功能一览海报');

    const close = () => {
      document.removeEventListener('keydown', onKeyDown, true);
      overlay.remove();
      document.body.style.overflow = prevOverflow;
      if (prevFocus && prevFocus.isConnected) prevFocus.focus();
    };

    const onKeyDown = e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener('keydown', onKeyDown, true);

    overlay.addEventListener('click', e => {
      if (e.target === overlay) close();
    });

    const card = document.createElement('div');
    card.className = 'pm-poster-card';

    const head = document.createElement('div');
    head.className = 'pm-poster-head';
    const title = document.createElement('span');
    title.className = 'pm-poster-title';
    title.textContent = '🐾 234宠物之家 · 网站功能一览';
    const closeKey = createPosterKey({ width: 34, height: 34, ariaLabel: '关闭功能海报', variant: 'close' }, close);
    head.append(title, closeKey);

    const scroll = document.createElement('div');
    scroll.className = 'pm-poster-scroll';
    const img = document.createElement('img');
    img.className = 'pm-poster-img';
    img.src = POSTER_SRC;
    img.width = 1280;
    img.height = 2811;
    img.decoding = 'async';
    img.alt = '234宠物之家功能海报：学习空间15项功能、游戏大厅45款游戏、百宝箱5大工具含16项本地PDF工具及小院社区';
    scroll.append(img);

    const foot = document.createElement('div');
    foot.className = 'pm-poster-foot';
    const hint = document.createElement('span');
    hint.className = 'pm-poster-hint';
    hint.textContent = '上下滑动查看全部功能 · 每日仅弹出一次';
    const okKey = createPosterKey({ width: 126, height: 38, label: '进入小院', ariaLabel: '关闭海报并进入小院', variant: 'primary' }, close);
    foot.append(hint, okKey);

    card.append(head, scroll, foot);
    overlay.append(card);
    document.body.append(overlay);
    requestAnimationFrame(() => okKey.focus());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', showModal, { once: true });
  } else {
    showModal();
  }
})();
