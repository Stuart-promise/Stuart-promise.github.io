"use strict";
(() => {
  const COLS = 8, ROWS = 6, CELL = 75, W = COLS * CELL, H = ROWS * CELL;
  const TANK_R = 14, BULLET_R = 4, WIN_SCORE = 5;
  const canvas = document.getElementById("tt-canvas");
  const ctx = canvas.getContext("2d");
  const statusEl = document.getElementById("status");
  const s1El = document.getElementById("s1");
  const s2El = document.getElementById("s2");

  const keys = new Set();
  const touchInput = { up: false, down: false, left: false, right: false, fire: false };
  let remoteInput = { up: false, down: false, left: false, right: false, fire: false };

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
      if (side === 0) return { up: keys.has("KeyW") || touchInput.up, down: keys.has("KeyS") || touchInput.down, left: keys.has("KeyA") || touchInput.left, right: keys.has("KeyD") || touchInput.right, fire: keys.has("Space") || touchInput.fire };
      return { up: keys.has("ArrowUp"), down: keys.has("ArrowDown"), left: keys.has("ArrowLeft"), right: keys.has("ArrowRight"), fire: keys.has("Enter") };
    }
    return {
      up: keys.has("KeyW") || keys.has("ArrowUp") || touchInput.up,
      down: keys.has("KeyS") || keys.has("ArrowDown") || touchInput.down,
      left: keys.has("KeyA") || keys.has("ArrowLeft") || touchInput.left,
      right: keys.has("KeyD") || keys.has("ArrowRight") || touchInput.right,
      fire: keys.has("Space") || keys.has("Enter") || touchInput.fire,
    };
  }

  function buildMaze() {
    const h = Array.from({ length: ROWS + 1 }, () => Array(COLS).fill(true));
    const v = Array.from({ length: ROWS }, () => Array(COLS + 1).fill(true));
    const vis = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    const stack = [[0, 0]];
    vis[0][0] = true;
    while (stack.length) {
      const [r, c] = stack[stack.length - 1];
      const dirs = [];
      for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !vis[nr][nc]) dirs.push([nr, nc, dr, dc]);
      }
      if (!dirs.length) { stack.pop(); continue; }
      const [nr, nc, dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];
      if (dr === -1) h[r][c] = false;
      else if (dr === 1) h[r + 1][c] = false;
      else if (dc === -1) v[r][c] = false;
      else v[r][c + 1] = false;
      vis[nr][nc] = true;
      stack.push([nr, nc]);
    }
    // Open a few extra walls so battles are fast and bouncy
    for (let k = 0; k < 10; k++) {
      if (Math.random() < 0.5) h[1 + Math.floor(Math.random() * (ROWS - 1))][Math.floor(Math.random() * COLS)] = false;
      else v[Math.floor(Math.random() * ROWS)][1 + Math.floor(Math.random() * (COLS - 1))] = false;
    }
    return { h, v };
  }

  let world, lastFrame = 0, lastSync = 0;

  function makeRound(scores) {
    const maze = buildMaze();
    return {
      maze,
      tanks: [
        { x: CELL * 0.5, y: CELL * 0.5, a: 0, alive: true, cd: 0 },
        { x: W - CELL * 0.5, y: H - CELL * 0.5, a: Math.PI, alive: true, cd: 0 },
      ],
      bullets: [],
      scores: [...scores],
      roundDelay: 0,
      winner: -1,
    };
  }

  function resetGame() {
    world = makeRound([0, 0]);
    remoteInput = { up: false, down: false, left: false, right: false, fire: false };
    updateHud();
  }

  function wallSegments(maze) {
    const segs = [];
    for (let r = 0; r <= ROWS; r++) for (let c = 0; c < COLS; c++) if (maze.h[r][c]) segs.push([c * CELL, r * CELL, (c + 1) * CELL, r * CELL, "h"]);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c <= COLS; c++) if (maze.v[r][c]) segs.push([c * CELL, r * CELL, c * CELL, (r + 1) * CELL, "v"]);
    return segs;
  }

  function hitsWall(x, y, rad, segs) {
    for (const [x1, y1, x2, y2] of segs) {
      const cx = Math.max(x1, Math.min(x2, x));
      const cy = Math.max(y1, Math.min(y2, y));
      if ((x - cx) ** 2 + (y - cy) ** 2 < (rad + 2.5) ** 2) return true;
    }
    return false;
  }

  function cpuInput() {
    const me = world.tanks[1], foe = world.tanks[0];
    if (!me.alive || !foe.alive) return { up: false, down: false, left: false, right: false, fire: false };
    const want = Math.atan2(foe.y - me.y, foe.x - me.x);
    let diff = want - me.a;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return {
      left: diff < -0.15,
      right: diff > 0.15,
      up: Math.abs(diff) < 0.7 && Math.hypot(foe.x - me.x, foe.y - me.y) > 90,
      down: false,
      fire: Math.abs(diff) < 0.3 && me.cd <= 0,
    };
  }

  function stepPhysics(dt) {
    if (world.winner >= 0) return;
    if (world.roundDelay > 0) {
      world.roundDelay -= dt;
      if (world.roundDelay <= 0) {
        if (world.tanks[0].alive && !world.tanks[1].alive) world.scores[0]++;
        else if (world.tanks[1].alive && !world.tanks[0].alive) world.scores[1]++;
        if (world.scores[0] >= WIN_SCORE) world.winner = 0;
        else if (world.scores[1] >= WIN_SCORE) world.winner = 1;
        else world = makeRound(world.scores);
        updateHud();
      }
      return;
    }

    const segs = wallSegments(world.maze);
    const inputs = [
      readMyInput(0),
      arena.mode === "online" ? remoteInput : arena.mode === "cpu" ? cpuInput() : readMyInput(1),
    ];

    for (let i = 0; i < 2; i++) {
      const t = world.tanks[i], inp = inputs[i];
      if (!t.alive) continue;
      if (t.cd > 0) t.cd = Math.max(0, t.cd - dt);
      if (inp.left) t.a -= 3.2 * dt;
      if (inp.right) t.a += 3.2 * dt;
      const spd = inp.up ? 135 : inp.down ? -95 : 0;
      if (spd) {
        const nx = t.x + Math.cos(t.a) * spd * dt;
        const ny = t.y + Math.sin(t.a) * spd * dt;
        if (!hitsWall(nx, t.y, TANK_R, segs)) t.x = nx;
        if (!hitsWall(t.x, ny, TANK_R, segs)) t.y = ny;
      }
      const myBullets = world.bullets.filter(b => b.owner === i).length;
      if (inp.fire && t.cd <= 0 && myBullets < 4) {
        t.cd = 0.42;
        world.bullets.push({
          x: t.x + Math.cos(t.a) * (TANK_R + 6),
          y: t.y + Math.sin(t.a) * (TANK_R + 6),
          vx: Math.cos(t.a) * 265,
          vy: Math.sin(t.a) * 265,
          owner: i,
          bounces: 0,
          ttl: 5.5,
        });
      }
    }

    for (let i = world.bullets.length - 1; i >= 0; i--) {
      const b = world.bullets[i];
      b.ttl -= dt;
      if (b.ttl <= 0 || b.bounces > 6) { world.bullets.splice(i, 1); continue; }
      const nx = b.x + b.vx * dt, ny = b.y + b.vy * dt;
      let hitX = hitsWall(nx, b.y, BULLET_R, segs);
      let hitY = hitsWall(b.x, ny, BULLET_R, segs);
      if (hitX) { b.vx = -b.vx; b.bounces++; } else b.x = nx;
      if (hitY) { b.vy = -b.vy; b.bounces++; } else b.y = ny;

      for (let ti = 0; ti < 2; ti++) {
        const t = world.tanks[ti];
        if (!t.alive) continue;
        if (ti === b.owner && b.bounces === 0 && b.ttl > 5.25) continue;
        if (Math.hypot(b.x - t.x, b.y - t.y) < TANK_R + BULLET_R) {
          t.alive = false;
          world.bullets.splice(i, 1);
          if (world.roundDelay <= 0) world.roundDelay = 1.25;
          break;
        }
      }
    }
  }

  function updateHud() {
    s1El.textContent = "红坦克：" + world.scores[0];
    s2El.textContent = "蓝坦克：" + world.scores[1];
    if (arena.mode === "online" && !arena.isOnlinePlaying()) {
      statusEl.textContent = arena.phase === "waiting" ? "等待好友加入…" : "请先创建或加入房间";
    } else if (world.winner >= 0) {
      statusEl.textContent = (world.winner === 0 ? "红坦克（1P）" : "蓝坦克（2P）") + "赢下 5 局，获胜！";
    } else if (arena.mode === "online") {
      statusEl.textContent = arena.seat === 0 ? "对战中 · 你是红坦克（1P）" : "对战中 · 你是蓝坦克（2P）";
    } else if (arena.mode === "cpu") {
      statusEl.textContent = "人机对战 · 先赢 5 局胜";
    } else {
      statusEl.textContent = "双人同屏 · 先赢 5 局胜";
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#f5efe1"; ctx.fillRect(0, 0, W, H);
    // Maze walls
    ctx.strokeStyle = "#3a4943"; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (let r = 0; r <= ROWS; r++) for (let c = 0; c < COLS; c++) if (world.maze.h[r][c]) {
      ctx.beginPath(); ctx.moveTo(c * CELL, r * CELL); ctx.lineTo((c + 1) * CELL, r * CELL); ctx.stroke();
    }
    for (let r = 0; r < ROWS; r++) for (let c = 0; c <= COLS; c++) if (world.maze.v[r][c]) {
      ctx.beginPath(); ctx.moveTo(c * CELL, r * CELL); ctx.lineTo(c * CELL, (r + 1) * CELL); ctx.stroke();
    }
    // Tanks
    for (const [i, color] of [[0, "#c75d38"], [1, "#2b6cb0"]]) {
      const t = world.tanks[i];
      if (!t.alive) continue;
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.rotate(t.a);
      ctx.fillStyle = color;
      ctx.strokeStyle = "#23332e"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-14, -12, 28, 24, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#23332e";
      ctx.fillRect(4, -3, 16, 6);
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Bullets
    ctx.fillStyle = "#23332e";
    for (const b of world.bullets) {
      ctx.beginPath(); ctx.arc(b.x, b.y, BULLET_R, 0, Math.PI * 2); ctx.fill();
    }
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
    game: "tank-trouble",
    rules: "234-tank-trouble-v1-",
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
