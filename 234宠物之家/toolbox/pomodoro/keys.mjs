// Canvas virtual key renderer for Study Pomodoro & Moodist Ambient Mixer
// Follows 234宠物之家全站 Canvas 虚拟按键规范 (pure Canvas controls, zero native DOM buttons).

const ICONS = {
  play: 'M7 5.5L19.5 12L7 18.5Z',
  pause: 'M7 5.5H10.5V18.5H7ZM13.5 5.5H17V18.5H13.5Z',
  reset: 'M18.5 9A7 7 0 1 0 19 14M18.5 4.5V9H14',
  skip: 'M6 6L14 12L6 18ZM16 6V18',
  shuffle: 'M4 7h4l8 10h4M20 7h-4l-2.5 3.1M10.5 13.9L8 17H4M17 4l3 3-3 3M17 14l3 3-3 3',
  clear: 'M5 7h14M9 7V4.5h6V7M7.5 7l.8 12.5h7.4L16.5 7',
  save: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6',
  volume: 'M4 10v4h4l5 4V6L8 10H4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12',
  mute: 'M4 10v4h4l5 4V6L8 10H4zM16 9l5 6M21 9l-5 6',
  nature: 'M12 3L6 12h4l-3 6h10l-3-6h4zM12 18v3',
  rain: 'M7 15a4 4 0 0 1 .6-7.9A5.5 5.5 0 0 1 18.3 9a3.5 3.5 0 0 1-.3 6H7zM9 18l-1 3M13 18l-1 3M17 18l-1 3',
  animals: 'M6 15c0-3.5 2.7-6 6-6s6 2.5 6 6-2 4.5-6 4.5S6 18.5 6 15zM7 7.5a1.5 1.5 0 1 0 0 .1zM11 5.5a1.5 1.5 0 1 0 0 .1zM15.5 6.5a1.5 1.5 0 1 0 0 .1zM18.5 10a1.5 1.5 0 1 0 0 .1z',
  urban: 'M4 20V8l5-3v15M9 20v-9l6-2v11M15 20V6l5 2v12',
  places: 'M4 11l8-6 8 6v9H4zM10 20v-5h4v5',
  transport: 'M6 5h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM6 12h14M8 18l-2 3M16 18l2 3',
  things: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
  noise: 'M3 12h2l2-5 3 10 3-8 2 5 2-2h4',
  binaural: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14a2 2 0 0 0 2 2h1v-5H6a2 2 0 0 0-2 2zM20 14a2 2 0 0 1-2 2h-1v-5h1a2 2 0 0 1 2 2z'
};

const FONT = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
const painters = new Map();
const ro = typeof ResizeObserver !== 'undefined'
  ? new ResizeObserver(entries => {
      for (const e of entries) {
        const fn = painters.get(e.target);
        if (fn) fn();
      }
    })
  : null;

let guardsReady = false;
function ensureGuards() {
  if (guardsReady) return;
  guardsReady = true;
  for (const evt of ['contextmenu', 'selectstart', 'dragstart']) {
    document.addEventListener(evt, e => {
      if (e.target instanceof Element && e.target.closest('canvas.pm-key')) {
        e.preventDefault();
      }
    }, true);
  }
}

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

function drawIcon(ctx, name, cx, cy, size, color) {
  const path = ICONS[name];
  if (!path) return;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(size / 24, size / 24);
  const p = new Path2D(path);
  if (name === 'play' || name === 'pause') {
    ctx.fillStyle = color;
    ctx.fill(p);
  } else {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(p);
  }
  ctx.restore();
}

