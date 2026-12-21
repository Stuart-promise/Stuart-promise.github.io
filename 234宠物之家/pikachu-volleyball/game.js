"use strict";
(() => {
  const W = 640, H = 400, GROUND = 345, NET_X = W / 2, NET_W = 12, NET_H = 110;
  const P_R = 28, B_R = 22, WIN_SCORE = 7;
  const canvas = document.getElementById("pv-canvas");
  const ctx = canvas.getContext("2d");
  const statusEl = document.getElementById("status");
  const s1El = document.getElementById("s1");
  const s2El = document.getElementById("s2");

  const keys = new Set();
  const touchInput = { left: false, right: false, jump: false, spike: false };
  let remoteInput = { left: false, right: false, jump: false, spike: false };

  window.addEventListener("keydown", e => {
    if (["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space"].includes(e.code)) e.preventDefault();
    keys.add(e.code);
  });
  window.addEventListener("keyup", e => keys.delete(e.code));

  for (const btn of document.querySelectorAll(".da-touch game-key[data-key]")) {
    const k = btn.dataset.key;
    const set = v => { touchInput[k] = v; btn.classList.toggle("held", v); };
    btn.addEventListener("pointerdown", e => { e.preventDefault(); btn.setPointerCapture(e.pointerId); set(true); });
    btn.addEventListener("pointerup", () => set(false));
    btn.addEventListener("pointercancel", () => set(false));
  }

  function readMyInput(side) {
    if (arena.mode === "local") {
      if (side === 0) {
        return { left: keys.has("KeyA") || touchInput.left, right: keys.has("KeyD") || touchInput.right, jump: keys.has("KeyW") || touchInput.jump, spike: keys.has("Space") || touchInput.spike };
      }
      return { left: keys.has("ArrowLeft"), right: keys.has("ArrowRight"), jump: keys.has("ArrowUp"), spike: keys.has("Enter") };
    }
    return {
      left: keys.has("KeyA") || keys.has("ArrowLeft") || touchInput.left,
      right: keys.has("KeyD") || keys.has("ArrowRight") || touchInput.right,
      jump: keys.has("KeyW") || keys.has("ArrowUp") || touchInput.jump,
      spike: keys.has("Space") || keys.has("Enter") || touchInput.spike,
    };
  }

  let world, lastFrame = 0, lastSync = 0;

  function makeServe(server) {
    return {
      p: [
        { x: 130, y: GROUND - P_R, vx: 0, vy: 0, dive: 0 },
        { x: W - 130, y: GROUND - P_R, vx: 0, vy: 0, dive: 0 },
      ],
      b: { x: server === 0 ? 150 : W - 150, y: 120, vx: 0, vy: 0, rot: 0, flash: 0 },
      scores: world ? [...world.scores] : [0, 0],
      server,
      freeze: 0.7,
      winner: -1,
    };
  }

  function resetGame() {
    world = { scores: [0, 0] };
    world = makeServe(0);
    world.scores = [0, 0];
    remoteInput = { left: false, right: false, jump: false, spike: false };
    updateHud();
  }

  function cpuInput() {
    const p = world.p[1], b = world.b;
    const targetX = b.x > NET_X - 20 ? Math.min(W - 40, b.x + 14) : W - 130;
    const dx = targetX - p.x;
    const jump = b.x > NET_X && Math.abs(b.x - p.x) < 55 && b.y < GROUND - 70 && b.y > 120 && b.vy > -120;
    const spike = jump && Math.abs(b.x - p.x) < 42 && b.y < p.y - 10;
    return { left: dx < -10, right: dx > 10, jump, spike };
  }

  function stepPhysics(dt) {
    if (world.winner >= 0) return;
    if (world.freeze > 0) { world.freeze = Math.max(0, world.freeze - dt); return; }
    const inputs = [
      readMyInput(0),
      arena.mode === "online" ? remoteInput : arena.mode === "cpu" ? cpuInput() : readMyInput(1),
    ];

    for (let i = 0; i < 2; i++) {
      const p = world.p[i], inp = inputs[i];
      const speed = 285;
      p.vx = (inp.right ? speed : 0) - (inp.left ? speed : 0);
      if (inp.jump && p.y >= GROUND - P_R - 0.5) p.vy = -560;
      if (inp.spike && p.dive <= 0 && p.y >= GROUND - P_R - 0.5 && (inp.left || inp.right)) {
        p.dive = 0.25;
        p.vx = (inp.right ? 1 : -1) * 430;
        p.vy = -190;
      }
      if (p.dive > 0) p.dive = Math.max(0, p.dive - dt);
      p.vy += 1320 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > GROUND - P_R) { p.y = GROUND - P_R; p.vy = 0; }
      const minX = i === 0 ? P_R + 4 : NET_X + NET_W / 2 + P_R + 4;
      const maxX = i === 0 ? NET_X - NET_W / 2 - P_R - 4 : W - P_R - 4;
      p.x = Math.max(minX, Math.min(maxX, p.x));
    }

    const b = world.b;
    b.vy += 760 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.rot += b.vx * dt * 0.015;
    if (b.flash > 0) b.flash = Math.max(0, b.flash - dt);

    // Walls & ceiling
    if (b.x < B_R) { b.x = B_R; b.vx = Math.abs(b.vx) * 0.92; }
    if (b.x > W - B_R) { b.x = W - B_R; b.vx = -Math.abs(b.vx) * 0.92; }
    if (b.y < B_R) { b.y = B_R; b.vy = Math.abs(b.vy) * 0.85; }

    // Net collision
    const netTop = GROUND - NET_H;
    if (b.y + B_R > netTop && b.x + B_R > NET_X - NET_W / 2 && b.x - B_R < NET_X + NET_W / 2) {
      if (b.y < netTop + 12 && b.vy > 0) {
        b.y = netTop - B_R;
        b.vy = -Math.abs(b.vy) * 0.85;
      } else if (b.x < NET_X) {
        b.x = NET_X - NET_W / 2 - B_R;
        b.vx = -Math.abs(b.vx) * 0.88;
      } else {
        b.x = NET_X + NET_W / 2 + B_R;
        b.vx = Math.abs(b.vx) * 0.88;
      }
    }

    // Player-ball collision
    for (let i = 0; i < 2; i++) {
      const p = world.p[i], inp = inputs[i];
      const dx = b.x - p.x, dy = b.y - p.y;
      const dist = Math.hypot(dx, dy);
      const minD = P_R + B_R;
      if (dist > 0 && dist < minD) {
        const nx = dx / dist, ny = dy / dist;
        b.x = p.x + nx * minD;
        b.y = p.y + ny * minD;
        const spiking = inp.spike && p.y < GROUND - P_R - 14;
        if (spiking) {
          b.vx = (i === 0 ? 1 : -1) * 510;
          b.vy = 140;
          b.flash = 0.25;
        } else {
          b.vx = nx * 320 + p.vx * 0.45;
          b.vy = Math.min(-360, ny * 460 + p.vy * 0.25);
        }
      }
    }

    // Ground score
    if (b.y >= GROUND - B_R) {
      const scorer = b.x < NET_X ? 1 : 0;
      world.scores[scorer]++;
      if (world.scores[scorer] >= WIN_SCORE) {
        world.winner = scorer;
      } else {
        const next = makeServe(scorer);
        next.scores = [...world.scores];
        world = next;
      }
      updateHud();
    }
  }

  function updateHud() {
    s1El.textContent = "1P：" + world.scores[0];
    s2El.textContent = "2P：" + world.scores[1];
    if (arena.mode === "online" && !arena.isOnlinePlaying()) {
      statusEl.textContent = arena.phase === "waiting" ? "等待好友加入…" : "请先创建或加入房间";
    } else if (world.winner >= 0) {
      statusEl.textContent = (world.winner === 0 ? "1P" : "2P") + " 率先拿到 7 分，获胜！";
    } else if (arena.mode === "online") {
      statusEl.textContent = arena.seat === 0 ? "对战中 · 你是左侧 1P" : "对战中 · 你是右侧 2P";
    } else if (arena.mode === "cpu") {
      statusEl.textContent = "人机对战 · 先得 7 分胜";
    } else {
      statusEl.textContent = "双人同屏 · 先得 7 分胜";
    }
  }

  function drawPikachu(p, facing, isP2) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(facing, 1);
    if (p.dive > 0) ctx.rotate(0.45);
    // Tail
    ctx.fillStyle = isP2 ? "#f3b528" : "#f7cf2c";
    ctx.strokeStyle = "#5c3b12"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-20, 8); ctx.lineTo(-34, -4); ctx.lineTo(-27, -14); ctx.lineTo(-38, -22); ctx.lineTo(-20, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Ears
    for (const [ex, ey, rot] of [[-12, -24, -0.35], [10, -24, 0.25]]) {
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(rot);
      ctx.fillStyle = isP2 ? "#f3b528" : "#f7cf2c";
      ctx.beginPath(); ctx.ellipse(0, -10, 6, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#2b2520";
      ctx.beginPath(); ctx.ellipse(0, -19, 4.5, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Body
    ctx.fillStyle = isP2 ? "#f5be35" : "#ffd83b";
    ctx.beginPath(); ctx.arc(0, 0, P_R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Headband for 2P to distinguish cleanly
    if (isP2) {
      ctx.fillStyle = "#2b6cb0";
      ctx.fillRect(-P_R + 4, -15, (P_R - 4) * 2, 6);
    }
    // Eyes & cheek
    ctx.fillStyle = "#222";
    ctx.beginPath(); ctx.arc(9, -6, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(10.5, -7.5, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e05040";
    ctx.beginPath(); ctx.arc(12, 4, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function draw() {
    // Sky & beach
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
    sky.addColorStop(0, "#75cbf5"); sky.addColorStop(1, "#d8f2ff");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, GROUND);
    ctx.fillStyle = "#f2d28b"; ctx.fillRect(0, GROUND, W, H - GROUND);
    ctx.fillStyle = "#dfb567"; ctx.fillRect(0, GROUND, W, 6);

    // Shadows
    ctx.fillStyle = "#00000022";
    for (const p of world.p) { ctx.beginPath(); ctx.ellipse(p.x, GROUND + 4, 24, 6, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(world.b.x, GROUND + 4, Math.max(8, 20 - (GROUND - world.b.y) * 0.03), 5, 0, 0, Math.PI * 2); ctx.fill();

    // Net
    ctx.fillStyle = "#fff"; ctx.fillRect(NET_X - NET_W / 2, GROUND - NET_H, NET_W, NET_H);
    ctx.strokeStyle = "#8a6d4b"; ctx.lineWidth = 2; ctx.strokeRect(NET_X - NET_W / 2, GROUND - NET_H, NET_W, NET_H);

    // Players
    drawPikachu(world.p[0], 1, false);
    drawPikachu(world.p[1], -1, true);

    // Ball
    const b = world.b;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.rot);
    ctx.fillStyle = b.flash > 0 ? "#ff6b4a" : "#fff";
    ctx.beginPath(); ctx.arc(0, 0, B_R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#d9534f"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, B_R - 2, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-B_R + 3, 0); ctx.lineTo(B_R - 3, 0); ctx.moveTo(0, -B_R + 3); ctx.lineTo(0, B_R - 3); ctx.stroke();
    ctx.restore();
  }

  function loop(now) {
    const dt = Math.min(0.033, (now - lastFrame) / 1000 || 0.016);
    lastFrame = now;
    if (arena.mode !== "online" || (arena.isOnlinePlaying() && arena.seat === 0)) {
      stepPhysics(dt);
      if (arena.isOnlinePlaying() && arena.seat === 0 && now - lastSync >= 33) {
        lastSync = now;
        arena.send({ type: "snap", world });
      }
    } else if (arena.isOnlinePlaying() && arena.seat === 1 && now - lastSync >= 33) {
      lastSync = now;
      arena.send({ type: "inp", inp: readMyInput(1) });
    }
    draw();
    requestAnimationFrame(loop);
  }

  const arena = DuoArena.init({
    game: "pikachu-volleyball",
    rules: "234-pikachu-volleyball-v1-",
    onReset: resetGame,
    onPaired: () => { resetGame(); updateHud(); },
    onDisconnected: () => updateHud(),
    onPeerData: data => {
      if (!data) return;
      if (data.type === "inp" && arena.seat === 0) remoteInput = data.inp;
      else if (data.type === "snap" && arena.seat === 1 && data.world) { world = data.world; updateHud(); }
      else if (data.type === "restart") resetGame();
    },
  });
  resetGame();
  requestAnimationFrame(loop);
})();
