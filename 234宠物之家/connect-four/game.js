"use strict";
(() => {
  const ROWS = 6, COLS = 7;
  const boardEl = document.getElementById("c4-board");
  const statusEl = document.getElementById("status");
  const cells = [];

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const btn = document.createElement("game-key");
      btn.type = "button";
      btn.className = "c4-cell";
      btn.setAttribute("aria-label", `第${c + 1}列第${r + 1}行`);
      btn.onclick = () => { if (canPlay()) drop(c); };
      boardEl.append(btn);
      cells.push(btn);
    }
  }

  let grid, turn, winner, winCells, cpuTimer = null;

  function resetGame() {
    clearTimeout(cpuTimer);
    grid = Array.from({ length: ROWS }, () => Array(COLS).fill(-1));
    turn = 0;
    winner = -1;
    winCells = [];
    render();
  }

  function canPlay() {
    if (winner >= 0) return false;
    if (arena.mode === "online") return arena.isOnlinePlaying() && turn === arena.seat;
    if (arena.mode === "cpu") return turn === 0;
    return true;
  }

  function findRow(col) {
    for (let r = ROWS - 1; r >= 0; r--) if (grid[r][col] < 0) return r;
    return -1;
  }

  function checkWin(r, c, p) {
    for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
      const line = [[r, c]];
      for (const dir of [-1, 1]) {
        let nr = r + dr * dir, nc = c + dc * dir;
        while (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && grid[nr][nc] === p) {
          line.push([nr, nc]);
          nr += dr * dir; nc += dc * dir;
        }
      }
      if (line.length >= 4) return line;
    }
    return null;
  }

  function drop(col, fromPeer = false) {
    if (winner >= 0 || col < 0 || col >= COLS) return false;
    const r = findRow(col);
    if (r < 0) return false;
    grid[r][col] = turn;
    const line = checkWin(r, col, turn);
    if (line) { winner = turn; winCells = line; }
    else if (grid[0].every(v => v >= 0)) winner = 2;
    if (!fromPeer && arena.mode === "online") arena.send({ type: "drop", col });
    if (winner < 0) turn = 1 - turn;
    render();
    if (winner < 0 && arena.mode === "cpu" && turn === 1) cpuTimer = setTimeout(playCpu, 340);
    return true;
  }

  function playCpu() {
    if (winner >= 0 || arena.mode !== "cpu" || turn !== 1) return;
    const valid = [];
    for (let c = 0; c < COLS; c++) if (findRow(c) >= 0) valid.push(c);
    if (!valid.length) return;
    // 1. Win immediately
    for (const c of valid) {
      const r = findRow(c); grid[r][c] = 1;
      const w = checkWin(r, c, 1); grid[r][c] = -1;
      if (w) { drop(c, true); return; }
    }
    // 2. Block player win
    for (const c of valid) {
      const r = findRow(c); grid[r][c] = 0;
      const w = checkWin(r, c, 0); grid[r][c] = -1;
      if (w) { drop(c, true); return; }
    }
    // 3. Score heuristic avoiding giving opponent immediate win above
    let best = valid[0], bestScore = -1e9;
    for (const c of valid) {
      const r = findRow(c);
      let s = (3 - Math.abs(c - 3)) * 5 + Math.random() * 2;
      grid[r][c] = 1;
      if (r > 0) {
        grid[r - 1][c] = 0;
        if (checkWin(r - 1, c, 0)) s -= 50;
        grid[r - 1][c] = -1;
      }
      grid[r][c] = -1;
      if (s > bestScore) { bestScore = s; best = c; }
    }
    drop(best, true);
  }

  function render() {
    const playable = canPlay();
    if (arena.mode === "online" && !arena.isOnlinePlaying()) {
      statusEl.textContent = arena.phase === "waiting" ? "等待好友加入…" : "请先创建或加入房间";
    } else if (winner === 2) {
      statusEl.textContent = "平局！棋盘已满。";
    } else if (winner >= 0) {
      statusEl.textContent = (winner === 0 ? "红子（1P）" : "黄子（2P）") + "连成四子，获胜！";
    } else if (arena.mode === "online") {
      statusEl.textContent = turn === arena.seat ? `轮到你投子（${turn === 0 ? "红" : "黄"}子）` : "等待对手投子…";
    } else if (arena.mode === "cpu") {
      statusEl.textContent = turn === 0 ? "轮到你投子（红子）" : "电脑思考中…";
    } else {
      statusEl.textContent = `轮到${turn === 0 ? "红子（1P）" : "黄子（2P）"}投子`;
    }

    const winSet = new Set(winCells.map(([r, c]) => r * COLS + c));
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const idx = r * COLS + c;
        const v = grid[r][c];
        const btn = cells[idx];
        btn.className = "c4-cell" + (v === 0 ? " p0" : v === 1 ? " p1" : "") + (winSet.has(idx) ? " win" : "");
        btn.disabled = !playable || findRow(c) < 0;
      }
    }
  }

  const arena = DuoArena.init({
    game: "connect-four",
    rules: "234-connect-four-v1-",
    onReset: resetGame,
    onPaired: () => resetGame(),
    onDisconnected: () => render(),
    onPeerData: data => {
      if (data?.type === "drop") drop(data.col, true);
      else if (data?.type === "restart") resetGame();
    },
  });
})();
