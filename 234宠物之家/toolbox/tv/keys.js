// Canvas virtual key renderer for Online TV (234宠物之家全站 Canvas 虚拟按键规范)

const ICONS = {
  play: 'M7 5L20 12L7 19Z',
  prev: 'M15 6L9 12L15 18',
  next: 'M9 6L15 12L9 18',
  star: 'M12 3.2l2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6-4.3-4.2 6-.9z',
  copy: 'M9 9h10v11H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1',
  swap: 'M4 8h14m-4-4l4 4-4 4M20 16H6m4 4l-4-4 4-4',
  tv: 'M3 7h18v11H3zM8 21h8M12 18v3M9 3l3 4 3-4',
  backspace: 'M9 6h11v12H9l-5-6zM12 9.5l5 5M17 9.5l-5 5',
  check: 'M5 12.5L9.5 17L19 7.5'
};

const FONT = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
const observed = new Map();
const ro = typeof ResizeObserver !== 'undefined'
  ? new ResizeObserver(entries => {
      for (const entry of entries) {
        const painter = observed.get(entry.target);
        if (painter) painter();
      }
    })
  : null;

let docGuardsInstalled = false;
function installGuards() {
  if (docGuardsInstalled) return;
  docGuardsInstalled = true;
  for (const evt of ['contextmenu', 'selectstart', 'dragstart']) {
    document.addEventListener(evt, e => {
      if (e.target instanceof Element && e.target.closest('canvas.tv-key')) {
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

function drawIcon(ctx, name, cx, cy, size, color, filled = false) {
  const path = ICONS[name];
  if (!path) return;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(size / 24, size / 24);
  const p = new Path2D(path);
  if (filled || name === 'play') {
    ctx.fillStyle = color;
    ctx.fill(p);
  } else {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(p);
  }
  ctx.restore();
}

export function createKey(opts, onAction) {
  installGuards();
  const state = {
    label: opts.label || '',
    sub: opts.sub || '',
    badge: opts.badge || '',
    accent: opts.accent || '#22c55e',
    icon: opts.icon || '',
    variant: opts.variant || 'subtle', // primary | subtle | chip | num | star | channel
    active: !!opts.active,
    disabled: !!opts.disabled,
    pressed: false,
    hovered: false,
    focused: false,
    ariaLabel: opts.ariaLabel || opts.label || ''
  };

  const el = document.createElement('canvas');
  el.className = `tv-key tv-key-${state.variant}${opts.className ? ' ' + opts.className : ''}`;
  if (opts.id) el.id = opts.id;
  el.setAttribute('role', opts.role || 'button');
  el.tabIndex = state.disabled ? -1 : 0;
  el.setAttribute('aria-label', state.ariaLabel || state.label);
  if (opts.pressedAttr !== undefined) el.setAttribute('aria-pressed', String(!!opts.pressedAttr));

  function syncAria() {
    el.setAttribute('aria-label', state.ariaLabel || state.label);
    el.dataset.label = state.label;
    el.tabIndex = state.disabled ? -1 : 0;
    if (state.disabled) el.setAttribute('aria-disabled', 'true');
    else el.removeAttribute('aria-disabled');
    if (state.variant === 'chip' || state.variant === 'star') {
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

    if (state.disabled) ctx.globalAlpha = 0.45;
    const dy = state.pressed && !state.disabled ? 1 : 0;

    if (state.variant === 'channel') {
      // Rich channel card key: channel number pill + title + live EPG subtitle
      const bg = state.active
        ? 'rgba(20, 83, 65, 0.72)'
        : state.pressed ? 'rgba(51, 65, 85, 0.78)'
        : state.hovered ? 'rgba(30, 41, 59, 0.85)'
        : 'rgba(15, 23, 42, 0.62)';
      const border = state.active ? '#34d399' : state.focused ? '#60a5fa' : 'rgba(148, 163, 184, 0.22)';
      roundRect(ctx, 1, 1, w - 2, h - 2, 11);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = state.active || state.focused ? 1.7 : 1;
      ctx.stroke();

      // Number badge
      const bx = 10, bw = 34, bh = 28, by = (h - bh) / 2 + dy;
      roundRect(ctx, bx, by, bw, bh, 7);
      ctx.fillStyle = state.accent || '#0d9488';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 13px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.badge || '', bx + bw / 2, by + bh / 2 + 0.5);

      // Channel title & EPG subtitle
      const tx = bx + bw + 11;
      const rightPad = state.active ? 54 : 12;
      const avail = Math.max(40, w - tx - rightPad);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#f8fafc';
      ctx.font = `650 14px ${FONT}`;
      ctx.fillText(state.label, tx, h * 0.36 + dy, avail);

      ctx.fillStyle = state.active ? '#a7f3d0' : '#94a3b8';
      ctx.font = `400 12px ${FONT}`;
      ctx.fillText(state.sub || '点击立即切台观看', tx, h * 0.69 + dy, avail);

      if (state.active) {
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(w - 42, h / 2 + dy, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#6ee7b7';
        ctx.font = `600 11px ${FONT}`;
        ctx.textAlign = 'left';
        ctx.fillText('当前', w - 34, h / 2 + 0.5 + dy);
      }
      ctx.globalAlpha = 1;
      return;
    }

    // Palette by variant
    let bg = '#1e293b';
    let border = 'rgba(148, 163, 184, 0.28)';
    let fg = '#e2e8f0';
    let radius = 10;

    if (state.variant === 'primary') {
      bg = state.pressed ? '#0f766e' : state.hovered ? '#14b8a6' : '#0d9488';
      border = '#5eead4';
      fg = '#ffffff';
      radius = 12;
    } else if (state.variant === 'chip') {
      bg = state.active
        ? (state.pressed ? '#0f766e' : '#115e59')
        : (state.pressed ? '#334155' : state.hovered ? '#273549' : '#162032');
      border = state.active ? '#2dd4bf' : 'rgba(148, 163, 184, 0.28)';
      fg = state.active ? '#f0fdfa' : '#cbd5e1';
      radius = 999;
    } else if (state.variant === 'num') {
      bg = state.pressed ? '#0f766e' : state.hovered ? '#29374e' : '#182235';
      border = state.hovered ? '#38bdf8' : 'rgba(148, 163, 184, 0.3)';
      fg = '#f8fafc';
      radius = 10;
    } else if (state.variant === 'star') {
      bg = state.active ? 'rgba(245, 158, 11, 0.16)' : (state.hovered ? 'rgba(51, 65, 85, 0.7)' : 'rgba(15, 23, 42, 0.62)');
      border = state.active ? '#f59e0b' : 'rgba(148, 163, 184, 0.24)';
      fg = state.active ? '#fbbf24' : '#94a3b8';
      radius = 10;
    } else {
      bg = state.pressed ? '#334155' : state.hovered ? '#273549' : '#1a2436';
      border = state.active ? '#38bdf8' : 'rgba(148, 163, 184, 0.3)';
      fg = state.active ? '#e0f2fe' : '#e2e8f0';
    }

    roundRect(ctx, 1, 1, w - 2, h - 2, radius);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = state.focused ? '#60a5fa' : border;
    ctx.lineWidth = state.focused ? 2 : 1.1;
    ctx.stroke();

    const cy = h / 2 + dy;
    if (state.variant === 'star') {
      drawIcon(ctx, 'star', w / 2, cy, Math.min(18, h - 14), fg, state.active);
      ctx.globalAlpha = 1;
      return;
    }

    if (state.icon && !state.label) {
      drawIcon(ctx, state.icon, w / 2, cy, Math.min(18, h - 14), fg);
      ctx.globalAlpha = 1;
      return;
    }

    const fontSize = state.variant === 'primary' ? 15 : state.variant === 'num' ? 16 : 13.5;
    const weight = state.variant === 'primary' || state.variant === 'num' || state.active ? '650' : '500';
    ctx.font = `${weight} ${fontSize}px ${FONT}`;
    ctx.fillStyle = fg;
    ctx.textBaseline = 'middle';

    if (state.icon) {
      const iconSize = 15;
      const textW = Math.min(w - 34, ctx.measureText(state.label).width);
      const totalW = iconSize + 6 + textW;
      const startX = Math.max(10, (w - totalW) / 2);
      drawIcon(ctx, state.icon, startX + iconSize / 2, cy, iconSize, fg, state.icon === 'star' && state.active);
      ctx.textAlign = 'left';
      ctx.fillText(state.label, startX + iconSize + 6, cy + 0.5, Math.max(20, w - startX - iconSize - 14));
    } else {
      ctx.textAlign = 'center';
      ctx.fillText(state.label, w / 2, cy + 0.5, w - 14);
    }
    ctx.globalAlpha = 1;
  }

  const pointers = new Map();
  let skipClickUntil = 0;

  el.addEventListener('pointerenter', () => { state.hovered = true; paint(); });
  el.addEventListener('pointerleave', () => {
    state.hovered = false;
    if (pointers.size === 0) state.pressed = false;
    syncAria();
    paint();
  });
  el.addEventListener('pointerdown', e => {
    if (state.disabled) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { el.setPointerCapture(e.pointerId); } catch {}
    state.pressed = true;
    syncAria();
    paint();
  });

  const finishPointer = (e, fire) => {
    const start = pointers.get(e.pointerId);
    if (!start) return;
    pointers.delete(e.pointerId);
    if (pointers.size === 0) state.pressed = false;
    syncAria();
    paint();
    if (fire && !state.disabled) {
      const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      if (moved < 14) {
        skipClickUntil = performance.now() + 450;
        if (typeof onAction === 'function') onAction(e);
      } else {
        skipClickUntil = performance.now() + 450;
      }
    }
  };

  el.addEventListener('pointerup', e => finishPointer(e, true));
  el.addEventListener('pointercancel', e => finishPointer(e, false));
  el.addEventListener('lostpointercapture', e => finishPointer(e, false));
  el.addEventListener('focus', () => { state.focused = true; paint(); });
  el.addEventListener('blur', () => {
    pointers.clear();
    state.focused = false;
    state.pressed = false;
    syncAria();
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
        syncAria();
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
      syncAria();
      paint();
      if (!state.disabled && typeof onAction === 'function') onAction(e);
    }
  });

  el.update = patch => {
    Object.assign(state, patch);
    syncAria();
    paint();
  };

  observed.set(el, paint);
  if (ro) ro.observe(el);
  syncAria();
  requestAnimationFrame(paint);
  return el;
}