export function createKey(opts, onAction) {
  ensureGuards();
  const state = {
    label: opts.label || '',
    sub: opts.sub || '',
    badge: opts.badge || '',
    icon: opts.icon || '',
    variant: opts.variant || 'subtle', // primary | rust | subtle | mode | chip | sound
    active: !!opts.active,
    loading: !!opts.loading,
    disabled: !!opts.disabled,
    pressed: false,
    hovered: false,
    focused: false,
    ariaLabel: opts.ariaLabel || opts.label || ''
  };

  const el = document.createElement('canvas');
  el.className = `pm-key pm-key-${state.variant}${opts.className ? ' ' + opts.className : ''}`;
  if (opts.id) el.id = opts.id;
  el.setAttribute('role', 'button');
  el.tabIndex = state.disabled ? -1 : 0;

  function syncAttrs() {
    el.setAttribute('aria-label', state.ariaLabel || state.label);
    el.dataset.label = state.label;
    el.tabIndex = state.disabled ? -1 : 0;
    if (state.disabled) el.setAttribute('aria-disabled', 'true');
    else el.removeAttribute('aria-disabled');
    if (state.variant === 'mode' || state.variant === 'chip' || state.variant === 'sound') {
      el.setAttribute('aria-pressed', String(state.active));
    }
    el.classList.toggle('is-active', state.active);
    el.classList.toggle('is-pressed', state.pressed);
  }

  function paint() {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(3, Math.max(1.5, window.devicePixelRatio || 1));
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (el.width !== pw || el.height !== ph) {
      el.width = pw;
      el.height = ph;
    }
    const ctx = el.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(pw / w, 0, 0, ph / h, 0, 0);
    ctx.clearRect(0, 0, w, h);

    if (state.disabled) ctx.globalAlpha = 0.48;
    const dy = state.pressed && !state.disabled ? 1 : 0;

    if (state.variant === 'sound') {
      // Ambient sound toggle tile
      const bg = state.active
        ? (state.pressed ? '#124e3e' : '#176550')
        : (state.pressed ? '#e6eee7' : state.hovered ? '#eff5ee' : '#fffdf8');
      const border = state.focused
        ? '#d99832'
        : state.active ? '#114d3d' : (state.hovered ? '#95b2a7' : '#d8dfd3');
      roundRect(ctx, 1, 1, w - 2, h - 2, 13);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = state.focused ? 2.2 : (state.active ? 1.5 : 1);
      ctx.stroke();

      const fg = state.active ? '#ffffff' : '#183f37';
      const subFg = state.active ? 'rgba(255,255,255,0.82)' : '#5f776e';

      // Left icon circle
      const icx = 24, icy = h / 2 + dy;
      ctx.beginPath();
      ctx.arc(icx, icy, 14, 0, Math.PI * 2);
      ctx.fillStyle = state.active ? 'rgba(255,255,255,0.18)' : 'rgba(23,101,80,0.09)';
      ctx.fill();
      drawIcon(ctx, state.icon || 'noise', icx, icy, 16, fg);

      // Right volume badge or status dot
      const rightPad = state.badge ? 46 : 12;
      const tx = 46;
      const avail = Math.max(30, w - tx - rightPad);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = fg;
      ctx.font = `650 14px ${FONT}`;
      ctx.fillText(state.label, tx, (state.sub ? h * 0.37 : h * 0.5) + dy, avail);

      if (state.sub) {
        ctx.fillStyle = subFg;
        ctx.font = `400 11.5px ${FONT}`;
        ctx.fillText(state.loading ? '加载中…' : state.sub, tx, h * 0.71 + dy, avail);
      }

      if (state.badge) {
        ctx.textAlign = 'right';
        ctx.fillStyle = state.active ? '#d8f8e8' : '#738b82';
        ctx.font = `700 12px ${FONT}`;
        ctx.fillText(state.badge, w - 12, h / 2 + dy);
      }
      ctx.globalAlpha = 1;
      return;
    }

    // Standard button variants aligned to studio.css warm palette
    let bg = '#fffefa';
    let border = '#ced9cf';
    let fg = '#183f37';
    let radius = 11;

    if (state.variant === 'primary' || ((state.variant === 'mode' || state.variant === 'chip') && state.active)) {
      bg = state.pressed ? '#0e4235' : state.hovered ? '#135443' : '#176550';
      border = '#176550';
      fg = '#ffffff';
    } else if (state.variant === 'rust') {
      bg = state.pressed ? '#8c3621' : state.hovered ? '#a84229' : '#c05035';
      border = '#c05035';
      fg = '#ffffff';
    } else {
      bg = state.pressed ? '#e2ece3' : state.hovered ? '#edf3eb' : '#fffefa';
      border = state.hovered ? '#95b2a7' : '#ced9cf';
      fg = '#183f37';
    }

    if (state.variant === 'chip') radius = 999;

    roundRect(ctx, 1, 1, w - 2, h - 2, radius);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = state.focused ? '#d99832' : border;
    ctx.lineWidth = state.focused ? 2.4 : 1.1;
    ctx.stroke();

    const fontSize = state.variant === 'chip' ? 13 : 14.5;
    const weight = state.variant === 'primary' || state.variant === 'rust' || state.active ? '650' : '600';
    ctx.font = `${weight} ${fontSize}px ${FONT}`;
    ctx.fillStyle = fg;
    ctx.textBaseline = 'middle';

    const cy = h / 2 + dy;
    if (state.icon && state.label) {
      const iconSize = 15;
      const tw = Math.min(w - 30, ctx.measureText(state.label).width);
      const startX = Math.max(9, (w - (iconSize + 6 + tw)) / 2);
      drawIcon(ctx, state.icon, startX + iconSize / 2, cy, iconSize, fg);
      ctx.textAlign = 'left';
      ctx.fillText(state.label, startX + iconSize + 6, cy + 0.5, Math.max(16, w - startX - iconSize - 12));
    } else if (state.icon) {
      drawIcon(ctx, state.icon, w / 2, cy, 17, fg);
    } else {
      ctx.textAlign = 'center';
      ctx.fillText(state.label, w / 2, cy + 0.5, w - 12);
    }
    ctx.globalAlpha = 1;
  }

  const pointers = new Map();
  let skipClickUntil = 0;

  el.addEventListener('pointerenter', () => { state.hovered = true; paint(); });
  el.addEventListener('pointerleave', () => {
    state.hovered = false;
    if (pointers.size === 0) state.pressed = false;
    syncAttrs();
    paint();
  });
  el.addEventListener('pointerdown', e => {
    if (state.disabled) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { el.setPointerCapture(e.pointerId); } catch {}
    state.pressed = true;
    syncAttrs();
    paint();
  });

  const endPointer = (e, trigger) => {
    const start = pointers.get(e.pointerId);
    if (!start) return;
    pointers.delete(e.pointerId);
    if (pointers.size === 0) state.pressed = false;
    syncAttrs();
    paint();
    if (trigger && !state.disabled) {
      const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      skipClickUntil = performance.now() + 450;
      if (moved < 14 && typeof onAction === 'function') onAction(e);
    }
  };

  el.addEventListener('pointerup', e => endPointer(e, true));
  el.addEventListener('pointercancel', e => endPointer(e, false));
  el.addEventListener('lostpointercapture', e => endPointer(e, false));
  el.addEventListener('focus', () => { state.focused = true; paint(); });
  el.addEventListener('blur', () => {
    pointers.clear();
    state.focused = false;
    state.pressed = false;
    syncAttrs();
    paint();
  });
  el.addEventListener('click', e => {
    if (state.disabled || performance.now() < skipClickUntil) return;
    if (typeof onAction === 'function') onAction(e);
  });
  el.addEventListener('keydown', e => {
    if (state.disabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) {
        state.pressed = true;
        syncAttrs();
        paint();
        el._kd = e.key;
      }
    }
  });
  el.addEventListener('keyup', e => {
    if (el._kd && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      e.stopPropagation();
      el._kd = null;
      state.pressed = false;
      syncAttrs();
      paint();
      if (!state.disabled && typeof onAction === 'function') onAction(e);
    }
  });

  el.update = patch => {
    Object.assign(state, patch);
    syncAttrs();
    paint();
  };

  painters.set(el, paint);
  if (ro) ro.observe(el);
  syncAttrs();
  requestAnimationFrame(paint);
  return el;
}
