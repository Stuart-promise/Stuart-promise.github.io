/* Pure physics & probability engine for 幸运弹珠机 (Marble Machine). */
(function (root) {
  'use strict';

  const BOARD = {
    width: 460,
    height: 680,
    playLeft: 18,
    playRight: 408,
    laneLeft: 414,
    laneRight: 444,
    laneCenter: 429,
    dividerX: 411,
    dividerHalf: 3,
    dividerTopY: 164,
    archCx: 231,
    archCy: 228,
    archR: 213,
    floorY: 662,
    pocketTopY: 576,
    pocketSettleY: 636,
    pocketCount: 10,
    pocketWidth: 39,
    ballRadius: 9.5,
    plungerRestY: 540,
    plungerMaxPull: 96,
    gravity: 1120,
  };

  // Strictly decreasing integer multipliers as lit hole count increases:
  // 4 lit -> x2 (42%), 3 lit -> x3 (30%), 2 lit -> x5 (18%), 1 lit -> x9 (10%)
  // Combined outcome probabilities (pure random subset & physics):
  //   Miss (x0): 69.6%, x2: 16.8%, x3: 9.0%, x5: 3.6%, x9: 1.0%
  //   Miss + low (x0/x2): 86.4%, high (x5/x9): 4.6%, RTP: 87.6%
  const TIERS = [
    { litCount: 4, multiplier: 2, weight: 42, name: '低倍幸运', color: '#38bdf8' },
    { litCount: 3, multiplier: 3, weight: 30, name: '中倍冲刺', color: '#34d399' },
    { litCount: 2, multiplier: 5, weight: 18, name: '高倍挑战', color: '#fbbf24' },
    { litCount: 1, multiplier: 9, weight: 10, name: '超级大奖', color: '#f43f5e' },
  ];

  const DAILY_GRANT = 100;
  const MIN_PULL = 0.14;

  function randomFloat(rng) {
    if (typeof rng === 'function') return rng();
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      const buf = new Uint32Array(1);
      crypto.getRandomValues(buf);
      return buf[0] / 4294967296;
    }
    return Math.random();
  }

  function rollRound(rng) {
    const totalWeight = TIERS.reduce((sum, t) => sum + t.weight, 0);
    let r = randomFloat(rng) * totalWeight;
    let tier = TIERS[0];
    for (const candidate of TIERS) {
      r -= candidate.weight;
      if (r < 0) {
        tier = candidate;
        break;
      }
    }
    const indices = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(randomFloat(rng) * (i + 1));
      const tmp = indices[i];
      indices[i] = indices[j];
      indices[j] = tmp;
    }
    const litHoles = indices.slice(0, tier.litCount).sort((a, b) => a - b);
    return {
      litCount: tier.litCount,
      multiplier: tier.multiplier,
      tierName: tier.name,
      tierColor: tier.color,
      litHoles,
    };
  }

  function buildObstacles() {
    const bumpers = [
      { id: 'b0', x: 213, y: 212, r: 20, kick: 145, bounce: 0.88, kind: 'bumper', color: '#f59e0b' },
      { id: 'b1', x: 118, y: 300, r: 17, kick: 130, bounce: 0.86, kind: 'bumper', color: '#38bdf8' },
      { id: 'b2', x: 308, y: 300, r: 17, kick: 130, bounce: 0.86, kind: 'bumper', color: '#f43f5e' },
    ];

    const pegs = [];
    // Top arch scattering pins (keep clear of launch exit)
    const topPins = [
      [105, 132], [158, 114], [213, 108], [268, 114], [322, 132],
      [78, 178], [142, 168], [284, 168], [348, 178],
    ];
    for (const [x, y] of topPins) {
      pegs.push({ x, y, r: 4.5, bounce: 0.68, kind: 'peg' });
    }

    // Main staggered peg rows between y=252 and y=534
    const rows = [
      { y: 254, cols: 8, margin: 44 },
      { y: 300, cols: 7, margin: 64 },
      { y: 346, cols: 9, margin: 38 },
      { y: 392, cols: 8, margin: 54 },
      { y: 438, cols: 9, margin: 38 },
      { y: 484, cols: 8, margin: 54 },
      { y: 530, cols: 9, margin: 38 },
    ];
    for (const row of rows) {
      const span = BOARD.playRight - BOARD.playLeft - row.margin * 2;
      const step = row.cols > 1 ? span / (row.cols - 1) : 0;
      for (let i = 0; i < row.cols; i++) {
        const x = BOARD.playLeft + row.margin + i * step;
        const tooCloseToBumper = bumpers.some(b => Math.hypot(x - b.x, row.y - b.y) < b.r + 31);
        if (!tooCloseToBumper) {
          pegs.push({ x, y: row.y, r: 4.5, bounce: 0.66, kind: 'peg' });
        }
      }
    }

    // Side wall deflectors so balls bounce back toward the pin field
    const sideYs = [242, 326, 412, 496];
    for (const y of sideYs) {
      pegs.push({ x: BOARD.playLeft + 2, y, r: 8, bounce: 0.72, kind: 'side' });
      pegs.push({ x: BOARD.playRight - 2, y, r: 8, bounce: 0.72, kind: 'side' });
    }

    // Pocket divider rounded tops (9 interior dividers between 10 pockets)
    const dividers = [];
    for (let i = 1; i < BOARD.pocketCount; i++) {
      dividers.push({
        x: BOARD.playLeft + i * BOARD.pocketWidth,
        topY: BOARD.pocketTopY,
        bottomY: BOARD.floorY,
        r: 3.5,
      });
    }

    return { bumpers, pegs, dividers };
  }

  class MarblePhysics {
    constructor(rng) {
      this.rng = rng || null;
      const obs = buildObstacles();
      this.bumpers = obs.bumpers;
      this.pegs = obs.pegs;
      this.dividers = obs.dividers;
      this.reset();
    }

    reset() {
      this.ball = {
        x: BOARD.laneCenter,
        y: BOARD.plungerRestY - BOARD.ballRadius,
        vx: 0,
        vy: 0,
        r: BOARD.ballRadius,
      };
      this.active = false;
      this.settled = false;
      this.hole = -1;
      this.gateClosed = false;
      this.elapsed = 0;
      this.stallTimer = 0;
      this.trail = [];
      this.hitFlashes = [];
    }

    setPlungerPull(pull) {
      const p = Math.max(0, Math.min(1, pull));
      if (!this.active && !this.settled) {
        this.ball.x = BOARD.laneCenter;
        this.ball.y = BOARD.plungerRestY + p * BOARD.plungerMaxPull - BOARD.ballRadius;
        this.ball.vx = 0;
        this.ball.vy = 0;
      }
    }

    launch(pull) {
      const p = Math.max(MIN_PULL, Math.min(1, pull));
      this.reset();
      this.ball.x = BOARD.laneCenter;
      this.ball.y = BOARD.plungerRestY + p * BOARD.plungerMaxPull - BOARD.ballRadius;
      // Launch velocity always clears the top dome, with natural physical variation
      const jitter = (randomFloat(this.rng) - 0.5) * 150;
      const speed = 1290 + p * 540 + jitter;
      this.ball.vx = (randomFloat(this.rng) - 0.5) * 12;
      this.ball.vy = -speed;
      this.active = true;
      this.settled = false;
      this.hole = -1;
      this.gateClosed = false;
      return speed;
    }

    step(dt, onHit) {
      // Decay visual flash effects even after settling
      for (let i = this.hitFlashes.length - 1; i >= 0; i--) {
        this.hitFlashes[i].life -= dt;
        if (this.hitFlashes[i].life <= 0) this.hitFlashes.splice(i, 1);
      }

      if (!this.active || this.settled) return null;

      const substeps = 6;
      const h = Math.min(dt, 0.035) / substeps;
      const b = this.ball;
      const events = [];

      for (let s = 0; s < substeps; s++) {
        this.elapsed += h;
        b.vy += BOARD.gravity * h;
        // Subtle air drag
        b.vx *= 0.9996;
        b.vy *= 0.9996;
        b.x += b.vx * h;
        b.y += b.vy * h;

        // Close one-way gate once marble crosses into the playfield
        if (!this.gateClosed && b.x < BOARD.playRight - b.r - 1) {
          this.gateClosed = true;
        }

        // Top circular arch ceiling collision (y < archCy)
        if (b.y < BOARD.archCy) {
          const dx = b.x - BOARD.archCx;
          const dy = b.y - BOARD.archCy;
          const dist = Math.hypot(dx, dy);
          const maxDist = BOARD.archR - b.r;
          if (dist > maxDist && dist > 0.001) {
            const nx = dx / dist;
            const ny = dy / dist;
            b.x = BOARD.archCx + nx * maxDist;
            b.y = BOARD.archCy + ny * maxDist;
            const vn = b.vx * nx + b.vy * ny;
            if (vn > 0) {
              // Gentle arch wall bounce + tiny tangent friction so ball glides smoothly along dome
              const tx = -ny;
              const ty = nx;
              const vt = b.vx * tx + b.vy * ty;
              const damp = b.x > BOARD.playRight ? 0.992 : 0.985;
              const rest = b.x > BOARD.playRight ? 0.25 : 0.45;
              b.vx = tx * vt * damp - nx * vn * rest;
              b.vy = ty * vt * damp - ny * vn * rest;
            }
          }
        }

        // Outer left and right walls below arch tangent
        if (b.y >= BOARD.archCy - 2) {
          if (b.x - b.r < BOARD.playLeft) {
            b.x = BOARD.playLeft + b.r;
            if (b.vx < 0) b.vx = -b.vx * 0.65;
          }
          if (b.x + b.r > BOARD.laneRight) {
            b.x = BOARD.laneRight - b.r;
            if (b.vx > 0) b.vx = -b.vx * 0.6;
          }
        }

        // Divider wall between playfield (408) and launch lane (414)
        const wallTop = this.gateClosed ? 105 : BOARD.dividerTopY;
        if (b.y >= wallTop) {
          if (this.gateClosed) {
            if (b.x + b.r > BOARD.playRight) {
              b.x = BOARD.playRight - b.r;
              if (b.vx > 0) b.vx = -b.vx * 0.65;
            }
          } else {
            // Ball is still in the launch lane on the right side of divider
            if (b.x - b.r < BOARD.laneLeft && b.x > BOARD.dividerX) {
              b.x = BOARD.laneLeft + b.r;
              if (b.vx < 0) b.vx = -b.vx * 0.45;
            } else if (b.x + b.r > BOARD.playRight && b.x <= BOARD.dividerX) {
              b.x = BOARD.playRight - b.r;
              if (b.vx > 0) b.vx = -b.vx * 0.65;
            }
          }
        } else if (!this.gateClosed) {
          // Rounded cap at top of divider when gate is open
          this._collideCircle(BOARD.dividerX, BOARD.dividerTopY, BOARD.dividerHalf, 0.55, 0, null, events);
        }

        // Plunger safety floor if somehow still in launch lane (should not happen with launch speed)
        if (!this.gateClosed && b.x > BOARD.dividerX && b.y + b.r > BOARD.plungerRestY) {
          b.y = BOARD.plungerRestY - b.r;
          b.vy = -Math.max(1220, Math.abs(b.vy) * 1.15);
        }

        // Collisions with bumpers and pegs (only when inside playfield region)
        if (b.x <= BOARD.playRight + 2) {
          for (const bumper of this.bumpers) {
            this._collideCircle(bumper.x, bumper.y, bumper.r, bumper.bounce, bumper.kick, bumper, events);
          }
          for (const peg of this.pegs) {
            this._collideCircle(peg.x, peg.y, peg.r, peg.bounce, 0, peg, events);
          }
        }

        // Pocket dividers (9 vertical walls + rounded tops)
        if (b.y + b.r >= BOARD.pocketTopY - 6 && b.x <= BOARD.playRight + 2) {
          for (const div of this.dividers) {
            if (b.y < div.topY) {
              this._collideCircle(div.x, div.topY, div.r, 0.52, 0, null, events);
            } else {
              const dx = b.x - div.x;
              const minDist = b.r + div.r;
              if (Math.abs(dx) < minDist) {
                const sign = dx >= 0 ? 1 : -1;
                b.x = div.x + sign * minDist;
                if (b.vx * sign < 0) b.vx = -b.vx * 0.35;
              }
            }
          }
        }

        // Floor collision inside bottom pockets
        if (b.y + b.r > BOARD.floorY) {
          b.y = BOARD.floorY - b.r;
          if (b.vy > 0) {
            b.vy = -b.vy * 0.18;
            b.vx *= 0.65;
            if (Math.abs(b.vy) < 65) b.vy = 0;
          }
        }

        // Anti-stall guard: never let a ball balance indefinitely on a peg or divider cap
        const speed = Math.hypot(b.vx, b.vy);
        if (b.y < BOARD.pocketTopY + 18 && speed < 30) {
          this.stallTimer += h;
          if (this.stallTimer > 0.22) {
            b.vx += (randomFloat(this.rng) < 0.5 ? -1 : 1) * (58 + randomFloat(this.rng) * 35);
            b.vy -= 40;
            this.stallTimer = 0;
          }
        } else {
          this.stallTimer = 0;
        }

        // Check pocket settle condition
        if (this.gateClosed && b.y >= BOARD.pocketSettleY && Math.abs(b.vy) < 75) {
          const rawIndex = Math.floor((b.x - BOARD.playLeft) / BOARD.pocketWidth);
          this.hole = Math.max(0, Math.min(BOARD.pocketCount - 1, rawIndex));
          this.settled = true;
          this.active = false;
          b.vx = 0;
          b.vy = 0;
          b.y = BOARD.floorY - b.r;
          events.push({ kind: 'pocket', hole: this.hole, x: b.x, y: b.y });
          break;
        }

        // Hard safety timeout (18s)
        if (this.elapsed > 18) {
          const clampedX = Math.max(BOARD.playLeft + 1, Math.min(BOARD.playRight - 1, b.x));
          const rawIndex = Math.floor((clampedX - BOARD.playLeft) / BOARD.pocketWidth);
          this.hole = Math.max(0, Math.min(BOARD.pocketCount - 1, rawIndex));
          this.settled = true;
          this.active = false;
          b.x = BOARD.playLeft + (this.hole + 0.5) * BOARD.pocketWidth;
          b.y = BOARD.floorY - b.r;
          b.vx = 0;
          b.vy = 0;
          events.push({ kind: 'pocket', hole: this.hole, x: b.x, y: b.y });
          break;
        }
      }

      // Record smooth motion trail
      this.trail.push({ x: b.x, y: b.y });
      if (this.trail.length > 14) this.trail.shift();

      if (onHit && events.length) {
        for (const ev of events) onHit(ev);
      }
      return this.settled ? this.hole : null;
    }

    _collideCircle(cx, cy, cr, bounce, kick, meta, events) {
      const b = this.ball;
      const dx = b.x - cx;
      const dy = b.y - cy;
      const distSq = dx * dx + dy * dy;
      const minDist = b.r + cr;
      if (distSq >= minDist * minDist) return;

      const dist = Math.sqrt(distSq) || 0.0001;
      const nx = dx / dist;
      const ny = dy / dist;
      // Separate ball cleanly outside obstacle
      b.x = cx + nx * (minDist + 0.05);
      b.y = cy + ny * (minDist + 0.05);

      const vn = b.vx * nx + b.vy * ny;
      if (vn < 0) {
        // Tiny realistic surface micro-deflection so vertical hits never stall dead-center
        const micro = (randomFloat(this.rng) - 0.5) * 18;
        const tx = -ny;
        const ty = nx;
        b.vx -= (1 + bounce) * vn * nx;
        b.vy -= (1 + bounce) * vn * ny;
        b.vx += tx * micro + nx * kick;
        b.vy += ty * micro + ny * kick;

        // Cap runaway velocity from bumper kick
        const spd = Math.hypot(b.vx, b.vy);
        if (spd > 1550) {
          b.vx = (b.vx / spd) * 1550;
          b.vy = (b.vy / spd) * 1550;
        }

        if (meta && Math.abs(vn) > 35) {
          this.hitFlashes.push({
            x: cx,
            y: cy,
            r: cr,
            kind: meta.kind,
            color: meta.color || '#fde68a',
            life: meta.kind === 'bumper' ? 0.32 : 0.2,
            maxLife: meta.kind === 'bumper' ? 0.32 : 0.2,
          });
          events.push({
            kind: meta.kind,
            x: cx,
            y: cy,
            intensity: Math.min(1, Math.abs(vn) / 550),
          });
        }
      }
    }
  }

  const api = {
    BOARD,
    TIERS,
    DAILY_GRANT,
    MIN_PULL,
    rollRound,
    buildObstacles,
    MarblePhysics,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.MarbleEngine = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
