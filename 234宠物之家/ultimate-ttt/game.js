"use strict";
(() => {
  const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const boardEl = document.getElementById("ut-board");
  const statusEl = document.getElementById("status");
  const subEls = [], cellEls = [];

  for (let b = 0; b < 9; b++) {
    const sub = document.createElement("div");
    sub.className = "ut-sub";
    const cells = [];
    for (let c = 0; c < 9; c++) {
      const btn = document.createElement("game-key");
      btn.type = "button";
      btn.className = "ut-cell";
      btn.onclick = () => { if (canPlay()) play(b, c); };
      sub.append(btn);
      cells.push(btn);
    }
    boardEl.append(sub);
    subEls.push(sub);
    cellEls.push(cells);
  }

  let boards, meta, activeBoard, turn, winner, cpuTimer = null;

  function checkLine(arr) {
    for (const [a, b, c] of LINES) if (arr[a] >= 0 && arr[a] === arr[b] && arr[a] === arr[c]) return arr[a];
    return arr.every(v => v >= 0) ? 2 : -1;
  }

  function resetGame() {
    clearTimeout(cpuTimer);
    boards = Array.from({ length: 9 }, () => Array(9).fill(-1));
    meta = Array(9).fill(-1);
    activeBoard = -1;
    turn = 0;
    winner = -1;
    render();
  }

  function canPlay() {
    if (winner >= 0) return false;
    if (arena.mode === "online") return arena.isOnlinePlaying() && turn === arena.seat;
    if (arena.mode === "cpu") return turn === 0;
    return true;
  }

  function legal(b, c) {
    if (winner >= 0 || b < 0 || b > 8 || c < 0 || c > 8) return false;
    if (meta[b] >= 0 || boards[b][c] >= 0) return false;
    return activeBoard === -1 || activeBoard === b;
  }

  function play(b, c, fromPeer = false) {
    if (!legal(b, c)) return false;
    boards[b][c] = turn;
    meta[b] = checkLine(boards[b]);
    const mWin = checkLine(meta.map(v => (v === 0 || v === 1) ? v : -1));
    if (mWin === 0 || mWin === 1) winner = mWin;
    else if (meta.every(v => v >= 0)) winner = 2;
    activeBoard = meta[c] >= 0 ? -1 : c;
    if (!fromPeer && arena.mode === "online") arena.send({ type: "move", b, c });
    if (winner < 0) turn = 1 - turn;
    render();
    if (winner < 0 && arena.mode === "cpu" && turn === 1) cpuTimer = setTimeout(playCpu, 340);
    return true;
  }

  function playCpu() {
    if (winner >= 0 || arena.mode !== "cpu" || turn !== 1) return;
    const candidates = [];
    for (let b = 0; b < 9; b++) for (let c = 0; c < 9; c++) if (legal(b, c)) candidates.push([b, c]);
    if (!candidates.length) return;
    let best = candidates[0], bestScore = -1e9;
    for (const [b, c] of candidates) {
      let score = (c === 4 ? 4 : [0,2,6,8].includes(c) ? 2 : 1) + Math.random();
      boards[b][c] = 1;
      if (checkLine(boards[b]) === 1) score += 40;
      boards[b][c] = 0;
      if (checkLine(boards[b]) === 0) score += 28;
      boards[b][c] = -1;
      if (meta[c] >= 0) score -= 12; // avoid giving opponent free board
      if (score > bestScore) { bestScore = score; best = [b, c]; }
    }
    play(best[0], best[1], true);
  }

  function render() {
    const playable = canPlay();
    if (arena.mode === "online" && !arena.isOnlinePlaying()) {
      statusEl.textContent = arena.phase === "waiting" ? "等待好友加入…" : "请先创建或加入房间";
    } else if (winner === 2) {
      statusEl.textContent = "平局！棋逢对手。";
    } else if (winner >= 0) {
      statusEl.textContent = (winner === 0 ? "X 方（1P）" : "O 方（2P）") + "获胜！";
    } else if (arena.mode === "online") {
      statusEl.textContent = turn === arena.seat ? `轮到你（${turn === 0 ? "X" : "O"}）` : `等待对手（${turn === 0 ? "X" : "O"}）`;
    } else if (arena.mode === "cpu") {
      statusEl.textContent = turn === 0 ? "轮到你（X）" : "电脑思考中…";
    } else {
      statusEl.textContent = `轮到 ${turn === 0 ? "X（1P）" : "O（2P）"} 落子`;
    }

    for (let b = 0; b < 9; b++) {
      const sub = subEls[b];
      sub.classList.toggle("active", playable && meta[b] < 0 && (activeBoard === -1 || activeBoard === b));
      sub.classList.toggle("won-0", meta[b] === 0);
      sub.classList.toggle("won-1", meta[b] === 1);
      for (let c = 0; c < 9; c++) {
        const v = boards[b][c];
        const btn = cellEls[b][c];
        btn.textContent = v === 0 ? "X" : v === 1 ? "O" : "";
        btn.className = "ut-cell" + (v === 0 ? " x" : v === 1 ? " o" : "");
        btn.disabled = !playable || !legal(b, c);
      }
    }
  }

  const arena = DuoArena.init({
    game: "ultimate-ttt",
    rules: "234-ultimate-ttt-v1-",
    onReset: resetGame,
    onPaired: () => resetGame(),
    onDisconnected: () => render(),
    onPeerData: data => {
      if (data?.type === "move") play(data.b, data.c, true);
      else if (data?.type === "restart") resetGame();
    },
  });
})();
