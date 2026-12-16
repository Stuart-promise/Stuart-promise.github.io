// Shared Canvas virtual key renderer for 234宠物之家 小工具 & BentoPDF 移植模块
// Strictly uses pure Canvas controls (zero native DOM button elements).

const ICONS = {
  pdf: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h4',
  merge: 'M5 5h6v6H5zM13 5h6v6h-6zM9 13h6v6H9zM8 11v2M16 11v2',
  split: 'M4 7h6v10H4zM14 7h6v10h-6zM12 4v16',
  organize: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  crop: 'M6 2v14a2 2 0 0 0 2 2h14M18 22V8a2 2 0 0 0-2-2H2',
  nup: 'M3 4h18v16H3zM12 4v16M3 12h18',
  size: 'M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4M8 8h8v8H8z',
  img2pdf: 'M4 5h16v14H4zM8.5 10a1.5 1.5 0 1 0 0-.1zM5 17l4.5-4.5 3 3 2.5-2.5L19 17',
  pdf2img: 'M4 4h11l5 5v11H4zM9 15l2.5-2.5 2 2 1.5-1.5L17 15',
  text: 'M5 6h14M5 11h14M5 16h9',
  edit: 'M4 20h4l10.5-10.5-4-4L4 16v4zM13.5 6.5l4 4',
  watermark: 'M12 3l7 10a7 7 0 1 1-14 0l7-10z',
  hash: 'M9 4L7 20M17 4l-2 16M4 9h16M3 15h16',
  pen: 'M4 20c3-1 5-4 8-7l5-5-3-3-5 5c-3 3-6 5-7 8l2 2z',
  contrast: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 3v18',
  compress: 'M4 12h5m0 0l-2-2m2 2l-2 2M20 12h-5m0 0l2-2m-2 2l2 2M12 4v16',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
  unlock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 7.6-1.7',
  meta: 'M4 6h16v12H4zM8 10h8M8 14h5',
  repair: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-3-3 2.5-2.5z',
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  left: 'M19 12H5M11 6l-6 6 6 6',
  right: 'M5 12h14M13 6l6 6-6 6',
  rotL: 'M7 8a6 6 0 1 1-1 6M7 4v4h4',
  rotR: 'M17 8a6 6 0 1 0 1 6M17 4v4h-4',
  copy: 'M9 9h10v10H9zM5 15H4V4h11v1',
  trash: 'M5 7h14M9 7V4.5h6V7M7.5 7l.8 12.5h7.4L16.5 7',
  plus: 'M12 5v14M5 12h14',
  play: 'M7 5.5L19.5 12L7 18.5Z',
  download: 'M12 4v11M7 11l5 5 5-5M5 19h14',
  zip: 'M6 3h9l4 4v14H6zM11 7h2M11 10h2M11 13h2',
  reset: 'M18.5 9A7 7 0 1 0 19 14M18.5 4.5V9H14',
  back: 'M19 12H5M11 6l-6 6 6 6',
  image: 'M4 5h16v14H4zM8.5 10a1.5 1.5 0 1 0 0-.1zM5 17l4.5-4.5 3 3 2.5-2.5L19 17',
  shuffle: 'M4 7h4l8 10h4M20 7h-4l-2.5 3.1M10.5 13.9L8 17H4M17 4l3 3-3 3M17 14l3 3-3 3',
  check: 'M5 13l4 4L19 7'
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
      if (e.target instanceof Element && e.target.closest('canvas.tk-key')) {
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
  if (name === 'play') {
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
    accent: opts.accent || '#176550',
    variant: opts.variant || 'subtle', // primary | rust | subtle | tab | chip | tool | mini | swatch
    active: !!opts.active,
    disabled: !!opts.disabled,
    pressed: false,
    hovered: false,
    focused: false,
    ariaLabel: opts.ariaLabel || opts.label || ''
  };

  const el = document.createElement('canvas');
  el.className = `tk-key tk-key-${state.variant}${opts.className ? ' ' + opts.className : ''}`;
  if (opts.id) el.id = opts.id;
  if (opts.width) el.style.width = typeof opts.width === 'number' ? opts.width + 'px' : opts.width;
  if (opts.height) el.style.height = typeof opts.height === 'number' ? opts.height + 'px' : opts.height;
  el.setAttribute('role', 'button');

  function syncAttrs() {
    el.setAttribute('aria-label', state.ariaLabel || state.label);
    el.dataset.label = state.label;
    el.tabIndex = state.disabled ? -1 : 0;
    if (state.disabled) el.setAttribute('aria-disabled', 'true');
    else el.removeAttribute('aria-disabled');
    if (state.variant === 'tab' || state.variant === 'chip' || state.variant === 'swatch') {
      el.setAttribute('aria-pressed', String(state.active));
    }
    el.classList.toggle('is-active', state.active);
    el.classList.toggle('is-pressed', state.pressed);
    el.classList.toggle('is-disabled', state.disabled);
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

    if (state.variant === 'swatch') {
      const r = Math.min(w, h) / 2 - 3;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2 + dy * 0.5, r, 0, Math.PI * 2);
      ctx.fillStyle = state.accent;
      ctx.fill();
      ctx.strokeStyle = state.focused ? '#d99832' : (state.active ? '#183f37' : '#ced9cf');
      ctx.lineWidth = state.active || state.focused ? 2.5 : 1.2;
      ctx.stroke();
      if (state.active) {
        drawIcon(ctx, 'check', w / 2, h / 2 + dy * 0.5, 13, '#ffffff');
      }
      ctx.globalAlpha = 1;
      return;
    }

    if (state.variant === 'tool') {
      const bg = state.pressed ? '#e8f0ea' : state.hovered ? '#f3f8f4' : '#fffefa';
      const border = state.focused ? '#d99832' : state.hovered ? '#176550' : '#dce3d8';
      roundRect(ctx, 1, 1, w - 2, h - 2, 16);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = state.focused ? 2.4 : (state.hovered ? 1.5 : 1.1);
      ctx.stroke();

      // Icon tile on left
      const box = 42;
      const bx = 14;
      const by = Math.round((h - box) / 2) + dy;
      roundRect(ctx, bx, by, box, box, 12);
      ctx.fillStyle = state.hovered ? state.accent : '#eaf3ee';
      ctx.fill();
      drawIcon(ctx, state.icon || 'pdf', bx + box / 2, by + box / 2, 20, state.hovered ? '#ffffff' : state.accent);

      // Badge top right
      if (state.badge) {
        ctx.font = `650 10.5px ${FONT}`;
        const bw = ctx.measureText(state.badge).width + 12;
        roundRect(ctx, w - bw - 12, 11 + dy, bw, 19, 999);
        ctx.fillStyle = '#edf3eb';
        ctx.fill();
        ctx.fillStyle = '#3b6457';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(state.badge, w - bw / 2 - 12, 20.8 + dy);
      }

      const tx = bx + box + 13;
      const rightLimit = state.badge ? w - 82 : w - 16;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#183f37';
      ctx.font = `700 15px ${FONT}`;
      ctx.fillText(state.label, tx, h * 0.36 + dy, Math.max(40, rightLimit - tx));

      if (state.sub) {
        ctx.fillStyle = '#5c746b';
        ctx.font = `400 12.2px ${FONT}`;
        ctx.fillText(state.sub, tx, h * 0.68 + dy, Math.max(40, w - tx - 14));
      }
      ctx.globalAlpha = 1;
      return;
    }

    // Standard button variants: primary | rust | subtle | tab | chip | mini
    let bg = '#fffefa';
    let border = '#ced9cf';
    let fg = '#183f37';
    let radius = state.variant === 'chip' ? 999 : (state.variant === 'mini' ? 8 : 11);

    if (state.variant === 'primary' || ((state.variant === 'tab' || state.variant === 'chip') && state.active)) {
      bg = state.pressed ? '#0e4235' : state.hovered ? '#135443' : '#176550';
      border = '#176550';
      fg = '#ffffff';
    } else if (state.variant === 'rust') {
      bg = state.pressed ? '#8c3621' : state.hovered ? '#a84229' : '#b84a2f';
      border = '#b84a2f';
      fg = '#ffffff';
    } else {
      bg = state.pressed ? '#e2ece3' : state.hovered ? '#edf3eb' : '#fffefa';
      border = state.hovered ? '#95b2a7' : '#ced9cf';
      fg = '#183f37';
    }

    roundRect(ctx, 1, 1, w - 2, h - 2, radius);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = state.focused ? '#d99832' : border;
    ctx.lineWidth = state.focused ? 2.4 : 1.1;
    ctx.stroke();

    const fontSize = state.variant === 'mini' ? 12 : (state.variant === 'chip' ? 13 : 14.5);
    const weight = (state.variant === 'primary' || state.variant === 'rust' || state.active) ? '650' : '600';
    ctx.font = `${weight} ${fontSize}px ${FONT}`;
    ctx.fillStyle = fg;
    ctx.textBaseline = 'middle';

    const cy = h / 2 + dy;
    const iconSize = state.variant === 'mini' ? 13.5 : 15.5;

    if (state.icon && state.label) {
      const gap = 6;
      const badgeExtra = state.badge ? 48 : 0;
      const maxTw = Math.max(20, w - 24 - iconSize - gap - badgeExtra);
      const tw = Math.min(maxTw, ctx.measureText(state.label).width);
      const totalW = iconSize + gap + tw + (state.badge ? badgeExtra : 0);
      const startX = Math.max(10, (w - totalW) / 2);
      drawIcon(ctx, state.icon, startX + iconSize / 2, cy, iconSize, fg);
      ctx.textAlign = 'left';
      ctx.fillText(state.label, startX + iconSize + gap, cy + 0.5, maxTw);
      if (state.badge) {
        const bx = startX + iconSize + gap + tw + 6;
        roundRect(ctx, bx, cy - 9, 40, 18, 999);
        ctx.fillStyle = state.active ? 'rgba(255,255,255,0.2)' : '#e6efe8';
        ctx.fill();
        ctx.fillStyle = state.active ? '#ffffff' : '#176550';
        ctx.font = `700 10px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText(state.badge, bx + 20, cy + 0.5, 36);
      }
    } else if (state.icon) {
      drawIcon(ctx, state.icon, w / 2, cy, iconSize + 1, fg);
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
  el.repaint = paint;

  painters.set(el, paint);
  if (ro) ro.observe(el);
  syncAttrs();
  requestAnimationFrame(paint);
  return el;
}
