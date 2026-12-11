"use strict";
(() => {
  const N = 9;
  const canvas = document.getElementById("q-canvas");
  const ctx = canvas.getContext("2d");
  const statusEl = document.getElementById("status");
  const w1El = document.getElementById("w1");
  const w2El = document.getElementById("w2");
  const actBtns = {
    move: document.getElementById("act-move"),
    h: document.getElementById("act-hwall"),
    v: document.getElementById("act-vwall"),
  };

  let pawns, walls, hWalls, vWalls, turn, winner, tool = "move", hover = null, cpuTimer = null;

  function makeGrid(size) { return Array.from({ length: size }, () => Array(size).fill(false)); }

  function resetGame() {
    clearTimeout(cpuTimer);
    pawns = [{ r: 8, c: 4 }, { r: 0, c: 4 }];
    walls = [10, 10];
    hWalls = makeGrid(N - 1);
    vWalls = makeGrid(N - 1);
    turn = 0;
    winner = -1;
    hover = null;
    setTool("move");
    render();
  }

  function setTool(next) {
    tool = next;
    for (const [k, btn] of Object.entries(actBtns)) btn.setAttribute("aria-pressed", String(k === next));
    render();
  }
  actBtns.move.onclick = () => setTool("move");
  actBtns.h.onclick = () => setTool("h");
  actBtns.v.onclick = () => setTool("v");

  function blocked(r1, c1, r2, c2) {
    if (r2 < 0 || r2 >= N || c2 < 0 || c2 >= N) return true;
    if (r1 === r2) {
      const c = Math.min(c1, c2);
      if (r1 > 0 && vWalls[r1 - 1][c]) return true;
      if (r1 < N - 1 && vWalls[r1][c]) return true;
      return false;
    }
    const r = Math.min(r1, r2);
    if (c1 > 0 && hWalls[r][c1 - 1]) return true;
    if (c1 < N - 1 && hWalls[r][c1]) return true;
    return false;
  }

  function legalMoves(p) {
    const { r, c } = pawns[p];
    const opp = pawns[1 - p];
    const out = [];
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nr = r + dr, nc = c + dc;
      if (blocked(r, c, nr, nc)) continue;
      if (nr === opp.r && nc === opp.c) {
        const jr = nr + dr, jc = nc + dc;
        if (!blocked(nr, nc, jr, jc)) out.push({ r: jr, c: jc });
        else {
          for (const [sr, sc] of dr !== 0 ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]]) {
            if (!blocked(nr, nc, nr + sr, nc + sc)) out.push({ r: nr + sr, c: nc + sc });
          }
        }
      } else {
        out.push({ r: nr, c: nc });
      }
    }
    return out;
  }

  function shortestPath(p) {
    const goal = p === 0 ? 0 : N - 1;
    const dist = Array.from({ length: N }, () => Array(N).fill(-1));
    const q = [[pawns[p].r, pawns[p].c]];
    dist[pawns[p].r][pawns[p].c] = 0;
    let head = 0;
    while (head < q.length) {
      const [r, c] = q[head++];
      if (r === goal) return dist[r][c];
      for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < N && nc >= 0 && nc < N && dist[nr][nc] === -1 && !blocked(r, c, nr, nc)) {
          dist[nr][nc] = dist[r][c] + 1;
          q.push([nr, nc]);
        }
      }
    }
    return -1;
  }

  function canPlaceWall(kind, r, c) {
    if (r < 0 || r >= N - 1 || c < 0 || c >= N - 1 || walls[turn] <= 0) return false;
    if (hWalls[r][c] || vWalls[r][c]) return false;
    if (kind === "h") {
      if ((c > 0 && hWalls[r][c - 1]) || (c < N - 2 && hWalls[r][c + 1])) return false;
      hWalls[r][c] = true;
      const ok = shortestPath(0) >= 0 && shortestPath(1) >= 0;
      hWalls[r][c] = false;
      return ok;
    }
    if ((r > 0 && vWalls[r - 1][c]) || (r < N - 2 && vWalls[r + 1][c])) return false;
    vWalls[r][c] = true;
    const ok = shortestPath(0) >= 0 && shortestPath(1) >= 0;
    vWalls[r][c] = false;
    return ok;
  }

  function applyAction(act, fromPeer = false) {
    if (winner >= 0) return false;
    if (act.kind === "move") {
      if (!legalMoves(turn).some(m => m.r === act.r && m.c === act.c)) return false;
      pawns[turn] = { r: act.r, c: act.c };
      if ((turn === 0 && act.r === 0) || (turn === 1 && act.r === N - 1)) winner = turn;
    } else if (act.kind === "h" || act.kind === "v") {
      if (!canPlaceWall(act.kind, act.r, act.c)) return false;
      if (act.kind === "h") hWalls[act.r][act.c] = true;
      else vWalls[act.r][act.c] = true;
      walls[turn]--;
    } else return false;
    if (!fromPeer && arena.mode === "online") arena.send({ type: "act", act });
    if (winner < 0) turn = 1 - turn;
    hover = null;
    render();
    if (winner < 0 && arena.mode === "cpu" && turn === 1) {
      cpuTimer = setTimeout(playCpu, 380);
    }
    return true;
  }

  function playCpu() {
    if (winner >= 0 || arena.mode !== "cpu" || turn !== 1) return;
    const moves = legalMoves(1);
    let bestMove = moves[0], bestDist = 999;
    const orig = { ...pawns[1] };
    for (const m of moves) {
      pawns[1] = m;
      const d = shortestPath(1);
      if (d >= 0 && d < bestDist) { bestDist = d; bestMove = m; }
    }
    pawns[1] = orig;
    const myDist = shortestPath(1), oppDist = shortestPath(0);
    // Try placing a blocking wall if opponent is closer
    if (walls[1] > 0 && oppDist <= myDist && oppDist <= 6) {
      let bestWall = null, bestGain = 1;
      for (const kind of ["h", "v"]) {
        for (let r = Math.max(0, pawns[0].r - 2); r < Math.min(N - 1, pawns[0].r + 2); r++) {
          for (let c = Math.max(0, pawns[0].c - 2); c < Math.min(N - 1, pawns[0].c + 2); c++) {
            if (!canPlaceWall(kind, r, c)) continue;
            if (kind === "h") hWalls[r][c] = true; else vWalls[r][c] = true;
            const gain = (shortestPath(0) - oppDist) - (shortestPath(1) - myDist);
            if (kind === "h") hWalls[r][c] = false; else vWalls[r][c] = false;
            if (gain > bestGain) { bestGain = gain; bestWall = { kind, r, c }; }
          }
        }
      }
      if (bestWall) { applyAction(bestWall, true); return; }
    }
    applyAction({ kind: "move", r: bestMove.r, c: bestMove.c }, true);
  }

  function canInteract() {
    if (winner >= 0) return false;
    if (arena.mode === "online") return arena.isOnlinePlaying() && turn === arena.seat;
    if (arena.mode === "cpu") return turn === 0;
    return true;
  }

  const PAD = 22, GAP = 12;
  const CELL = (canvas.width - PAD * 2 - GAP * (N - 1)) / N;
  const step = CELL + GAP;

  function render() {
    w1El.textContent = "红方墙：" + walls[0];
    w2El.textContent = "蓝方墙：" + walls[1];
    if (arena.mode === "online" && !arena.isOnlinePlaying()) {
      statusEl.textContent = arena.phase === "waiting" ? "等待好友加入…" : "请先创建或加入房间";
    } else if (winner >= 0) {
      statusEl.textContent = (winner === 0 ? "红方" : "蓝方") + "率先抵达对面，获胜！";
    } else if (arena.mode === "online") {
      statusEl.textContent = turn === arena.seat ? `轮到你（${turn === 0 ? "红" : "蓝"}方）` : `等待对手（${turn === 0 ? "红" : "蓝"}方）`;
    } else if (arena.mode === "cpu") {
      statusEl.textContent = turn === 0 ? "轮到你（红方）" : "电脑思考中…";
    } else {
      statusEl.textContent = `轮到${turn === 0 ? "红" : "蓝"}方行动`;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Goal edge indicators
    ctx.fillStyle = "#c75d3826"; ctx.fillRect(PAD, 4, canvas.width - PAD * 2, 10);
    ctx.fillStyle = "#2b6cb026"; ctx.fillRect(PAD, canvas.height - 14, canvas.width - PAD * 2, 10);

    const moves = canInteract() && tool === "move" ? legalMoves(turn) : [];
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const x = PAD + c * step, y = PAD + r * step;
        ctx.fillStyle = "#fffaf0";
        ctx.strokeStyle = "#d9ceb8";
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(x, y, CELL, CELL, 6); ctx.fill(); ctx.stroke();
        if (moves.some(m => m.r === r && m.c === c)) {
          ctx.fillStyle = turn === 0 ? "#c75d3844" : "#2b6cb044";
          ctx.beginPath(); ctx.arc(x + CELL / 2, y + CELL / 2, CELL * 0.24, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // Draw walls
    ctx.fillStyle = "#6c4b2b";
    for (let r = 0; r < N - 1; r++) {
      for (let c = 0; c < N - 1; c++) {
        if (hWalls[r][c]) {
          ctx.beginPath(); ctx.roundRect(PAD + c * step, PAD + r * step + CELL + 2, CELL * 2 + GAP, GAP - 4, 4); ctx.fill();
        }
        if (vWalls[r][c]) {
          ctx.beginPath(); ctx.roundRect(PAD + c * step + CELL + 2, PAD + r * step, GAP - 4, CELL * 2 + GAP, 4); ctx.fill();
        }
      }
    }

    // Hover wall preview
    if (hover && canInteract() && (tool === "h" || tool === "v") && canPlaceWall(tool, hover.r, hover.c)) {
      ctx.fillStyle = "#2d6a4f88";
      if (tool === "h") {
        ctx.beginPath(); ctx.roundRect(PAD + hover.c * step, PAD + hover.r * step + CELL + 2, CELL * 2 + GAP, GAP - 4, 4); ctx.fill();
      } else {
        ctx.beginPath(); ctx.roundRect(PAD + hover.c * step + CELL + 2, PAD + hover.r * step, GAP - 4, CELL * 2 + GAP, 4); ctx.fill();
      }
    }

    // Draw pawns
    for (const [i, color] of [[0, "#c75d38"], [1, "#2b6cb0"]]) {
      const x = PAD + pawns[i].c * step + CELL / 2;
      const y = PAD + pawns[i].r * step + CELL / 2;
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(x, y, CELL * 0.36, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
    }
  }

  function pointerToBoard(ev) {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * canvas.width / rect.width;
    const y = (ev.clientY - rect.top) * canvas.height / rect.height;
    return { x, y };
  }

  canvas.addEventListener("pointermove", ev => {
    if (!canInteract() || tool === "move") { if (hover) { hover = null; render(); } return; }
    const { x, y } = pointerToBoard(ev);
    const c = Math.max(0, Math.min(N - 2, Math.floor((x - PAD) / step)));
    const r = Math.max(0, Math.min(N - 2, Math.floor((y - PAD) / step)));
    if (!hover || hover.r !== r || hover.c !== c) { hover = { r, c }; render(); }
  });

  canvas.addEventListener("pointerdown", ev => {
    if (!canInteract()) return;
    const { x, y } = pointerToBoard(ev);
    if (tool === "move") {
      const c = Math.floor((x - PAD) / step), r = Math.floor((y - PAD) / step);
      applyAction({ kind: "move", r, c });
    } else {
      const c = Math.max(0, Math.min(N - 2, Math.floor((x - PAD) / step)));
      const r = Math.max(0, Math.min(N - 2, Math.floor((y - PAD) / step)));
      applyAction({ kind: tool, r, c });
    }
  });

  const arena = DuoArena.init({
    game: "quoridor",
    rules: "234-quoridor-v1-",
    onReset: resetGame,
    onPaired: () => resetGame(),
    onDisconnected: () => render(),
    onPeerData: data => {
      if (data?.type === "act") applyAction(data.act, true);
      else if (data?.type === "restart") resetGame();
    },
  });
})();
