"use strict";
(() => {
  const B = 4; // 4x4 boxes = 5x5 dots
  const canvas = document.getElementById("db-canvas");
  const ctx = canvas.getContext("2d");
  const statusEl = document.getElementById("status");
  const s1El = document.getElementById("s1");
  const s2El = document.getElementById("s2");

  const PAD = 48;
  const STEP = (canvas.width - PAD * 2) / B;

  let hEdges, vEdges, boxes, scores, turn, finished, hoverEdge = null, lastEdge = null, cpuTimer = null;

  function resetGame() {
    clearTimeout(cpuTimer);
    hEdges = Array.from({ length: B + 1 }, () => Array(B).fill(-1));
    vEdges = Array.from({ length: B }, () => Array(B + 1).fill(-1));
    boxes = Array.from({ length: B }, () => Array(B).fill(-1));
    scores = [0, 0];
    turn = 0;
    finished = false;
    hoverEdge = null;
    lastEdge = null;
    render();
  }

  function canInteract() {
    if (finished) return false;
    if (arena.mode === "online") return arena.isOnlinePlaying() && turn === arena.seat;
    if (arena.mode === "cpu") return turn === 0;
    return true;
  }

  function boxSides(r, c) {
    return (hEdges[r][c] >= 0 ? 1 : 0) + (hEdges[r + 1][c] >= 0 ? 1 : 0) + (vEdges[r][c] >= 0 ? 1 : 0) + (vEdges[r][c + 1] >= 0 ? 1 : 0);
  }

  function claim(kind, r, c, fromPeer = false) {
    if (finished) return false;
    if (kind === "h") {
      if (r < 0 || r > B || c < 0 || c >= B || hEdges[r][c] >= 0) return false;
      hEdges[r][c] = turn;
    } else if (kind === "v") {
      if (r < 0 || r >= B || c < 0 || c > B || vEdges[r][c] >= 0) return false;
      vEdges[r][c] = turn;
    } else return false;

    lastEdge = { kind, r, c };
    let scored = 0;
    for (let br = 0; br < B; br++) {
      for (let bc = 0; bc < B; bc++) {
        if (boxes[br][bc] < 0 && boxSides(br, bc) === 4) {
          boxes[br][bc] = turn;
          scores[turn]++;
          scored++;
        }
      }
    }
    if (!fromPeer && arena.mode === "online") arena.send({ type: "edge", kind, r, c });
    if (scores[0] + scores[1] === B * B) finished = true;
    else if (!scored) turn = 1 - turn;
    render();
    if (!finished && arena.mode === "cpu" && turn === 1) cpuTimer = setTimeout(playCpu, 340);
    return true;
  }

  function playCpu() {
    if (finished || arena.mode !== "cpu" || turn !== 1) return;
    const all = [];
    for (let r = 0; r <= B; r++) for (let c = 0; c < B; c++) if (hEdges[r][c] < 0) all.push({ kind: "h", r, c });
    for (let r = 0; r < B; r++) for (let c = 0; c <= B; c++) if (vEdges[r][c] < 0) all.push({ kind: "v", r, c });
    if (!all.length) return;
    const scoreEdge = e => {
      if (e.kind === "h") hEdges[e.r][e.c] = 1; else vEdges[e.r][e.c] = 1;
      let completes = 0, givesThree = 0;
      const adj = e.kind === "h" ? [[e.r - 1, e.c], [e.r, e.c]] : [[e.r, e.c - 1], [e.r, e.c]];
      for (const [br, bc] of adj) {
        if (br < 0 || br >= B || bc < 0 || bc >= B) continue;
        const s = boxSides(br, bc);
        if (s === 4) completes++;
        else if (s === 3) givesThree++;
      }
      if (e.kind === "h") hEdges[e.r][e.c] = -1; else vEdges[e.r][e.c] = -1;
      return completes * 100 - givesThree * 20 + Math.random();
    };
    all.sort((a, b) => scoreEdge(b) - scoreEdge(a));
    claim(all[0].kind, all[0].r, all[0].c, true);
  }

  function nearestEdge(ev) {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * canvas.width / rect.width;
    const y = (ev.clientY - rect.top) * canvas.height / rect.height;
    let best = null, bestDist = 26;
    for (let r = 0; r <= B; r++) {
      for (let c = 0; c < B; c++) {
        if (hEdges[r][c] >= 0) continue;
        const mx = PAD + (c + 0.5) * STEP, my = PAD + r * STEP;
        const d = Math.hypot(x - mx, y - my);
        if (d < bestDist) { bestDist = d; best = { kind: "h", r, c }; }
      }
    }
    for (let r = 0; r < B; r++) {
      for (let c = 0; c <= B; c++) {
        if (vEdges[r][c] >= 0) continue;
        const mx = PAD + c * STEP, my = PAD + (r + 0.5) * STEP;
        const d = Math.hypot(x - mx, y - my);
        if (d < bestDist) { bestDist = d; best = { kind: "v", r, c }; }
      }
    }
    return best;
  }

  function render() {
    s1El.textContent = "红方：" + scores[0];
    s2El.textContent = "蓝方：" + scores[1];
    if (arena.mode === "online" && !arena.isOnlinePlaying()) {
      statusEl.textContent = arena.phase === "waiting" ? "等待好友加入…" : "请先创建或加入房间";
    } else if (finished) {
      statusEl.textContent = scores[0] === scores[1] ? "平局！" : (scores[0] > scores[1] ? "红方" : "蓝方") + "获胜！";
    } else if (arena.mode === "online") {
      statusEl.textContent = turn === arena.seat ? `轮到你画边（${turn === 0 ? "红" : "蓝"}方）` : `等待对手画边`;
    } else if (arena.mode === "cpu") {
      statusEl.textContent = turn === 0 ? "轮到你画边（红方）" : "电脑思考中…";
    } else {
      statusEl.textContent = `轮到${turn === 0 ? "红" : "蓝"}方画边`;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Boxes
    for (let r = 0; r < B; r++) {
      for (let c = 0; c < B; c++) {
        if (boxes[r][c] >= 0) {
          ctx.fillStyle = boxes[r][c] === 0 ? "#c75d3830" : "#2b6cb030";
          ctx.fillRect(PAD + c * STEP + 6, PAD + r * STEP + 6, STEP - 12, STEP - 12);
          ctx.fillStyle = boxes[r][c] === 0 ? "#c75d38" : "#2b6cb0";
          ctx.font = "700 26px system-ui";
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(boxes[r][c] === 0 ? "红" : "蓝", PAD + (c + 0.5) * STEP, PAD + (r + 0.5) * STEP);
        }
      }
    }

    // Guide lines
    ctx.strokeStyle = "#e6decb"; ctx.lineWidth = 4; ctx.lineCap = "round";
    for (let r = 0; r <= B; r++) for (let c = 0; c < B; c++) {
      ctx.beginPath(); ctx.moveTo(PAD + c * STEP, PAD + r * STEP); ctx.lineTo(PAD + (c + 1) * STEP, PAD + r * STEP); ctx.stroke();
    }
    for (let r = 0; r < B; r++) for (let c = 0; c <= B; c++) {
      ctx.beginPath(); ctx.moveTo(PAD + c * STEP, PAD + r * STEP); ctx.lineTo(PAD + c * STEP, PAD + (r + 1) * STEP); ctx.stroke();
    }

    // Hover edge
    if (hoverEdge && canInteract()) {
      ctx.strokeStyle = turn === 0 ? "#c75d3877" : "#2b6cb077";
      ctx.lineWidth = 8;
      ctx.beginPath();
      if (hoverEdge.kind === "h") {
        ctx.moveTo(PAD + hoverEdge.c * STEP, PAD + hoverEdge.r * STEP);
        ctx.lineTo(PAD + (hoverEdge.c + 1) * STEP, PAD + hoverEdge.r * STEP);
      } else {
        ctx.moveTo(PAD + hoverEdge.c * STEP, PAD + hoverEdge.r * STEP);
        ctx.lineTo(PAD + hoverEdge.c * STEP, PAD + (hoverEdge.r + 1) * STEP);
      }
      ctx.stroke();
    }

    // Drawn edges
    for (let r = 0; r <= B; r++) for (let c = 0; c < B; c++) if (hEdges[r][c] >= 0) {
      const isLast = lastEdge && lastEdge.kind === "h" && lastEdge.r === r && lastEdge.c === c;
      ctx.strokeStyle = hEdges[r][c] === 0 ? "#c75d38" : "#2b6cb0";
      ctx.lineWidth = isLast ? 10 : 7;
      ctx.beginPath(); ctx.moveTo(PAD + c * STEP, PAD + r * STEP); ctx.lineTo(PAD + (c + 1) * STEP, PAD + r * STEP); ctx.stroke();
    }
    for (let r = 0; r < B; r++) for (let c = 0; c <= B; c++) if (vEdges[r][c] >= 0) {
      const isLast = lastEdge && lastEdge.kind === "v" && lastEdge.r === r && lastEdge.c === c;
      ctx.strokeStyle = vEdges[r][c] === 0 ? "#c75d38" : "#2b6cb0";
      ctx.lineWidth = isLast ? 10 : 7;
      ctx.beginPath(); ctx.moveTo(PAD + c * STEP, PAD + r * STEP); ctx.lineTo(PAD + c * STEP, PAD + (r + 1) * STEP); ctx.stroke();
    }

    // Dots
    ctx.fillStyle = "#23332e";
    for (let r = 0; r <= B; r++) for (let c = 0; c <= B; c++) {
      ctx.beginPath(); ctx.arc(PAD + c * STEP, PAD + r * STEP, 7, 0, Math.PI * 2); ctx.fill();
    }
  }

  canvas.addEventListener("pointermove", ev => {
    if (!canInteract()) { if (hoverEdge) { hoverEdge = null; render(); } return; }
    const next = nearestEdge(ev);
    if (JSON.stringify(next) !== JSON.stringify(hoverEdge)) { hoverEdge = next; render(); }
  });
  canvas.addEventListener("pointerdown", ev => {
    if (!canInteract()) return;
    const edge = nearestEdge(ev);
    if (edge) claim(edge.kind, edge.r, edge.c);
  });

  const arena = DuoArena.init({
    game: "dots-boxes",
    rules: "234-dots-boxes-v1-",
    onReset: resetGame,
    onPaired: () => resetGame(),
    onDisconnected: () => render(),
    onPeerData: data => {
      if (data?.type === "edge") claim(data.kind, data.r, data.c, true);
      else if (data?.type === "restart") resetGame();
    },
  });
})();
